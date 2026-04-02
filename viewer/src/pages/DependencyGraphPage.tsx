import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { GitMerge, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { api } from '@/api/client';
import type { Task } from '@/api/client';

const NODE_W = 160;
const NODE_H = 52;
const COL_W = 220;
const ROW_H = 72;
const PAD_LEFT = 40;
const PAD_TOP = 40;

const STATUS_COLORS: Record<string, string> = {
  backlog: '#6b7280',
  todo: '#2563eb',
  'in-progress': '#eab308',
  review: '#a855f7',
  done: '#16a34a',
  cancelled: '#374151',
};

interface NodePos {
  task: Task;
  x: number;
  y: number;
}

interface Edge {
  from: string;
  to: string;
}

function buildLayout(tasks: Task[]): { nodes: NodePos[]; edges: Edge[] } {
  const taskMap = new Map(tasks.map((t) => [t.id, t]));

  const edges: Edge[] = [];
  for (const task of tasks) {
    if (task.blocked_by) {
      for (const blockerId of task.blocked_by) {
        if (taskMap.has(blockerId)) {
          edges.push({ from: blockerId, to: task.id });
        }
      }
    }
  }

  const columnOf = new Map<string, number>();
  const visited = new Set<string>();

  function assignColumn(id: string): number {
    if (columnOf.has(id)) return columnOf.get(id)!;
    if (visited.has(id)) {
      columnOf.set(id, 0);
      return 0;
    }
    visited.add(id);
    const task = taskMap.get(id);
    if (!task || !task.blocked_by || task.blocked_by.length === 0) {
      columnOf.set(id, 0);
      return 0;
    }
    const maxBlockerCol = Math.max(
      ...task.blocked_by
        .filter((bid) => taskMap.has(bid))
        .map((bid) => assignColumn(bid))
    );
    const col = maxBlockerCol + 1;
    columnOf.set(id, col);
    return col;
  }

  for (const task of tasks) {
    assignColumn(task.id);
  }

  const byColumn = new Map<number, Task[]>();
  for (const task of tasks) {
    const col = columnOf.get(task.id) ?? 0;
    if (!byColumn.has(col)) byColumn.set(col, []);
    byColumn.get(col)!.push(task);
  }

  const positions = new Map<string, { x: number; y: number }>();
  for (const [col, colTasks] of byColumn.entries()) {
    colTasks.forEach((task, rowIdx) => {
      positions.set(task.id, {
        x: PAD_LEFT + col * COL_W,
        y: PAD_TOP + rowIdx * ROW_H,
      });
    });
  }

  const nodes: NodePos[] = tasks.map((task) => {
    const pos = positions.get(task.id) ?? { x: PAD_LEFT, y: PAD_TOP };
    return { task, x: pos.x, y: pos.y };
  });

  return { nodes, edges };
}

function edgePath(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number
): string {
  const x1 = fromX + NODE_W;
  const y1 = fromY + NODE_H / 2;
  const x2 = toX;
  const y2 = toY + NODE_H / 2;
  const cx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${cx} ${y1} ${cx} ${y2} ${x2} ${y2}`;
}

export default function DependencyGraphPage() {
  const navigate = useNavigate();
  const svgRef = useRef<SVGSVGElement>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showOnlyWithDeps, setShowOnlyWithDeps] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    api
      .getTasks()
      .then((data) => {
        setTasks(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load tasks');
        setLoading(false);
      });
  }, []);

  const filteredTasks = showOnlyWithDeps
    ? tasks.filter(
        (t) =>
          (t.blocked_by && t.blocked_by.length > 0) ||
          (t.blocks && t.blocks.length > 0)
      )
    : tasks;

  const hasDependencies = tasks.some(
    (t) => t.blocked_by && t.blocked_by.length > 0
  );

  const { nodes, edges } = buildLayout(filteredTasks);

  const maxX = nodes.reduce((m, n) => Math.max(m, n.x + NODE_W), 0);
  const maxY = nodes.reduce((m, n) => Math.max(m, n.y + NODE_H), 0);
  const svgWidth = maxX + PAD_LEFT;
  const svgHeight = maxY + PAD_TOP;

  const nodeMap = new Map(nodes.map((n) => [n.task.id, n]));

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    setZoom((z) => Math.min(3, Math.max(0.3, z - e.deltaY * 0.001)));
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as SVGElement).closest('[data-node]')) return;
    dragging.current = true;
    lastMouse.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastMouse.current.x;
    const dy = e.clientY - lastMouse.current.y;
    lastMouse.current = { x: e.clientX, y: e.clientY };
    setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
  }, []);

  const handleMouseUp = useCallback(() => {
    dragging.current = false;
  }, []);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Loading dependency graph…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-500">
        {error}
      </div>
    );
  }

  if (!hasDependencies) {
    return (
      <div className="p-8">
        <div className="flex items-center gap-2 mb-4">
          <GitMerge className="w-5 h-5 text-gray-400" />
          <h1 className="text-xl font-semibold text-gray-800">Dependency Graph</h1>
        </div>
        <div className="flex flex-col items-center justify-center h-64 text-gray-400 border border-dashed border-gray-200 rounded-lg">
          <GitMerge className="w-10 h-10 mb-3 opacity-40" />
          <p className="text-sm">No tasks have <code className="font-mono text-xs">blocked_by</code> dependencies set.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100 bg-white shrink-0">
        <div className="flex items-center gap-3">
          <GitMerge className="w-5 h-5 text-gray-500" />
          <h1 className="text-lg font-semibold text-gray-800">Dependency Graph</h1>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
            {filteredTasks.length} tasks · {edges.length} edges
          </span>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showOnlyWithDeps}
              onChange={(e) => setShowOnlyWithDeps(e.target.checked)}
              className="rounded"
            />
            Only tasks with dependencies
          </label>
          <div className="flex items-center gap-1 ml-3">
            <button
              onClick={() => setZoom((z) => Math.min(3, z + 0.2))}
              className="p-1.5 rounded hover:bg-gray-100 text-gray-500"
              title="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(0.3, z - 0.2))}
              className="p-1.5 rounded hover:bg-gray-100 text-gray-500"
              title="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={resetView}
              className="p-1.5 rounded hover:bg-gray-100 text-gray-500"
              title="Reset view"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        className="flex-1 overflow-hidden bg-gray-50 relative"
        style={{ cursor: dragging.current ? 'grabbing' : 'grab' }}
      >
        <svg
          ref={svgRef}
          width="100%"
          height="100%"
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <defs>
            <marker
              id="arrowhead"
              markerWidth="8"
              markerHeight="6"
              refX="8"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 8 3, 0 6" fill="#4b5563" />
            </marker>
          </defs>
          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            <rect
              x={0}
              y={0}
              width={svgWidth}
              height={svgHeight}
              fill="transparent"
            />

            {edges.map((edge, i) => {
              const fromNode = nodeMap.get(edge.from);
              const toNode = nodeMap.get(edge.to);
              if (!fromNode || !toNode) return null;
              return (
                <path
                  key={i}
                  d={edgePath(fromNode.x, fromNode.y, toNode.x, toNode.y)}
                  fill="none"
                  stroke="#4b5563"
                  strokeWidth={1.5}
                  markerEnd="url(#arrowhead)"
                  opacity={0.6}
                />
              );
            })}

            {nodes.map(({ task, x, y }) => {
              const color = STATUS_COLORS[task.status] ?? '#6b7280';
              const label =
                task.title.length > 18
                  ? task.title.slice(0, 17) + '…'
                  : task.title;
              return (
                <g
                  key={task.id}
                  data-node="true"
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate(`/tasks/${task.id}`)}
                >
                  <rect
                    x={x}
                    y={y}
                    width={NODE_W}
                    height={NODE_H}
                    rx={6}
                    ry={6}
                    fill="white"
                    stroke={color}
                    strokeWidth={2}
                    filter="drop-shadow(0 1px 3px rgba(0,0,0,0.10))"
                  />
                  <rect
                    x={x}
                    y={y}
                    width={4}
                    height={NODE_H}
                    rx={3}
                    ry={0}
                    fill={color}
                  />
                  <text
                    x={x + 12}
                    y={y + 18}
                    fontSize={9}
                    fontFamily="ui-monospace, monospace"
                    fill="#9ca3af"
                  >
                    {task.id}
                  </text>
                  <text
                    x={x + 12}
                    y={y + 34}
                    fontSize={11}
                    fontFamily="ui-sans-serif, system-ui, sans-serif"
                    fontWeight={500}
                    fill="#1f2937"
                  >
                    {label}
                  </text>
                  <text
                    x={x + NODE_W - 8}
                    y={y + NODE_H - 8}
                    fontSize={9}
                    fontFamily="ui-sans-serif, system-ui, sans-serif"
                    fill={color}
                    textAnchor="end"
                  >
                    {task.status}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
}
