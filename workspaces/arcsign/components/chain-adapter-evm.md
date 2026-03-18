---
id: "chain-adapter-evm"
name: "Chain Adapter - EVM"
layer: core
status: completed
progress: 100
dependencies:
  - id: provider-manager
    type: uses
    description: "RPC endpoints for 21 EVM chains"
  - id: crypto-service
    type: requires
    description: "secp256k1 signing"
owner: "Core Team"
tags:
  - ethereum
  - evm
  - blockchain
  - transaction
priority: high
created: "2025-04-01"
updated: "2026-02-10"
---

# Chain Adapter - EVM

Account-based transaction building and signing for all 21 EVM-compatible chains.

## Supported Chains

Ethereum, BSC, Polygon, Arbitrum, Optimism, Base, Avalanche, zkSync, Linea, Fantom, Celo, Moonbeam, Metis, Gnosis, Wanchain, Klaytn, Cronos, HECO, VeChain, ETC

## Features

- EIP-1559 transaction building (dynamic gas fees)
- Legacy transaction support for chains without EIP-1559
- ERC-20 token transfers
- Smart contract interaction (arbitrary ABI encoding)
- Gas estimation
- Nonce management

## Transaction Flow

1. Estimate gas and fetch gas price / base fee
2. Build transaction object (to, value, data, gas, nonce)
3. RLP encode and sign with secp256k1
4. Broadcast via JSON-RPC `eth_sendRawTransaction`
