import { getClient } from "./client";

export interface TokenBalance {
  token: {
    id: string;
    name: string;
    symbol: string;
    decimals: number;
    blockchain: string;
    tokenAddress?: string;
  };
  amount: string;
  updateDate: string;
}

export async function getWalletBalances(walletId: string): Promise<TokenBalance[]> {
  const client = getClient();
  const { data } = await client.getWalletTokenBalance({ id: walletId });
  const balances = data?.tokenBalances ?? [];
  return balances.map((b) => ({
    token: {
      id: b.token?.id ?? "",
      name: b.token?.name ?? "",
      symbol: b.token?.symbol ?? "",
      decimals: b.token?.decimals ?? 6,
      blockchain: b.token?.blockchain ?? "",
      tokenAddress: b.token?.tokenAddress,
    },
    amount: b.amount ?? "0",
    updateDate: b.updateDate ?? "",
  }));
}

export async function getUsdcBalance(walletId: string): Promise<string> {
  const balances = await getWalletBalances(walletId);
  const usdc = balances.find((b) => b.token.symbol === "USDC");
  return usdc?.amount ?? "0";
}

export function formatUsdc(rawAmount: string, decimals: number = 6): string {
  const value = parseFloat(rawAmount) / Math.pow(10, decimals);
  return value.toFixed(2);
}
