/**
 * Example: deploy a simple ERC-20 token via Circle's Smart Contract Platform SDK.
 * Requires DEPLOYER_WALLET_ID in .env with native gas on the target network.
 */
import * as dotenv from "dotenv";
dotenv.config();

import { deployErc20Token } from "../src/contracts/erc20";
import { waitForDeployment, getContractDeployment } from "../src/deployer";
import { getTokenInfo } from "../src/contracts/erc20";

async function run() {
  const deployed = await deployErc20Token({
    tokenName: "My Test Token",
    tokenSymbol: "MTT",
    initialSupply: (100_000n * 10n ** 18n).toString(),
  });

  console.log(`\nDeployment initiated: ${deployed.id}`);
  const confirmed = await waitForDeployment(deployed.id);
  console.log(`Deployed at: ${confirmed.address}`);

  const info = await getTokenInfo(deployed.id);
  console.log(`Token: ${info.name} (${info.symbol})`);
  console.log(`Total supply: ${BigInt(info.totalSupply) / 10n ** BigInt(info.decimals)} ${info.symbol}`);
}

run().catch(console.error);
