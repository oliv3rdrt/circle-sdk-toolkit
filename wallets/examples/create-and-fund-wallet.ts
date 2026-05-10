/**
 * Minimal example: create a wallet set, spin up one wallet,
 * then print the testnet faucet URL so you can fund it.
 */
import * as dotenv from "dotenv";
dotenv.config();

import { createWalletSet, createWallets } from "../src/wallets";
import { config } from "../src/config";

async function run() {
  const walletSetId = await createWalletSet("my-first-set");
  const [wallet] = await createWallets(walletSetId, 1);

  console.log("\nWallet created:");
  console.log(`  ID:      ${wallet.id}`);
  console.log(`  Address: ${wallet.address}`);
  console.log(`  Chain:   ${wallet.blockchain}`);
  console.log(`\nFund it at: https://faucet.circle.com`);
}

run().catch(console.error);
