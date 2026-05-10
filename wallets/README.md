# wallets

Reference implementation of Circle's Developer-Controlled Wallets SDK. Wallet set creation, bulk wallet provisioning, balance queries, USDC transfers, fee estimation, and idempotent transaction submission.

Built around the workflows that matter for a server-side wallet operator: create wallets, hold balances, send USDC, confirm finality.

## Stack

- TypeScript on Node.js 18+
- Circle Developer-Controlled Wallets SDK
- Polygon Amoy and Ethereum Sepolia (testnets)

## Quick start

```bash
npm install
cp .env.example .env
# fill in CIRCLE_API_KEY and CIRCLE_ENTITY_SECRET
npm run dev
```

## What's in here

- `src/walletSet.ts`: wallet set provisioning
- `src/wallets.ts`: bulk wallet creation, listing, balance queries
- `src/transfers.ts`: USDC transfer with idempotency keys
- `src/fees.ts`: LOW/MEDIUM/HIGH fee estimation
- `src/polling.ts`: transaction state polling with timeout
- `examples/`: end-to-end CLI scripts

## Key design choices

- **Idempotency by default.** Every send uses a UUID v4 idempotency key, so retries don't double-submit.
- **Per-chain token ID registry.** USDC token IDs vary per chain; the registry abstracts that.
- **No SDK leakage.** Each module exposes typed helpers; consumers don't import the raw SDK.

## Supported networks

Polygon Amoy, Ethereum Sepolia, Avalanche Fuji, Arbitrum Sepolia.
