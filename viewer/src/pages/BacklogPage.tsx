import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronUp, ChevronDown, ChevronsUpDown, Layers, Calendar } from 'lucide-react';

function isOverdue(dueDate: string): boolean {
  return new Date(dueDate) < new Date(new Date().toDateString());
}
import { useTaskStore } from '@/stores/taskStore';
import { api, type Sprint } from '@/api/client';
import { LabelBadge } from '@/components/shared/LabelBadge';

type SortKey = 'id' | 'title' | 'type' | 'status' | 'priority' | 'created' | 'updated' | 'due_date';
type SortDir = 'asc' | 'desc';

const PRIORITY_ORDER: Record<string, number> = {
  critical: 0, high: 1, medium: 2, low: 3,
};

const STATUS_ORDER: Record<string, number> = {
  backlog: 0, todo: 1, 'in-progress': 2, review: 3, done: 4, cancelled: 5,
};

const PRIORITY_COLORS: Record<string, string> = {
  critical: 'text-red-400',
  high:     'text-orange-400',
  medium:   'text-yellow-400',
  low:      'text-gray-400',
};

const STATUS_STYLES: Record<string, string> = {
  backlog:      'bg-gray-700 text-gray-300',
  todo:         'bg-gray-600 text-gray-200',
  'in-progress':'bg-blue-800 text-blue-200',
  review:       'bg-purple-800 text-purple-200',
  done:         'bg-green-800 text-green-200',
  cancelled:    'bg-gray-800 text-gray-500',
};

const TYPE_COLORS: Record<string, string> = {
  task:        'bg-blue-700',
  bug:         'bg-red-700',
  story:       'bg-purple-700',
  subtask:     'bg-gray-700',
  improvement: 'bg-green-700',
};

function SortIcon({ col, current, dir }: { col: SortKey; current: SortKey; dir: SortDir }) {
  if (col !== current) return <ChevronsUpDown size={12} className="text-gray-600" />;
  return dir === 'asc'
    ? <ChevronUp size={12} className="text-blue-400" />
    : <ChevronDown size={12} className="text-blue-400" />;
}

