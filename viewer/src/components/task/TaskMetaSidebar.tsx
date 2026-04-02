import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { InlineSelect, InlineText } from './InlineEdit';
import { LabelSelector } from '@/components/shared/LabelSelector';
import type { TaskDetail, Priority, TaskStatus, TaskType } from '@/api/client';
import { useTaskStore, useActiveWorkflow } from '@/stores/taskStore';

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'backlog',     label: 'Backlog' },
  { value: 'todo',        label: '待辦' },
  { value: 'in-progress', label: '進行中' },
  { value: 'review',      label: '審查中' },
  { value: 'done',        label: '完成' },
  { value: 'cancelled',   label: '已取消' },
];

const PRIORITY_OPTIONS: { value: Priority; label: string }[] = [
  { value: 'critical', label: '🔴 緊急' },
  { value: 'high',     label: '🟠 高' },
  { value: 'medium',   label: '🟡 中' },
  { value: 'low',      label: '⚪ 低' },
];

const TYPE_OPTIONS: { value: TaskType; label: string }[] = [
  { value: 'task',        label: 'Task' },
  { value: 'bug',         label: 'Bug' },
  { value: 'story',       label: 'Story' },
  { value: 'subtask',     label: 'Subtask' },
  { value: 'improvement', label: 'Improvement' },
];

const STATUS_COLORS: Record<TaskStatus, string> = {
  backlog:      'text-gray-400',
  todo:         'text-blue-400',
  'in-progress':'text-yellow-400',
  review:       'text-purple-400',
  done:         'text-green-400',
  cancelled:    'text-gray-500',
};

const PRIORITY_COLORS: Record<Priority, string> = {
  critical: 'text-red-400',
  high:     'text-orange-400',
  medium:   'text-yellow-400',
  low:      'text-gray-400',
};

interface TaskMetaSidebarProps {
  task: TaskDetail;
  onUpdate: (updates: Record<string, unknown>) => Promise<void>;
}

function MetaRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="py-2 border-b border-gray-800 last:border-0">
      <p className="text-[11px] text-gray-500 uppercase tracking-wide mb-1">{label}</p>
      {children}
    </div>
  );
}

export function TaskMetaSidebar({ task, onUpdate }: TaskMetaSidebarProps) {
  const { updateTask } = useTaskStore();
  const workflow = useActiveWorkflow();

  // Compute allowed next statuses from workflow transitions
  const allowedStatuses = (() => {
    if (!workflow) return STATUS_OPTIONS;
    const rule = workflow.transitions.find((t) => t.from === task.status);
    if (!rule) return STATUS_OPTIONS;
    const allowed = new Set([task.status, ...rule.to]);
    return STATUS_OPTIONS.filter((o) => allowed.has(o.value));
  })();

  const save = (field: string) => async (value: string) => {
    await updateTask(task.id, { [field]: value });
    await onUpdate({ [field]: value });
  };

  return (
    <div className="w-64 shrink-0 bg-gray-900 border border-gray-800 rounded-lg p-4 space-y-0 self-start sticky top-4">
      <MetaRow label="狀態">
        <InlineSelect
          value={task.status}
          options={allowedStatuses}
          onSave={save('status')}
          renderValue={(v) => (
            <span className={`text-sm font-medium ${STATUS_COLORS[v as TaskStatus] ?? 'text-gray-300'}`}>
              {STATUS_OPTIONS.find(o => o.value === v)?.label ?? v}
            </span>
          )}
        />
      </MetaRow>

      <MetaRow label="優先級">
        <InlineSelect
          value={task.priority}
          options={PRIORITY_OPTIONS}
          onSave={save('priority')}
          renderValue={(v) => (
            <span className={`text-sm ${PRIORITY_COLORS[v as Priority] ?? 'text-gray-300'}`}>
              {PRIORITY_OPTIONS.find(o => o.value === v)?.label ?? v}
            </span>
          )}
        />
      </MetaRow>

      <MetaRow label="類型">
        <InlineSelect
          value={task.type}
          options={TYPE_OPTIONS}
          onSave={save('type')}
        />
      </MetaRow>

      <MetaRow label="負責人">
        <InlineText
          value={task.assignee ?? ''}
          placeholder="未指派"
          onSave={save('assignee')}
        />
      </MetaRow>

      <MetaRow label="回報者">
        <InlineText
          value={task.reporter ?? ''}
          placeholder="未設定"
          onSave={save('reporter')}
        />
      </MetaRow>

      {task.sprint && (
        <MetaRow label="衝刺">
          <span className="text-sm text-blue-400">{task.sprint}</span>
        </MetaRow>
      )}

      {task.epic && (
        <MetaRow label="Epic">
          <Link to={`/epics/${task.epic}`} className="text-sm text-purple-400 hover:text-purple-300">
            {task.epic}
          </Link>
        </MetaRow>
      )}

      {task.component && (
        <MetaRow label="元件">
          <Link to={`/components/${task.component}`} className="text-sm text-blue-400 hover:text-blue-300">
            {task.component}
          </Link>
        </MetaRow>
      )}

      {task.estimate !== undefined && (
        <MetaRow label="點數">
          <span className="text-sm text-gray-300">{task.estimate} pts</span>
        </MetaRow>
      )}

      <MetaRow label="標籤">
        <LabelSelector
          selected={task.labels ?? []}
          onChange={async (labels) => {
            await updateTask(task.id, { labels });
            await onUpdate({ labels });
          }}
        />
      </MetaRow>

      {task.blocked_by && task.blocked_by.length > 0 && (
        <MetaRow label="被阻擋">
          <div className="space-y-1">
            {task.blocked_by.map((id) => (
              <Link key={id} to={`/tasks/${id}`} className="block text-sm text-red-400 hover:text-red-300 font-mono">
                {id}
              </Link>
            ))}
          </div>
        </MetaRow>
      )}

      {task.pr_url && (
        <MetaRow label="Pull Request">
          <a
            href={task.pr_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            <ExternalLink size={12} />
            <span className="truncate max-w-[180px]">
              {task.pr_url.replace(/^https?:\/\/(www\.)?github\.com\//, '').replace(/^https?:\/\//, '')}
            </span>
          </a>
        </MetaRow>
      )}

      {task.due_date && (
        <MetaRow label="截止日期">
          <span className="text-sm text-gray-300">{task.due_date}</span>
        </MetaRow>
      )}

      <MetaRow label="建立日期">
        <span className="text-xs text-gray-500">{task.created}</span>
      </MetaRow>

      {task.updated && (
        <MetaRow label="更新日期">
          <span className="text-xs text-gray-500">{task.updated}</span>
        </MetaRow>
      )}
    </div>
  );
}
