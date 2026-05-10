# circle-sdk-toolkit

Hands-on exploration of Circle's developer SDK stack. Three modules, each a runnable reference implementation against Circle's testnet APIs.

## Modules

| Module | What it covers | When to reach for it |
|---|---|---|
| [`cctp/`](./cctp) | Cross-Chain Transfer Protocol: native USDC across Ethereum, Avalanche, Polygon, Arbitrum (standard + fast flows) | You need to move USDC across chains without bridge collateral |
| [`wallets/`](./wallets) | Developer-Controlled Wallets SDK: server-side wallet provisioning, balance queries, USDC transfers, idempotent sends | You're building a wallet service and want Circle to handle key custody |
| [`contracts/`](./contracts) | Smart Contract Platform SDK: deploy contracts, read state, write transactions, stream events, all signed via developer-controlled wallets | You want contract interaction without managing private keys locally |

## Decision matrix

```
Need cross-chain USDC?            -> cctp/
Need a managed wallet backend?    -> wallets/
Need on-chain contract calls
without local key custody?        -> contracts/
Building all three?               -> wallets/ underpins the others
```

The wallets module is foundational: both `cctp` and `contracts` flows assume a wallet ID provisioned via Developer-Controlled Wallets. Look at `wallets/` first if you're new to the stack.

## Shared prerequisites

| Tool | Notes |
|------|-------|
| Node.js 18+ | each module is independent |
| Circle API key | from [console.circle.com](https://console.circle.com) |
| Entity secret | 32-byte hex, stored in your secret manager |
| Testnet USDC | grab from [faucet.circle.com](https://faucet.circle.com) |

## Quick start

Each module is self-contained:

```bash
cd cctp && npm install && cp .env.example .env  # fill in keys, then npm run dev
cd wallets && npm install && cp .env.example .env
cd contracts && npm install && cp .env.example .env
```

See each subdirectory's README for module-specific commands and walkthroughs.

## Why these together

These three SDKs cover the full surface area of "interact with USDC programmatically without taking on key custody risk":

1. `wallets/` solves "where do I keep funds and how do I sign"
2. `contracts/` solves "how do I deploy and call smart contracts using those wallets"
3. `cctp/` solves "how do I move USDC across chains natively, without wrapped tokens or bridge contracts"

A real Circle-native dApp typically uses all three.

## References

- [Circle Developer Docs](https://developers.circle.com)
- [CCTP Getting Started](https://developers.circle.com/stablecoins/docs/cctp-getting-started)
- [Developer-Controlled Wallets Quickstart](https://developers.circle.com/w3s/developer-controlled-wallets-quickstart)
- [Smart Contract Platform Quickstart](https://developers.circle.com/w3s/smart-contract-platform-quickstart)
