import { useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  ReactFlowProvider,
  type NodeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ComponentNode } from './ComponentNode';
import { useGraphLayout } from '@/hooks/useGraphLayout';
import { useProjectStore } from '@/stores/projectStore';
import { useFilterStore } from '@/stores/filterStore';
import type { ComponentStatus } from '@/api/client';

const nodeTypes: NodeTypes = {
  componentNode: ComponentNode as NodeTypes['componentNode'],
};

const STATUS_MINIMAP_COLORS: Record<ComponentStatus, string> = {
  planned: '#9CA3AF',
  'in-development': '#F59E0B',
  completed: '#10B981',
  deprecated: '#EF4444',
};

function GraphInner() {
  const { fitView } = useReactFlow();
  const { components, project, bugs } = useProjectStore();
  const { statusFilter, layerFilter } = useFilterStore();

  // Compute bug counts per component
  const bugCountMap: Record<string, number> = {};
  for (const bug of bugs) {
    if (bug.status !== 'closed' && bug.status !== 'resolved') {
      bugCountMap[bug.component] = (bugCountMap[bug.component] ?? 0) + 1;
    }
  }

  const { nodes, edges } = useGraphLayout(
    components,
    project?.layers ?? [],
    bugCountMap,
    statusFilter,
    layerFilter
  );

  const onInit = useCallback(() => {
    setTimeout(() => fitView({ padding: 0.1 }), 100);
  }, [fitView]);

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onInit={onInit}
      fitView
      minZoom={0.2}
      maxZoom={2}
      defaultEdgeOptions={{
        type: 'smoothstep',
      }}
    >
      <Background color="#e2e8f0" gap={16} />
      <Controls />
      <MiniMap
        nodeColor={(node) => {
          const status = (node.data as { component?: { status?: ComponentStatus } })?.component?.status;
          return status ? STATUS_MINIMAP_COLORS[status] : '#94a3b8';
        }}
        maskColor="rgba(0, 0, 0, 0.1)"
        className="!bg-white !border-gray-200"
      />
    </ReactFlow>
  );
}

export function ArchitectureGraph() {
  return (
    <ReactFlowProvider>
      <GraphInner />
    </ReactFlowProvider>
  );
}
