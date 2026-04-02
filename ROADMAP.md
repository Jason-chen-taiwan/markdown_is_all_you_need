# MD Trace — 開發路線圖

> 最後更新：2026-04-02
> 目前版本：`efd3e9d`（已完成 Phase A–R）

---

## 已完成功能總覽

| 模組 | 功能 |
|------|------|
| **Server** | Task/Epic/Sprint/Workflow/Comment Zod schema、async StorageAdapter、FilesystemStorage CRUD、Markdown frontmatter 解析、Comment thread、Activity ring buffer、WebSocket broadcast、全文搜尋、AI triage API、file watcher |
| **看板** | @dnd-kit 拖放、workflow 轉換驗證、Toast 通知、BoardFilters |
| **Task** | 詳情頁 inline 編輯、comment thread、AI 分析面板、Label selector、被阻擋顯示、PR 連結 |
| **Backlog** | 可排序表格、多選批次操作（狀態/優先級/Sprint）、截止日期逾期警示 |
| **Epic** | 列表/詳情、child task 進度條、新增任務按鈕 |
| **Sprint** | 列表/詳情、Burndown chart、速度比較列、狀態分解 stacked bar、Sprint Planning 雙欄拖放 |
| **Dashboard** | MetricCard、任務狀態圓餅、Bug 嚴重度圓餅、SprintVelocityChart、WorkloadChart、CycleTimeChart、ActivityFeed |
| **成員頁** | HSL avatar、任務統計、堆疊進度條、task table |
| **依賴關係圖** | SVG topological layout、bezier edges、arrowhead marker、zoom/pan |
| **活動串流** | WebSocket 即時更新、relative timestamp |
| **AI Triage** | Backlog 批次建議優先級/估點/Sprint |
| **搜尋** | 跨所有實體 debounced 全文搜尋、高亮匹配 |
| **匯出** | Tasks CSV/Markdown、Epics CSV、Sprints CSV |
| **鍵盤快捷鍵** | `C`=快速建立、`?`=說明、`G+x` chord 導覽 |
| **標籤系統** | HSL 顏色、autocomplete 下拉、BacklogPage/BoardFilters 篩選 |
| **i18n** | zh-TW 優先，en 同步 |

---

## 待開發項目

### Phase S：多工作區 / 多專案支援

**背景**：目前 server 啟動時只掛載單一 `workspaces/<name>/` 目錄，無法在 UI 切換專案。

| 項目 | 說明 |
|------|------|
| S1 | `GET /api/workspaces` — 列出 `workspaces/` 下所有目錄 |
| S2 | `POST /api/workspaces` — 建立新工作區（初始化目錄結構 + `project.md`） |
| S3 | URL prefix 改為 `/api/:workspace/tasks` 等，讓每個工作區獨立路由 |
| S4 | Viewer：工作區選擇器（Header dropdown）、切換時重載資料 |
| S5 | `useWorkspaceStore` — 儲存 active workspace，所有 API call 帶 workspace prefix |

---

### Phase T：PostgreSQL 多租戶模式

**背景**：`PostgresStorage` 骨架已存在但未完整實作，目前 `FilesystemStorage` 是唯一完整後端。

| 項目 | 說明 |
|------|------|
| T1 | 補齊 `PostgresStorage` 的所有 `StorageAdapter` 方法（getTasks、createTask、addComment 等） |
| T2 | Drizzle migration：`tasks`、`epics`、`sprints`、`workflows`、`comments`、`activity` 表 |
| T3 | 多租戶：`organization_id` 欄位 + Row-Level Security |
| T4 | GitHub OAuth 登入流程完整化（目前 `LoginPage` 是 stub） |
| T5 | JWT session 驗證 middleware 完整串接（`/api` 路由需驗證） |
| T6 | 環境變數 `STORAGE=postgres` 切換後端 |

---

### Phase U：GitHub 整合

**背景**：Task 已有 `pr_url` 欄位，但與 GitHub 的雙向同步尚未實作。

| 項目 | 說明 |
|------|------|
| U1 | Webhook 接收 `pull_request` 事件：自動建立/更新 Task，填入 `pr_url`、`status` |
| U2 | PR 狀態同步：`opened`→`in-progress`、`merged`→`done`、`closed`→`cancelled` |
| U3 | Git commit message 解析：`Fixes TASK-001` 自動關聯 |
| U4 | `gitSync.ts`（已建立骨架）：定期 `git pull` + 重新掃描 markdown |
| U5 | Task 詳情頁：PR 狀態徽章（open/merged/closed）、CI 狀態（green/red） |
| U6 | Branch 命名建議：建立 Task 時顯示 `git checkout -b task/TASK-001-...` |

---

### Phase V：Workflow Automation（自動化規則）

**背景**：目前 workflow 只做靜態轉換驗證，無自動觸發。

| 項目 | 說明 |
|------|------|
| V1 | Workflow 規則引擎：`on: pr_merged → set status: done` |
| V2 | Server side 在 `updateTask` 後評估並執行自動轉換 |
| V3 | `workflow.md` 擴充語法：`auto_transitions` 區塊 |
| V4 | Viewer：WorkflowPage 顯示自動規則 |
| V5 | Task 詳情頁：顯示「此任務可自動轉換至 X」提示 |

---

### Phase W：進階報表

**背景**：Dashboard 有基礎圖表，但缺少工程管理決策所需的進階指標。

