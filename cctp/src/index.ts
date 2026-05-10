import { config } from "./config";
import { getSupportedRoutes } from "./chains";
import { fastTransfer, standardTransfer } from "./bridge";

async function main() {
  console.log("=== Circle CCTP Bridge Demo ===\n");
  console.log(`Route: ${config.sourceChain} -> ${config.destinationChain}`);
  console.log(`Amount: ${config.transferAmount / 1e6} USDC`);

  if (!config.sourceWalletId) throw new Error("Set SOURCE_WALLET_ID in .env");
  if (!config.destinationAddress) throw new Error("Set DESTINATION_ADDRESS in .env");

  console.log("\nSupported routes:");
  getSupportedRoutes()
    .slice(0, 8)
    .forEach((r) => console.log(`  ${r.from} -> ${r.to}`));

  // Try fast transfer first (CCTPv2), fall back to standard
  try {
    console.log("\n--- Attempting fast transfer (CCTPv2) ---");
    const result = await fastTransfer({
      sourceWalletId: config.sourceWalletId,
      destinationAddress: config.destinationAddress,
      amount: config.transferAmount,
      sourceChain: config.sourceChain,
      destinationChain: config.destinationChain,
    });
    console.log("\nFast transfer submitted:");
    console.log(`  Burn TX:  ${result.burnTxHash}`);
    console.log(`  From:     ${result.sourceChain}`);
    console.log(`  To:       ${result.destinationChain}`);
    console.log(`  Amount:   ${result.amount / 1e6} USDC`);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`Fast transfer unavailable (${message}), falling back to standard...`);

    const result = await standardTransfer({
      sourceWalletId: config.sourceWalletId,
      destinationAddress: config.destinationAddress,
      amount: config.transferAmount,
      sourceChain: config.sourceChain,
      destinationChain: config.destinationChain,
    });

    console.log("\nStandard transfer complete:");
    console.log(`  Burn TX:   ${result.burnTxHash}`);
    console.log(`  Mint TX:   ${result.mintTxHash}`);
    console.log(`  Msg hash:  ${result.messageHash}`);
  }
}

main().catch((err) => {
  console.error("Fatal:", err.message);
  process.exit(1);
});
