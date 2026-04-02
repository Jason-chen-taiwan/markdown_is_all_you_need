import { useEffect, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Zap, Layers } from 'lucide-react';
import { useTaskStore } from '@/stores/taskStore';
import { useSprintStore } from '@/stores/sprintStore';
import type { Task, Sprint } from '@/api/client';

const PRIORITY_COLORS: Record<string, string> = {
  critical: 'border-l-red-500',
  high:     'border-l-orange-400',
  medium:   'border-l-yellow-400',
  low:      'border-l-gray-600',
};

// ---- Draggable task row ----
function PlanningCard({ task, isDragging }: { task: Task; isDragging?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 bg-gray-800 border border-gray-700 border-l-2 ${PRIORITY_COLORS[task.priority] ?? 'border-l-gray-600'} rounded px-3 py-2 text-sm`}
    >
      <button {...attributes} {...listeners} className="text-gray-600 hover:text-gray-400 cursor-grab active:cursor-grabbing shrink-0">
        <GripVertical size={14} />
      </button>
      <span className="font-mono text-xs text-gray-500 shrink-0">{task.id}</span>
      <span className="flex-1 min-w-0 text-gray-300 truncate">{task.title}</span>
      {task.estimate && (
        <span className="text-xs text-gray-500 shrink-0">{task.estimate}pt</span>
      )}
    </div>
  );
}

// Overlay card (no sortable, just visual)
function OverlayCard({ task }: { task: Task }) {
  return (
    <div className={`flex items-center gap-2 bg-gray-800 border border-blue-500 border-l-2 ${PRIORITY_COLORS[task.priority] ?? 'border-l-gray-600'} rounded px-3 py-2 text-sm shadow-xl`}>
      <GripVertical size={14} className="text-gray-500 shrink-0" />
      <span className="font-mono text-xs text-gray-500 shrink-0">{task.id}</span>
      <span className="flex-1 min-w-0 text-gray-300 truncate">{task.title}</span>
      {task.estimate && <span className="text-xs text-gray-500 shrink-0">{task.estimate}pt</span>}
    </div>
  );
}

// ---- Droppable column ----
function DroppableZone({
  id,
  tasks,
  activeId,
}: {
  id: string;
  tasks: Task[];
  activeId: string | null;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={`flex-1 min-h-32 rounded-lg transition-colors p-1 ${isOver ? 'bg-blue-900/20 ring-1 ring-blue-600' : ''}`}
    >
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-1.5">
          {tasks.map((t) => (
            <PlanningCard key={t.id} task={t} isDragging={t.id === activeId} />
          ))}
        </div>
      </SortableContext>
      {tasks.length === 0 && (
        <div className={`flex items-center justify-center h-24 text-xs text-gray-600 border-2 border-dashed rounded-lg transition-colors ${isOver ? 'border-blue-600 text-blue-500' : 'border-gray-800'}`}>
          拖曳任務到此處
        </div>
      )}
    </div>
  );
}

export function SprintPlanningPage() {
  const { tasks, fetchTasks } = useTaskStore();
  const { sprints, fetchSprints } = useSprintStore();
  const [selectedSprintId, setSelectedSprintId] = useState<string>('');
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    fetchTasks();
    fetchSprints();
  }, [fetchTasks, fetchSprints]);

  // Auto-select active sprint
  useEffect(() => {
    if (selectedSprintId) return;
    const active = sprints.find((s) => s.status === 'active');
    if (active) setSelectedSprintId(active.id);
    else if (sprints.length > 0) setSelectedSprintId(sprints[0].id);
  }, [sprints, selectedSprintId]);

  const { updateTask } = useTaskStore.getState();

  const selectedSprint: Sprint | undefined = sprints.find((s) => s.id === selectedSprintId);

  // Backlog = tasks with no sprint (or sprint !== selected) and not done/cancelled
  const backlogTasks = tasks.filter(
    (t) => !t.sprint && t.status !== 'done' && t.status !== 'cancelled'
  );

  // Sprint tasks = tasks assigned to selected sprint
  const sprintTasks = tasks.filter((t) => t.sprint === selectedSprintId);

  const sprintPoints = sprintTasks.reduce((s, t) => s + (t.estimate ?? 0), 0);
  const plannedPoints = selectedSprint?.velocity_planned ?? 0;

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragStart = ({ active }: DragStartEvent) => {
    setActiveId(active.id as string);
  };

  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    setActiveId(null);
    if (!over) return;

    const taskId = active.id as string;
    const overId = over.id as string;

    // Determine target: 'backlog-zone' → remove sprint, 'sprint-zone' → assign sprint
    // or dropping onto a task in the sprint zone
    const isDropOnSprintZone = overId === 'sprint-zone' || sprintTasks.some((t) => t.id === overId);
    const isDropOnBacklogZone = overId === 'backlog-zone' || backlogTasks.some((t) => t.id === overId);

    const draggedTask = tasks.find((t) => t.id === taskId);
    if (!draggedTask) return;

    if (isDropOnSprintZone && draggedTask.sprint !== selectedSprintId) {
      await updateTask(taskId, { sprint: selectedSprintId });
    } else if (isDropOnBacklogZone && draggedTask.sprint) {
      await updateTask(taskId, { sprint: null });
    }
  };

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b border-gray-800 shrink-0">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-white">Sprint 規劃</h1>
          <div className="flex items-center gap-3">
            {selectedSprint && plannedPoints > 0 && (
              <div className="text-xs text-gray-400">
                容量:{' '}
                <span className={sprintPoints > plannedPoints ? 'text-red-400 font-medium' : 'text-green-400 font-medium'}>
                  {sprintPoints}
                </span>
                /{plannedPoints} pts
              </div>
            )}
            <select
              value={selectedSprintId}
              onChange={(e) => setSelectedSprintId(e.target.value)}
              className="text-sm bg-gray-800 border border-gray-700 text-gray-300 rounded px-3 py-1.5 outline-none focus:border-blue-500"
            >
              {sprints
                .filter((s) => s.status !== 'completed' && s.status !== 'cancelled')
                .map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {/* Two-panel body */}
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex flex-1 overflow-hidden gap-0">
          {/* Left: Backlog */}
          <div className="w-1/2 flex flex-col overflow-hidden border-r border-gray-800">
            <div className="px-5 py-3 border-b border-gray-800 shrink-0 flex items-center gap-2">
              <Layers size={15} className="text-gray-500" />
              <span className="text-sm font-medium text-gray-300">待辦清單</span>
              <span className="text-xs text-gray-600">({backlogTasks.length})</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <DroppableZone id="backlog-zone" tasks={backlogTasks} activeId={activeId} />
            </div>
          </div>

          {/* Right: Sprint */}
          <div className="w-1/2 flex flex-col overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-800 shrink-0 flex items-center gap-2">
              <Zap size={15} className="text-green-500" />
              <span className="text-sm font-medium text-gray-300">
                {selectedSprint?.name ?? 'Sprint'}
              </span>
              <span className="text-xs text-gray-600">({sprintTasks.length} 任務)</span>
              {sprintPoints > 0 && (
                <span className="ml-auto text-xs text-gray-500">{sprintPoints} pts</span>
              )}
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {selectedSprintId ? (
                <DroppableZone id="sprint-zone" tasks={sprintTasks} activeId={activeId} />
              ) : (
                <div className="flex items-center justify-center h-24 text-sm text-gray-500">
                  請選擇 Sprint
                </div>
              )}
            </div>
          </div>
        </div>

        <DragOverlay>
          {activeTask && <OverlayCard task={activeTask} />}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
