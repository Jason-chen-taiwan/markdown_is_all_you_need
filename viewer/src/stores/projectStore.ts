import { create } from 'zustand';
import { api, type Project, type Component, type Bug, type ProjectStats } from '@/api/client';

interface ProjectState {
  project: Project | null;
  components: Component[];
  bugs: Bug[];
  stats: ProjectStats | null;
  isLoading: boolean;
  error: string | null;

  fetchAll: () => Promise<void>;
  fetchProject: () => Promise<void>;
  fetchComponents: () => Promise<void>;
  fetchBugs: () => Promise<void>;
  fetchStats: () => Promise<void>;
}

export const useProjectStore = create<ProjectState>()((set) => ({
  project: null,
  components: [],
  bugs: [],
  stats: null,
  isLoading: false,
  error: null,

  fetchAll: async () => {
    set({ isLoading: true, error: null });
    try {
      const [project, components, bugs, stats] = await Promise.all([
        api.getProject(),
        api.getComponents(),
        api.getBugs(),
        api.getStats(),
      ]);
      set({ project, components, bugs, stats, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  fetchProject: async () => {
    try {
      const project = await api.getProject();
      set({ project });
    } catch (err) {
      set({ error: (err as Error).message });
    }
  },

  fetchComponents: async () => {
    try {
      const components = await api.getComponents();
      set({ components });
    } catch (err) {
      set({ error: (err as Error).message });
    }
  },

  fetchBugs: async () => {
    try {
      const bugs = await api.getBugs();
      set({ bugs });
    } catch (err) {
      set({ error: (err as Error).message });
    }
  },

  fetchStats: async () => {
    try {
      const stats = await api.getStats();
      set({ stats });
    } catch (err) {
      set({ error: (err as Error).message });
    }
  },
}));

// Computed selectors
export const useComponentsByStatus = (status: string) =>
  useProjectStore((s) => s.components.filter((c) => c.status === status));

export const useComponentsByLayer = (layer: string) =>
  useProjectStore((s) => s.components.filter((c) => c.layer === layer));

export const useBugsByComponent = (componentId: string) =>
  useProjectStore((s) => s.bugs.filter((b) => b.component === componentId));

export const useOpenBugCount = () =>
  useProjectStore((s) =>
    s.bugs.filter((b) => b.status === 'open' || b.status === 'investigating' || b.status === 'in-progress').length
  );
