import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Loader2, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '@/api/client';
import type { Task, AiTriageResult } from '@/api/client';
import { useTaskStore } from '@/stores/taskStore';

const PRIORITY_COLORS: Record<string, string> = {
  critical: 'text-red-400 bg-red-400/10',
  high:     'text-orange-400 bg-orange-400/10',
  medium:   'text-yellow-400 bg-yellow-400/10',
  low:      'text-gray-400 bg-gray-400/10',
};

interface TriageRow {
  task: Task;
  result: AiTriageResult | null;
  accepted: boolean;
}

export function AiTriagePage() {
  const { tasks, fetchTasks, updateTask } = useTaskStore();
  const backlog = tasks.filter((t) => t.status === 'backlog');

  const [rows, setRows] = useState<TriageRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [applied, setApplied] = useState(false);
  const [applying, setApplying] = useState(false);
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set());

  const runTriage = async () => {
    setLoading(true);
    setError('');
    setApplied(false);
    try {
      await fetchTasks();
      const { results } = await api.aiTriage();
      const resultMap = new Map(results.map((r) => [r.id, r]));
      const newRows: TriageRow[] = backlog.map((t) => ({
        task: t,
        result: resultMap.get(t.id) ?? null,
        accepted: true,
      }));
      setRows(newRows);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const toggleAccept = (id: string) => {
    setRows((prev) =>
      prev.map((r) => r.task.id === id ? { ...r, accepted: !r.accepted } : r)
    );
  };

  const toggleNote = (id: string) => {
    setExpandedNotes((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const applyAll = async () => {
    setApplying(true);
    const accepted = rows.filter((r) => r.accepted && r.result);
    for (const row of accepted) {
      const updates: Record<string, unknown> = {
        priority: row.result!.suggestedPriority,
      };
      if (row.result!.estimateHint) {
        updates.estimate = row.result!.estimateHint;
      }
      if (row.result!.suggestedSprint) {
        updates.sprint = row.result!.suggestedSprint;
      }
      await updateTask(row.task.id, updates);
    }
    setApplied(true);
    setApplying(false);
  };

  const acceptedCount = rows.filter((r) => r.accepted && r.result).length;

  return (
    <div className="max-w-5xl mx-auto px-6 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Sparkles size={20} className="text-purple-400" />
          <div>
            <h1 className="text-xl font-bold text-white">AI Triage</h1>
            <p className="text-sm text-gray-500">批次分析 backlog 任務，建議優先級與 Sprint</p>
          </div>
        </div>
        <button
          onClick={runTriage}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-purple-700 hover:bg-purple-600 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {loading
            ? <><Loader2 size={14} className="animate-spin" />分析中...</>
            : <><Sparkles size={14} />開始 AI 分析</>
          }
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-900/30 border border-red-800 rounded-lg text-sm text-red-400">
          {error}
        </div>
      )}

      {rows.length === 0 && !loading && (
        <div className="text-center py-20 text-gray-500">
          <Sparkles size={32} className="mx-auto mb-3 text-gray-700" />
          <p className="text-sm">點擊「開始 AI 分析」來批次分析 backlog 中的 {backlog.length} 個任務</p>
        </div>
      )}

      {rows.length > 0 && (
        <>
          {/* Apply bar */}
          <div className="flex items-center justify-between mb-4 p-3 bg-gray-900 border border-gray-800 rounded-lg">
            <span className="text-sm text-gray-400">
              已選取 <span className="text-white font-semibold">{acceptedCount}</span> / {rows.length} 個建議
            </span>
            <div className="flex items-center gap-3">
              {applied && (
                <span className="flex items-center gap-1.5 text-sm text-green-400">
                  <CheckCircle size={14} />
                  已套用
                </span>
              )}
              <button
                onClick={applyAll}
                disabled={applying || acceptedCount === 0 || applied}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-700 hover:bg-blue-600 disabled:opacity-40 text-white text-sm rounded transition-colors"
              >
                {applying ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={12} />}
                套用選取建議
              </button>
            </div>
          </div>

          {/* Results table */}
          <div className="border border-gray-800 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-900 border-b border-gray-800">
                <tr>
                  <th className="w-8 px-3 py-2.5"></th>
                  <th className="px-3 py-2.5 text-left text-xs text-gray-500 font-medium">任務</th>
                  <th className="px-3 py-2.5 text-left text-xs text-gray-500 font-medium w-24">現有優先級</th>
                  <th className="px-3 py-2.5 text-left text-xs text-gray-500 font-medium w-28">建議優先級</th>
                  <th className="px-3 py-2.5 text-left text-xs text-gray-500 font-medium w-20">估算</th>
                  <th className="px-3 py-2.5 text-left text-xs text-gray-500 font-medium w-28">建議 Sprint</th>
                  <th className="px-3 py-2.5 w-8"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {rows.map(({ task, result, accepted }) => (
                  <tr
                    key={task.id}
                    className={`transition-colors ${accepted ? 'bg-gray-950 hover:bg-gray-900' : 'bg-gray-950/50 opacity-50'}`}
                  >
                    {/* Checkbox */}
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        checked={accepted}
                        onChange={() => toggleAccept(task.id)}
                        className="accent-purple-500 cursor-pointer"
                      />
                    </td>

                    {/* Task */}
                    <td className="px-3 py-3">
                      <Link
                        to={`/tasks/${task.id}`}
                        className="font-medium text-gray-200 hover:text-white transition-colors"
                      >
                        {task.title}
                      </Link>
                      <p className="text-xs text-gray-600 mt-0.5 font-mono">{task.id}</p>
                    </td>

                    {/* Current priority */}
                    <td className="px-3 py-3">
                      <span className="text-xs text-gray-400">{task.priority}</span>
                    </td>

                    {/* Suggested priority */}
                    <td className="px-3 py-3">
                      {result ? (
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded ${PRIORITY_COLORS[result.suggestedPriority] ?? 'text-gray-400 bg-gray-800'}`}>
                          {result.suggestedPriority.toUpperCase()}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-600">—</span>
                      )}
                    </td>

                    {/* Estimate */}
                    <td className="px-3 py-3">
                      {result?.estimateHint ? (
                        <span className="text-xs text-gray-300">{result.estimateHint} pts</span>
                      ) : (
                        <span className="text-xs text-gray-600">—</span>
                      )}
                    </td>

                    {/* Sprint */}
                    <td className="px-3 py-3">
                      {result?.suggestedSprint ? (
                        <span className="text-xs font-mono text-blue-400 truncate block max-w-[100px]">{result.suggestedSprint}</span>
                      ) : (
                        <span className="text-xs text-gray-600">—</span>
                      )}
                    </td>

                    {/* Notes toggle */}
                    <td className="px-3 py-3">
                      {result?.notes && (
                        <button
                          onClick={() => toggleNote(task.id)}
                          className="text-gray-600 hover:text-gray-400 transition-colors"
                          title={result.notes}
                        >
                          {expandedNotes.has(task.id) ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Expanded notes */}
            {rows.map(({ task, result }) =>
              result?.notes && expandedNotes.has(task.id) ? (
                <div key={`note-${task.id}`} className="px-4 py-2.5 bg-gray-900 border-t border-gray-800 text-xs text-gray-400">
                  <span className="font-mono text-gray-600 mr-2">{task.id}</span>
                  {result.notes}
                </div>
              ) : null
            )}
          </div>
        </>
      )}
    </div>
  );
}