export function BacklogPage() {
  const { tasks, isLoading, fetchTasks } = useTaskStore();
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [sortKey, setSortKey] = useState<SortKey>('created');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterAssignee, setFilterAssignee] = useState('');
  const [filterLabel, setFilterLabel] = useState('');
  const [allLabels, setAllLabels] = useState<string[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkSprint, setBulkSprint] = useState('');
  const [bulkStatus, setBulkStatus] = useState('');
  const [bulkPriority, setBulkPriority] = useState('');
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    fetchTasks();
    api.getSprints().then(setSprints).catch(() => {});
    api.getTaskLabels().then(setAllLabels).catch(() => {});
  }, [fetchTasks]);

  const { updateTask } = useTaskStore.getState();

  // Unique values for filter dropdowns
  const allAssignees = useMemo(
    () => [...new Set(tasks.map((t) => t.assignee).filter(Boolean) as string[])].sort(),
    [tasks]
  );

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (filterType && t.type !== filterType) return false;
      if (filterStatus && t.status !== filterStatus) return false;
      if (filterAssignee && t.assignee !== filterAssignee) return false;
      if (filterLabel && !t.labels?.includes(filterLabel)) return false;
      return true;
    });
  }, [tasks, filterType, filterStatus, filterAssignee, filterLabel]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'priority':
          cmp = (PRIORITY_ORDER[a.priority] ?? 9) - (PRIORITY_ORDER[b.priority] ?? 9);
          break;
        case 'status':
          cmp = (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9);
          break;
        case 'id':
          cmp = a.id.localeCompare(b.id);
          break;
        default:
          cmp = (a[sortKey] ?? '').toString().localeCompare((b[sortKey] ?? '').toString());
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === sorted.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(sorted.map((t) => t.id)));
    }
  };

  const handleBulkAssign = async () => {
    if (!bulkSprint || selected.size === 0) return;
    setAssigning(true);
    try {
      await Promise.all([...selected].map((id) => updateTask(id, { sprint: bulkSprint })));
      setSelected(new Set());
      setBulkSprint('');
    } finally {
      setAssigning(false);
    }
  };

  const handleBulkStatus = async () => {
    if (!bulkStatus || selected.size === 0) return;
    setAssigning(true);
    try {
      await Promise.all([...selected].map((id) => updateTask(id, { status: bulkStatus })));
      setSelected(new Set());
      setBulkStatus('');
    } finally {
      setAssigning(false);
    }
  };

  const handleBulkPriority = async () => {
    if (!bulkPriority || selected.size === 0) return;
    setAssigning(true);
    try {
      await Promise.all([...selected].map((id) => updateTask(id, { priority: bulkPriority })));
      setSelected(new Set());
      setBulkPriority('');
    } finally {
      setAssigning(false);
    }
  };

  const thClass = 'px-4 py-2 text-left text-xs font-medium text-gray-500 cursor-pointer select-none whitespace-nowrap';

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b border-gray-800 shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Layers size={20} className="text-gray-400" />
            <h1 className="text-xl font-semibold text-white">待辦清單</h1>
            <span className="text-gray-500 text-sm">({sorted.length})</span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="text-xs bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-1.5 outline-none focus:border-blue-500"
          >
            <option value="">所有類型</option>
            {(['task', 'bug', 'story', 'subtask', 'improvement'] as const).map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-xs bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-1.5 outline-none focus:border-blue-500"
          >
            <option value="">所有狀態</option>
            {(['backlog', 'todo', 'in-progress', 'review', 'done', 'cancelled'] as const).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={filterAssignee}
            onChange={(e) => setFilterAssignee(e.target.value)}
            className="text-xs bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-1.5 outline-none focus:border-blue-500"
          >
            <option value="">所有人員</option>
            {allAssignees.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>

          {allLabels.length > 0 && (
            <select
              value={filterLabel}
              onChange={(e) => setFilterLabel(e.target.value)}
              className="text-xs bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-1.5 outline-none focus:border-blue-500"
            >
              <option value="">所有標籤</option>
              {allLabels.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          )}

          {(filterType || filterStatus || filterAssignee || filterLabel) && (
            <button
              onClick={() => { setFilterType(''); setFilterStatus(''); setFilterAssignee(''); setFilterLabel(''); }}
              className="text-xs text-gray-500 hover:text-red-400 px-2 py-1 rounded transition-colors"
            >
              清除篩選
            </button>
          )}
        </div>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="px-6 py-2 bg-blue-900/30 border-b border-blue-800 shrink-0 flex items-center gap-2 flex-wrap">
          <span className="text-sm text-blue-300 mr-1">已選 {selected.size} 項</span>

          {/* Bulk sprint */}
          <select
            value={bulkSprint}
            onChange={(e) => setBulkSprint(e.target.value)}
            className="text-xs bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-1 outline-none focus:border-blue-500"
          >
            <option value="">指派 Sprint...</option>
            {sprints.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <button
            onClick={handleBulkAssign}
            disabled={!bulkSprint || assigning}
            className="text-xs bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white px-3 py-1 rounded transition-colors"
          >
            {assigning ? '...' : '套用'}
          </button>

          <span className="text-gray-700">|</span>

          {/* Bulk status */}
          <select
            value={bulkStatus}
            onChange={(e) => setBulkStatus(e.target.value)}
            className="text-xs bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-1 outline-none focus:border-blue-500"
          >
            <option value="">更改狀態...</option>
            {(['backlog', 'todo', 'in-progress', 'review', 'done', 'cancelled'] as const).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <button
            onClick={handleBulkStatus}
            disabled={!bulkStatus || assigning}
            className="text-xs bg-gray-600 hover:bg-gray-700 disabled:opacity-40 text-white px-3 py-1 rounded transition-colors"
          >
            {assigning ? '...' : '套用'}
          </button>

          <span className="text-gray-700">|</span>

          {/* Bulk priority */}
          <select
            value={bulkPriority}
            onChange={(e) => setBulkPriority(e.target.value)}
            className="text-xs bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-1 outline-none focus:border-blue-500"
          >
            <option value="">更改優先級...</option>
            {(['critical', 'high', 'medium', 'low'] as const).map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <button
            onClick={handleBulkPriority}
            disabled={!bulkPriority || assigning}
            className="text-xs bg-gray-600 hover:bg-gray-700 disabled:opacity-40 text-white px-3 py-1 rounded transition-colors"
          >
            {assigning ? '...' : '套用'}
          </button>

          <button
            onClick={() => setSelected(new Set())}
            className="text-xs text-gray-500 hover:text-gray-300 ml-auto"
          >
            取消選取
          </button>
        </div>
      )}

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-40 text-gray-400 text-sm">載入中...</div>
        ) : sorted.length === 0 ? (
          <div className="flex items-center justify-center h-40 text-gray-500 text-sm">無任務</div>
        ) : (
          <table className="w-full">
            <thead className="sticky top-0 bg-gray-900 z-10">
              <tr className="border-b border-gray-800">
                <th className="px-4 py-2 w-8">
                  <input
                    type="checkbox"
                    checked={selected.size === sorted.length && sorted.length > 0}
                    onChange={toggleAll}
                    className="accent-blue-500"
                  />
                </th>
                {([
                  ['id',       'ID'],
                  ['type',     '類型'],
                  ['title',    '標題'],
                  ['status',   '狀態'],
                  ['priority', '優先級'],
                  ['assignee', '負責人'],
                  ['sprint',   'Sprint'],
                  ['due_date', '截止日期'],
                  ['created',  '建立日期'],
                ] as [SortKey, string][]).map(([key, label]) => (
                  <th key={key} className={thClass} onClick={() => toggleSort(key)}>
                    <span className="inline-flex items-center gap-1">
                      {label}
                      <SortIcon col={key} current={sortKey} dir={sortDir} />
                    </span>
                  </th>
                ))}
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 whitespace-nowrap">標籤</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {sorted.map((task) => (
                <tr
                  key={task.id}
                  className={`hover:bg-gray-800/40 transition-colors ${selected.has(task.id) ? 'bg-blue-900/20' : ''}`}
                >
                  <td className="px-4 py-2.5 w-8">
                    <input
                      type="checkbox"
                      checked={selected.has(task.id)}
                      onChange={() => toggleSelect(task.id)}
                      className="accent-blue-500"
                    />
                  </td>
                  <td className="px-4 py-2.5">
                    <Link to={`/tasks/${task.id}`} className="text-xs font-mono text-blue-400 hover:text-blue-300">
                      {task.id}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`text-xs text-white px-1.5 py-0.5 rounded font-medium ${TYPE_COLORS[task.type] ?? 'bg-gray-700'}`}>
                      {task.type}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 max-w-xs">
                    <Link to={`/tasks/${task.id}`} className="text-sm text-gray-300 hover:text-white line-clamp-1">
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
                  <td className="px-4 py-2.5 text-xs text-gray-500">{task.assignee ?? '-'}</td>
                  <td className="px-4 py-2.5 text-xs text-gray-500">{task.sprint ?? '-'}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    {task.due_date ? (
                      <span className={`inline-flex items-center gap-1 text-xs font-medium ${
                        task.status !== 'done' && task.status !== 'cancelled' && isOverdue(task.due_date)
                          ? 'text-red-400'
                          : 'text-gray-500'
                      }`}>
                        <Calendar size={11} />
                        {task.due_date}
                      </span>
                    ) : (
                      <span className="text-gray-700 text-xs">—</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">{task.created ?? '-'}</td>
                  <td className="px-4 py-2.5">
                    {task.labels && task.labels.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {task.labels.map((l) => (
                          <LabelBadge
                            key={l}
                            label={l}
                            onRemove={undefined}
                          />
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-700 text-xs">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
