import { config } from "./config";
import { createWalletSet, createWallets, listWallets } from "./wallets";
import { getWalletBalances, formatUsdc } from "./balances";
import { sendUsdc, logUsdcBalance } from "./usdc";
import { waitForTransaction } from "./transactions";

async function main() {
  console.log("=== Circle Developer-Controlled Wallets SDK Demo ===\n");
  console.log(`Network: ${config.blockchain}`);

  // 1. Create a wallet set
  const walletSetId = await createWalletSet("demo-wallet-set");

  // 2. Create two wallets - sender and receiver
  const [sender, receiver] = await createWallets(walletSetId, 2);
  console.log(`\nSender:   ${sender.address}`);
  console.log(`Receiver: ${receiver.address}`);

  // 3. List all wallets in the set
  console.log("\nAll wallets in set:");
  const all = await listWallets(walletSetId);
  all.forEach((w) => console.log(`  ${w.id}  ${w.address}  [${w.state}]`));

  // 4. Check sender balance before transfer
  console.log("\nBalances (before):");
  await logUsdcBalance(sender.id, config.blockchain);

  // 5. Show all token balances on the sender
  const balances = await getWalletBalances(sender.id);
  balances.forEach((b) =>
    console.log(`  ${b.token.symbol}: ${formatUsdc(b.amount, b.token.decimals)}`)
  );

  // 6. Send 1 USDC (testnet - make sure sender has funds from the faucet first)
  // https://faucet.circle.com
  console.log("\nInitiating USDC transfer...");
  const tx = await sendUsdc({
    walletId: sender.id,
    destinationAddress: receiver.address,
    amount: "1",
    blockchain: config.blockchain,
    waitForConfirmation: false,
  });
  console.log(`Transaction ID: ${tx.id} | State: ${tx.state}`);

  // 7. Poll until confirmed
  const confirmed = await waitForTransaction(tx.id);
  console.log(`\nConfirmed tx hash: ${confirmed.txHash}`);

  // 8. Check balances after
  console.log("\nBalances (after):");
  await logUsdcBalance(sender.id, config.blockchain);
  await logUsdcBalance(receiver.id, config.blockchain);
}

main().catch((err) => {
  console.error("Fatal:", err.message);
  process.exit(1);
});
