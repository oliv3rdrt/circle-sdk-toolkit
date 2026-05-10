import * as dotenv from "dotenv";

dotenv.config();

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required env var: ${key}`);
  return value;
}

export const config = {
  apiKey: requireEnv("CIRCLE_API_KEY"),
  entitySecret: requireEnv("CIRCLE_ENTITY_SECRET"),
  deployerWalletId: process.env.DEPLOYER_WALLET_ID,
  blockchain: (process.env.BLOCKCHAIN ?? "MATIC-AMOY") as string,
  erc20ContractAddress: process.env.ERC20_CONTRACT_ADDRESS,
  feeLevel: (process.env.FEE_LEVEL ?? "MEDIUM") as "LOW" | "MEDIUM" | "HIGH",
} as const;
