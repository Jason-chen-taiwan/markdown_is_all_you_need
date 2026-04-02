import { create } from 'zustand';
import { api, type Task, type TaskDetail, type TaskFilters, type CreateTaskInput, type WorkflowDef } from '@/api/client';

interface TaskState {
  tasks: Task[];
  workflows: WorkflowDef[];
  isLoading: boolean;
  error: string | null;
  filters: TaskFilters;

  fetchTasks: (filters?: TaskFilters) => Promise<void>;
  fetchWorkflows: () => Promise<void>;
  createTask: (data: CreateTaskInput) => Promise<TaskDetail>;
  updateTask: (id: string, updates: Record<string, unknown>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  setFilters: (filters: TaskFilters) => void;
  clearFilters: () => void;
}

export const useTaskStore = create<TaskState>()((set, get) => ({
  tasks: [],
  workflows: [],
  isLoading: false,
  error: null,
  filters: {},

  fetchTasks: async (filters?: TaskFilters) => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await api.getTasks(filters ?? get().filters);
      set({ tasks, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  fetchWorkflows: async () => {
    try {
      const workflows = await api.getWorkflows();
      set({ workflows });
    } catch (err) {
      set({ error: (err as Error).message });
    }
  },

  createTask: async (data: CreateTaskInput) => {
    const task = await api.createTask(data);
    // Optimistically add to list
    set((s) => ({ tasks: [...s.tasks, task] }));
    return task;
  },

  updateTask: async (id: string, updates: Record<string, unknown>) => {
    const updated = await api.updateTask(id, updates);
    // Optimistic update
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...updated } : t)),
    }));
  },

  deleteTask: async (id: string) => {
    await api.deleteTask(id);
    set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
  },

  setFilters: (filters: TaskFilters) => set({ filters }),
  clearFilters: () => set({ filters: {} }),
}));

// Computed selectors
export const useTasksByStatus = (status: string) =>
  useTaskStore((s) => s.tasks.filter((t) => t.status === status));

export const useActiveWorkflow = () =>
  useTaskStore((s) => s.workflows.find((w) => w.id === 'default') ?? s.workflows[0] ?? null);
