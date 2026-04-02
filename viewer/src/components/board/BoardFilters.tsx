import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useTaskStore } from '@/stores/taskStore';
import { useBoardStore } from '@/stores/boardStore';
import { api, type Sprint } from '@/api/client';

interface BoardFiltersProps {
  sprints: Sprint[];
}

export function BoardFilters({ sprints }: BoardFiltersProps) {
  const { filters, setFilters, clearFilters } = useTaskStore();
  const { activeSprint, setActiveSprint } = useBoardStore();
  const [allLabels, setAllLabels] = useState<string[]>([]);
  const hasFilters = Object.values(filters).some(Boolean) || activeSprint;

  useEffect(() => {
    api.getTaskLabels().then(setAllLabels).catch(() => {});
  }, []);

  const handleSprintChange = (sprintId: string) => {
    const value = sprintId === '' ? null : sprintId;
    setActiveSprint(value);
    setFilters({ ...filters, sprint: value ?? undefined });
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      {/* Sprint selector */}
      <select
        value={activeSprint ?? ''}
        onChange={(e) => handleSprintChange(e.target.value)}
        className="text-sm bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-1.5 outline-none focus:border-blue-500"
      >
        <option value="">所有衝刺</option>
        {sprints.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}{s.status === 'active' ? ' ★' : ''}
          </option>
        ))}
      </select>

      {/* Priority filter */}
      <select
        value={filters.priority ?? ''}
        onChange={(e) => setFilters({ ...filters, priority: e.target.value || undefined })}
        className="text-sm bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-1.5 outline-none focus:border-blue-500"
      >
        <option value="">所有優先級</option>
        <option value="critical">🔴 緊急</option>
        <option value="high">🟠 高</option>
        <option value="medium">🟡 中</option>
        <option value="low">⚪ 低</option>
      </select>

      {/* Type filter */}
      <select
        value={filters.type ?? ''}
        onChange={(e) => setFilters({ ...filters, type: e.target.value || undefined })}
        className="text-sm bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-1.5 outline-none focus:border-blue-500"
      >
        <option value="">所有類型</option>
        <option value="task">Task</option>
        <option value="bug">Bug</option>
        <option value="story">Story</option>
        <option value="improvement">Improvement</option>
        <option value="subtask">Subtask</option>
      </select>

      {/* Assignee filter */}
      <input
        type="text"
        placeholder="指派人..."
        value={filters.assignee ?? ''}
        onChange={(e) => setFilters({ ...filters, assignee: e.target.value || undefined })}
        className="text-sm bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-1.5 outline-none focus:border-blue-500 w-32"
      />

      {/* Label filter */}
      {allLabels.length > 0 && (
        <select
          value={filters.labels ?? ''}
          onChange={(e) => setFilters({ ...filters, labels: e.target.value || undefined })}
          className="text-sm bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-1.5 outline-none focus:border-blue-500"
        >
          <option value="">所有標籤</option>
          {allLabels.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      )}

      {/* Clear */}
      {hasFilters && (
        <button
          onClick={() => { clearFilters(); setActiveSprint(null); }}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-200 px-2 py-1.5 rounded hover:bg-gray-800 transition-colors"
        >
          <X size={12} />
          清除篩選
        </button>
      )}
    </div>
  );
}
