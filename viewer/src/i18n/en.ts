export const en = {
  // Navigation
  'nav.dashboard': 'Dashboard',
  'nav.architecture': 'Architecture',
  'nav.bugs': 'Bugs',
  'nav.title': 'MD Trace',

  // Dashboard
  'dashboard.title': 'Project Overview',
  'dashboard.totalComponents': 'Total Components',
  'dashboard.overallProgress': 'Overall Progress',
  'dashboard.totalBugs': 'Open Bugs',
  'dashboard.recentUpdates': 'Recent Updates',
  'dashboard.byStatus': 'By Status',
  'dashboard.byLayer': 'By Layer',
  'dashboard.bySeverity': 'By Severity',

  // Status
  'status.planned': 'Planned',
  'status.in-development': 'In Development',
  'status.completed': 'Completed',
  'status.deprecated': 'Deprecated',

  // Bug Status
  'bugStatus.open': 'Open',
  'bugStatus.investigating': 'Investigating',
  'bugStatus.in-progress': 'In Progress',
  'bugStatus.resolved': 'Resolved',
  'bugStatus.closed': 'Closed',
  'bugStatus.wont-fix': "Won't Fix",

  // Severity
  'severity.low': 'Low',
  'severity.medium': 'Medium',
  'severity.high': 'High',
  'severity.critical': 'Critical',

  // Component Detail
  'component.owner': 'Owner',
  'component.layer': 'Layer',
  'component.status': 'Status',
  'component.progress': 'Progress',
  'component.priority': 'Priority',
  'component.tags': 'Tags',
  'component.dependencies': 'Dependencies',
  'component.dependedBy': 'Depended By',
  'component.relatedBugs': 'Related Bugs',
  'component.created': 'Created',
  'component.updated': 'Updated',

  // Bug
  'bug.title': 'Bug Tracking',
  'bug.component': 'Component',
  'bug.severity': 'Severity',
  'bug.status': 'Status',
  'bug.assignee': 'Assignee',
  'bug.reporter': 'Reporter',
  'bug.created': 'Created',
  'bug.updated': 'Updated',

  // Graph
  'graph.title': 'Architecture Graph',
  'graph.filter.all': 'All',
  'graph.filter.status': 'Filter by Status',
  'graph.filter.layer': 'Filter by Layer',
  'graph.fitView': 'Fit View',

  // Login
  'login.subtitle': 'Architecture tracking for modern teams',
  'login.githubLogin': 'Sign in with GitHub',
  'login.authenticating': 'Authenticating...',
  'login.localMode': 'For local mode, run the server without auth.',

  // Projects
  'projects.title': 'Projects',
  'projects.newProject': 'New Project',
  'projects.empty': 'No projects yet',
  'projects.emptyHint': 'Connect a GitHub repo to get started.',
  'projects.components': 'components',
  'projects.confirmDelete': 'Are you sure you want to delete',
  'projects.projectName': 'Project Name',
  'projects.repoUrl': 'Repository URL',
  'projects.repoUrlHint': 'Optional. Connect a GitHub/GitLab repo for auto-sync.',
  'projects.branch': 'Branch',
  'projects.newProjectHint': 'Connect a repo or start from scratch.',
  'projects.nameRequired': 'Project name is required',
  'projects.create': 'Create Project',

  // Nav (additions)
  'nav.projects': 'Projects',
  'nav.analyzer': 'Analyzer',

  // Common
  'common.noData': 'No data',
  'common.loading': 'Loading...',
  'common.error': 'Error',
  'common.back': 'Back',
  'common.language': 'Language',
  'common.cancel': 'Cancel',
  'common.logout': 'Logout',
} as const;

export type TranslationKey = keyof typeof en;
