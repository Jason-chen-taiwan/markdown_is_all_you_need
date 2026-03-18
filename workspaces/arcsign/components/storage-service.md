---
id: "storage-service"
name: "Storage Service"
layer: core
status: completed
progress: 100
dependencies: []
owner: "Core Team"
tags:
  - storage
  - usb
  - security
priority: critical
created: "2025-02-01"
updated: "2026-01-10"
---

# Storage Service

USB-only file I/O for wallet data persistence. Ensures private keys never touch the computer's hard drive.

## Features

- USB device detection and path validation
- Atomic file writes (write to temp, then rename) for crash safety
- File-based wallet storage with directory structure
- Encrypted wallet files on USB

## Storage Structure (on USB)

```
/ArcSign/
├── wallets/
│   ├── wallet-uuid-1/
│   │   ├── wallet.dat       (encrypted BIP39 seed)
│   │   ├── addresses.dat    (derived addresses cache)
│   │   └── config.json      (wallet metadata)
│   └── wallet-uuid-2/
├── provider-config.json     (encrypted API keys)
└── audit.log               (NDJSON operation log)
```
