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
  'nav.board': 'Board',
  'nav.backlog': 'Backlog',
  'nav.epics': 'Epics',
  'nav.sprints': 'Sprints',
  'nav.sprintPlanning': 'Sprint Planning',
  'nav.search': 'Search',
  'nav.workflows': 'Workflows',
  'nav.aiTriage': 'AI Triage',
  'nav.activity': 'Activity',
  'nav.members': 'Members',
  'nav.export': 'Export',
  'nav.dependencies': 'Dependencies',

  // Task types
  'task.type.task': 'Task',
  'task.type.bug': 'Bug',
  'task.type.story': 'Story',
  'task.type.subtask': 'Subtask',
  'task.type.improvement': 'Improvement',

  // Task status
  'task.status.backlog': 'Backlog',
  'task.status.todo': 'To Do',
  'task.status.in-progress': 'In Progress',
  'task.status.review': 'In Review',
  'task.status.done': 'Done',
  'task.status.cancelled': 'Cancelled',

  // Priority
  'priority.critical': 'Critical',
  'priority.high': 'High',
  'priority.medium': 'Medium',
  'priority.low': 'Low',

  // Board
  'board.title': 'Board',
  'board.noWorkflow': 'No workflow defined',
  'board.addTask': 'Add task',
  'board.filter.sprint': 'All sprints',
  'board.filter.priority': 'All priorities',
  'board.filter.type': 'All types',
  'board.filter.assignee': 'Assignee...',
  'board.filter.clear': 'Clear filters',

  // Task detail
  'task.backToBoard': 'Back to Board',
  'task.delete': 'Delete task',
  'task.deleting': 'Deleting...',
  'task.noDescription': 'No description yet',
  'task.comments': 'Comments',
  'task.noComments': 'No comments yet',
  'task.commentAuthor': 'Your name (e.g. alice)',
  'task.commentBody': 'Comment... (Markdown supported, ⌘+Enter to submit)',
  'task.commentSubmit': 'Add comment',
  'task.commentSubmitting': 'Submitting...',
  'task.fieldStatus': 'Status',
  'task.fieldPriority': 'Priority',
  'task.fieldType': 'Type',
  'task.fieldAssignee': 'Assignee',
  'task.fieldReporter': 'Reporter',
  'task.fieldSprint': 'Sprint',
  'task.fieldEpic': 'Epic',
  'task.fieldComponent': 'Component',
  'task.fieldEstimate': 'Points',
  'task.fieldLabels': 'Labels',
  'task.fieldBlockedBy': 'Blocked by',
  'task.fieldDueDate': 'Due date',
  'task.fieldCreated': 'Created',
  'task.fieldUpdated': 'Updated',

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
