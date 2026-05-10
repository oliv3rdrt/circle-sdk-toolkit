import { getClient } from "./client";

export interface ContractEvent {
  id: string;
  contractId: string;
  eventSignature: string;
  blockNumber: number;
  txHash: string;
  logIndex: number;
  outputValues: Record<string, string>;
  createDate: string;
}

export async function getContractEvents(
  contractId: string,
  eventSignature: string,
  options?: { from?: string; to?: string; pageSize?: number }
): Promise<ContractEvent[]> {
  const client = getClient();

  const { data } = await client.listContractEvents({
    contractId,
    eventSignature,
    from: options?.from,
    to: options?.to,
    pageSize: options?.pageSize ?? 50,
  });

  return (data?.events ?? []).map((e) => ({
    id: e.id!,
    contractId: e.contractId!,
    eventSignature: e.eventSignature!,
    blockNumber: e.blockNumber ?? 0,
    txHash: e.txHash ?? "",
    logIndex: e.logIndex ?? 0,
    outputValues: (e.outputValues as Record<string, string>) ?? {},
    createDate: e.createDate ?? "",
  }));
}

export async function getTransferEvents(
  contractId: string,
  options?: { from?: string; to?: string }
): Promise<ContractEvent[]> {
  return getContractEvents(contractId, "Transfer(address,address,uint256)", options);
}

export async function getApprovalEvents(contractId: string): Promise<ContractEvent[]> {
  return getContractEvents(contractId, "Approval(address,address,uint256)");
}

export function formatTransferEvent(event: ContractEvent): string {
  const { from, to, value } = event.outputValues;
  return `Block #${event.blockNumber} | ${from} -> ${to} | amount: ${value}`;
}
