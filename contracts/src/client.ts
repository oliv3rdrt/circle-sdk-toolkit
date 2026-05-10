import { initiateSmartContractPlatformClient } from "@circle-fin/smart-contract-platform";
import { config } from "./config";

let _client: ReturnType<typeof initiateSmartContractPlatformClient> | null = null;

export function getClient() {
  if (!_client) {
    _client = initiateSmartContractPlatformClient({
      apiKey: config.apiKey,
      entitySecret: config.entitySecret,
    });
  }
  return _client;
}
