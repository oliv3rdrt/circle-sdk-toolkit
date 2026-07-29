import { parseUnits } from "ethers";
import { sendTransaction, waitForTransaction, TransactionResult } from "./transactions";
import { getUsdcBalance, formatUsdc } from "./balances";
import { getClient } from "./client";

// USDC has 6 decimals. Convert a decimal string to base units without any
// floating-point rounding, and reject anything with more than 6 decimals so a
// too-precise amount is never silently truncated.
function toUsdcBaseUnits(amount: string): string {
  const fraction = amount.split(".")[1] ?? "";
  if (fraction.length > 6) {
    throw new Error(`USDC supports at most 6 decimals, got: ${amount}`);
  }
  return parseUnits(amount, 6).toString();
}

// Circle's USDC token IDs per testnet chain
// Full list: https://developers.circle.com/w3s/supported-blockchains-and-currencies
const USDC_TOKEN_IDS: Record<string, string> = {
  "MATIC-AMOY": "36b6931a-873a-56a8-8a27-b706b17104ee",
  "ETH-SEPOLIA": "979869da-9115-5f7d-917d-12d434e56ae7",
  "AVAX-FUJI": "e4f549f9-a910-59b1-b5cd-8f972871f5db",
  "ARB-SEPOLIA": "c4d59e6b-d03d-4de0-bb0b-94a94e6f2833",
};

export async function sendUsdc(params: {
  walletId: string;
  destinationAddress: string;
  /** Amount in whole USDC units as a decimal string (e.g. "1.5" for 1.5 USDC) */
  amount: string;
  blockchain: string;
  waitForConfirmation?: boolean;
}): Promise<TransactionResult> {
  const tokenId = USDC_TOKEN_IDS[params.blockchain];
  if (!tokenId) {
    throw new Error(`No USDC token ID configured for chain: ${params.blockchain}`);
  }

  // Convert to smallest unit (6 decimals) without floating-point rounding.
  const rawAmount = toUsdcBaseUnits(params.amount);

  console.log(
    `Sending ${params.amount} USDC from wallet ${params.walletId} -> ${params.destinationAddress}`
  );

  const tx = await sendTransaction({
    walletId: params.walletId,
    destinationAddress: params.destinationAddress,
    tokenId,
    tokenAmount: rawAmount,
  });

  if (params.waitForConfirmation) {
    return waitForTransaction(tx.id);
  }

  return tx;
}

export async function logUsdcBalance(walletId: string, blockchain: string): Promise<void> {
  const raw = await getUsdcBalance(walletId);
  console.log(`Balance [${blockchain}] wallet ${walletId}: ${formatUsdc(raw)} USDC`);
}

export async function estimateUsdcFee(
  walletId: string,
  destinationAddress: string,
  blockchain: string
): Promise<{ low: string; medium: string; high: string }> {
  const client = getClient();
  const tokenId = USDC_TOKEN_IDS[blockchain];

  const { data } = await client.estimateFee({
    walletId,
    destinationAddress,
    amounts: ["1000000"], // estimate on 1 USDC
    tokenId,
  });

  return {
    low: data?.low?.gasPrice ?? "0",
    medium: data?.medium?.gasPrice ?? "0",
    high: data?.high?.gasPrice ?? "0",
  };
}
