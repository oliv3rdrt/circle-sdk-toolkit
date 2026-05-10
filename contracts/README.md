# contracts

Reference implementation of Circle's Smart Contract Platform SDK. Deploy contracts, read state, write transactions, and stream events through Circle-managed wallets, with no local key material.

## Stack

- TypeScript on Node.js 18+
- Circle Smart Contract Platform SDK
- Jest for unit tests
- Pairs with the `wallets/` module for signing

## Quick start

```bash
npm install
cp .env.example .env
# fill in CIRCLE_API_KEY, CIRCLE_ENTITY_SECRET, and a deployer wallet ID
npm run dev
```

## Why no local keys

Most contract deployment tutorials assume you control a private key locally. Circle's Smart Contract Platform externalizes signing to a managed wallet:

- no key custody or rotation problems
- no hot wallet per chain
- compromise blast radius is bounded by the wallet's permissions

You hand the SDK an ABI, bytecode, and constructor args; Circle deploys and returns a contract ID and address. Subsequent reads and writes reference the contract by ID.

## What's in here

- `src/deploy.ts`: contract deployment
- `src/read.ts`: read-only contract calls
- `src/write.ts`: state-changing transactions with idempotency
- `src/events.ts`: event log parsing
- `examples/`: full ERC-20 lifecycle (deploy, transfer, approve, inspect)
- `test/`: ABI parsing and event formatting unit tests

## Run tests

```bash
npm test
```
