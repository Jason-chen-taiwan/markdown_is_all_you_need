import type { TranslationKey } from './en';

export const zhTW: Record<TranslationKey, string> = {
  // Navigation
  'nav.dashboard': '總覽',
  'nav.architecture': '架構圖',
  'nav.bugs': 'Bug 追蹤',
  'nav.title': 'MD Trace',

  // Dashboard
  'dashboard.title': '專案總覽',
  'dashboard.totalComponents': '元件總數',
  'dashboard.overallProgress': '整體進度',
  'dashboard.totalBugs': '未解決 Bug',
  'dashboard.recentUpdates': '最近更新',
  'dashboard.byStatus': '依狀態',
  'dashboard.byLayer': '依層級',
  'dashboard.bySeverity': '依嚴重度',

  // Status
  'status.planned': '規劃中',
  'status.in-development': '開發中',
  'status.completed': '已完成',
  'status.deprecated': '已棄用',

  // Bug Status
  'bugStatus.open': '待處理',
  'bugStatus.investigating': '調查中',
  'bugStatus.in-progress': '處理中',
  'bugStatus.resolved': '已解決',
  'bugStatus.closed': '已關閉',
  'bugStatus.wont-fix': '不修復',

  // Severity
  'severity.low': '低',
  'severity.medium': '中',
  'severity.high': '高',
  'severity.critical': '嚴重',

  // Component Detail
  'component.owner': '負責人',
  'component.layer': '層級',
  'component.status': '狀態',
  'component.progress': '進度',
  'component.priority': '優先級',
  'component.tags': '標籤',
  'component.dependencies': '依賴',
  'component.dependedBy': '被依賴',
  'component.relatedBugs': '相關 Bug',
  'component.created': '建立日期',
  'component.updated': '更新日期',

  // Bug
  'bug.title': 'Bug 追蹤',
  'bug.component': '相關元件',
  'bug.severity': '嚴重度',
  'bug.status': '狀態',
  'bug.assignee': '負責人',
  'bug.reporter': '回報者',
  'bug.created': '建立日期',
  'bug.updated': '更新日期',

  // Graph
  'graph.title': '架構圖',
  'graph.filter.all': '全部',
  'graph.filter.status': '依狀態篩選',
  'graph.filter.layer': '依層級篩選',
  'graph.fitView': '自動適配',

  // Login
  'login.subtitle': '現代團隊的架構追蹤工具',
  'login.githubLogin': '使用 GitHub 登入',
  'login.authenticating': '驗證中...',
  'login.localMode': '本地模式不需要登入，直接啟動 server 即可。',

  // Projects
  'projects.title': '專案列表',
  'projects.newProject': '新建專案',
  'projects.empty': '尚無專案',
  'projects.emptyHint': '連接 GitHub repo 開始使用。',
  'projects.components': '個元件',
  'projects.confirmDelete': '確定要刪除',
  'projects.projectName': '專案名稱',
  'projects.repoUrl': 'Repo URL',
  'projects.repoUrlHint': '選填。連接 GitHub/GitLab repo 啟用自動同步。',
  'projects.branch': '分支',
  'projects.newProjectHint': '連接 repo 或從零開始設計。',
  'projects.nameRequired': '請輸入專案名稱',
  'projects.create': '建立專案',

  // Nav (additions)
  'nav.projects': '專案',
  'nav.analyzer': '分析器',
  'nav.board': '看板',
  'nav.backlog': '待辦清單',
  'nav.epics': 'Epics',
  'nav.sprints': 'Sprints',
  'nav.sprintPlanning': 'Sprint 規劃',
  'nav.search': '搜尋',
  'nav.workflows': '工作流程',
  'nav.aiTriage': 'AI Triage',
  'nav.activity': '活動串流',
  'nav.members': '成員',
  'nav.export': '匯出',
  'nav.dependencies': '依賴關係',

  // Task types
  'task.type.task': '任務',
  'task.type.bug': 'Bug',
  'task.type.story': '故事',
  'task.type.subtask': '子任務',
  'task.type.improvement': '改善',

  // Task status
  'task.status.backlog': 'Backlog',
  'task.status.todo': '待辦',
  'task.status.in-progress': '進行中',
  'task.status.review': '審查中',
  'task.status.done': '完成',
  'task.status.cancelled': '已取消',

  // Priority
  'priority.critical': '緊急',
  'priority.high': '高',
  'priority.medium': '中',
  'priority.low': '低',

  // Board
  'board.title': '看板',
  'board.noWorkflow': '尚無工作流程定義',
  'board.addTask': '新增任務',
  'board.filter.sprint': '所有衝刺',
  'board.filter.priority': '所有優先級',
  'board.filter.type': '所有類型',
  'board.filter.assignee': '指派人...',
  'board.filter.clear': '清除篩選',

  // Task detail
  'task.backToBoard': '返回看板',
  'task.delete': '刪除任務',
  'task.deleting': '刪除中...',
  'task.noDescription': '尚無描述內容',
  'task.comments': '留言',
  'task.noComments': '尚無留言',
  'task.commentAuthor': '你的名稱（例：alice）',
  'task.commentBody': '留言內容...（支援 Markdown，⌘+Enter 送出）',
  'task.commentSubmit': '送出留言',
  'task.commentSubmitting': '送出中...',
  'task.fieldStatus': '狀態',
  'task.fieldPriority': '優先級',
  'task.fieldType': '類型',
  'task.fieldAssignee': '負責人',
  'task.fieldReporter': '回報者',
  'task.fieldSprint': '衝刺',
  'task.fieldEpic': 'Epic',
  'task.fieldComponent': '元件',
  'task.fieldEstimate': '點數',
  'task.fieldLabels': '標籤',
  'task.fieldBlockedBy': '被阻擋',
  'task.fieldDueDate': '截止日期',
  'task.fieldCreated': '建立日期',
  'task.fieldUpdated': '更新日期',

  // Common
  'common.noData': '無資料',
  'common.loading': '載入中...',
  'common.error': '錯誤',
  'common.back': '返回',
  'common.language': '語言',
  'common.cancel': '取消',
  'common.logout': '登出',
};
