import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { Task } from '@/api/client';

interface WorkloadChartProps {
  tasks: Task[];
}

export function WorkloadChart({ tasks }: WorkloadChartProps) {
  // Group active tasks by assignee
  const activeTasks = tasks.filter(
    (t) => t.assignee && ['todo', 'in-progress', 'review', 'backlog'].includes(t.status)
  );

  const assigneeMap = new Map<string, { todo: number; 'in-progress': number; review: number; backlog: number }>();
  for (const t of activeTasks) {
    const a = t.assignee!;
    if (!assigneeMap.has(a)) {
      assigneeMap.set(a, { todo: 0, 'in-progress': 0, review: 0, backlog: 0 });
    }
    const entry = assigneeMap.get(a)!;
    const s = t.status as keyof typeof entry;
    if (s in entry) entry[s]++;
  }

  const data = [...assigneeMap.entries()]
    .sort((a, b) => {
      const totalA = Object.values(a[1]).reduce((s, v) => s + v, 0);
      const totalB = Object.values(b[1]).reduce((s, v) => s + v, 0);
      return totalB - totalA;
    })
    .map(([name, counts]) => ({
      name: name.replace(/^@/, ''),
      '待辦': counts.todo,
      '進行中': counts['in-progress'],
      '審查中': counts.review,
      'Backlog': counts.backlog,
    }));

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">成員工作量</h3>
        <p className="text-xs text-gray-400 text-center py-8">尚無已指派的任務</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">成員工作量</h3>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6B7280' }} />
          <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} allowDecimals={false} />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6, border: '1px solid #e5e7eb' }} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="Backlog" stackId="a" fill="#4B5563" radius={[0, 0, 0, 0]} />
          <Bar dataKey="待辦" stackId="a" fill="#6B7280" />
          <Bar dataKey="進行中" stackId="a" fill="#3B82F6" />
          <Bar dataKey="審查中" stackId="a" fill="#8B5CF6" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
