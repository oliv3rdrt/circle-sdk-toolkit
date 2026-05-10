import { v4 as uuidv4 } from "uuid";
import { getClient } from "./client";
import { config } from "./config";

export interface DeployedContract {
  id: string;
  address?: string;
  deployTxId: string;
  state: string;
  blockchain: string;
  name: string;
}

export async function deployContract(params: {
  name: string;
  abiJson: string;
  bytecode: string;
  constructorArgs?: string[];
  walletId?: string;
}): Promise<DeployedContract> {
  const client = getClient();
  const walletId = params.walletId ?? config.deployerWalletId;
  if (!walletId) throw new Error("Deployer wallet ID not configured");

  console.log(`Deploying contract: ${params.name} on ${config.blockchain}`);

  const { data } = await client.deployContract({
    name: params.name,
    blockchain: config.blockchain,
    walletId,
    abiJson: params.abiJson,
    bytecode: params.bytecode,
    constructorParameters: params.constructorArgs ?? [],
    fee: { type: "level", config: { feeLevel: config.feeLevel } },
    entitySecretCiphertext: await client.getEntitySecretCiphertext(),
    idempotencyKey: uuidv4(),
  });

  const contract = data?.contract;
  const tx = data?.deployTransaction;
  if (!contract || !tx) throw new Error("Deploy response missing contract or tx data");

  console.log(`  Deploy TX: ${tx.id} [${tx.state}]`);

  return {
    id: contract.id!,
    address: contract.contractAddress,
    deployTxId: tx.id!,
    state: tx.state!,
    blockchain: config.blockchain,
    name: params.name,
  };
}

export async function getContractDeployment(contractId: string): Promise<DeployedContract> {
  const client = getClient();
  const { data } = await client.getContract({ id: contractId });
  const c = data?.contract;
  if (!c) throw new Error(`Contract not found: ${contractId}`);
  return {
    id: c.id!,
    address: c.contractAddress,
    deployTxId: "",
    state: c.deploymentState ?? "UNKNOWN",
    blockchain: c.blockchain!,
    name: c.name!,
  };
}

export async function waitForDeployment(
  contractId: string,
  pollIntervalMs: number = 3000,
  timeoutMs: number = 120000
): Promise<DeployedContract> {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    const contract = await getContractDeployment(contractId);
    if (contract.state === "COMPLETE") return contract;
    if (contract.state === "FAILED") {
      throw new Error(`Contract deployment failed: ${contractId}`);
    }
    console.log(`  [${contract.state}] waiting...`);
    await new Promise((r) => setTimeout(r, pollIntervalMs));
  }

  throw new Error(`Contract deployment timed out: ${contractId}`);
}
