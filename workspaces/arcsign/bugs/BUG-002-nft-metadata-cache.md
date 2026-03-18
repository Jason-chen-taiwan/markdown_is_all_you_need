---
id: "BUG-002"
title: "NFT metadata not refreshing after transfer"
component: react-dashboard
affected_components:
  - smart-contracts
status: investigating
severity: low
priority: medium
reporter: "User Report"
assignee: "Frontend Team"
tags:
  - nft
  - cache
  - ui
created: "2026-03-12"
updated: "2026-03-16"
---

# BUG-002: NFT metadata not refreshing after transfer

## Description

After transferring an NFT membership token, the dashboard still shows the old ownership data until the app is restarted. The NFT gallery and membership settings page display stale information.

## Steps to Reproduce

1. Own an ArcSignPro NFT membership
2. Transfer the NFT to another wallet via external marketplace
3. Return to ArcSign dashboard
4. Observe: membership tier still shows "Pro" even though NFT was transferred away

## Expected Behavior

Membership status should update within 1-2 minutes of the transfer being confirmed on-chain.

## Actual Behavior

Membership data is cached in Zustand store and only refreshed on app restart. No periodic polling or event-based refresh.

## Investigation Notes

- The Zustand `membershipStore` caches the NFT ownership check result
- No TTL or invalidation mechanism exists for this cache
- The smart contract does emit a `Transfer` event, but the app doesn't listen for it
