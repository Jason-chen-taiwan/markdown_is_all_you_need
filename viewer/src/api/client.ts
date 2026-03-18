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
}

export interface HealthCheck {
  status: string;
  storage: string;
  workspace?: string;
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
