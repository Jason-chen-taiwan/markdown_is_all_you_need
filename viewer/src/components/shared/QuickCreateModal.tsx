import { useEffect, useRef, useState } from 'react';
import { X, Plus, Loader2 } from 'lucide-react';
import { useTaskStore } from '@/stores/taskStore';
import { useSprintStore } from '@/stores/sprintStore';
import { LabelSelector } from './LabelSelector';

interface QuickCreateModalProps {
  onClose: () => void;
  initialEpic?: string;
}

const TYPE_OPTIONS = ['task', 'bug', 'story', 'subtask', 'improvement'] as const;
const PRIORITY_OPTIONS = ['critical', 'high', 'medium', 'low'] as const;

export function QuickCreateModal({ onClose, initialEpic }: QuickCreateModalProps) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<typeof TYPE_OPTIONS[number]>('task');
  const [priority, setPriority] = useState<typeof PRIORITY_OPTIONS[number]>('medium');
  const [assignee, setAssignee] = useState('');
  const [sprintId, setSprintId] = useState('');
  const [labels, setLabels] = useState<string[]>([]);
  const [epicId, setEpicId] = useState(initialEpic ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);
  const { createTask } = useTaskStore();
  const { sprints, fetchSprints } = useSprintStore();

  useEffect(() => {
    titleRef.current?.focus();
    fetchSprints();
    // Close on Escape
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, fetchSprints]);

  const activeSprint = sprints.find((s) => s.status === 'active');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await createTask({
        title: title.trim(),
        type,
        priority,
        assignee: assignee.trim() || undefined,
        sprint: sprintId || activeSprint?.id || undefined,
        epic: epicId.trim() || undefined,
        labels: labels.length > 0 ? labels : undefined,
      });
      onClose();
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  };

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4"
      style={{ background: 'rgba(0,0,0,0.6)' }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-lg bg-gray-900 border border-gray-700 rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Plus size={16} className="text-blue-400" />
            快速建立任務
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Title */}
          <div>
            <input
              ref={titleRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="任務標題..."
              className="w-full bg-gray-800 border border-gray-700 focus:border-blue-500 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 outline-none text-sm transition-colors"
            />
          </div>

          {/* Type + Priority */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] uppercase tracking-wide text-gray-500 mb-1">類型</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as typeof type)}
                className="w-full bg-gray-800 border border-gray-700 text-gray-300 text-sm rounded-lg px-3 py-2 outline-none focus:border-blue-500"
              >
                {TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wide text-gray-500 mb-1">優先級</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as typeof priority)}
                className="w-full bg-gray-800 border border-gray-700 text-gray-300 text-sm rounded-lg px-3 py-2 outline-none focus:border-blue-500"
              >
                <option value="critical">🔴 緊急</option>
                <option value="high">🟠 高</option>
                <option value="medium">🟡 中</option>
                <option value="low">⚪ 低</option>
              </select>
            </div>
          </div>

          {/* Assignee + Sprint */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] uppercase tracking-wide text-gray-500 mb-1">負責人</label>
              <input
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                placeholder="e.g. alice"
                className="w-full bg-gray-800 border border-gray-700 text-gray-300 text-sm rounded-lg px-3 py-2 outline-none focus:border-blue-500 placeholder-gray-600"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wide text-gray-500 mb-1">Sprint</label>
              <select
                value={sprintId}
                onChange={(e) => setSprintId(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 text-gray-300 text-sm rounded-lg px-3 py-2 outline-none focus:border-blue-500"
              >
                <option value="">{activeSprint ? `${activeSprint.name} (目前)` : '未排入'}</option>
                {sprints.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Epic */}
          <div>
            <label className="block text-[11px] uppercase tracking-wide text-gray-500 mb-1">Epic</label>
            <input
              value={epicId}
              onChange={(e) => setEpicId(e.target.value)}
              placeholder="e.g. EPIC-001"
              readOnly={!!initialEpic}
              className={`w-full bg-gray-800 border border-gray-700 text-gray-300 text-sm rounded-lg px-3 py-2 outline-none focus:border-blue-500 placeholder-gray-600 ${initialEpic ? 'opacity-60 cursor-not-allowed' : ''}`}
            />
          </div>

          {/* Labels */}
          <div>
            <label className="block text-[11px] uppercase tracking-wide text-gray-500 mb-1">標籤</label>
            <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus-within:border-blue-500 transition-colors">
              <LabelSelector selected={labels} onChange={setLabels} />
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-400">{error}</p>
          )}

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-400 hover:text-gray-200 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={!title.trim() || submitting}
              className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {submitting ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              建立任務
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
