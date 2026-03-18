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

  // Common
  'common.noData': '無資料',
  'common.loading': '載入中...',
  'common.error': '錯誤',
  'common.back': '返回',
  'common.language': '語言',
  'common.cancel': '取消',
  'common.logout': '登出',
};
