import { useT } from '@/i18n';
import type { BugSeverity } from '@/api/client';

const SEVERITY_STYLES: Record<BugSeverity, string> = {
  low: 'bg-blue-50 text-blue-700 border-blue-300',
  medium: 'bg-amber-50 text-amber-700 border-amber-300',
  high: 'bg-orange-50 text-orange-700 border-orange-300',
  critical: 'bg-red-50 text-red-700 border-red-300',
};

export function SeverityBadge({ severity }: { severity: BugSeverity }) {
  const t = useT();
  const key = `severity.${severity}` as Parameters<typeof t>[0];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${SEVERITY_STYLES[severity]}`}
    >
      {t(key)}
    </span>
  );
}
