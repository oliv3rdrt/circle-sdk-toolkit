/**
 * Example: standard USDC transfer from Polygon Amoy -> Arbitrum Sepolia.
 * Involves a ~13 min wait for Ethereum finality + Circle attestation.
 */
import * as dotenv from "dotenv";
dotenv.config();

import { standardTransfer } from "../src/bridge";

async function run() {
  const result = await standardTransfer({
    sourceWalletId: process.env.SOURCE_WALLET_ID!,
    destinationAddress: process.env.DESTINATION_ADDRESS!,
    amount: 1_000_000, // 1 USDC
    sourceChain: "MATIC-AMOY",
    destinationChain: "ARB-SEPOLIA",
  });

  console.log("\nTransfer complete:");
  console.log(JSON.stringify(result, null, 2));
}

run().catch(console.error);
