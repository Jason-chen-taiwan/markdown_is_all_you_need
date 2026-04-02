---
id: "default"
name: "Default Workflow"
applies_to:
  - task
  - story
  - improvement
  - subtask
states:
  - id: backlog
    name: "Backlog"
    category: todo
  - id: todo
    name: "待辦"
    category: todo
  - id: in-progress
    name: "進行中"
    category: in-progress
  - id: review
    name: "審查中"
    category: in-progress
  - id: done
    name: "完成"
    category: done
  - id: cancelled
    name: "已取消"
    category: done
transitions:
  - from: backlog
    to:
      - todo
  - from: todo
    to:
      - in-progress
      - backlog
  - from: in-progress
    to:
      - review
      - todo
  - from: review
    to:
      - done
      - in-progress
  - from: done
    to:
      - todo
  - from: cancelled
    to:
      - backlog
---

# Default Workflow

標準 Kanban 工作流程，適用於 task、story、improvement、subtask 類型。

## 狀態說明

- **Backlog**: 已記錄但尚未排入 Sprint
- **待辦**: 已排入 Sprint，尚未開始
- **進行中**: 正在開發
- **審查中**: 等待 Code Review 或測試
- **完成**: 已驗收通過
- **已取消**: 不再需要
