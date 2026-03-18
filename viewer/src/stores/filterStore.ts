import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface FilterState {
  statusFilter: string | null;
  layerFilter: string | null;
  severityFilter: string | null;
  searchQuery: string;
  setStatusFilter: (status: string | null) => void;
  setLayerFilter: (layer: string | null) => void;
  setSeverityFilter: (severity: string | null) => void;
  setSearchQuery: (query: string) => void;
  clearFilters: () => void;
}

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      statusFilter: null,
      layerFilter: null,
      severityFilter: null,
      searchQuery: '',
      setStatusFilter: (statusFilter) => set({ statusFilter }),
      setLayerFilter: (layerFilter) => set({ layerFilter }),
      setSeverityFilter: (severityFilter) => set({ severityFilter }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      clearFilters: () =>
        set({
          statusFilter: null,
          layerFilter: null,
          severityFilter: null,
          searchQuery: '',
        }),
    }),
    { name: 'md-trace-filters' }
  )
);
