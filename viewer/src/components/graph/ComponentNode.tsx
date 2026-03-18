import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { useNavigate } from 'react-router-dom';
import type { ComponentNodeData } from '@/hooks/useGraphLayout';
import type { ComponentStatus } from '@/api/client';

const STATUS_COLORS: Record<ComponentStatus, { bg: string; border: string; dot: string }> = {
  planned: { bg: 'bg-gray-50', border: 'border-gray-300', dot: 'bg-gray-400' },
  'in-development': { bg: 'bg-amber-50', border: 'border-amber-300', dot: 'bg-amber-400' },
  completed: { bg: 'bg-emerald-50', border: 'border-emerald-300', dot: 'bg-emerald-400' },
  deprecated: { bg: 'bg-red-50', border: 'border-red-300', dot: 'bg-red-400' },
};

function ComponentNodeInner({ data }: NodeProps & { data: ComponentNodeData }) {
  const navigate = useNavigate();
  const { component, layerColor, bugCount } = data;
  const colors = STATUS_COLORS[component.status] ?? STATUS_COLORS.planned;

  return (
    <div
      onClick={() => navigate(`/components/${component.id}`)}
      className={`${colors.bg} ${colors.border} border-2 rounded-lg px-3 py-2 shadow-sm hover:shadow-md transition-shadow cursor-pointer min-w-[200px]`}
    >
      <Handle type="target" position={Position.Top} className="!bg-gray-400 !w-2 !h-2" />

      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full ${colors.dot}`} />
          <span className="text-xs font-semibold text-gray-800 truncate max-w-[140px]">
            {component.name}
          </span>
        </div>
        {bugCount > 0 && (
          <span className="bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
            {bugCount}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <span
          className="text-[10px] px-1.5 py-0.5 rounded font-medium text-white"
          style={{ backgroundColor: layerColor }}
        >
          {component.layer}
        </span>
        {component.progress !== undefined && (
          <div className="flex items-center gap-1">
            <div className="w-12 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${component.progress}%` }}
              />
            </div>
            <span className="text-[10px] text-gray-500">{component.progress}%</span>
          </div>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-gray-400 !w-2 !h-2" />
    </div>
  );
}

export const ComponentNode = memo(ComponentNodeInner);
