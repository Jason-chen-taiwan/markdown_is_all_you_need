---
id: "wallet-service"
name: "Wallet Service"
layer: core
status: completed
progress: 100
dependencies:
  - id: crypto-service
    type: requires
    description: "AES-256-GCM encryption for wallet data"
  - id: hd-key-service
    type: requires
    description: "BIP32/44 key derivation"
  - id: storage-service
    type: requires
    description: "USB file I/O for wallet persistence"
owner: "Core Team"
tags:
  - wallet
  - security
  - bip39
priority: critical
created: "2025-02-01"
updated: "2026-03-01"
---

# Wallet Service

BIP39/BIP44 wallet creation, import, lock/unlock with USB-only storage.

## Responsibilities

- Create wallets from BIP39 mnemonics (12/24 words)
- Import wallets from mnemonic or private key
- Lock/unlock with password (Argon2id KDF)
- XOR 3-shard private key storage (no continuous plaintext in memory)
- Rate limiting: 3 attempts/min per wallet, 5 attempts/2min per app
- 15-minute inactivity auto-lock

## API

- `CreateWallet(name, password, mnemonic) → WalletInfo`
- `ImportWallet(name, password, mnemonic) → WalletInfo`
- `UnlockWallet(id, password) → Session`
- `LockWallet(id)`
- `ListWallets() → []WalletInfo`
- `DeleteWallet(id, password)`
