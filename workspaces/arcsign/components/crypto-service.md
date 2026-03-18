---
id: "crypto-service"
name: "Crypto Service"
layer: core
status: completed
progress: 100
dependencies: []
owner: "Core Team"
tags:
  - security
  - encryption
priority: critical
created: "2025-02-01"
updated: "2026-01-15"
---

# Crypto Service

Cryptographic operations for wallet data encryption and key management.

## Algorithms

- **AES-256-GCM** - Symmetric encryption for wallet data at rest
- **Argon2id** - Key derivation function (4 iterations, 256 MiB memory)
- **secp256k1 ECDSA** - Transaction signing (Bitcoin & Ethereum)
- **SecureZero** - Memory clearing to prevent compiler optimization leaks

## Security Measures

- mlock prevents swap to disk
- Core dump disabled
- Sensitive data in secure enclaves
- Random nonce generation for each encryption operation
