import { useMemo } from 'react';
import dagre from 'dagre';
import type { Node, Edge } from '@xyflow/react';
import type { Component, Layer } from '@/api/client';

export interface ComponentNodeData {
  label: string;
  component: Component;
  layerColor: string;
  bugCount: number;
  [key: string]: unknown;
}

const NODE_WIDTH = 220;
const NODE_HEIGHT = 80;

export function useGraphLayout(
  components: Component[],
  layers: Layer[],
  bugCountMap: Record<string, number>,
  statusFilter: string | null,
  layerFilter: string | null
) {
  return useMemo(() => {
    // Filter components
    let filtered = components;
    if (statusFilter) {
      filtered = filtered.filter((c) => c.status === statusFilter);
    }
    if (layerFilter) {
      filtered = filtered.filter((c) => c.layer === layerFilter);
    }

    const filteredIds = new Set(filtered.map((c) => c.id));
    const layerColorMap = new Map(layers.map((l) => [l.id, l.color]));

    // Build dagre graph
    const g = new dagre.graphlib.Graph();
    g.setDefaultEdgeLabel(() => ({}));
    g.setGraph({
      rankdir: 'TB',
      nodesep: 40,
      ranksep: 80,
      marginx: 20,
      marginy: 20,
    });

    // Add nodes
    for (const comp of filtered) {
      g.setNode(comp.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
    }

    // Add edges (only between visible nodes)
    const edges: Edge[] = [];
    for (const comp of filtered) {
      if (!comp.dependencies) continue;
      for (const dep of comp.dependencies) {
        if (filteredIds.has(dep.id)) {
          g.setEdge(comp.id, dep.id);
          edges.push({
            id: `${comp.id}-${dep.id}`,
            source: comp.id,
            target: dep.id,
            type: 'dependency',
            data: { depType: dep.type, description: dep.description },
            animated: dep.type === 'requires',
            style: {
              stroke: dep.type === 'requires' ? '#6366f1' : '#94a3b8',
              strokeWidth: dep.type === 'requires' ? 2 : 1,
              strokeDasharray: dep.type === 'uses' ? '5 5' : undefined,
            },
          });
        }
      }
    }

    // Compute layout
    dagre.layout(g);

    // Convert to React Flow nodes
    const nodes: Node<ComponentNodeData>[] = filtered.map((comp) => {
      const pos = g.node(comp.id);
      return {
        id: comp.id,
        type: 'componentNode',
        position: {
          x: (pos?.x ?? 0) - NODE_WIDTH / 2,
          y: (pos?.y ?? 0) - NODE_HEIGHT / 2,
        },
        data: {
          label: comp.name,
          component: comp,
          layerColor: layerColorMap.get(comp.layer) ?? '#94a3b8',
          bugCount: bugCountMap[comp.id] ?? 0,
        },
      };
    });

    return { nodes, edges };
  }, [components, layers, bugCountMap, statusFilter, layerFilter]);
}
