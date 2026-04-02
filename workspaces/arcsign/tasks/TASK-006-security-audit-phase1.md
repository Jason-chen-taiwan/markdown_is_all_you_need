---
id: "TASK-006"
title: "Security audit phase 1 — auth & key storage"
type: task
status: done
priority: critical
assignee: "@david"
reporter: "@carol"
sprint: "sprint-2026-w13"
epic: "EPIC-001"
estimate: 8
labels:
  - security
  - auth
component: "wallet-service"
created: "2026-03-17"
updated: "2026-03-29"
resolved: "2026-03-29"
---

# TASK-006: Security audit phase 1

稽核範圍：認證流程、私鑰儲存、API 端點存取控制。

## 發現

- 私鑰以明文存入 localStorage（高風險）
- JWT secret 硬編碼在原始碼（嚴重）
- 缺少 CSRF 保護

## 後續任務

見 TASK-007, EPIC-001。
