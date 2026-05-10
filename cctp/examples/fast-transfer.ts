/**
 * Quick example: fast USDC transfer from ETH Sepolia -> Avalanche Fuji
 * using Circle CCTP v2 fast finality.
 */
import * as dotenv from "dotenv";
dotenv.config();

import { fastTransfer } from "../src/bridge";

async function run() {
  const result = await fastTransfer({
    sourceWalletId: process.env.SOURCE_WALLET_ID!,
    destinationAddress: process.env.DESTINATION_ADDRESS!,
    amount: 500_000, // 0.5 USDC
    sourceChain: "ETH-SEPOLIA",
    destinationChain: "AVAX-FUJI",
  });

  console.log("\nDone:");
  console.log(JSON.stringify(result, null, 2));
}

run().catch(console.error);
