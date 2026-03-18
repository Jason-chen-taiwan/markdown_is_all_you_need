---
id: "react-dashboard"
name: "React Dashboard"
layer: frontend
status: completed
progress: 95
dependencies:
  - id: tauri-shell
    type: requires
    description: "Invokes Tauri commands for all backend operations"
owner: "Frontend Team"
tags:
  - ui
  - react
  - wallet
priority: high
created: "2025-04-01"
updated: "2026-03-16"
---

# React Dashboard

The main user interface of ArcSign v2, built as a Tauri desktop application with React 18 + TypeScript. 47 real components, test coverage 70%+.

## Key Pages

- **Wallet Management** - Create, import, list, rename, delete wallets
- **Asset Overview** - Real-time token balances across 22 chains
- **Send Transactions** - Build, sign, broadcast transactions
- **Token Swap** - DEX aggregation (KyberSwap, OpenOcean, 1Inch)
- **Liquid Staking** - ETH/BNB staking with real-time APY (Lido, Ankr, EtherFi)
- **NFT Gallery** - Cross-chain NFT display (ERC721/ERC1155, 6 chains)
- **DeFi Positions** - Staked token balances with live APY
- **Token Approvals** - View & revoke ERC-20 approvals (batch for Pro)
- **WalletConnect** - Connect to external dApps
- **Address Book** - Encrypted contact management
- **Transaction Labels** - Encrypted transaction annotations
- **Settings** - Language, security, backup/restore

## Tech Stack

- React 18.2 + TypeScript 5.3
- Vite 5.0 (build tool)
- TailwindCSS (styling)
- Zustand (state management)
- React Hook Form + Zod (forms)
- react-window (virtual scrolling for 100+ address lists)

## Recent Activity

- 2026-03-16: Test coverage reached 70%+ (Zustand stores + hooks)
- 2026-03-08: Transaction labels feature (encrypted CRUD)
- 2026-02-28: Address book feature (encrypted contacts)
- 2026-02-24: Token Approvals, NFT Gallery, DeFi positions
