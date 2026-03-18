import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api, type BugDetail } from '@/api/client';
import { useProjectStore } from '@/stores/projectStore';
import { useT } from '@/i18n';
import { SeverityBadge } from '@/components/shared/SeverityBadge';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';
import type { BugStatus } from '@/api/client';

const BUG_STATUS_STYLES: Record<string, string> = {
  open: 'bg-red-100 text-red-700',
  investigating: 'bg-yellow-100 text-yellow-700',
  'in-progress': 'bg-blue-100 text-blue-700',
  resolved: 'bg-green-100 text-green-700',
  closed: 'bg-gray-100 text-gray-700',
  'wont-fix': 'bg-gray-100 text-gray-500',
};

export function BugDetailPage() {
  const { id } = useParams<{ id: string }>();
  const t = useT();
  const [detail, setDetail] = useState<BugDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const { components } = useProjectStore();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.getBug(id).then(setDetail).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-gray-400 text-sm">{t('common.loading')}</div>;
  if (!detail) return <div className="text-red-500 text-sm">{t('common.error')}</div>;

  const linkedComponent = components.find((c) => c.id === detail.component);

  return (
    <div className="max-w-4xl space-y-6">
      <Link to="/bugs" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={14} />
        {t('common.back')}
      </Link>

      <div className="flex gap-6">
        {/* Main content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm font-mono text-gray-400">{detail.id}</span>
            <h1 className="text-2xl font-bold text-gray-800">{detail.title}</h1>
          </div>
          <MarkdownRenderer content={detail.body} />
        </div>

        {/* Sidebar */}
        <div className="w-64 shrink-0 space-y-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
            <div>
              <p className="text-xs text-gray-500">{t('bug.status')}</p>
              <span
                className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                  BUG_STATUS_STYLES[detail.status] ?? BUG_STATUS_STYLES.open
                }`}
              >
                {t(`bugStatus.${detail.status as BugStatus}` as Parameters<typeof t>[0])}
              </span>
            </div>
            <div>
              <p className="text-xs text-gray-500">{t('bug.severity')}</p>
              <SeverityBadge severity={detail.severity} />
            </div>
            {linkedComponent && (
              <div>
                <p className="text-xs text-gray-500">{t('bug.component')}</p>
                <Link
                  to={`/components/${linkedComponent.id}`}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  {linkedComponent.name}
                </Link>
              </div>
            )}
            {detail.assignee && (
              <div>
                <p className="text-xs text-gray-500">{t('bug.assignee')}</p>
                <p className="text-sm text-gray-700">{detail.assignee}</p>
              </div>
            )}
            {detail.reporter && (
              <div>
                <p className="text-xs text-gray-500">{t('bug.reporter')}</p>
                <p className="text-sm text-gray-700">{detail.reporter}</p>
              </div>
            )}
            {detail.created && (
              <div>
                <p className="text-xs text-gray-500">{t('bug.created')}</p>
                <p className="text-sm text-gray-700">{detail.created}</p>
              </div>
            )}
            {detail.updated && (
              <div>
                <p className="text-xs text-gray-500">{t('bug.updated')}</p>
                <p className="text-sm text-gray-700">{detail.updated}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
