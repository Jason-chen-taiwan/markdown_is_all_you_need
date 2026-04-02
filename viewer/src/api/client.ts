import { useAuthStore } from '@/stores/authStore';

const API_BASE = '/api';

function getAuthHeaders(): HeadersInit {
  const token = useAuthStore.getState().token;
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
}

async function fetchJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

async function putJSON<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

async function postJSON<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

async function deleteJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

// Types matching server
export interface Layer {
  id: string;
  name: string;
  order: number;
  color: string;
}

export interface Project {
  name: string;
  version?: string;
  description?: string;
  owner?: string;
  layers: Layer[];
  tags?: string[];
  body: string;
}

export interface Dependency {
  id: string;
  type: 'requires' | 'uses' | 'optional';
  description?: string;
}

export type ComponentStatus = 'planned' | 'in-development' | 'completed' | 'deprecated';

export interface Component {
  id: string;
  name: string;
  layer: string;
  status: ComponentStatus;
  progress?: number;
  dependencies?: Dependency[];
  owner?: string;
  tags?: string[];
  priority?: string;
  created?: string;
  updated?: string;
}

export interface ComponentDetail extends Component {
  body: string;
  filePath: string;
}

export type BugStatus = 'open' | 'investigating' | 'in-progress' | 'resolved' | 'closed' | 'wont-fix';
export type BugSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface Bug {
  id: string;
  title: string;
  component: string;
  affected_components?: string[];
  status: BugStatus;
  severity: BugSeverity;
  priority?: string;
  reporter?: string;
  assignee?: string;
  tags?: string[];
  created?: string;
  updated?: string;
}

export interface BugDetail extends Bug {
  body: string;
  filePath: string;
}

export interface ProjectStats {
  totalComponents: number;
  componentsByStatus: Record<string, number>;
  componentsByLayer: Record<string, number>;
  totalBugs: number;
  bugsByStatus: Record<string, number>;
  bugsBySeverity: Record<string, number>;
  overallProgress: number;
  totalTasks: number;
  tasksByStatus: Record<string, number>;
  tasksByType: Record<string, number>;
  tasksByPriority: Record<string, number>;
}

// Task types
export type TaskType = 'task' | 'bug' | 'story' | 'subtask' | 'improvement';
export type TaskStatus = 'backlog' | 'todo' | 'in-progress' | 'review' | 'done' | 'cancelled';
export type Priority = 'critical' | 'high' | 'medium' | 'low';

export interface Comment {
  author: string;
  timestamp: string;
  body: string;
}

export interface Task {
  id: string;
  title: string;
  type: TaskType;
  status: TaskStatus;
  priority: Priority;
  epic?: string;
  parent?: string | null;
  severity?: string;
  assignee?: string;
  reporter?: string;
  sprint?: string;
  estimate?: number;
  labels?: string[];
  component?: string;
  blocked_by?: string[];
  blocks?: string[];
  due_date?: string;
  pr_url?: string;
  created?: string;
  updated?: string;
  resolved?: string | null;
}

export interface TaskDetail extends Task {
  body: string;
  filePath: string;
  comments: Comment[];
}

export interface Epic {
  id: string;
  title: string;
  status: 'not-started' | 'in-progress' | 'done';
  owner?: string;
  target_date?: string;
  labels?: string[];
  created?: string;
  updated?: string;
  totalTasks?: number;
  doneTasks?: number;
}

export interface EpicDetail extends Epic {
  body: string;
  filePath: string;
}

export interface Sprint {
  id: string;
  name: string;
  status: 'planning' | 'active' | 'completed' | 'cancelled';
  start_date?: string;
  end_date?: string;
  goal?: string;
  velocity_planned?: number;
  velocity_completed?: number;
  created?: string;
  totalTasks?: number;
  doneTasks?: number;
  totalPoints?: number;
  donePoints?: number;
}

export interface SprintDetail extends Sprint {
  body: string;
  filePath: string;
}

export interface WorkflowState {
  id: string;
  name: string;
  category: 'todo' | 'in-progress' | 'done';
}

export interface WorkflowTransition {
  from: string;
  to: string[];
}

export interface WorkflowDef {
  id: string;
  name: string;
  applies_to: TaskType[];
  states: WorkflowState[];
  transitions: WorkflowTransition[];
}

export interface TaskFilters {
  status?: string;
  type?: string;
  assignee?: string;
  sprint?: string;
  epic?: string;
  component?: string;
  priority?: string;
  labels?: string;
}

export interface AiAnalysisResult {
  risks: string[];
  suggestedPriority: string;
  priorityReason: string;
  subtasks: Array<{ title: string; type: string; estimate?: number }>;
  notes: string;
}

export interface AiTriageResult {
  id: string;
  suggestedPriority: string;
  suggestedSprint: string | null;
  estimateHint: number;
  notes: string;
}

export interface SearchResult {
  id: string;
  title: string;
  type: 'task' | 'epic' | 'sprint' | 'component' | 'bug';
  status?: string;
  excerpt?: string;
}

export interface CreateTaskInput {
  title: string;
  type?: string;
  priority?: string;
  assignee?: string;
  sprint?: string;
  epic?: string;
  component?: string;
  labels?: string[];
  description?: string;
}

export interface HealthCheck {
  status: string;
  storage: string;
  workspace?: string;
}

export type ActivityAction = 'created' | 'updated' | 'deleted' | 'commented' | 'status_changed';
export type ActivityEntityType = 'task' | 'epic' | 'sprint' | 'component' | 'bug';

