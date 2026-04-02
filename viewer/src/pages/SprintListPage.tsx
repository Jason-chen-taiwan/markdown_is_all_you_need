import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Zap } from 'lucide-react';
import { useSprintStore } from '@/stores/sprintStore';
import { SprintVelocityChart } from '@/components/dashboard/SprintVelocityChart';
import type { Sprint } from '@/api/client';

const STATUS_STYLES: Record<Sprint['status'], string> = {
  planning:  'bg-yellow-800 text-yellow-200',
  active:    'bg-green-800 text-green-200',
  completed: 'bg-gray-700 text-gray-300',
  cancelled: 'bg-gray-800 text-gray-500',
};

const STATUS_LABELS: Record<Sprint['status'], string> = {
  planning:  '規劃中',
  active:    '進行中',
  completed: '已完成',
  cancelled: '已取消',
};

function PointsBar({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-400 w-8 text-right">{pct}%</span>
    </div>
  );
}

export function SprintListPage() {
  const { sprints, isLoading, fetchSprints } = useSprintStore();
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const { createSprint } = useSprintStore.getState();

  useEffect(() => {
    fetchSprints();
  }, [fetchSprints]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await createSprint({ name: newName.trim() });
      setNewName('');
    } finally {
      setCreating(false);
    }
  };

  // Sort: active first, then planning, then completed/cancelled
  const ORDER: Record<Sprint['status'], number> = { active: 0, planning: 1, completed: 2, cancelled: 3 };
  const sorted = [...sprints].sort((a, b) => ORDER[a.status] - ORDER[b.status]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-64 text-gray-400 text-sm">載入中...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Zap size={20} className="text-green-400" />
          <h1 className="text-xl font-bold text-white">Sprints</h1>
          <span className="text-gray-500 text-sm">({sprints.length})</span>
        </div>
        <Link
          to="/sprint-planning"
          className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded transition-colors"
        >
          Sprint 規劃
        </Link>
      </div>

      {/* Quick create */}
      <form onSubmit={handleCreate} className="mb-6 flex gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="新 Sprint 名稱..."
          className="flex-1 text-sm bg-gray-800 border border-gray-700 text-gray-200 placeholder-gray-500 rounded px-3 py-2 outline-none focus:border-green-500"
        />
        <button
          type="submit"
          disabled={!newName.trim() || creating}
          className="flex items-center gap-1.5 text-sm bg-green-600 hover:bg-green-700 disabled:opacity-40 text-white px-4 py-2 rounded transition-colors"
        >
          <Plus size={14} />
          建立
        </button>
      </form>

      {sprints.length > 1 && (
        <div className="mb-6">
          <SprintVelocityChart sprints={sprints} />
        </div>
      )}

      {sorted.length === 0 ? (
        <div className="text-center py-16 text-gray-500 text-sm">尚無 Sprint</div>
      ) : (
        <div className="space-y-3">
          {sorted.map((sprint) => (
            <Link
              key={sprint.id}
              to={`/sprints/${sprint.id}`}
              className="block bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-lg p-4 transition-colors group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${STATUS_STYLES[sprint.status]}`}>
                      {STATUS_LABELS[sprint.status]}
                    </span>
                    <span className="text-xs font-mono text-gray-500">{sprint.id}</span>
                  </div>
                  <h3 className="text-sm font-medium text-gray-200 group-hover:text-white">
                    {sprint.name}
                  </h3>
                  {sprint.goal && (
                    <p className="text-xs text-gray-500 mt-1 line-clamp-1">{sprint.goal}</p>
                  )}
                </div>
                <div className="shrink-0 text-right space-y-0.5">
                  {sprint.start_date && sprint.end_date && (
                    <p className="text-xs text-gray-500">{sprint.start_date} → {sprint.end_date}</p>
                  )}
                  {typeof sprint.totalTasks === 'number' && (
                    <p className="text-xs text-gray-500">{sprint.doneTasks}/{sprint.totalTasks} 任務</p>
                  )}
                  {typeof sprint.velocity_planned === 'number' && (
                    <p className="text-xs text-gray-500">
                      {sprint.donePoints ?? 0}/{sprint.velocity_planned} pts
                    </p>
                  )}
                </div>
              </div>
              {typeof sprint.totalPoints === 'number' && sprint.totalPoints > 0 && (
                <div className="mt-3">
                  <PointsBar done={sprint.donePoints ?? 0} total={sprint.totalPoints} />
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
