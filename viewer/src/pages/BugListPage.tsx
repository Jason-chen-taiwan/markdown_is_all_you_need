import { Link } from 'react-router-dom';
import { useProjectStore } from '@/stores/projectStore';
import { useFilterStore } from '@/stores/filterStore';
import { useT } from '@/i18n';
import { SeverityBadge } from '@/components/shared/SeverityBadge';
import type { BugStatus, BugSeverity } from '@/api/client';

const BUG_STATUS_STYLES: Record<string, string> = {
  open: 'bg-red-100 text-red-700',
  investigating: 'bg-yellow-100 text-yellow-700',
  'in-progress': 'bg-blue-100 text-blue-700',
  resolved: 'bg-green-100 text-green-700',
  closed: 'bg-gray-100 text-gray-700',
  'wont-fix': 'bg-gray-100 text-gray-500',
};

export function BugListPage() {
  const t = useT();
  const { bugs, components, isLoading } = useProjectStore();
  const { severityFilter, setSeverityFilter } = useFilterStore();

  if (isLoading) return <div className="text-gray-400 text-sm">{t('common.loading')}</div>;

  const filteredBugs = severityFilter
    ? bugs.filter((b) => b.severity === severityFilter)
    : bugs;

  const componentMap = new Map(components.map((c) => [c.id, c.name]));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800">{t('bug.title')}</h2>
        <div className="flex items-center gap-1.5">
          {(['critical', 'high', 'medium', 'low'] as BugSeverity[]).map((s) => (
            <button
              key={s}
              onClick={() => setSeverityFilter(severityFilter === s ? null : s)}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                severityFilter === s ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {t(`severity.${s}` as Parameters<typeof t>[0])}
            </button>
          ))}
          {severityFilter && (
            <button
              onClick={() => setSeverityFilter(null)}
              className="px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {filteredBugs.length === 0 ? (
        <p className="text-sm text-gray-400">{t('common.noData')}</p>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 text-left">
                <th className="px-4 py-2 text-xs font-medium text-gray-500">ID</th>
                <th className="px-4 py-2 text-xs font-medium text-gray-500">{t('bug.title')}</th>
                <th className="px-4 py-2 text-xs font-medium text-gray-500">{t('bug.component')}</th>
                <th className="px-4 py-2 text-xs font-medium text-gray-500">{t('bug.severity')}</th>
                <th className="px-4 py-2 text-xs font-medium text-gray-500">{t('bug.status')}</th>
                <th className="px-4 py-2 text-xs font-medium text-gray-500">{t('bug.assignee')}</th>
                <th className="px-4 py-2 text-xs font-medium text-gray-500">{t('bug.updated')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredBugs.map((bug) => (
                <tr key={bug.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <Link to={`/bugs/${bug.id}`} className="text-xs font-mono text-blue-600 hover:text-blue-800">
                      {bug.id}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link to={`/bugs/${bug.id}`} className="text-sm text-gray-700 hover:text-blue-600">
                      {bug.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/components/${bug.component}`}
                      className="text-xs text-gray-500 hover:text-blue-600"
                    >
                      {componentMap.get(bug.component) ?? bug.component}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <SeverityBadge severity={bug.severity} />
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                        BUG_STATUS_STYLES[bug.status] ?? BUG_STATUS_STYLES.open
                      }`}
                    >
                      {t(`bugStatus.${bug.status as BugStatus}` as Parameters<typeof t>[0])}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{bug.assignee ?? '-'}</td>
                  <td className="px-4 py-3 text-xs text-gray-400">{bug.updated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
