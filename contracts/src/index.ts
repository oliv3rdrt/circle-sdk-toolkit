import { config } from "./config";
import { waitForDeployment } from "./deployer";
import {
  deployErc20Token,
  getTokenInfo,
  getTokenBalance,
  transferTokens,
} from "./contracts/erc20";
import { getTransferEvents, formatTransferEvent } from "./events";

async function main() {
  console.log("=== Circle Smart Contract Platform SDK Demo ===\n");
  console.log(`Network: ${config.blockchain}`);

  if (!config.deployerWalletId) throw new Error("Set DEPLOYER_WALLET_ID in .env");

  // 1. Deploy a custom ERC-20 token
  console.log("\n1. Deploying ERC-20 token...");
  const deployed = await deployErc20Token({
    tokenName: "Demo Token",
    tokenSymbol: "DEMO",
    initialSupply: (1_000_000n * 10n ** 18n).toString(),
    walletId: config.deployerWalletId,
  });

  console.log(`   Contract ID: ${deployed.id}`);
  console.log(`   TX State:    ${deployed.state}`);

  // 2. Wait for deployment to finalize
  console.log("\n2. Waiting for deployment confirmation...");
  const confirmed = await waitForDeployment(deployed.id);
  console.log(`   Contract address: ${confirmed.address}`);

  // 3. Read on-chain token info
  console.log("\n3. Reading token info...");
  const info = await getTokenInfo(deployed.id);
  console.log(`   Name:         ${info.name}`);
  console.log(`   Symbol:       ${info.symbol}`);
  console.log(`   Decimals:     ${info.decimals}`);
  console.log(`   Total supply: ${BigInt(info.totalSupply) / 10n ** BigInt(info.decimals)} ${info.symbol}`);

  // 4. Check deployer balance
  const deployerWallet = await import("./deployer").then((m) =>
    m.getContractDeployment(deployed.id)
  );
  console.log("\n4. Checking deployer balance...");
  const balance = await getTokenBalance(deployed.id, confirmed.address ?? "");
  console.log(`   Balance: ${balance}`);

  // 5. Transfer tokens to another address
  const RECIPIENT = "0x000000000000000000000000000000000000dEaD"; // burn address for demo
  console.log(`\n5. Transferring 100 DEMO to ${RECIPIENT}...`);
  const transferAmount = (100n * 10n ** 18n).toString();
  const tx = await transferTokens({
    contractId: deployed.id,
    fromWalletId: config.deployerWalletId,
    toAddress: RECIPIENT,
    amount: transferAmount,
  });
  console.log(`   TX: ${tx.txId} [${tx.state}]`);

  // 6. Fetch Transfer events
  console.log("\n6. Fetching Transfer events...");
  const events = await getTransferEvents(deployed.id);
  events.forEach((e) => console.log(`   ${formatTransferEvent(e)}`));
}

main().catch((err) => {
  console.error("Fatal:", err.message);
  process.exit(1);
});
