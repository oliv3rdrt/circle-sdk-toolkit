import { v4 as uuidv4 } from "uuid";
import { getClient } from "../client";
import { config } from "../config";
import { ERC20_ABI, ERC20_MINTABLE_BYTECODE } from "../abi/erc20";
import { deployContract, waitForDeployment, DeployedContract } from "../deployer";

export interface TokenInfo {
  name: string;
  symbol: string;
  decimals: number;
  totalSupply: string;
}

export async function deployErc20Token(params: {
  tokenName: string;
  tokenSymbol: string;
  initialSupply: string;
  walletId?: string;
}): Promise<DeployedContract> {
  return deployContract({
    name: `${params.tokenName} (${params.tokenSymbol})`,
    abiJson: JSON.stringify(ERC20_ABI),
    bytecode: ERC20_MINTABLE_BYTECODE,
    constructorArgs: [params.tokenName, params.tokenSymbol, params.initialSupply],
    walletId: params.walletId,
  });
}

export async function getTokenInfo(contractId: string): Promise<TokenInfo> {
  const client = getClient();

  const [nameRes, symbolRes, decimalsRes, supplyRes] = await Promise.all([
    client.queryContract({
      id: contractId,
      abiFunctionSignature: "name()",
      abiParameters: [],
    }),
    client.queryContract({
      id: contractId,
      abiFunctionSignature: "symbol()",
      abiParameters: [],
    }),
    client.queryContract({
      id: contractId,
      abiFunctionSignature: "decimals()",
      abiParameters: [],
    }),
    client.queryContract({
      id: contractId,
      abiFunctionSignature: "totalSupply()",
      abiParameters: [],
    }),
  ]);

  return {
    name: nameRes.data?.outputValues?.[0] ?? "",
    symbol: symbolRes.data?.outputValues?.[0] ?? "",
    decimals: parseInt(decimalsRes.data?.outputValues?.[0] ?? "18", 10),
    totalSupply: supplyRes.data?.outputValues?.[0] ?? "0",
  };
}

export async function getTokenBalance(contractId: string, address: string): Promise<string> {
  const client = getClient();
  const { data } = await client.queryContract({
    id: contractId,
    abiFunctionSignature: "balanceOf(address)",
    abiParameters: [address],
  });
  return data?.outputValues?.[0] ?? "0";
}

export async function transferTokens(params: {
  contractId: string;
  fromWalletId: string;
  toAddress: string;
  amount: string;
}): Promise<{ txId: string; state: string }> {
  const client = getClient();

  const { data } = await client.createContractExecutionTransaction({
    contractId: params.contractId,
    walletId: params.fromWalletId,
    abiFunctionSignature: "transfer(address,uint256)",
    abiParameters: [params.toAddress, params.amount],
    fee: { type: "level", config: { feeLevel: config.feeLevel } },
    entitySecretCiphertext: await client.getEntitySecretCiphertext(),
    idempotencyKey: uuidv4(),
  });

  const tx = data?.transaction;
  if (!tx) throw new Error("Transfer transaction failed");

  console.log(`Transfer submitted: ${tx.id} [${tx.state}]`);
  return { txId: tx.id!, state: tx.state! };
}

export async function approveSpender(params: {
  contractId: string;
  ownerWalletId: string;
  spenderAddress: string;
  amount: string;
}): Promise<{ txId: string; state: string }> {
  const client = getClient();

  const { data } = await client.createContractExecutionTransaction({
    contractId: params.contractId,
    walletId: params.ownerWalletId,
    abiFunctionSignature: "approve(address,uint256)",
    abiParameters: [params.spenderAddress, params.amount],
    fee: { type: "level", config: { feeLevel: config.feeLevel } },
    entitySecretCiphertext: await client.getEntitySecretCiphertext(),
    idempotencyKey: uuidv4(),
  });

  const tx = data?.transaction;
  if (!tx) throw new Error("Approve transaction failed");

  return { txId: tx.id!, state: tx.state! };
}
