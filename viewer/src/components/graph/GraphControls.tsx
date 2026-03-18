import { useT } from '@/i18n';
import { useFilterStore } from '@/stores/filterStore';
import type { Layer } from '@/api/client';

const STATUSES = ['planned', 'in-development', 'completed', 'deprecated'] as const;

export function GraphControls({ layers }: { layers: Layer[] }) {
  const t = useT();
  const { statusFilter, layerFilter, setStatusFilter, setLayerFilter, clearFilters } =
    useFilterStore();

  return (
    <div className="flex items-center gap-4 flex-wrap">
      {/* Status filter */}
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-gray-500 font-medium">{t('graph.filter.status')}:</span>
        <button
          onClick={() => setStatusFilter(null)}
          className={`px-2 py-1 text-xs rounded transition-colors ${
            !statusFilter ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {t('graph.filter.all')}
        </button>
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(statusFilter === s ? null : s)}
            className={`px-2 py-1 text-xs rounded transition-colors ${
              statusFilter === s ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {t(`status.${s}` as Parameters<typeof t>[0])}
          </button>
        ))}
      </div>

      {/* Layer filter */}
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-gray-500 font-medium">{t('graph.filter.layer')}:</span>
        <button
          onClick={() => setLayerFilter(null)}
          className={`px-2 py-1 text-xs rounded transition-colors ${
            !layerFilter ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {t('graph.filter.all')}
        </button>
        {layers.map((l) => (
          <button
            key={l.id}
            onClick={() => setLayerFilter(layerFilter === l.id ? null : l.id)}
            className={`px-2 py-1 text-xs rounded transition-colors ${
              layerFilter === l.id ? 'text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            style={layerFilter === l.id ? { backgroundColor: l.color } : undefined}
          >
            {l.name}
          </button>
        ))}
      </div>

      {(statusFilter || layerFilter) && (
        <button
          onClick={clearFilters}
          className="px-2 py-1 text-xs text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
        >
          Clear
        </button>
      )}
    </div>
  );
}
