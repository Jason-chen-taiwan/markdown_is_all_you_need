---
id: "go-core-library"
name: "Go Core Library"
layer: bridge
status: completed
progress: 100
dependencies:
  - id: wallet-service
    type: requires
  - id: crypto-service
    type: requires
  - id: chain-adapter-bitcoin
    type: requires
  - id: chain-adapter-evm
    type: requires
  - id: provider-manager
    type: requires
  - id: storage-service
    type: requires
  - id: audit-service
    type: requires
owner: "Core Team"
tags:
  - go
  - ffi
  - core
priority: critical
created: "2025-02-01"
updated: "2026-03-01"
---

# Go Core Library

The core wallet logic implemented in Go, compiled as a C shared library (`.dylib`/`.dll`/`.so`) and called from Rust via FFI.

## Architecture

- `internal/lib/exports.go` - 100+ FFI export functions
- `internal/app/` - Application sessions, wallet sessions, configuration
- `internal/services/` - Core business logic services
- `src/chainadapter/` - Cross-chain transaction adapters

## Build

```bash
make build-lib          # Current platform
make build-lib-macos    # macOS universal (arm64 + x86_64)
make build-lib-windows  # Windows DLL
make build-lib-linux    # Linux SO
```

## Testing

85/85 tests passing across Bitcoin, Ethereum, and security modules.
