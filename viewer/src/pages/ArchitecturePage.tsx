import { useT } from '@/i18n';
import { useProjectStore } from '@/stores/projectStore';
import { ArchitectureGraph } from '@/components/graph/ArchitectureGraph';
import { GraphControls } from '@/components/graph/GraphControls';

export function ArchitecturePage() {
  const t = useT();
  const { project, isLoading } = useProjectStore();

  if (isLoading) {
    return <div className="text-gray-400 text-sm">{t('common.loading')}</div>;
  }

  return (
    <div className="h-full flex flex-col gap-3 -m-6">
      <div className="px-6 pt-6">
        <h2 className="text-lg font-bold text-gray-800 mb-3">{t('graph.title')}</h2>
        <GraphControls layers={project?.layers ?? []} />
      </div>
      <div className="flex-1 min-h-0">
        <ArchitectureGraph />
      </div>
    </div>
  );
}
