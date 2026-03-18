---
id: "BUG-001"
title: "Provider fallback not triggering on Alchemy 503"
component: provider-manager
affected_components:
  - chain-adapter-evm
  - react-dashboard
status: open
severity: medium
priority: high
reporter: "QA Team"
assignee: "Backend Team"
tags:
  - rpc
  - reliability
created: "2026-03-15"
updated: "2026-03-17"
---

# BUG-001: Provider fallback not triggering on Alchemy 503

## Description

When Alchemy returns HTTP 503 (Service Unavailable), the provider manager does not trigger automatic fallback to public RPC endpoints. Users see a generic error instead of seamless failover.

## Steps to Reproduce

1. Configure Alchemy as primary provider for Ethereum
2. Simulate Alchemy 503 response (or wait for actual downtime)
3. Attempt to fetch token balances
4. Observe: error is propagated to UI instead of falling back to public RPC

## Expected Behavior

Provider manager should detect 503 and automatically retry with the next configured provider (public RPC fallback).

## Actual Behavior

Error is returned directly: `"Provider error: Service Unavailable"`. No fallback attempted.

## Root Cause Analysis

The retry logic in `provider/registry.go` only handles connection timeouts, not HTTP-level errors. The 503 status is treated as a successful HTTP response with an error body.

## Fix Proposal

- Add HTTP status code checking in the provider adapter layer
- Treat 5xx responses as provider failures that trigger fallback
- Add configurable retry count and backoff strategy
