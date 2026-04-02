import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowUp, Minus, ArrowDown, ChevronsDown, Calendar } from 'lucide-react';
import type { Task, Priority } from '@/api/client';
import { LabelBadge } from '@/components/shared/LabelBadge';

function isOverdue(dueDate: string): boolean {
  return new Date(dueDate) < new Date(new Date().toDateString());
}

const priorityConfig: Record<Priority, { icon: typeof ArrowUp; color: string; label: string }> = {
  critical: { icon: AlertCircle, color: 'text-red-500', label: '緊急' },
  high:     { icon: ArrowUp,     color: 'text-orange-500', label: '高' },
  medium:   { icon: Minus,       color: 'text-yellow-500', label: '中' },
  low:      { icon: ChevronsDown, color: 'text-gray-400', label: '低' },
};

const typeColors: Record<string, string> = {
  task:        'bg-blue-500',
  bug:         'bg-red-500',
  story:       'bg-purple-500',
  subtask:     'bg-gray-500',
  improvement: 'bg-green-500',
};

interface TaskCardProps {
  task: Task;
  overlay?: boolean;
}

export function TaskCard({ task, overlay = false }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const PriorityIcon = priorityConfig[task.priority]?.icon ?? ArrowDown;
  const priorityColor = priorityConfig[task.priority]?.color ?? 'text-gray-400';

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`
        bg-gray-800 border border-gray-700 rounded-lg p-3 cursor-grab active:cursor-grabbing
        hover:border-gray-500 transition-colors select-none
        ${isDragging && !overlay ? 'opacity-40' : ''}
        ${overlay ? 'shadow-2xl ring-2 ring-blue-500 rotate-2' : ''}
      `}
    >
      {/* Header: type badge + ID */}
      <div className="flex items-center gap-2 mb-2">
        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded text-white ${typeColors[task.type] ?? 'bg-gray-500'}`}>
          {task.type.toUpperCase()}
        </span>
        <span className="text-xs text-gray-500 font-mono">{task.id}</span>
        <div className="ml-auto">
          <PriorityIcon size={14} className={priorityColor} />
        </div>
      </div>

      {/* Title */}
      <Link
        to={`/tasks/${task.id}`}
        className="block text-sm text-gray-200 hover:text-white leading-snug mb-2 line-clamp-2"
        onClick={(e) => e.stopPropagation()}
      >
        {task.title}
      </Link>

      {/* Labels */}
      {task.labels && task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {task.labels.slice(0, 3).map((label) => (
            <LabelBadge key={label} label={label} />
          ))}
          {task.labels.length > 3 && (
            <span className="text-[10px] text-gray-500">+{task.labels.length - 3}</span>
          )}
        </div>
      )}

      {/* Due date */}
      {task.due_date && task.status !== 'done' && task.status !== 'cancelled' && (
        <div className={`flex items-center gap-1 mb-1 text-[11px] font-medium ${isOverdue(task.due_date) ? 'text-red-400' : 'text-gray-500'}`}>
          <Calendar size={11} />
          {task.due_date}
          {isOverdue(task.due_date) && <span className="ml-0.5">逾期</span>}
        </div>
      )}

      {/* Footer: assignee + estimate */}
      <div className="flex items-center justify-between mt-1">
        {task.assignee ? (
          <span className="text-xs text-gray-400 truncate">{task.assignee}</span>
        ) : (
          <span className="text-xs text-gray-600">未指派</span>
        )}
        {task.estimate !== undefined && (
          <span className="text-xs bg-gray-700 text-gray-300 px-1.5 py-0.5 rounded-full">
            {task.estimate}pt
          </span>
        )}
      </div>
    </div>
  );
}
