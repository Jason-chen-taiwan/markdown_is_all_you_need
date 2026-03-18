import { useT, type TranslationKey } from '@/i18n';
import type { ComponentStatus } from '@/api/client';

const STATUS_STYLES: Record<ComponentStatus, string> = {
  planned: 'bg-gray-100 text-gray-700 border-gray-300',
  'in-development': 'bg-amber-50 text-amber-700 border-amber-300',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-300',
  deprecated: 'bg-red-50 text-red-700 border-red-300',
};

export function StatusBadge({ status }: { status: ComponentStatus }) {
  const t = useT();
  const key = `status.${status}` as TranslationKey;
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${STATUS_STYLES[status] ?? STATUS_STYLES.planned}`}
    >
      {t(key)}
    </span>
  );
}
