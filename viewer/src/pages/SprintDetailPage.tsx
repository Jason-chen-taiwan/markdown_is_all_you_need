import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Zap } from 'lucide-react';
import { api, type SprintDetail, type Task } from '@/api/client';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';
import { BurndownChart } from '@/components/dashboard/BurndownChart';

const STATUS_STYLES: Record<SprintDetail['status'], string> = {
  planning:  'bg-yellow-800 text-yellow-200',
  active:    'bg-green-800 text-green-200',
  completed: 'bg-gray-700 text-gray-300',
  cancelled: 'bg-gray-800 text-gray-500',
};

const STATUS_LABELS: Record<SprintDetail['status'], string> = {
  planning:  '規劃中',
  active:    '進行中',
  completed: '已完成',
  cancelled: '已取消',
};

const TASK_STATUS_STYLES: Record<string, string> = {
  backlog:      'bg-gray-700 text-gray-300',
  todo:         'bg-gray-600 text-gray-200',
  'in-progress':'bg-blue-800 text-blue-200',
  review:       'bg-purple-800 text-purple-200',
  done:         'bg-green-800 text-green-200',
  cancelled:    'bg-gray-800 text-gray-500',
};

const PRIORITY_COLORS: Record<string, string> = {
  critical: 'text-red-400',
  high:     'text-orange-400',
  medium:   'text-yellow-400',
  low:      'text-gray-400',
};

function PointsBar({ done, total, label }: { done: number; total: number; label: string }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>{label}</span>
        <span>{done}/{total}</span>
      </div>
      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
        <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function SprintDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [sprint, setSprint] = useState<SprintDetail | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      api.getSprint(id),
      api.getTasks({ sprint: id }),
    ]).then(([sprintData, taskData]) => {
      setSprint(sprintData);
      setTasks(taskData);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-gray-400 text-sm">載入中...</div>;
  }

  if (!sprint) {
    return (
      <div className="p-6">
        <p className="text-red-400 text-sm">找不到 Sprint</p>
        <Link to="/sprints" className="text-blue-400 text-sm mt-2 inline-block">← 返回 Sprints</Link>
      </div>
    );
  }

  const doneTasks = tasks.filter((t) => t.status === 'done').length;
  const totalTasks = tasks.length;
  const totalPoints = tasks.reduce((sum, t) => sum + (t.estimate ?? 0), 0);
  const donePoints = tasks.filter((t) => t.status === 'done').reduce((sum, t) => sum + (t.estimate ?? 0), 0);

  // Status breakdown counts
  const statusCounts: Record<string, number> = {};
  for (const t of tasks) {
    statusCounts[t.status] = (statusCounts[t.status] ?? 0) + 1;
  }
  const statusBreakdown = [
    { key: 'done',        label: '完成',  color: 'bg-green-500',  count: statusCounts.done ?? 0 },
    { key: 'review',      label: '審查中', color: 'bg-purple-500', count: statusCounts.review ?? 0 },
    { key: 'in-progress', label: '進行中', color: 'bg-blue-500',   count: statusCounts['in-progress'] ?? 0 },
    { key: 'todo',        label: '待辦',  color: 'bg-gray-500',   count: statusCounts.todo ?? 0 },
    { key: 'backlog',     label: 'Backlog', color: 'bg-gray-700', count: statusCounts.backlog ?? 0 },
    { key: 'cancelled',   label: '取消',  color: 'bg-gray-800',   count: statusCounts.cancelled ?? 0 },
  ].filter((s) => s.count > 0);

  return (
    <div className="max-w-4xl mx-auto px-6 py-6">
      <Link
        to="/sprints"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 mb-6 transition-colors"
      >
        <ArrowLeft size={14} />
        返回 Sprints
      </Link>

      {/* Sprint header */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
        <div className="flex items-start gap-3 mb-4">
          <Zap size={20} className="text-green-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono text-gray-500">{sprint.id}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${STATUS_STYLES[sprint.status]}`}>
                {STATUS_LABELS[sprint.status]}
              </span>
            </div>
            <h1 className="text-xl font-bold text-white">{sprint.name}</h1>
            {sprint.goal && <p className="text-sm text-gray-400 mt-1">{sprint.goal}</p>}
          </div>
        </div>

        {/* Meta */}
        <div className="flex flex-wrap gap-4 text-xs text-gray-500 mb-5">
          {sprint.start_date && <span>開始: <span className="text-gray-300">{sprint.start_date}</span></span>}
          {sprint.end_date && <span>結束: <span className="text-gray-300">{sprint.end_date}</span></span>}
          {typeof sprint.velocity_planned === 'number' && (
            <span>計畫速度: <span className="text-gray-300">{sprint.velocity_planned} pts</span></span>
          )}
        </div>

        {/* Progress bars */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          {totalTasks > 0 && (
            <PointsBar done={doneTasks} total={totalTasks} label="任務完成" />
          )}
          {totalPoints > 0 && (
            <PointsBar done={donePoints} total={totalPoints} label="點數完成" />
          )}
        </div>

        {/* Velocity comparison */}
        {typeof sprint.velocity_planned === 'number' && totalPoints > 0 && (
          <div className="flex gap-6 text-xs mb-4 p-3 bg-gray-800/50 rounded-lg">
            <div>
              <span className="text-gray-500">計畫速度 </span>
              <span className="font-medium text-gray-200">{sprint.velocity_planned} pts</span>
            </div>
            <div>
              <span className="text-gray-500">承接點數 </span>
              <span className="font-medium text-gray-200">{totalPoints} pts</span>
            </div>
            <div>
              <span className="text-gray-500">已完成 </span>
              <span className={`font-medium ${donePoints >= (sprint.velocity_planned ?? 0) ? 'text-green-400' : 'text-yellow-400'}`}>
                {donePoints} pts
              </span>
            </div>
          </div>
        )}

        {/* Status breakdown stacked bar */}
        {totalTasks > 0 && statusBreakdown.length > 0 && (
          <div className="mb-2">
            <div className="h-2.5 bg-gray-800 rounded-full overflow-hidden flex">
              {statusBreakdown.map((s) => (
                <div
                  key={s.key}
                  className={`h-full ${s.color} transition-all`}
                  style={{ width: `${(s.count / totalTasks) * 100}%` }}
                  title={`${s.label}: ${s.count}`}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-3 mt-1.5">
              {statusBreakdown.map((s) => (
                <span key={s.key} className="inline-flex items-center gap-1 text-[11px] text-gray-500">
                  <span className={`w-2 h-2 rounded-sm inline-block ${s.color}`} />
                  {s.label} {s.count}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Burndown Chart */}
        {tasks.length > 0 && (
          <div className="border-t border-gray-800 pt-5 mt-5">
            <BurndownChart sprint={sprint} tasks={tasks} />
          </div>
        )}

        {/* Body */}
        {sprint.body && (
          <div className="border-t border-gray-800 pt-4 mt-5">
            <MarkdownRenderer content={sprint.body} />
          </div>
        )}
      </div>

      {/* Tasks */}
      <div>
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
          任務 ({totalTasks})
        </h2>
        {tasks.length === 0 ? (
          <p className="text-sm text-gray-600 italic">此 Sprint 尚無任務</p>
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
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">點數</th>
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
                    <td className="px-4 py-3 text-xs text-gray-500">{task.assignee ?? '-'}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{task.estimate ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
