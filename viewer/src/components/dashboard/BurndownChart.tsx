import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ReferenceLine, ResponsiveContainer,
} from 'recharts';
import type { Task, SprintDetail } from '@/api/client';

interface BurndownChartProps {
  sprint: SprintDetail;
  tasks: Task[];
}

function buildIdealLine(
  startDate: string,
  endDate: string,
  totalPoints: number,
): { date: string; ideal: number }[] {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const days = Math.max(
    1,
    Math.round((end.getTime() - start.getTime()) / 86400000),
  );
  const step = totalPoints / days;
  const result: { date: string; ideal: number }[] = [];
  for (let i = 0; i <= days; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    result.push({
      date: d.toISOString().split('T')[0],
      ideal: Math.max(0, Math.round((totalPoints - step * i) * 10) / 10),
    });
  }
  return result;
}

function buildActualLine(
  tasks: Task[],
  startDate: string,
  endDate: string,
  totalPoints: number,
): { date: string; actual: number }[] {
  // Group resolved tasks by date
  const resolvedByDate: Record<string, number> = {};
  for (const t of tasks) {
    if (t.status === 'done' && t.resolved) {
      const d = t.resolved.split('T')[0];
      resolvedByDate[d] = (resolvedByDate[d] ?? 0) + (t.estimate ?? 0);
    }
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  const today = new Date();
  const cutoff = today < end ? today : end;
  const days = Math.max(
    1,
    Math.round((end.getTime() - start.getTime()) / 86400000),
  );

  let remaining = totalPoints;
  const result: { date: string; actual: number }[] = [];

  for (let i = 0; i <= days; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    if (d > cutoff) break;
    const dateStr = d.toISOString().split('T')[0];
    remaining -= resolvedByDate[dateStr] ?? 0;
    result.push({ date: dateStr, actual: Math.max(0, remaining) });
  }
  return result;
}

export function BurndownChart({ sprint, tasks }: BurndownChartProps) {
  if (!sprint.start_date || !sprint.end_date) {
    return (
      <div className="text-xs text-gray-600 italic py-4 text-center">
        需要設定 Sprint 開始與結束日期才能顯示 Burndown
      </div>
    );
  }

  const totalPoints = tasks.reduce((s, t) => s + (t.estimate ?? 0), 0);
  if (totalPoints === 0) {
    return (
      <div className="text-xs text-gray-600 italic py-4 text-center">
        任務尚無估算點數
      </div>
    );
  }

  const idealData = buildIdealLine(sprint.start_date, sprint.end_date, totalPoints);
  const actualData = buildActualLine(tasks, sprint.start_date, sprint.end_date, totalPoints);

  // Merge by date
  const dateMap = new Map<string, { date: string; ideal?: number; actual?: number }>();
  for (const d of idealData) dateMap.set(d.date, { date: d.date, ideal: d.ideal });
  for (const d of actualData) {
    const existing = dateMap.get(d.date);
    if (existing) existing.actual = d.actual;
    else dateMap.set(d.date, { date: d.date, actual: d.actual });
  }
  const chartData = [...dateMap.values()].sort((a, b) => a.date.localeCompare(b.date));

  // Shorten date labels to MM/DD
  const formatDate = (d: string) => d.slice(5);

  const today = new Date().toISOString().split('T')[0];

  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-gray-500 font-medium mb-3">Burndown Chart</p>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={chartData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            tick={{ fontSize: 10, fill: '#6B7280' }}
            axisLine={{ stroke: '#374151' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 10, fill: '#6B7280' }}
            axisLine={false}
            tickLine={false}
            width={28}
          />
          <Tooltip
            contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 6, fontSize: 12 }}
            labelStyle={{ color: '#9CA3AF' }}
            itemStyle={{ color: '#E5E7EB' }}
            labelFormatter={(v) => `日期: ${v}`}
          />
          <Legend
            wrapperStyle={{ fontSize: 11, color: '#9CA3AF' }}
            formatter={(v) => v === 'ideal' ? '理想線' : '實際線'}
          />
          {today >= sprint.start_date && today <= sprint.end_date && (
            <ReferenceLine x={today} stroke="#F59E0B" strokeDasharray="4 2" label={{ value: '今天', fill: '#F59E0B', fontSize: 10 }} />
          )}
          <Line
            type="linear"
            dataKey="ideal"
            stroke="#6B7280"
            strokeDasharray="5 3"
            strokeWidth={1.5}
            dot={false}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="actual"
            stroke="#3B82F6"
            strokeWidth={2}
            dot={{ r: 3, fill: '#3B82F6' }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
