import { create } from 'zustand';
import { api, type Epic, type EpicDetail } from '@/api/client';

interface EpicState {
  epics: Epic[];
  isLoading: boolean;
  error: string | null;

  fetchEpics: () => Promise<void>;
  createEpic: (data: Record<string, unknown>) => Promise<EpicDetail>;
  updateEpic: (id: string, updates: Record<string, unknown>) => Promise<void>;
}

export const useEpicStore = create<EpicState>()((set) => ({
  epics: [],
  isLoading: false,
  error: null,

  fetchEpics: async () => {
    set({ isLoading: true, error: null });
    try {
      const epics = await api.getEpics();
      set({ epics, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  createEpic: async (data) => {
    const epic = await api.createEpic(data);
    set((s) => ({ epics: [...s.epics, epic] }));
    return epic;
  },

  updateEpic: async (id, updates) => {
    const updated = await api.updateEpic(id, updates);
    set((s) => ({
      epics: s.epics.map((e) => (e.id === id ? { ...e, ...updated } : e)),
    }));
  },
}));
