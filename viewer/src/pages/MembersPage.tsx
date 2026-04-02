import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, CheckSquare, Clock, AlertCircle } from 'lucide-react';
import { api } from '@/api/client';
import type { Task } from '@/api/client';

interface MemberStats {
  name: string;
  total: number;
  inProgress: number;
  done: number;
  blocked: number;
  points: number;
  tasks: Task[];
}

const PRIORITY_COLORS: Record<string, string> = {
  critical: 'text-red-400',
  high: 'text-orange-400',
  medium: 'text-yellow-400',
  low: 'text-gray-400',
};

const STATUS_STYLES: Record<string, string> = {
  backlog: 'bg-gray-700 text-gray-300',
  todo: 'bg-gray-600 text-gray-200',
  'in-progress': 'bg-blue-800 text-blue-200',
  review: 'bg-purple-800 text-purple-200',
  done: 'bg-green-800 text-green-200',
  cancelled: 'bg-gray-800 text-gray-500',
};

function Avatar({ name }: { name: string }) {
  const initials = name
    .replace(/^@/, '')
    .split(/[\s._-]/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? '')
    .join('');

  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  /* eslint-disable-next-line no-bitwise */
  const hue = Math.abs(hash) % 360;

  return (
    <div
      className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
      style={{ background: `hsl(${hue}, 50%, 35%)` }}
    >
      {(initials || name[0]?.toUpperCase()) ?? '?'}
    </div>
  );
}

export function MembersPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    api.getTasks().then(setTasks).finally(() => setLoading(false));
  }, []);

  const members = useMemo<MemberStats[]>(() => {
    const map = new Map<string, Task[]>();
    for (const t of tasks) {
      if (!t.assignee) continue;
      const key = t.assignee;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(t);
    }
    return [...map.entries()]
      .map(([name, memberTasks]) => ({
        name,
        total: memberTasks.length,
        inProgress: memberTasks.filter((t) => t.status === 'in-progress').length,
        done: memberTasks.filter((t) => t.status === 'done').length,
        blocked: memberTasks.filter((t) => t.blocked_by && t.blocked_by.length > 0).length,
        points: memberTasks.reduce((s, t) => s + (t.estimate ?? 0), 0),
        tasks: memberTasks,
      }))
      .sort((a, b) => b.inProgress - a.inProgress || b.total - a.total);
  }, [tasks]);

  const selectedMember = members.find((m) => m.name === selected);

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-gray-400 text-sm">載入中...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-6">
      <div className="flex items-center gap-3 mb-6">
        <Users size={20} className="text-blue-400" />
        <div>
          <h1 className="text-xl font-bold text-white">成員</h1>
          <p className="text-sm text-gray-500">依負責人統計任務狀況</p>
        </div>
      </div>

      {members.length === 0 ? (
        <div className="text-center py-20 text-gray-600">
          <Users size={32} className="mx-auto mb-3 text-gray-700" />
          <p className="text-sm">尚無任務指派給成員</p>
        </div>
      ) : (
        <div className="flex gap-6">
          {/* Member list */}
          <div className="w-64 shrink-0 space-y-2">
            {members.map((m) => (
              <button
                key={m.name}
                onClick={() => setSelected(selected === m.name ? null : m.name)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-colors text-left ${
                  selected === m.name
                    ? 'bg-gray-800 border-blue-600'
                    : 'bg-gray-900 border-gray-800 hover:border-gray-700'
                }`}
              >
                <Avatar name={m.name} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-200 truncate">{m.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[11px] text-gray-500">{m.total} 任務</span>
                    {m.inProgress > 0 && (
                      <span className="text-[11px] text-blue-400">{m.inProgress} 進行中</span>
                    )}
                  </div>
                </div>
                {m.blocked > 0 && (
                  <AlertCircle size={13} className="text-yellow-500 shrink-0" aria-label="有被阻擋的任務" />
                )}
              </button>
            ))}
          </div>

          {/* Detail panel */}
          <div className="flex-1 min-w-0">
            {!selectedMember ? (
              <div className="flex items-center justify-center h-48 text-gray-600 text-sm border border-gray-800 rounded-lg border-dashed">
                點選成員查看詳情
              </div>
            ) : (
              <div>
                {/* Stats */}
                <div className="flex items-center gap-4 mb-5 p-4 bg-gray-900 border border-gray-800 rounded-lg">
                  <Avatar name={selectedMember.name} />
                  <div>
                    <p className="text-lg font-bold text-white">{selectedMember.name}</p>
                    <div className="flex gap-4 mt-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><CheckSquare size={11} />{selectedMember.done}/{selectedMember.total} 完成</span>
                      <span className="flex items-center gap-1"><Clock size={11} />{selectedMember.inProgress} 進行中</span>
                      <span>{selectedMember.points} pts</span>
                      {selectedMember.blocked > 0 && (
                        <span className="text-yellow-400 flex items-center gap-1">
                          <AlertCircle size={11} />{selectedMember.blocked} 被阻擋
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                {selectedMember.total > 0 && (
                  <div className="mb-5 px-1">
                    <div className="h-2 bg-gray-800 rounded-full overflow-hidden flex">
                      <div
                        className="bg-green-600 h-full"
                        style={{ width: `${(selectedMember.done / selectedMember.total) * 100}%` }}
                      />
                      <div
                        className="bg-blue-600 h-full"
                        style={{ width: `${(selectedMember.inProgress / selectedMember.total) * 100}%` }}
                      />
                    </div>
                    <div className="flex gap-3 mt-1 text-[10px] text-gray-600">
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-green-600 inline-block" />完成</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-blue-600 inline-block" />進行中</span>
                    </div>
                  </div>
                )}

                {/* Task table */}
                <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-800">
                        <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500">ID</th>
                        <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500">標題</th>
                        <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500">狀態</th>
                        <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500">優先級</th>
                        <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500">點數</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                      {selectedMember.tasks
                        .sort((a, b) => {
                          const statusOrder: Record<string, number> = { 'in-progress': 0, review: 1, todo: 2, backlog: 3, done: 4, cancelled: 5 };
                          return (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9);
                        })
                        .map((task) => (
                          <tr key={task.id} className="hover:bg-gray-800/50 transition-colors">
                            <td className="px-4 py-2.5">
                              <Link to={`/tasks/${task.id}`} className="text-xs font-mono text-blue-400 hover:text-blue-300">
                                {task.id}
                              </Link>
                            </td>
                            <td className="px-4 py-2.5">
                              <Link to={`/tasks/${task.id}`} className="text-sm text-gray-300 hover:text-white truncate block max-w-xs">
                                {task.title}
                              </Link>
                            </td>
                            <td className="px-4 py-2.5">
                              <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${STATUS_STYLES[task.status] ?? STATUS_STYLES.backlog}`}>
                                {task.status}
                              </span>
                            </td>
                            <td className="px-4 py-2.5">
                              <span className={`text-xs font-medium ${PRIORITY_COLORS[task.priority] ?? 'text-gray-400'}`}>
                                {task.priority}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-xs text-gray-500">
                              {task.estimate ?? '—'}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
