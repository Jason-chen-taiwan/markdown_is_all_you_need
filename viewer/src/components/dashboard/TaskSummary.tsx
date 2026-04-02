const STATUS_COLORS: Record<string, string> = {
  backlog:      '#6B7280',
  todo:         '#9CA3AF',
  'in-progress':'#3B82F6',
  review:       '#8B5CF6',
  done:         '#10B981',
  cancelled:    '#374151',
};

const STATUS_LABELS: Record<string, string> = {
  backlog:      'Backlog',
  todo:         '待辦',
  'in-progress':'進行中',
  review:       '審查中',
  done:         '完成',
  cancelled:    '已取消',
};

interface TaskSummaryProps {
  data: Record<string, number>;
  total: number;
}

export function TaskSummary({ data, total }: TaskSummaryProps) {
  const order = ['done', 'in-progress', 'review', 'todo', 'backlog', 'cancelled'];
  const entries = Object.entries(data).sort(([a], [b]) => order.indexOf(a) - order.indexOf(b));

  let offset = 0;
  const segments = entries.map(([status, count]) => {
    const pct = total > 0 ? (count / total) * 100 : 0;
    const seg = { status, count, pct, offset, color: STATUS_COLORS[status] ?? '#94a3b8' };
    offset += pct;
    return seg;
  });

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">任務狀態分布</h3>
      <div className="flex items-center gap-6">
        <svg width="100" height="100" viewBox="0 0 36 36" className="shrink-0">
          <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="3" />
          {segments.map((seg) => (
            <circle
              key={seg.status}
              cx="18"
              cy="18"
              r="15.915"
              fill="none"
              stroke={seg.color}
              strokeWidth="3"
              strokeDasharray={`${seg.pct} ${100 - seg.pct}`}
              strokeDashoffset={-seg.offset + 25}
              strokeLinecap="round"
            />
          ))}
          <text x="18" y="18" textAnchor="middle" dominantBaseline="central" className="text-[5px] font-bold fill-gray-700">
            {total}
          </text>
        </svg>
        <div className="flex flex-col gap-1.5">
          {segments.map((seg) => (
            <div key={seg.status} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
              <span className="text-xs text-gray-600">{STATUS_LABELS[seg.status] ?? seg.status}</span>
              <span className="text-xs font-semibold text-gray-800">{seg.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
