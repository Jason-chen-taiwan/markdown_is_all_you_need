import { useEffect } from 'react';
import { KanbanBoard } from '@/components/board/KanbanBoard';
import { BoardFilters } from '@/components/board/BoardFilters';
import { useTaskStore, useActiveWorkflow } from '@/stores/taskStore';
import { api, type Sprint } from '@/api/client';
import { useState } from 'react';

export function BoardPage() {
  const { fetchTasks, fetchWorkflows, filters, isLoading, error } = useTaskStore();
  const workflow = useActiveWorkflow();
  const [sprints, setSprints] = useState<Sprint[]>([]);

  useEffect(() => {
    fetchWorkflows();
    api.getSprints().then(setSprints).catch(() => {});
  }, [fetchWorkflows]);

  // Re-fetch tasks whenever filters change
  useEffect(() => {
    fetchTasks(filters);
  }, [fetchTasks, filters]);

  if (isLoading && !workflow) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        載入中...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-red-400">
        錯誤：{error}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b border-gray-800 shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold text-white">看板</h1>
        </div>
        <BoardFilters sprints={sprints} />
      </div>

      {/* Board */}
      <div className="flex-1 overflow-auto p-6">
        {workflow ? (
          <KanbanBoard workflow={workflow} />
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-gray-400">
            <p className="text-lg">尚無工作流程定義</p>
            <p className="text-sm">請在 <code className="text-blue-400">workflows/default.md</code> 中定義工作流程</p>
          </div>
        )}
      </div>
    </div>
  );
}
