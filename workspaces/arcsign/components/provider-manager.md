---
id: "provider-manager"
name: "Provider Manager"
layer: core
status: in-development
progress: 70
dependencies: []
owner: "Backend Team"
tags:
  - rpc
  - infrastructure
  - blockchain
priority: high
created: "2025-05-01"
updated: "2026-03-17"
---

# Provider Manager

Manages RPC provider configurations and routing for all supported blockchains.

## Current Providers

- **Alchemy** (primary) - Token balances, transaction history, NFT data
- **NodeReal** (BSC-specific) - BSCTrace API, token holdings
- **Public RPC** (fallback) - Free endpoints for basic operations

## Planned Providers

- **Infura** - Additional Ethereum provider
- **QuickNode** - High-performance alternative

## Features

- Per-chain provider configuration
- API key management (encrypted in session)
- Automatic fallback on provider failure
- Rate limiting and retry logic

## API

- `SetProviderConfig(chain, provider, apiKey)`
- `GetProviderConfig(chain) → ProviderConfig`
- `ListProviderConfigs() → []ProviderConfig`

## In Progress

Adding Infura and QuickNode support with automatic load balancing and health-check-based routing.
