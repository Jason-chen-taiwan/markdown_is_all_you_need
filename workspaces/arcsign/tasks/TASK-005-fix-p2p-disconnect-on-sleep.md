---
id: "TASK-005"
title: "Fix P2P disconnection on sleep/wake"
type: bug
status: done
priority: high
assignee: "@carol"
reporter: "@alice"
sprint: "sprint-2026-w13"
epic: "EPIC-002"
estimate: 3
labels:
  - p2p
  - network
component: "p2p-mesh"
created: "2026-03-17"
updated: "2026-03-24"
resolved: "2026-03-24"
---

# TASK-005: Fix P2P disconnection on sleep/wake

裝置從睡眠喚醒後，P2P mesh 節點無法自動重連。

## 根因

`PeerManager` 的 heartbeat 計時器在系統睡眠時被暫停，喚醒後 timestamp diff 超過 timeout 閾值直接斷線。

## 修正

重置 heartbeat timestamp 於 `visibilitychange` 事件。
