import { create } from 'zustand';
import { api, type Sprint, type SprintDetail } from '@/api/client';

interface SprintState {
  sprints: Sprint[];
  isLoading: boolean;
  error: string | null;

  fetchSprints: () => Promise<void>;
  createSprint: (data: Record<string, unknown>) => Promise<SprintDetail>;
  updateSprint: (id: string, updates: Record<string, unknown>) => Promise<void>;
}

export const useSprintStore = create<SprintState>()((set) => ({
  sprints: [],
  isLoading: false,
  error: null,

  fetchSprints: async () => {
    set({ isLoading: true, error: null });
    try {
      const sprints = await api.getSprints();
      set({ sprints, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  createSprint: async (data) => {
    const sprint = await api.createSprint(data);
    set((s) => ({ sprints: [...s.sprints, sprint] }));
    return sprint;
  },

  updateSprint: async (id, updates) => {
    const updated = await api.updateSprint(id, updates);
    set((s) => ({
      sprints: s.sprints.map((sp) => (sp.id === id ? { ...sp, ...updated } : sp)),
    }));
  },
}));

export const useActiveSprint = () =>
  useSprintStore((s) => s.sprints.find((sp) => sp.status === 'active') ?? null);
