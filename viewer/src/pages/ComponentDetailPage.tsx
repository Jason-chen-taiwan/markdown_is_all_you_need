import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { api, type ComponentDetail } from '@/api/client';
import { useProjectStore } from '@/stores/projectStore';
import { useT } from '@/i18n';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { SeverityBadge } from '@/components/shared/SeverityBadge';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';
import type { ComponentStatus } from '@/api/client';

export function ComponentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const t = useT();
  const [detail, setDetail] = useState<ComponentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const { bugs, components } = useProjectStore();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.getComponent(id).then(setDetail).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-gray-400 text-sm">{t('common.loading')}</div>;
  if (!detail) return <div className="text-red-500 text-sm">{t('common.error')}</div>;

  const relatedBugs = bugs.filter(
    (b) => b.component === id || b.affected_components?.includes(id!)
  );

  // Components that depend on this one
  const dependedBy = components.filter(
    (c) => c.dependencies?.some((d) => d.id === id)
  );

  return (
    <div className="max-w-4xl space-y-6">
      <Link to="/architecture" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={14} />
        {t('common.back')}
      </Link>

      <div className="flex gap-6">
        {/* Main content */}
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">{detail.name}</h1>
          <MarkdownRenderer content={detail.body} />
        </div>

        {/* Sidebar */}
        <div className="w-64 shrink-0 space-y-4">
          {/* Metadata */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
            <div>
              <p className="text-xs text-gray-500">{t('component.status')}</p>
              <StatusBadge status={detail.status as ComponentStatus} />
            </div>
            {detail.progress !== undefined && (
              <div>
                <p className="text-xs text-gray-500">{t('component.progress')}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${detail.progress}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{detail.progress}%</span>
                </div>
              </div>
            )}
            {detail.owner && (
              <div>
                <p className="text-xs text-gray-500">{t('component.owner')}</p>
                <p className="text-sm text-gray-700">{detail.owner}</p>
              </div>
            )}
            {detail.priority && (
              <div>
                <p className="text-xs text-gray-500">{t('component.priority')}</p>
                <p className="text-sm text-gray-700 capitalize">{detail.priority}</p>
              </div>
            )}
            {detail.layer && (
              <div>
                <p className="text-xs text-gray-500">{t('component.layer')}</p>
                <p className="text-sm text-gray-700">{detail.layer}</p>
              </div>
            )}
            {detail.tags && detail.tags.length > 0 && (
              <div>
                <p className="text-xs text-gray-500">{t('component.tags')}</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {detail.tags.map((tag) => (
                    <span key={tag} className="px-1.5 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {detail.created && (
              <div>
                <p className="text-xs text-gray-500">{t('component.created')}</p>
                <p className="text-sm text-gray-700">{detail.created}</p>
              </div>
            )}
            {detail.updated && (
              <div>
                <p className="text-xs text-gray-500">{t('component.updated')}</p>
                <p className="text-sm text-gray-700">{detail.updated}</p>
              </div>
            )}
          </div>

          {/* Dependencies */}
          {detail.dependencies && detail.dependencies.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <p className="text-xs font-semibold text-gray-700 mb-2">{t('component.dependencies')}</p>
              <div className="space-y-1.5">
                {detail.dependencies.map((dep) => (
                  <Link
                    key={dep.id}
                    to={`/components/${dep.id}`}
                    className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800"
                  >
                    <ExternalLink size={12} />
                    {dep.id}
                    <span className="text-xs text-gray-400">({dep.type})</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Depended By */}
          {dependedBy.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <p className="text-xs font-semibold text-gray-700 mb-2">{t('component.dependedBy')}</p>
              <div className="space-y-1.5">
                {dependedBy.map((c) => (
                  <Link
                    key={c.id}
                    to={`/components/${c.id}`}
                    className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800"
                  >
                    <ExternalLink size={12} />
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Related Bugs */}
          {relatedBugs.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <p className="text-xs font-semibold text-gray-700 mb-2">{t('component.relatedBugs')}</p>
              <div className="space-y-1.5">
                {relatedBugs.map((bug) => (
                  <Link
                    key={bug.id}
                    to={`/bugs/${bug.id}`}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-gray-700 hover:text-blue-600 truncate">{bug.title}</span>
                    <SeverityBadge severity={bug.severity} />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
