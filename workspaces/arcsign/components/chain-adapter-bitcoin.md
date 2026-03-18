---
id: "chain-adapter-bitcoin"
name: "Chain Adapter - Bitcoin"
layer: core
status: completed
progress: 100
dependencies:
  - id: provider-manager
    type: uses
    description: "RPC endpoints for broadcasting"
  - id: crypto-service
    type: requires
    description: "secp256k1 signing"
owner: "Core Team"
tags:
  - bitcoin
  - blockchain
  - transaction
priority: high
created: "2025-04-01"
updated: "2026-01-20"
---

# Chain Adapter - Bitcoin

UTXO-based transaction building and signing for Bitcoin.

## Features

- P2PKH transaction construction
- UTXO selection and fee estimation
- secp256k1 ECDSA signing
- Transaction serialization and broadcasting

## Transaction Flow

1. Fetch UTXOs for sender address
2. Calculate fee based on transaction size
3. Select UTXOs (greedy algorithm)
4. Build raw transaction with inputs/outputs
5. Sign each input with private key
6. Serialize and broadcast via RPC
