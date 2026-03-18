---
id: "rust-backend"
name: "Rust Backend (Tauri Commands)"
layer: bridge
status: completed
progress: 100
dependencies:
  - id: go-core-library
    type: requires
    description: "Calls Go library via FFI bindings"
owner: "Backend Team"
tags:
  - rust
  - ffi
  - security
priority: critical
created: "2025-03-01"
updated: "2026-02-15"
---

# Rust Backend

The Tauri command layer implemented in Rust. Handles FFI calls to the Go core library and manages session security.

## Key Modules

- **commands/** - All Tauri command implementations (wallet, tx, swap, membership)
- **ffi/bindings.rs** - Dynamic library loading via `libloading`, Go symbol binding
- **ffi/queue.rs** - Thread-safe queue for serialized Go FFI calls
- **models/** - Data structures for API responses
- **websocket/** - WebSocket server for mint-page integration

## Security Features

- AES-256-GCM encryption
- Argon2id KDF (4 iterations, 256 MiB memory)
- Session token management with encrypted provider keys
- Memory clearing for sensitive data

## Tauri Commands

100+ commands covering wallet operations, address derivation, transactions, crypto, provider config, and backup/restore.
