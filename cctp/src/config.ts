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
  sourceWalletId: process.env.SOURCE_WALLET_ID,
  destinationAddress: process.env.DESTINATION_ADDRESS,
  sourceChain: (process.env.SOURCE_CHAIN ?? "ETH-SEPOLIA") as string,
  destinationChain: (process.env.DESTINATION_CHAIN ?? "AVAX-FUJI") as string,
  transferAmount: parseInt(process.env.TRANSFER_AMOUNT ?? "1000000", 10),
  attestationPollInterval: parseInt(process.env.ATTESTATION_POLL_INTERVAL ?? "5000", 10),
  attestationTimeout: parseInt(process.env.ATTESTATION_TIMEOUT ?? "300000", 10),
  // Attestation service base URL. Defaults to the sandbox; set ATTESTATION_BASE_URL
  // to the production host (https://iris-api.circle.com/v1/attestations) for mainnet.
  attestationBaseUrl:
    process.env.ATTESTATION_BASE_URL ?? "https://iris-api-sandbox.circle.com/v1/attestations",
} as const;
