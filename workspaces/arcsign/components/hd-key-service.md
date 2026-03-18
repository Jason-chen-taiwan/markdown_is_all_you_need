---
id: "hd-key-service"
name: "HD Key Service"
layer: core
status: completed
progress: 100
dependencies:
  - id: crypto-service
    type: requires
    description: "secp256k1 for key operations"
owner: "Core Team"
tags:
  - wallet
  - bip32
  - bip44
priority: critical
created: "2025-02-01"
updated: "2026-01-15"
---

# HD Key Service

BIP32/BIP44 hierarchical deterministic key derivation.

## Standards

- **BIP39** - Mnemonic code generation (12/24 words)
- **BIP32** - Hierarchical deterministic wallets
- **BIP44** - Multi-account hierarchy for deterministic wallets
- **SLIP-44** - Coin type registry

## Derivation Paths

- Bitcoin: `m/44'/0'/0'/0/x`
- Ethereum & EVM: `m/44'/60'/0'/0/x`
- Each chain follows its SLIP-44 coin type

## API

- `DeriveAddress(seed, coinType, account, index) → Address`
- `GetAddresses(walletId, chain, count) → []Address`
- `ValidateMnemonic(words) → bool`
