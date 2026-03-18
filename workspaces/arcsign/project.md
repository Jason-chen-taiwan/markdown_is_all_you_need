---
name: "ArcSign v2"
version: "1.2.1"
description: "Secure Hierarchical Deterministic (HD) Wallet with USB-Only Storage"
owner: "ArcSign Team"
layers:
  - id: device
    name: "Device Layer"
    order: 1
    color: "#3B82F6"
  - id: frontend
    name: "Frontend"
    order: 2
    color: "#8B5CF6"
  - id: bridge
    name: "Backend Bridge"
    order: 3
    color: "#F59E0B"
  - id: core
    name: "Core Services"
    order: 4
    color: "#10B981"
  - id: external
    name: "External Services"
    order: 5
    color: "#EF4444"
tags:
  - security
  - wallet
  - blockchain
  - defi
  - nft
---

# ArcSign v2

A secure, multi-chain HD wallet system that keeps private keys isolated on USB devices. Implements BIP39/BIP44 standards with AES-256-GCM encryption and Argon2id KDF.

## Architecture Philosophy

- **USB-Only Storage**: Private keys never touch the computer's hard drive
- **Multi-Layer Security**: XOR 3-shard key storage, memory protection, core dump prevention
- **Multi-Chain**: Supports 22 blockchains (BTC + 21 EVM chains)
- **Desktop-Native**: Tauri (Rust) shell with React frontend and Go core logic
- **NFT Membership**: Smart contract-based membership tiers on BSC

## Supported Chains

Bitcoin, Ethereum, BSC, Polygon, Arbitrum, Optimism, Base, Avalanche, zkSync, Linea, Fantom, Celo, Moonbeam, Metis, Gnosis, Wanchain, Klaytn, Cronos, HECO, VeChain, ETC
