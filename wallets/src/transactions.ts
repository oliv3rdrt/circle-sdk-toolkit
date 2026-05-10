import { v4 as uuidv4 } from "uuid";
import { getClient } from "./client";
import { config } from "./config";

export interface TransactionResult {
  id: string;
  state: string;
  txHash?: string;
  createDate: string;
}

export interface TransferParams {
  walletId: string;
  destinationAddress: string;
  /** Native token amount as a decimal string (e.g. "0.01" for 0.01 MATIC) */
  nativeAmount?: string;
  /** ERC-20 token ID from Circle's token registry */
  tokenId?: string;
  /** Token amount as a decimal string */
  tokenAmount?: string;
}

export async function sendTransaction(params: TransferParams): Promise<TransactionResult> {
  const client = getClient();

  const amounts = params.nativeAmount
    ? [params.nativeAmount]
    : [params.tokenAmount ?? "0"];

  const tokenIds = params.tokenId ? [params.tokenId] : undefined;

  const { data } = await client.createTransaction({
    walletId: params.walletId,
    destinationAddress: params.destinationAddress,
    amounts,
    tokenId: tokenIds?.[0],
    fee: { type: "level", config: { feeLevel: config.feeLevel } },
    entitySecretCiphertext: await client.getEntitySecretCiphertext(),
    idempotencyKey: uuidv4(),
  });

  const tx = data?.transaction;
  if (!tx) throw new Error("Transaction creation failed - no response data");

  console.log(`Transaction submitted: ${tx.id} [${tx.state}]`);
  return {
    id: tx.id!,
    state: tx.state!,
    txHash: tx.txHash,
    createDate: tx.createDate!,
  };
}

export async function getTransaction(transactionId: string): Promise<TransactionResult> {
  const client = getClient();
  const { data } = await client.getTransaction({ id: transactionId });
  const tx = data?.transaction;
  if (!tx) throw new Error(`Transaction not found: ${transactionId}`);
  return {
    id: tx.id!,
    state: tx.state!,
    txHash: tx.txHash,
    createDate: tx.createDate!,
  };
}

export async function waitForTransaction(
  transactionId: string,
  pollIntervalMs: number = 3000,
  timeoutMs: number = 120000
): Promise<TransactionResult> {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    const tx = await getTransaction(transactionId);
    if (tx.state === "CONFIRMED" || tx.state === "COMPLETE") return tx;
    if (tx.state === "FAILED" || tx.state === "CANCELLED") {
      throw new Error(`Transaction ${transactionId} ended in state: ${tx.state}`);
    }
    console.log(`  [${tx.state}] polling again in ${pollIntervalMs}ms...`);
    await new Promise((r) => setTimeout(r, pollIntervalMs));
  }

  throw new Error(`Transaction ${transactionId} timed out after ${timeoutMs}ms`);
}
