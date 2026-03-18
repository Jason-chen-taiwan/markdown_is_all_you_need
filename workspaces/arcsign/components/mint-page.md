---
id: "mint-page"
name: "NFT Mint Page"
layer: external
status: completed
progress: 100
dependencies:
  - id: smart-contracts
    type: requires
    description: "Interacts with ArcSignPro NFT contract"
owner: "Frontend Team"
tags:
  - nft
  - web3
  - react
priority: medium
created: "2025-09-01"
updated: "2026-03-12"
---

# NFT Mint Page

Web-based NFT minting interface for purchasing ArcSign Pro membership.

## Tech Stack

- React 19 + Vite
- wagmi + viem (Web3 libraries)
- React Query (data fetching)

## Features

- Connect wallet (MetaMask, WalletConnect)
- Approve USDT spending
- Mint membership NFT
- View minting status and transaction confirmation
- WebSocket integration with Tauri desktop app
