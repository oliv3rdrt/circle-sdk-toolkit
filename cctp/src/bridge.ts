import {
  initiateDeveloperControlledWalletsClient,
} from "@circle-fin/developer-controlled-wallets";
import { v4 as uuidv4 } from "uuid";
import { ethers } from "ethers";
import { config } from "./config";
import { getChain } from "./chains";
import { pollForAttestation } from "./attestation";

function getClient() {
  return initiateDeveloperControlledWalletsClient({
    apiKey: config.apiKey,
    entitySecret: config.entitySecret,
  });
}

export interface BridgeResult {
  burnTxHash: string;
  mintTxHash?: string;
  messageHash: string;
  attestation?: string;
  sourceChain: string;
  destinationChain: string;
  amount: number;
}

// Standard transfer: burn on source, get attestation, mint on destination
export async function standardTransfer(params: {
  sourceWalletId: string;
  destinationAddress: string;
  amount: number;
  sourceChain: string;
  destinationChain: string;
}): Promise<BridgeResult> {
  const client = getClient();
  const srcChain = getChain(params.sourceChain);
  const dstChain = getChain(params.destinationChain);

  console.log(
    `\nStandard CCTP Transfer: ${params.amount / 1e6} USDC`
  );
  console.log(`  ${srcChain.name} -> ${dstChain.name}`);

  // Step 1: Burn USDC on the source chain via Circle's wallet API
  const burnTxIdempotencyKey = uuidv4();
  const { data: burnData } = await client.createContractExecutionTransaction({
    walletId: params.sourceWalletId,
    contractAddress: srcChain.tokenMessengerAddress,
    abiFunctionSignature: "depositForBurn(uint256,uint32,bytes32,address)",
    abiParameters: [
      params.amount.toString(),
      dstChain.domainId.toString(),
      ethers.zeroPadValue(params.destinationAddress, 32),
      srcChain.usdcAddress,
    ],
    fee: { type: "level", config: { feeLevel: "MEDIUM" } },
    entitySecretCiphertext: await client.getEntitySecretCiphertext(),
    idempotencyKey: burnTxIdempotencyKey,
  });

  const burnTxHash = burnData?.transaction?.txHash;
  if (!burnTxHash) throw new Error("Burn transaction failed - no txHash returned");
  console.log(`  Burn tx: ${burnTxHash}`);

  // Step 2: Extract message bytes and hash from burn tx receipt.
  // Circle hands back the hash before the transaction is mined, so wait for the
  // receipt (up to the timeout) instead of reading it once and getting null.
  const provider = new ethers.JsonRpcProvider(srcChain.rpcUrl);
  const receipt = await provider.waitForTransaction(burnTxHash, 1, 120_000);
  if (!receipt) throw new Error("Timed out waiting for the burn transaction to be mined");

  const messageBytes = extractMessageBytes(receipt);
  const messageHash = ethers.keccak256(messageBytes);
  console.log(`  Message hash: ${messageHash}`);

  // Step 3: Poll Circle's attestation service
  const attestation = await pollForAttestation(
    messageHash,
    config.attestationPollInterval,
    config.attestationTimeout
  );

  // Step 4: Submit receive on destination chain
  const receiveTxIdempotencyKey = uuidv4();
  const { data: mintData } = await client.createContractExecutionTransaction({
    walletId: params.sourceWalletId, // relayer wallet; in prod this could be a dedicated relayer
    contractAddress: dstChain.messageTransmitterAddress,
    abiFunctionSignature: "receiveMessage(bytes,bytes)",
    abiParameters: [messageBytes, attestation],
    fee: { type: "level", config: { feeLevel: "MEDIUM" } },
    entitySecretCiphertext: await client.getEntitySecretCiphertext(),
    idempotencyKey: receiveTxIdempotencyKey,
  });

  const mintTxHash = mintData?.transaction?.txHash;
  console.log(`  Mint tx: ${mintTxHash}`);

  return {
    burnTxHash,
    mintTxHash,
    messageHash,
    attestation,
    sourceChain: params.sourceChain,
    destinationChain: params.destinationChain,
    amount: params.amount,
  };
}

// Fast transfer: uses CCTP v2 fast finality (no attestation wait)
export async function fastTransfer(params: {
  sourceWalletId: string;
  destinationAddress: string;
  amount: number;
  sourceChain: string;
  destinationChain: string;
  maxFee?: number;
}): Promise<BridgeResult> {
  const client = getClient();
  const srcChain = getChain(params.sourceChain);
  const dstChain = getChain(params.destinationChain);

  if (srcChain.cctpVersion !== "v2" || dstChain.cctpVersion !== "v2") {
    throw new Error("Fast transfer requires CCTPv2 on both source and destination chains");
  }

  const maxFee = params.maxFee ?? Math.floor(params.amount * 0.001); // 0.1% fee cap
  console.log(`\nFast CCTP Transfer (v2): ${params.amount / 1e6} USDC (maxFee: ${maxFee / 1e6})`);
  console.log(`  ${srcChain.name} -> ${dstChain.name}`);

  const { data: burnData } = await client.createContractExecutionTransaction({
    walletId: params.sourceWalletId,
    contractAddress: srcChain.tokenMessengerAddress,
    abiFunctionSignature:
      "depositForBurnWithHook(uint256,uint32,bytes32,address,bytes,uint256,uint32)",
    abiParameters: [
      params.amount.toString(),
      dstChain.domainId.toString(),
      ethers.zeroPadValue(params.destinationAddress, 32),
      srcChain.usdcAddress,
      "0x",              // empty hook data
      maxFee.toString(),
      "1000",            // min finality blocks
    ],
    fee: { type: "level", config: { feeLevel: "HIGH" } },
    entitySecretCiphertext: await client.getEntitySecretCiphertext(),
    idempotencyKey: uuidv4(),
  });

  const burnTxHash = burnData?.transaction?.txHash;
  if (!burnTxHash) throw new Error("Fast burn tx failed - no txHash returned");
  console.log(`  Fast burn tx: ${burnTxHash}`);

  // Fast transfer settlement is handled automatically by Circle's Fast Transfer network
  // No need to submit a receive transaction manually
  return {
    burnTxHash,
    messageHash: "",
    sourceChain: params.sourceChain,
    destinationChain: params.destinationChain,
    amount: params.amount,
  };
}

function extractMessageBytes(receipt: ethers.TransactionReceipt): string {
  // The MessageSent event is emitted by the MessageTransmitter contract
  // event MessageSent(bytes message)
  const MESSAGE_SENT_TOPIC =
    "0x8c5261668696ce22758910d05bab8f186d6eb247ceac2af2e82c7dc17669b036";

  for (const log of receipt.logs) {
    if (log.topics[0] === MESSAGE_SENT_TOPIC) {
      // data is ABI-encoded bytes: offset (32) + length (32) + bytes
      return ethers.AbiCoder.defaultAbiCoder().decode(["bytes"], log.data)[0];
    }
  }
  throw new Error("MessageSent event not found in burn transaction receipt");
}