| 項目 | 說明 |
|------|------|
| W1 | **累積流量圖（CFD）**：X=時間、Y=各狀態任務數堆疊面積圖，用 recharts AreaChart |
| W2 | **Lead time 分佈**：從 `created` 到 `done` 的天數分佈，用 recharts BarChart histogram |
| W3 | **Sprint 回顧頁**：自動統計完成率、中途取消數、速度趨勢、top 貢獻者 |
| W4 | **Epic 燃盡圖**：EpicDetailPage 加入跨 Sprint 的點數消耗折線圖 |
| W5 | **報表匯出**：PDF 或圖片下載（`html2canvas` 或 Puppeteer） |

---

### Phase X：Task 進階功能

| 項目 | 說明 |
|------|------|
| X1 | **子任務**：`parent` 欄位已有，Task 詳情頁顯示 subtask 列表並可從中建立 |
| X2 | **Task template**：建立任務時選擇範本（Bug report / Story / Tech debt），pre-fill 欄位 |
| X3 | **@mention 通知**：Comment 中偵測 `@username`，記錄到 Activity |
| X4 | **Task 時間軸**：Task 詳情頁顯示 status 變更歷史（需 Activity 補完整記錄） |
| X5 | **Bulk import**：CSV 匯入建立多筆 Task |
| X6 | **Task 複製**：「複製此任務」按鈕，clone frontmatter（不含 comments） |
| X7 | **估點 poker**：Sprint Planning 頁增加線上估點工具（WebSocket 同步） |

---

### Phase Y：UI / UX 優化

| 項目 | 說明 |
|------|------|
| Y1 | **看板卡片 inline 編輯**：雙擊卡片標題直接編輯，Enter 儲存 |
| Y2 | **Dark/Light mode 切換**：目前固定 dark，加入 `settingsStore.theme` 切換 |
| Y3 | **Sidebar 摺疊**：收合為 icon-only 模式，擴大內容區 |
| Y4 | **虛擬捲動**：BacklogPage 超過 500 筆時啟用 `@tanstack/react-virtual` |
| Y5 | **手機響應式**：目前 layout 未考慮小螢幕，加入 breakpoint 適配 |
| Y6 | **拖放排序 Backlog**：在 BacklogPage 支援拖放重排優先順序（寫入 `order` 欄位） |
| Y7 | **命令面板**：`⌘K` 搜尋框升級為完整命令面板（支援指令如 `/status done`） |

---

### Phase Z：SaaS 基礎設施

**背景**：目前是單人本地工具，要商業化需要以下基礎。

| 項目 | 說明 |
|------|------|
| Z1 | **付費方案**：Stripe webhook 處理訂閱、seat limit |
| Z2 | **使用者管理**：邀請成員、角色（admin/member/viewer） |
| Z3 | **審計日誌**：所有 mutation 寫入不可變 audit log（Postgres append-only 表） |
| Z4 | **資料備份**：定時備份 markdown 工作區到 S3/R2 |
| Z5 | **SSO**：SAML / OIDC 企業登入 |
| Z6 | **API token**：讓 CI/CD pipeline 透過 token 呼叫 `/api/tasks` |
| Z7 | **Webhook 發送**：Task 狀態變更時發送 webhook 到外部服務（Slack、Discord） |

---

## 優先順序建議

```
立即可做（單人開發，本地模式下最有價值）
  U4  gitSync 完整化
  X1  子任務
  V1  Workflow 自動化規則
  W1  CFD 累積流量圖
  Y1  看板卡片 inline 編輯
  Y7  命令面板升級

中期（需要 PostgreSQL 後端）
  T1-T6  PostgreSQL 多租戶
  S1-S5  多工作區
  Z6     API token

長期（商業化）
  U1-U6  GitHub 完整整合
  Z1-Z7  SaaS 基礎設施
```

---

## 技術債

| 項目 | 說明 |
|------|------|
| TD1 | `CycleTimeChart` 週期時間計算過於粗略，目前用 `created→resolved`；應改為追蹤每個 status transition 的時間戳 |
| TD2 | `FilesystemStorage` 的 ID 生成（掃描檔名取最大數）在高並發下有 race condition |
| TD3 | 搜尋目前是 O(n) 線性掃描，超過 1000 筆需改為 inverted index |
| TD4 | `PostgresStorage` 方法大多回傳 `null` placeholder，需補齊 |
| TD5 | Viewer 無 error boundary，API 錯誤時整個頁面崩潰 |
| TD6 | AI API 目前是 mock（回傳假資料），需接真實 Claude API |
| TD7 | `activity.ts` ring buffer 是 in-memory，重啟後清空；需持久化 |

---

## 架構決策記錄（ADR）

### ADR-001：Markdown-first 儲存
- **決策**：每個 Task/Epic/Sprint 都是獨立 `.md` 檔，frontmatter 為結構化資料，body 為自由文字
- **理由**：git-native、AI-readable、無供應商鎖定、離線可用
- **取捨**：複雜查詢效能差（O(n) scan），多人同時寫入有衝突風險

### ADR-002：雙後端 (FilesystemStorage + PostgresStorage)
- **決策**：`StorageAdapter` interface 讓兩個後端可互換
- **理由**：本地模式零依賴啟動（filesystem），生產模式用 PostgreSQL 支援多租戶
- **取捨**：維護兩份實作成本

### ADR-003：Workflow 轉換驗證在 Client 端
- **決策**：看板拖放時在 viewer 端驗證，Server 端不做二次驗證
- **理由**：降低 round-trip latency，UX 更流暢
- **取捨**：Server-side 缺乏強制保護，直接 PUT `/api/tasks/:id` 可繞過
- **後續**：Phase V 時在 server 的 `updateTask` 加 transition validation
