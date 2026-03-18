import { useT } from '@/i18n';
import type { BugSeverity } from '@/api/client';

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#EF4444',
  high: '#F97316',
  medium: '#F59E0B',
  low: '#3B82F6',
};

interface BugSummaryProps {
  data: Record<string, number>;
  total: number;
}

export function BugSummary({ data, total }: BugSummaryProps) {
  const t = useT();

  const entries = ['critical', 'high', 'medium', 'low']
    .filter((s) => data[s])
    .map((s) => ({ severity: s, count: data[s] }));

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">{t('dashboard.bySeverity')}</h3>
      {total === 0 ? (
        <p className="text-xs text-gray-400">{t('common.noData')}</p>
      ) : (
        <div className="space-y-2">
          {entries.map(({ severity, count }) => (
            <div key={severity} className="flex items-center gap-2">
              <span className="text-xs text-gray-600 w-14">
                {t(`severity.${severity as BugSeverity}` as Parameters<typeof t>[0])}
              </span>
              <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(count / total) * 100}%`,
                    backgroundColor: SEVERITY_COLORS[severity],
                  }}
                />
              </div>
              <span className="text-xs font-semibold text-gray-700 w-6 text-right">{count}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
