---
id: TASK-001
title: Implement OAuth token refresh
type: task
status: review
priority: high
assignee: '@alice'
reporter: '@bob'
sprint: sprint-2026-w14
epic: EPIC-001
estimate: 5
labels:
  - backend
  - auth
component: wallet-service
created: '2026-03-28'
updated: '2026-03-31'
---

# TASK-001: Implement OAuth token refresh

OAuth token 需要自動刷新機制，避免使用者在長時間操作後被強制登出。

## 驗收條件

- [ ] Refresh token 安全儲存
- [ ] 在 token 過期前 5 分鐘自動刷新
- [ ] 刷新失敗時回退至重新登入流程

## 技術說明

需修改 `server/src/middleware/auth.ts` 中的 `verifyToken`，加入刷新路徑。

## Comments

### @alice - 2026-03-29 14:30
已開始調查，目前 JWT middleware 沒有 refresh 邏輯。

### @bob - 2026-03-30 09:15
PR #42 已提交，請 review。

### @carol - 2026-03-31 09:19
我也遇到同樣問題，在 middleware 加 refresh 邏輯會比較乾淨。

### @david - 2026-03-31 09:30
已完成 code review，LGTM!
