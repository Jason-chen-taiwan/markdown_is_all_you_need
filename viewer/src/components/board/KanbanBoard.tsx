import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { BoardColumn } from './BoardColumn';
import { TaskCard } from './TaskCard';
import { useTaskStore } from '@/stores/taskStore';
import { showToast } from '@/components/shared/Toast';
import type { Task, WorkflowDef } from '@/api/client';

function isValidTransition(workflow: WorkflowDef, from: string, to: string): boolean {
  const rule = workflow.transitions.find((t) => t.from === from);
  if (!rule) return true; // no rule = allow
  return rule.to.includes(to);
}

interface KanbanBoardProps {
  workflow: WorkflowDef;
}

export function KanbanBoard({ workflow }: KanbanBoardProps) {
  const { tasks, updateTask } = useTaskStore();
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  // Group tasks by status
  const tasksByStatus = workflow.states.reduce<Record<string, Task[]>>((acc, state) => {
    acc[state.id] = tasks.filter((t) => t.status === state.id);
    return acc;
  }, {});

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id);
    setActiveTask(task ?? null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id as string;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    // Determine target column (over could be a column or another task)
    let targetStatus: string | null = null;

    // Check if dropped onto a column (droppable)
    const isColumn = workflow.states.some((s) => s.id === over.id);
    if (isColumn) {
      targetStatus = over.id as string;
    } else {
      // Dropped onto another task — find that task's column
      const overTask = tasks.find((t) => t.id === over.id);
      if (overTask) targetStatus = overTask.status;
    }

    if (!targetStatus || targetStatus === task.status) return;

    // Validate workflow transition
    if (!isValidTransition(workflow, task.status, targetStatus)) {
      showToast(
        `不允許的狀態轉換：${task.status} → ${targetStatus}`,
        'error'
      );
      return;
    }

    // Optimistically update UI then persist
    updateTask(taskId, { status: targetStatus });
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 min-h-0">
        {workflow.states.map((state) => (
          <BoardColumn
            key={state.id}
            state={state}
            tasks={tasksByStatus[state.id] ?? []}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
