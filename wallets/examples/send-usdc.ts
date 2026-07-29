/**
 * Example: send 0.5 USDC from one wallet to another and wait for confirmation.
 * Set WALLET_SET_ID in .env and ensure the sender wallet has testnet USDC.
 */
import * as dotenv from "dotenv";
dotenv.config();

import { listWallets } from "../src/wallets";
import { sendUsdc } from "../src/usdc";
import { waitForTransaction } from "../src/transactions";
import { config } from "../src/config";

async function run() {
  if (!config.walletSetId) throw new Error("Set WALLET_SET_ID in your .env file");

  const wallets = await listWallets(config.walletSetId);
  if (wallets.length < 2) throw new Error("Need at least 2 wallets in the set");

  const [sender, receiver] = wallets;
  console.log(`Sending 0.5 USDC`);
  console.log(`  From: ${sender.address}`);
  console.log(`  To:   ${receiver.address}`);

  const tx = await sendUsdc({
    walletId: sender.id,
    destinationAddress: receiver.address,
    amount: "0.5",
    blockchain: config.blockchain,
  });

  console.log(`\nSubmitted: ${tx.id} [${tx.state}]`);
  const confirmed = await waitForTransaction(tx.id);
  console.log(`Confirmed: ${confirmed.txHash}`);
}

run().catch(console.error);
