---
id: "audit-service"
name: "Audit Service"
layer: core
status: completed
progress: 100
dependencies:
  - id: storage-service
    type: uses
    description: "Writes audit logs to USB"
owner: "Core Team"
tags:
  - security
  - logging
priority: medium
created: "2025-06-01"
updated: "2026-01-10"
---

# Audit Service

NDJSON-format audit logging for all wallet operations. Stored on USB alongside wallet data.

## Logged Events

- Wallet create / import / delete
- Wallet lock / unlock attempts (success and failure)
- Transaction signing
- Address derivation
- Provider config changes
- Backup export / import

## Log Format

```json
{"timestamp":"2026-03-18T10:30:00Z","event":"wallet.unlock","wallet_id":"uuid","success":true}
{"timestamp":"2026-03-18T10:31:00Z","event":"tx.sign","wallet_id":"uuid","chain":"ethereum","tx_hash":"0x..."}
```
