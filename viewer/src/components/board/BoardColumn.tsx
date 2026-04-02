import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ChevronRight } from 'lucide-react';
import { TaskCard } from './TaskCard';
import { QuickCreateTask } from './QuickCreateTask';
import type { Task, WorkflowState } from '@/api/client';
import { useBoardStore } from '@/stores/boardStore';

const categoryColors: Record<string, string> = {
  todo:        'border-gray-600',
  'in-progress': 'border-blue-600',
  done:        'border-green-700',
};

interface BoardColumnProps {
  state: WorkflowState;
  tasks: Task[];
}

export function BoardColumn({ state, tasks }: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: state.id });
  const { collapsedColumns, toggleColumn } = useBoardStore();
  const isCollapsed = collapsedColumns.has(state.id);
  const borderColor = categoryColors[state.category] ?? 'border-gray-600';

  return (
    <div className={`flex flex-col w-64 shrink-0 bg-gray-900 border-t-2 ${borderColor} rounded-lg`}>
      {/* Column header */}
      <div
        className="flex items-center gap-2 px-3 py-2.5 cursor-pointer select-none"
        onClick={() => toggleColumn(state.id)}
      >
        <ChevronRight
          size={14}
          className={`text-gray-400 transition-transform ${isCollapsed ? '' : 'rotate-90'}`}
        />
        <span className="text-sm font-medium text-gray-200 flex-1">{state.name}</span>
        <span className="text-xs bg-gray-700 text-gray-400 px-1.5 py-0.5 rounded-full">
          {tasks.length}
        </span>
      </div>

      {/* Card list */}
      {!isCollapsed && (
        <div
          ref={setNodeRef}
          className={`flex-1 flex flex-col gap-2 px-2 pb-2 min-h-[120px] rounded-b-lg transition-colors ${
            isOver ? 'bg-gray-800/60' : ''
          }`}
        >
          <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </SortableContext>

          <div className="mt-1">
            <QuickCreateTask status={state.id} />
          </div>
        </div>
      )}
    </div>
  );
}
