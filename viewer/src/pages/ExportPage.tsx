import { useEffect, useState } from 'react';
import { Download, FileText, Table2, Loader2, CheckCircle } from 'lucide-react';
import { api } from '@/api/client';
import type { Task, Epic, Sprint } from '@/api/client';

// ── CSV helpers ──────────────────────────────────────────────────────────────

function escapeCell(v: unknown): string {
  const s = v == null ? '' : String(v);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toCSV(headers: string[], rows: unknown[][]): string {
  return [
    headers.join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');
}

function downloadText(filename: string, content: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Task markdown export ─────────────────────────────────────────────────────

function tasksToMarkdown(tasks: Task[]): string {
  const lines = ['# Tasks Export', '', `Exported: ${new Date().toISOString()}`, ''];
  for (const t of tasks) {
    lines.push(`## ${t.id}: ${t.title}`);
    lines.push('');
    lines.push(`| Field | Value |`);
    lines.push(`|-------|-------|`);
    lines.push(`| Type | ${t.type} |`);
    lines.push(`| Status | ${t.status} |`);
    lines.push(`| Priority | ${t.priority} |`);
    if (t.assignee) lines.push(`| Assignee | ${t.assignee} |`);
    if (t.sprint) lines.push(`| Sprint | ${t.sprint} |`);
    if (t.epic) lines.push(`| Epic | ${t.epic} |`);
    if (t.estimate != null) lines.push(`| Estimate | ${t.estimate} pts |`);
    if (t.labels?.length) lines.push(`| Labels | ${t.labels.join(', ')} |`);
    if (t.created) lines.push(`| Created | ${t.created} |`);
    lines.push('');
  }
  return lines.join('\n');
}

// ── Component ────────────────────────────────────────────────────────────────

type ExportTarget = 'tasks' | 'epics' | 'sprints';
type ExportFormat = 'csv' | 'markdown';

interface ExportOption {
  target: ExportTarget;
  format: ExportFormat;
  label: string;
  icon: typeof Table2;
  description: string;
}

const OPTIONS: ExportOption[] = [
  { target: 'tasks',   format: 'csv',      label: 'Tasks CSV',        icon: Table2,   description: '所有任務欄位，可直接匯入 Excel / Google Sheets' },
  { target: 'tasks',   format: 'markdown', label: 'Tasks Markdown',   icon: FileText, description: '任務詳情，以 Markdown 格式輸出，適合貼入文件' },
  { target: 'epics',   format: 'csv',      label: 'Epics CSV',        icon: Table2,   description: 'Epic 清單含進度統計' },
  { target: 'sprints', format: 'csv',      label: 'Sprints CSV',      icon: Table2, description: 'Sprint 清單含速度統計' },
];

export function ExportPage() {
  const [tasks, setTasks]   = useState<Task[]>([]);
  const [epics, setEpics]   = useState<Epic[]>([]);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [loading, setLoading]  = useState(true);
  const [exporting, setExporting] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.getTasks(),
      api.getEpics(),
      api.getSprints(),
    ]).then(([t, e, s]) => {
      setTasks(t);
      setEpics(e);
      setSprints(s);
    }).finally(() => setLoading(false));
  }, []);

  const handleExport = async (opt: ExportOption) => {
    const key = `${opt.target}-${opt.format}`;
    setExporting(key);

    try {
      if (opt.target === 'tasks' && opt.format === 'csv') {
        const headers = ['id','title','type','status','priority','assignee','reporter','sprint','epic','component','estimate','labels','blocked_by','due_date','created','updated'];
        const rows = tasks.map((t) => [
          t.id, t.title, t.type, t.status, t.priority,
          t.assignee ?? '', t.reporter ?? '', t.sprint ?? '', t.epic ?? '',
          t.component ?? '', t.estimate ?? '', (t.labels ?? []).join(';'),
          (t.blocked_by ?? []).join(';'), t.due_date ?? '', t.created ?? '', t.updated ?? '',
        ]);
        downloadText('tasks.csv', toCSV(headers, rows), 'text/csv');
      } else if (opt.target === 'tasks' && opt.format === 'markdown') {
        downloadText('tasks.md', tasksToMarkdown(tasks), 'text/markdown');
      } else if (opt.target === 'epics' && opt.format === 'csv') {
        const sprintTaskMap: Record<string, Task[]> = {};
        for (const t of tasks) {
          if (t.epic) (sprintTaskMap[t.epic] ??= []).push(t);
        }
        const headers = ['id','title','status','owner','target_date','labels','total_tasks','done_tasks','created'];
        const rows = epics.map((e) => {
          const eTasks = sprintTaskMap[e.id] ?? [];
          return [
            e.id, e.title, e.status, e.owner ?? '', e.target_date ?? '',
            (e.labels ?? []).join(';'), eTasks.length,
            eTasks.filter((t) => t.status === 'done').length, e.created ?? '',
          ];
        });
        downloadText('epics.csv', toCSV(headers, rows), 'text/csv');
      } else if (opt.target === 'sprints' && opt.format === 'csv') {
        const sprintTaskMap: Record<string, Task[]> = {};
        for (const t of tasks) {
          if (t.sprint) (sprintTaskMap[t.sprint] ??= []).push(t);
        }
        const headers = ['id','name','status','start_date','end_date','goal','velocity_planned','velocity_completed','total_tasks','done_tasks','total_points','done_points'];
        const rows = sprints.map((s) => {
          const sTasks = sprintTaskMap[s.id] ?? [];
          const totalPts = sTasks.reduce((sum, t) => sum + (t.estimate ?? 0), 0);
          const donePts  = sTasks.filter((t) => t.status === 'done').reduce((sum, t) => sum + (t.estimate ?? 0), 0);
          return [
            s.id, s.name, s.status, s.start_date ?? '', s.end_date ?? '',
            s.goal ?? '', s.velocity_planned ?? '', s.velocity_completed ?? '',
            sTasks.length, sTasks.filter((t) => t.status === 'done').length,
            totalPts, donePts,
          ];
        });
        downloadText('sprints.csv', toCSV(headers, rows), 'text/csv');
      }

      setDone(key);
      setTimeout(() => setDone(null), 2500);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-6">
      <div className="flex items-center gap-3 mb-8">
        <Download size={20} className="text-blue-400" />
        <div>
          <h1 className="text-xl font-bold text-white">匯出資料</h1>
          <p className="text-sm text-gray-500">將任務、Epic、Sprint 匯出為 CSV 或 Markdown</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500 text-sm">載入中...</div>
      ) : (
        <div className="space-y-3">
          {/* Stats row */}
          <div className="flex gap-4 mb-6">
            {[
              { label: '任務', count: tasks.length },
              { label: 'Epics', count: epics.length },
              { label: 'Sprints', count: sprints.length },
            ].map(({ label, count }) => (
              <div key={label} className="bg-gray-900 border border-gray-800 rounded-lg px-5 py-3 flex items-center gap-3">
                <span className="text-2xl font-bold text-white">{count}</span>
                <span className="text-sm text-gray-500">{label}</span>
              </div>
            ))}
          </div>

          {/* Export cards */}
          {OPTIONS.map((opt) => {
            const key = `${opt.target}-${opt.format}`;
            const isExporting = exporting === key;
            const isDone = done === key;
            const Icon = opt.icon;
            return (
              <div
                key={key}
                className="flex items-center justify-between bg-gray-900 border border-gray-800 rounded-lg px-5 py-4 hover:border-gray-700 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} className="text-gray-500 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-200">{opt.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{opt.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleExport(opt)}
                  disabled={isExporting || loading}
                  className="flex items-center gap-2 px-4 py-2 text-sm bg-gray-800 hover:bg-gray-700 disabled:opacity-40 text-gray-300 rounded-lg transition-colors border border-gray-700 shrink-0 ml-4"
                >
                  {isExporting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : isDone ? (
                    <CheckCircle size={14} className="text-green-400" />
                  ) : (
                    <Download size={14} />
                  )}
                  {isDone ? '已下載' : '下載'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
