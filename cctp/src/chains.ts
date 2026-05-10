export interface ChainConfig {
  name: string;
  domainId: number;
  rpcUrl: string;
  usdcAddress: string;
  tokenMessengerAddress: string;
  messageTransmitterAddress: string;
  cctpVersion: "v1" | "v2";
}

// Testnet chain configs
// Domain IDs: https://developers.circle.com/stablecoins/docs/cctp-technical-reference
export const CHAINS: Record<string, ChainConfig> = {
  "ETH-SEPOLIA": {
    name: "Ethereum Sepolia",
    domainId: 0,
    rpcUrl: "https://rpc.sepolia.org",
    usdcAddress: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238",
    tokenMessengerAddress: "0x9f3B8679c73C2Fef8b59B4f3444d4e156fb70AA5",
    messageTransmitterAddress: "0x7865fAfC2db2093669d92c0197ea5d5852B5f718",
    cctpVersion: "v2",
  },
  "AVAX-FUJI": {
    name: "Avalanche Fuji",
    domainId: 1,
    rpcUrl: "https://api.avax-test.network/ext/bc/C/rpc",
    usdcAddress: "0x5425890298aed601595a70AB815c96711a31Bc65",
    tokenMessengerAddress: "0xeb08f243E5d3FCFF26A9E38Ae5520A669f4019d0",
    messageTransmitterAddress: "0xa9fB1b3009DCb79E2fe346c16a604B8Fa8aE0a79",
    cctpVersion: "v2",
  },
  "MATIC-AMOY": {
    name: "Polygon Amoy",
    domainId: 7,
    rpcUrl: "https://rpc-amoy.polygon.technology",
    usdcAddress: "0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582",
    tokenMessengerAddress: "0x9f3B8679c73C2Fef8b59B4f3444d4e156fb70AA5",
    messageTransmitterAddress: "0x7865fAfC2db2093669d92c0197ea5d5852B5f718",
    cctpVersion: "v2",
  },
  "ARB-SEPOLIA": {
    name: "Arbitrum Sepolia",
    domainId: 3,
    rpcUrl: "https://sepolia-rollup.arbitrum.io/rpc",
    usdcAddress: "0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d",
    tokenMessengerAddress: "0x9f3B8679c73C2Fef8b59B4f3444d4e156fb70AA5",
    messageTransmitterAddress: "0xaCF1ceeF35caAc005e15888dDb8A3515C41B4872",
    cctpVersion: "v2",
  },
  "BASE-SEPOLIA": {
    name: "Base Sepolia",
    domainId: 6,
    rpcUrl: "https://sepolia.base.org",
    usdcAddress: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
    tokenMessengerAddress: "0x9f3B8679c73C2Fef8b59B4f3444d4e156fb70AA5",
    messageTransmitterAddress: "0x7865fAfC2db2093669d92c0197ea5d5852B5f718",
    cctpVersion: "v2",
  },
};

export function getChain(chainKey: string): ChainConfig {
  const chain = CHAINS[chainKey];
  if (!chain) {
    throw new Error(
      `Unsupported chain: ${chainKey}. Supported: ${Object.keys(CHAINS).join(", ")}`
    );
  }
  return chain;
}

export function getSupportedRoutes(): Array<{ from: string; to: string }> {
  const keys = Object.keys(CHAINS);
  const routes: Array<{ from: string; to: string }> = [];
  for (const from of keys) {
    for (const to of keys) {
      if (from !== to) routes.push({ from, to });
    }
  }
  return routes;
}
