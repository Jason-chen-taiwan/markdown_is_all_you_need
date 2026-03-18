---
id: "walletconnect"
name: "WalletConnect v2 Integration"
layer: frontend
status: completed
progress: 100
dependencies:
  - id: react-dashboard
    type: requires
    description: "UI components for dApp connection"
  - id: rust-backend
    type: requires
    description: "Message signing via Tauri commands"
owner: "Frontend Team"
tags:
  - web3
  - dapp
  - integration
priority: medium
created: "2025-09-01"
updated: "2026-02-24"
---

# WalletConnect v2 Integration

Connect ArcSign wallet to external dApps (Uniswap, OpenSea, etc.) via WalletConnect v2 protocol.

## Implementation

- **Client**: `/dashboard/src/services/walletconnect/client.ts` - Sign Client initialization
- **Session Manager**: session lifecycle management
- **Request Handler**: request processing pipeline

## Supported Methods

- `personal_sign` - Personal message signing
- `eth_signTypedData_v4` - Typed data signing (EIP-712)
- `eth_sendTransaction` - Transaction approval
- `wallet_addEthereumChain` - Chain switching
- `wallet_switchEthereumChain` - Chain switching

## UI Components

- SessionApprovalDialog (414 lines) - approve/reject dApp connections
- SignRequestDialog - transaction/message signing approval
- SignatureToast - notifications
- PairingModal - QR code pairing workflow
- SessionsManagerModal - active session management
