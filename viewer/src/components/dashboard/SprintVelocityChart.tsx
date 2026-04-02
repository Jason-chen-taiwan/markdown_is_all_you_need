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
import type { Sprint } from '@/api/client';

interface SprintVelocityChartProps {
  sprints: Sprint[];
}

export function SprintVelocityChart({ sprints }: SprintVelocityChartProps) {
  // Only show sprints that have any velocity data
  const data = sprints
    .filter((s) => s.status === 'completed' || s.status === 'active')
    .slice(-6) // last 6 sprints
    .map((s) => ({
      name: s.name.length > 12 ? s.name.slice(0, 12) + '…' : s.name,
      計畫: s.velocity_planned ?? 0,
      完成: s.donePoints ?? s.velocity_completed ?? 0,
    }));

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Sprint 速度</h3>
        <p className="text-xs text-gray-400 text-center py-8">尚無已完成的 Sprint 資料</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Sprint 速度</h3>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6B7280' }} />
          <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} />
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 6, border: '1px solid #e5e7eb' }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="計畫" fill="#93C5FD" radius={[2, 2, 0, 0]} />
          <Bar dataKey="完成" fill="#10B981" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
