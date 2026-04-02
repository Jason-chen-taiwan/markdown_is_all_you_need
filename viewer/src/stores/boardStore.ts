import { create } from 'zustand';

interface BoardState {
  collapsedColumns: Set<string>;
  activeSprint: string | null;
  groupBy: 'none' | 'epic' | 'assignee' | 'priority';

  toggleColumn: (columnId: string) => void;
  setActiveSprint: (sprintId: string | null) => void;
  setGroupBy: (groupBy: BoardState['groupBy']) => void;
}

export const useBoardStore = create<BoardState>()((set) => ({
  collapsedColumns: new Set(),
  activeSprint: null,
  groupBy: 'none',

  toggleColumn: (columnId) =>
    set((s) => {
      const next = new Set(s.collapsedColumns);
      if (next.has(columnId)) {
        next.delete(columnId);
      } else {
        next.add(columnId);
      }
      return { collapsedColumns: next };
    }),

  setActiveSprint: (sprintId) => set({ activeSprint: sprintId }),
  setGroupBy: (groupBy) => set({ groupBy }),
}));
