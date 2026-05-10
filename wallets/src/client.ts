import {
  initiateDeveloperControlledWalletsClient,
} from "@circle-fin/developer-controlled-wallets";
import { config } from "./config";

let _client: ReturnType<typeof initiateDeveloperControlledWalletsClient> | null = null;

export function getClient() {
  if (!_client) {
    _client = initiateDeveloperControlledWalletsClient({
      apiKey: config.apiKey,
      entitySecret: config.entitySecret,
    });
  }
  return _client;
}
