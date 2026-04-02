import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { Task } from '@/api/client';

interface CycleTimeChartProps {
  tasks: Task[];
}

// Rough cycle time: average days between created and resolved for done tasks
// Grouped by status that tasks were "stuck" in most — we approximate by
// looking at how long done tasks took overall, bucketed by priority
function computeCycleData(tasks: Task[]) {
  const doneTasks = tasks.filter(
    (t) => t.status === 'done' && t.created && t.resolved
  );

  if (doneTasks.length === 0) return [];

  // Bucket by priority
  const priorityOrder = ['critical', 'high', 'medium', 'low'];
  const buckets: Record<string, number[]> = {};
  for (const t of doneTasks) {
    const p = t.priority ?? 'medium';
    if (!buckets[p]) buckets[p] = [];
    const created = new Date(t.created!).getTime();
    const resolved = new Date(t.resolved!).getTime();
    const days = Math.max(0, (resolved - created) / (1000 * 60 * 60 * 24));
    buckets[p].push(days);
  }

  return priorityOrder
    .filter((p) => buckets[p]?.length > 0)
    .map((p) => {
      const vals = buckets[p];
      const avg = vals.reduce((s, v) => s + v, 0) / vals.length;
      return { name: p, 平均天數: Math.round(avg * 10) / 10, count: vals.length };
    });
}

const PRIORITY_COLORS: Record<string, string> = {
  critical: '#EF4444',
  high:     '#F97316',
  medium:   '#EAB308',
  low:      '#6B7280',
};

export function CycleTimeChart({ tasks }: CycleTimeChartProps) {
  const data = computeCycleData(tasks);

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-1">週期時間</h3>
        <p className="text-xs text-gray-400 mb-2">已完成任務平均天數（依優先級）</p>
        <p className="text-xs text-gray-400 text-center py-8">尚無已完成任務的時間資料</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-1">週期時間</h3>
      <p className="text-xs text-gray-400 mb-3">已完成任務平均天數（依優先級）</p>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 20, left: 40, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11, fill: '#6B7280' }} unit="天" />
          <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#6B7280' }} width={50} />
          <Tooltip
            formatter={(value, _name, props) => [`${value} 天（${props.payload.count} 任務）`]}
            contentStyle={{ fontSize: 12, borderRadius: 6, border: '1px solid #e5e7eb' }}
          />
          <Bar dataKey="平均天數" radius={[0, 2, 2, 0]}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name] ?? '#6B7280'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
