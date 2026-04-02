import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Target, Plus } from 'lucide-react';
import { api, type EpicDetail, type Task } from '@/api/client';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';
import { QuickCreateModal } from '@/components/shared/QuickCreateModal';

const STATUS_STYLES: Record<EpicDetail['status'], string> = {
  'not-started': 'bg-gray-700 text-gray-300',
  'in-progress': 'bg-blue-800 text-blue-200',
  'done': 'bg-green-800 text-green-200',
};

const STATUS_LABELS: Record<EpicDetail['status'], string> = {
  'not-started': '未開始',
  'in-progress': '進行中',
  'done': '已完成',
};

const PRIORITY_COLORS: Record<string, string> = {
  critical: 'text-red-400',
  high:     'text-orange-400',
  medium:   'text-yellow-400',
  low:      'text-gray-400',
};

const TASK_STATUS_STYLES: Record<string, string> = {
  backlog:      'bg-gray-700 text-gray-300',
  todo:         'bg-gray-600 text-gray-200',
  'in-progress':'bg-blue-800 text-blue-200',
  review:       'bg-purple-800 text-purple-200',
  done:         'bg-green-800 text-green-200',
  cancelled:    'bg-gray-800 text-gray-500',
};

function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-sm text-gray-300 w-12 text-right font-medium">{pct}%</span>
    </div>
  );
}

export function EpicDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [epic, setEpic] = useState<EpicDetail | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      api.getEpic(id),
      api.getTasks({ epic: id }),
    ]).then(([epicData, taskData]) => {
      setEpic(epicData);
      setTasks(taskData);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        載入中...
      </div>
    );
  }

  if (!epic) {
    return (
      <div className="p-6">
        <p className="text-red-400 text-sm">找不到 Epic</p>
        <Link to="/epics" className="text-blue-400 text-sm mt-2 inline-block">← 返回 Epics</Link>
      </div>
    );
  }

  const doneTasks = tasks.filter((t) => t.status === 'done').length;
  const totalTasks = tasks.length;

  return (
    <div className="max-w-4xl mx-auto px-6 py-6">
      {/* Back nav */}
      <Link
        to="/epics"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 mb-6 transition-colors"
      >
        <ArrowLeft size={14} />
        返回 Epics
      </Link>

      {/* Epic header */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <Target size={20} className="text-purple-400 shrink-0" />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono text-gray-500">{epic.id}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${STATUS_STYLES[epic.status]}`}>
                  {STATUS_LABELS[epic.status]}
                </span>
              </div>
              <h1 className="text-xl font-bold text-white">{epic.title}</h1>
            </div>
          </div>
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap gap-4 text-xs text-gray-500 mb-4">
          {epic.owner && <span>負責人: <span className="text-gray-300">{epic.owner}</span></span>}
          {epic.target_date && <span>目標日期: <span className="text-gray-300">{epic.target_date}</span></span>}
          {epic.labels?.map((l) => (
            <span key={l} className="bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">{l}</span>
          ))}
        </div>

        {/* Progress */}
        {totalTasks > 0 && (
          <div className="mb-4">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>進度</span>
              <span>{doneTasks}/{totalTasks} 任務完成</span>
            </div>
            <ProgressBar done={doneTasks} total={totalTasks} />
          </div>
        )}

        {/* Body */}
        {epic.body && (
          <div className="border-t border-gray-800 pt-4 mt-4">
            <MarkdownRenderer content={epic.body} />
          </div>
        )}
      </div>

      {/* Child tasks */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
            任務 ({totalTasks})
          </h2>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded transition-colors"
          >
            <Plus size={12} />
            新增任務
          </button>
        </div>
        {tasks.length === 0 ? (
          <p className="text-sm text-gray-600 italic">此 Epic 尚無任務</p>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">ID</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">標題</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">狀態</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">優先級</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">負責人</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <Link to={`/tasks/${task.id}`} className="text-xs font-mono text-blue-400 hover:text-blue-300">
                        {task.id}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`/tasks/${task.id}`} className="text-sm text-gray-300 hover:text-white">
                        {task.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${TASK_STATUS_STYLES[task.status] ?? TASK_STATUS_STYLES.backlog}`}>
                        {task.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium ${PRIORITY_COLORS[task.priority] ?? 'text-gray-400'}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {task.assignee ?? '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCreate && (
        <QuickCreateModal
          initialEpic={id}
          onClose={() => {
            setShowCreate(false);
            // Reload tasks
            if (id) api.getTasks({ epic: id }).then(setTasks).catch(() => {});
          }}
        />
      )}
    </div>
  );
}
