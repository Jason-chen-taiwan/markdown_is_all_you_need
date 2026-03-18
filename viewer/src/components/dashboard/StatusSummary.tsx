import { useT } from '@/i18n';
import type { ComponentStatus } from '@/api/client';

const STATUS_COLORS: Record<string, string> = {
  planned: '#9CA3AF',
  'in-development': '#F59E0B',
  completed: '#10B981',
  deprecated: '#EF4444',
};

interface StatusSummaryProps {
  data: Record<string, number>;
  total: number;
}

export function StatusSummary({ data, total }: StatusSummaryProps) {
  const t = useT();

  // Calculate SVG donut chart
  const entries = Object.entries(data).sort(([a], [b]) => {
    const order = ['completed', 'in-development', 'planned', 'deprecated'];
    return order.indexOf(a) - order.indexOf(b);
  });

  let offset = 0;
  const segments = entries.map(([status, count]) => {
    const pct = total > 0 ? (count / total) * 100 : 0;
    const segment = { status, count, pct, offset, color: STATUS_COLORS[status] ?? '#94a3b8' };
    offset += pct;
    return segment;
  });

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">{t('dashboard.byStatus')}</h3>
      <div className="flex items-center gap-6">
        {/* Donut Chart */}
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

        {/* Legend */}
        <div className="flex flex-col gap-1.5">
          {segments.map((seg) => (
            <div key={seg.status} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
              <span className="text-xs text-gray-600">
                {t(`status.${seg.status as ComponentStatus}` as Parameters<typeof t>[0])}
              </span>
              <span className="text-xs font-semibold text-gray-800">{seg.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