export interface ActivityEvent {
  id: string;
  action: ActivityAction;
  entityType: ActivityEntityType;
  entityId: string;
  entityTitle: string;
  actor?: string;
  detail?: string;
  timestamp: string;
}

// SaaS types
export interface SaasProject {
  id: string;
  orgId: string;
  name: string;
  repoUrl: string | null;
  repoProvider: string | null;
  branch: string | null;
  mdtracePath: string | null;
  lastSyncedAt: string | null;
  createdAt: string;
  componentCount?: number;
  bugCount?: number;
}

// API functions — workspace-scoped (works in both local + SaaS modes)
export const api = {
  getHealth: () => fetchJSON<HealthCheck>('/health'),
  getProject: () => fetchJSON<Project>('/project'),
  getStats: () => fetchJSON<ProjectStats>('/project/stats'),
  getComponents: () => fetchJSON<Component[]>('/components'),
  getComponent: (id: string) => fetchJSON<ComponentDetail>(`/components/${id}`),
  updateComponent: (id: string, data: Record<string, unknown>) =>
    putJSON<ComponentDetail>(`/components/${id}`, data),
  getBugs: () => fetchJSON<Bug[]>('/bugs'),
  getBug: (id: string) => fetchJSON<BugDetail>(`/bugs/${id}`),
  updateBug: (id: string, data: Record<string, unknown>) =>
    putJSON<BugDetail>(`/bugs/${id}`, data),

  // Tasks
  getTaskLabels: () => fetchJSON<string[]>('/tasks/labels'),
  getTasks: (filters?: TaskFilters) => {
    const params = filters ? '?' + new URLSearchParams(filters as Record<string, string>).toString() : '';
    return fetchJSON<Task[]>(`/tasks${params}`);
  },
  getTask: (id: string) => fetchJSON<TaskDetail>(`/tasks/${id}`),
  createTask: (data: CreateTaskInput) => postJSON<TaskDetail>('/tasks', data as unknown as Record<string, unknown>),
  updateTask: (id: string, data: Record<string, unknown>) => putJSON<TaskDetail>(`/tasks/${id}`, data),
  deleteTask: (id: string) => deleteJSON<{ ok: boolean }>(`/tasks/${id}`),
  addComment: (id: string, author: string, body: string) =>
    postJSON<TaskDetail>(`/tasks/${id}/comments`, { author, body }),

  // Epics
  getEpics: () => fetchJSON<Epic[]>('/epics'),
  getEpic: (id: string) => fetchJSON<EpicDetail>(`/epics/${id}`),
  createEpic: (data: Record<string, unknown>) => postJSON<EpicDetail>('/epics', data),
  updateEpic: (id: string, data: Record<string, unknown>) => putJSON<EpicDetail>(`/epics/${id}`, data),

  // Sprints
  getSprints: () => fetchJSON<Sprint[]>('/sprints'),
  getSprint: (id: string) => fetchJSON<SprintDetail>(`/sprints/${id}`),
  createSprint: (data: Record<string, unknown>) => postJSON<SprintDetail>('/sprints', data),
  updateSprint: (id: string, data: Record<string, unknown>) => putJSON<SprintDetail>(`/sprints/${id}`, data),

  // Workflows
  getWorkflows: () => fetchJSON<WorkflowDef[]>('/workflows'),

  // AI
  aiTriage: (taskIds?: string[]) =>
    postJSON<{ results: AiTriageResult[] }>('/ai/triage', taskIds ? { taskIds } : {}),
  aiSprintPlan: (sprintId: string, goal?: string) =>
    postJSON<{ recommended: string[]; totalEstimate: number; reasoning: string }>(
      '/ai/sprint-plan', { sprintId, goal }
    ),

  // Activity
  getActivity: (limit = 50) => fetchJSON<ActivityEvent[]>(`/activity?limit=${limit}`),

  // Search
  search: (q: string, types?: string[]) => {
    const params = new URLSearchParams({ q });
    if (types?.length) params.set('type', types.join(','));
    return fetchJSON<SearchResult[]>(`/search?${params}`);
  },
};

// API functions — SaaS only (auth required)
export const saasApi = {
  // Auth
  exchangeCode: (code: string) =>
    postJSON<{ token: string; user: { id: string; name: string; email: string; avatarUrl: string }; githubToken: string }>(
      '/../auth/github/callback',
      { code }
    ),
  getMe: () =>
    fetchJSON<{
      user: { id: string; name: string; email: string; avatarUrl: string };
      organizations: Array<{ id: string; name: string; slug: string; plan: string; role: string }>;
    }>('/me'),

  // Projects CRUD
  getProjects: () => fetchJSON<SaasProject[]>('/projects'),
  createProject: (data: { orgId: string; name: string; repoUrl?: string; repoProvider?: string; branch?: string }) =>
    postJSON<SaasProject>('/projects', data as Record<string, unknown>),
  getProject: (id: string) => fetchJSON<SaasProject & { componentCount: number; bugCount: number }>(`/projects/${id}`),
  deleteProject: (id: string) => deleteJSON<{ ok: boolean }>(`/projects/${id}`),
  syncProject: (id: string) => postJSON<{ ok: boolean }>(`/projects/${id}/sync`, {}),
};

// WebSocket for live reload
export function createWebSocket(onRefresh: () => void): WebSocket | null {
  try {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'refresh') {
          onRefresh();
        }
      } catch {
        // ignore parse errors
      }
    };

    ws.onclose = () => {
      // Reconnect after 3 seconds
      setTimeout(() => createWebSocket(onRefresh), 3000);
    };

    return ws;
  } catch {
    return null;
  }
}
