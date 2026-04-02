---
id: "TASK-007"
title: "Upgrade TLS cipher suites to TLS 1.3 only"
type: improvement
status: done
priority: high
assignee: "@david"
reporter: "@david"
sprint: "sprint-2026-w13"
epic: "EPIC-001"
estimate: 5
labels:
  - security
  - backend
component: "api-gateway"
created: "2026-03-20"
updated: "2026-03-28"
resolved: "2026-03-28"
---

# TASK-007: Upgrade TLS cipher suites

根據 TASK-006 安全稽核結果，停用 TLS 1.0/1.1，強制 TLS 1.3。
