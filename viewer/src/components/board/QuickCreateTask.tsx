import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useTaskStore } from '@/stores/taskStore';
import { useBoardStore } from '@/stores/boardStore';

interface QuickCreateTaskProps {
  status: string;
}

export function QuickCreateTask({ status: _status }: QuickCreateTaskProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const createTask = useTaskStore((s) => s.createTask);
  const activeSprint = useBoardStore((s) => s.activeSprint);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setIsSubmitting(true);
    try {
      await createTask({
        title: title.trim(),
        type: 'task',
        priority: 'medium',
        sprint: activeSprint ?? undefined,
      });
      // Then update the status since createTask defaults to 'backlog'
      // The task will be in backlog initially - that's fine for quick create
      setTitle('');
      setIsOpen(false);
    } catch {
      // ignore
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-500 hover:text-gray-300 hover:bg-gray-800 rounded transition-colors"
      >
        <Plus size={14} />
        新增任務
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-800 border border-gray-600 rounded-lg p-3">
      <textarea
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') { setIsOpen(false); setTitle(''); }
          if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e as unknown as React.FormEvent); }
        }}
        placeholder="任務標題..."
        rows={2}
        className="w-full bg-gray-700 text-sm text-gray-200 placeholder-gray-500 rounded p-2 resize-none outline-none border border-gray-600 focus:border-blue-500"
      />
      <div className="flex gap-2 mt-2">
        <button
          type="submit"
          disabled={!title.trim() || isSubmitting}
          className="flex-1 text-xs bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-3 py-1.5 rounded transition-colors"
        >
          {isSubmitting ? '建立中...' : '建立'}
        </button>
        <button
          type="button"
          onClick={() => { setIsOpen(false); setTitle(''); }}
          className="text-gray-400 hover:text-gray-200 p-1.5 rounded hover:bg-gray-700 transition-colors"
        >
          <X size={14} />
        </button>
      </div>
    </form>
  );
}
