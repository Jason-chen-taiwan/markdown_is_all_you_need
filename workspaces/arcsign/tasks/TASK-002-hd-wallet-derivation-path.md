---
id: "TASK-002"
title: "Support custom HD wallet derivation paths"
type: story
status: backlog
priority: medium
assignee: "@carol"
reporter: "@alice"
epic: "EPIC-001"
estimate: 8
labels:
  - wallet
  - blockchain
component: "hd-key-service"
created: "2026-03-30"
updated: "2026-03-30"
---

# TASK-002: Support custom HD wallet derivation paths

允許使用者自訂 HD 錢包的衍生路徑 (m/44'/60'/0'/0/0 等)，以支援更多鏈和帳戶索引。

## 驗收條件

- [ ] 支援 BIP44 標準路徑格式
- [ ] UI 可輸入自訂路徑
- [ ] 路徑驗證（格式檢查）
- [ ] 顯示對應的公鑰和地址預覽
