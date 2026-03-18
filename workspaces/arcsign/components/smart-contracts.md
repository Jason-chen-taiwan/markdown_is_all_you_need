---
id: "smart-contracts"
name: "Smart Contracts (ArcSignPro NFT)"
layer: external
status: completed
progress: 100
dependencies: []
owner: "Contract Team"
tags:
  - nft
  - solidity
  - bsc
  - membership
priority: high
created: "2025-07-01"
updated: "2026-01-06"
---

# Smart Contracts

ERC721 NFT-based membership system deployed on BNB Chain (BSC) mainnet.

## Deployment (BSC Mainnet)

- **Contract**: `0x02EA7B4870Aa0553EF357Af6475727f1E01c7b2F`
- **USDT**: `0x55d398326f99059fF775485246999027B3197955`
- **Treasury**: `0x2e26cbd533ac3e98d3b650c7f89406ebb6f2f634`
- **Deployed**: 2026-01-06

## Contracts

### ArcSignPro.sol

- **Standard**: ERC721 + ERC721Enumerable + Ownable + ReentrancyGuard
- **Pricing**: 30 USDT per year
- **Features**:
  - Device binding (NFT binds to hardware deviceId)
  - Transferable on secondary markets
  - Renewal (extends from current expiry if active, from now if expired)
  - Gift renewal (anyone can pay for renewal)
  - IERC4906 batch metadata update support

### Membership Tiers

- **Free**: 1 wallet
- **Pro (1 NFT)**: 1 + (1 x 3) = 4 wallets
- **Pro (n NFTs)**: 1 + (n x 3) wallets

## Tests

- `ArcSignPro.test.js` - Core functionality
- `ArcSignPro.security.test.js` - Security tests
- `ArcSignProTestnet.test.js` - Testnet tests
