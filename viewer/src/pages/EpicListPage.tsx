import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Target } from 'lucide-react';
import { useEpicStore } from '@/stores/epicStore';
import type { Epic } from '@/api/client';

const STATUS_STYLES: Record<Epic['status'], string> = {
  'not-started': 'bg-gray-700 text-gray-300',
  'in-progress': 'bg-blue-800 text-blue-200',
  'done': 'bg-green-800 text-green-200',
};

const STATUS_LABELS: Record<Epic['status'], string> = {
  'not-started': '未開始',
  'in-progress': '進行中',
  'done': '已完成',
};

function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-gray-400 w-8 text-right">{pct}%</span>
    </div>
  );
}

export function EpicListPage() {
  const { epics, isLoading, fetchEpics } = useEpicStore();
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  useEffect(() => {
    fetchEpics();
  }, [fetchEpics]);

  const { createEpic } = useEpicStore.getState();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      await createEpic({ title: newTitle.trim() });
      setNewTitle('');
    } finally {
      setCreating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        載入中...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Target size={20} className="text-purple-400" />
          <h1 className="text-xl font-bold text-white">Epics</h1>
          <span className="text-gray-500 text-sm ml-1">({epics.length})</span>
        </div>
      </div>

      {/* Quick create */}
      <form onSubmit={handleCreate} className="mb-6 flex gap-2">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="新 Epic 標題..."
          className="flex-1 text-sm bg-gray-800 border border-gray-700 text-gray-200 placeholder-gray-500 rounded px-3 py-2 outline-none focus:border-purple-500"
        />
        <button
          type="submit"
          disabled={!newTitle.trim() || creating}
          className="flex items-center gap-1.5 text-sm bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white px-4 py-2 rounded transition-colors"
        >
          <Plus size={14} />
          建立
        </button>
      </form>

      {/* List */}
      {epics.length === 0 ? (
        <div className="text-center py-16 text-gray-500 text-sm">尚無 Epic</div>
      ) : (
        <div className="space-y-2">
          {epics.map((epic) => (
            <Link
              key={epic.id}
              to={`/epics/${epic.id}`}
              className="block bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-lg p-4 transition-colors group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-gray-500">{epic.id}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${STATUS_STYLES[epic.status]}`}>
                      {STATUS_LABELS[epic.status]}
                    </span>
                    {epic.labels?.map((l) => (
                      <span key={l} className="text-xs bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">
                        {l}
                      </span>
                    ))}
                  </div>
                  <h3 className="text-sm font-medium text-gray-200 group-hover:text-white truncate">
                    {epic.title}
                  </h3>
                </div>
                <div className="shrink-0 text-right">
                  {epic.owner && (
                    <p className="text-xs text-gray-500 mb-1">{epic.owner}</p>
                  )}
                  {epic.target_date && (
                    <p className="text-xs text-gray-500 mb-1">{epic.target_date}</p>
                  )}
                  {typeof epic.totalTasks === 'number' && epic.totalTasks > 0 && (
                    <p className="text-xs text-gray-500">
                      {epic.doneTasks}/{epic.totalTasks} 完成
                    </p>
                  )}
                </div>
              </div>
              {typeof epic.totalTasks === 'number' && epic.totalTasks > 0 && (
                <div className="mt-3">
                  <ProgressBar done={epic.doneTasks ?? 0} total={epic.totalTasks} />
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
