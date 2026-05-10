import { v4 as uuidv4 } from "uuid";
import { getClient } from "./client";
import { config } from "./config";

export interface WalletInfo {
  id: string;
  address: string;
  blockchain: string;
  state: string;
  walletSetId: string;
  createDate: string;
}

export async function createWalletSet(name: string): Promise<string> {
  const client = getClient();
  const { data } = await client.createWalletSet({
    name,
    entitySecretCiphertext: await client.getEntitySecretCiphertext(),
    idempotencyKey: uuidv4(),
  });
  const walletSetId = data?.walletSet?.id;
  if (!walletSetId) throw new Error("Failed to create wallet set - no ID returned");
  console.log(`Created wallet set: ${walletSetId} (${name})`);
  return walletSetId;
}

export async function createWallets(
  walletSetId: string,
  count: number = 1,
  blockchain: string = config.blockchain
): Promise<WalletInfo[]> {
  const client = getClient();
  const { data } = await client.createWallets({
    blockchains: [blockchain],
    count,
    walletSetId,
    entitySecretCiphertext: await client.getEntitySecretCiphertext(),
    idempotencyKey: uuidv4(),
  });
  const wallets = data?.wallets ?? [];
  console.log(`Created ${wallets.length} wallet(s) on ${blockchain}`);
  return wallets.map((w) => ({
    id: w.id!,
    address: w.address!,
    blockchain: w.blockchain!,
    state: w.state!,
    walletSetId: w.walletSetId!,
    createDate: w.createDate!,
  }));
}

export async function getWallet(walletId: string): Promise<WalletInfo> {
  const client = getClient();
  const { data } = await client.getWallet({ id: walletId });
  const w = data?.wallet;
  if (!w) throw new Error(`Wallet not found: ${walletId}`);
  return {
    id: w.id!,
    address: w.address!,
    blockchain: w.blockchain!,
    state: w.state!,
    walletSetId: w.walletSetId!,
    createDate: w.createDate!,
  };
}

export async function listWallets(walletSetId: string): Promise<WalletInfo[]> {
  const client = getClient();
  const { data } = await client.listWallets({ walletSetId });
  return (data?.wallets ?? []).map((w) => ({
    id: w.id!,
    address: w.address!,
    blockchain: w.blockchain!,
    state: w.state!,
    walletSetId: w.walletSetId!,
    createDate: w.createDate!,
  }));
}
