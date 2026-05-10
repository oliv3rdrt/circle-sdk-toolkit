# cctp

Reference implementation of Circle's Cross-Chain Transfer Protocol. Both the standard burn-and-mint flow and the CCTPv2 fast transfer flow for moving native USDC across EVM chains.

The source-chain USDC is burned outright; fresh USDC is minted on the destination. No wrapped tokens, no bridge collateral.

## Stack

- TypeScript on Node.js 18+
- viem for chain reads
- Circle Iris attestation service
- Supports Ethereum, Avalanche, Polygon, Arbitrum

## Quick start

```bash
npm install
cp .env.example .env
# fill in RPC URLs and a private key for the source-chain signer
npm run dev
```

## Flows

```
Standard transfer (~13 min):
  source: depositForBurn -> burn USDC -> emit MessageSent
  Iris:   wait for finality -> attest
  dest:   receiveMessage(message, attestation) -> mint USDC

Fast transfer (CCTPv2, seconds):
  same as above, but Iris signs before finality;
  dest receives mint immediately and clears against finality later.
```

## What's in here

- `src/cctp.ts`: core burn/attest/mint helpers
- `src/iris.ts`: Iris attestation polling
- `src/chains.ts`: per-chain domain IDs and contract addresses
- `examples/`: runnable scripts for each supported route

## Supported routes

Standard and fast transfers between any pair of: Ethereum Sepolia, Avalanche Fuji, Polygon Amoy, Arbitrum Sepolia (testnets), and the equivalent mainnet pairs.
