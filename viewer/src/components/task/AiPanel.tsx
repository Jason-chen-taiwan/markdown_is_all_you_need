import { useState } from 'react';
import { Sparkles, AlertTriangle, ChevronDown, ChevronUp, Plus, Loader2 } from 'lucide-react';
import { useTaskStore } from '@/stores/taskStore';
import type { AiAnalysisResult, TaskDetail } from '@/api/client';

const PRIORITY_COLORS: Record<string, string> = {
  critical: 'text-red-400',
  high:     'text-orange-400',
  medium:   'text-yellow-400',
  low:      'text-gray-400',
};

interface AiPanelProps {
  task: TaskDetail;
}

export function AiPanel({ task }: AiPanelProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiAnalysisResult | null>(null);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState<string | null>(null);
  const { createTask } = useTaskStore.getState();

  const analyze = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/ai/analyze-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId: task.id }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? 'AI request failed');
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error('No response stream');
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value);
        const lines = text.split('\n').filter((l) => l.startsWith('data: '));
        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.done && data.result) {
              setResult(data.result as AiAnalysisResult);
            } else if (data.error) {
              setError(data.error);
            }
          } catch {
            // partial chunk, ignore
          }
        }
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubtask = async (subtask: { title: string; type: string; estimate?: number }) => {
    setCreating(subtask.title);
    try {
      await createTask({
        title: subtask.title,
        type: subtask.type || 'subtask',
        priority: result?.suggestedPriority ?? task.priority,
        sprint: task.sprint,
        epic: task.epic,
        component: task.component,
        estimate: subtask.estimate,
      } as never);
    } finally {
      setCreating(null);
    }
  };

  return (
    <div className="mt-4 border border-gray-800 rounded-lg overflow-hidden">
      {/* Header toggle */}
      <button
        onClick={() => {
          setOpen((v) => !v);
          if (!open && !result && !loading) analyze();
        }}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-900 hover:bg-gray-800 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-purple-400" />
          <span className="text-sm font-medium text-gray-300">AI 分析</span>
          {loading && <Loader2 size={12} className="text-purple-400 animate-spin" />}
        </div>
        {open ? <ChevronUp size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
      </button>

      {open && (
        <div className="px-4 py-4 bg-gray-950 space-y-4">
          {loading && !result && (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Loader2 size={14} className="animate-spin text-purple-400" />
              <span>Claude 分析中...</span>
            </div>
          )}

          {error && (
            <p className="text-xs text-red-400">{error}</p>
          )}

          {result && (
            <>
              {/* Priority suggestion */}
              <div>
                <p className="text-[11px] uppercase tracking-wide text-gray-500 mb-1">建議優先級</p>
                <p className={`text-sm font-semibold ${PRIORITY_COLORS[result.suggestedPriority] ?? 'text-gray-300'}`}>
                  {result.suggestedPriority.toUpperCase()}
                </p>
                {result.priorityReason && (
                  <p className="text-xs text-gray-500 mt-0.5">{result.priorityReason}</p>
                )}
              </div>

              {/* Risks */}
              {result.risks.length > 0 && (
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-gray-500 mb-1">風險</p>
                  <ul className="space-y-1">
                    {result.risks.map((r, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-xs text-gray-400">
                        <AlertTriangle size={11} className="text-yellow-500 shrink-0 mt-0.5" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Subtasks */}
              {result.subtasks.length > 0 && (
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-gray-500 mb-1">建議子任務</p>
                  <div className="space-y-1.5">
                    {result.subtasks.map((st, i) => (
                      <div key={i} className="flex items-center justify-between bg-gray-900 rounded px-3 py-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-300 truncate">{st.title}</p>
                          {st.estimate && (
                            <p className="text-[10px] text-gray-600">{st.estimate} pts</p>
                          )}
                        </div>
                        <button
                          onClick={() => handleCreateSubtask(st)}
                          disabled={creating === st.title}
                          className="ml-2 shrink-0 flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 disabled:opacity-40 transition-colors"
                        >
                          {creating === st.title
                            ? <Loader2 size={11} className="animate-spin" />
                            : <Plus size={11} />
                          }
                          建立
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              {result.notes && (
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-gray-500 mb-1">備註</p>
                  <p className="text-xs text-gray-400 leading-relaxed">{result.notes}</p>
                </div>
              )}

              {/* Re-analyze */}
              <button
                onClick={analyze}
                disabled={loading}
                className="text-xs text-gray-600 hover:text-gray-400 transition-colors"
              >
                重新分析
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
