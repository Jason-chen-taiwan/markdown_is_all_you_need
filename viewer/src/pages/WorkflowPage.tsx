import { useEffect } from 'react';
import { GitBranch, ArrowRight } from 'lucide-react';
import { useTaskStore } from '@/stores/taskStore';
import type { WorkflowDef, WorkflowState } from '@/api/client';

const CATEGORY_COLORS: Record<WorkflowState['category'], string> = {
  todo:        'bg-gray-700 text-gray-200 border-gray-600',
  'in-progress': 'bg-blue-800 text-blue-200 border-blue-700',
  done:        'bg-green-800 text-green-200 border-green-700',
};

const CATEGORY_LABELS: Record<WorkflowState['category'], string> = {
  todo:        '待辦',
  'in-progress': '進行中',
  done:        '完成',
};

const APPLIES_TO_COLORS: Record<string, string> = {
  task:        'bg-blue-700 text-blue-100',
  bug:         'bg-red-700 text-red-100',
  story:       'bg-purple-700 text-purple-100',
  subtask:     'bg-gray-700 text-gray-200',
  improvement: 'bg-green-700 text-green-100',
};

function TransitionDiagram({ workflow }: { workflow: WorkflowDef }) {
  const stateMap = new Map(workflow.states.map((s) => [s.id, s]));

  return (
    <div className="mt-4">
      <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Transitions</h4>
      <div className="space-y-2">
        {workflow.transitions.map((t) => {
          const fromState = stateMap.get(t.from);
          return (
            <div key={t.from} className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs px-2 py-0.5 rounded border font-medium ${CATEGORY_COLORS[fromState?.category ?? 'todo']}`}>
                {fromState?.name ?? t.from}
              </span>
              <ArrowRight size={14} className="text-gray-600 shrink-0" />
              <div className="flex items-center gap-1 flex-wrap">
                {t.to.map((toId) => {
                  const toState = stateMap.get(toId);
                  return (
                    <span
                      key={toId}
                      className={`text-xs px-2 py-0.5 rounded border font-medium ${CATEGORY_COLORS[toState?.category ?? 'todo']}`}
                    >
                      {toState?.name ?? toId}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WorkflowCard({ workflow }: { workflow: WorkflowDef }) {
  // Group states by category
  const groups: Record<WorkflowState['category'], WorkflowState[]> = {
    todo: [],
    'in-progress': [],
    done: [],
  };
  for (const s of workflow.states) {
    groups[s.category].push(s);
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <GitBranch size={16} className="text-blue-400" />
            <h2 className="text-base font-semibold text-white">{workflow.name}</h2>
            <span className="text-xs font-mono text-gray-500">{workflow.id}</span>
          </div>
          <div className="flex gap-1 flex-wrap">
            {workflow.applies_to.map((t) => (
              <span key={t} className={`text-[11px] px-1.5 py-0.5 rounded font-medium ${APPLIES_TO_COLORS[t] ?? 'bg-gray-700 text-gray-200'}`}>
                {t}
              </span>
            ))}
          </div>
        </div>
        <span className="text-xs text-gray-500">{workflow.states.length} 個狀態</span>
      </div>

      {/* States by category */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        {(['todo', 'in-progress', 'done'] as WorkflowState['category'][]).map((cat) => (
          <div key={cat}>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
              {CATEGORY_LABELS[cat]}
            </p>
            <div className="space-y-1.5">
              {groups[cat].length === 0 ? (
                <p className="text-xs text-gray-700 italic">無</p>
              ) : (
                groups[cat].map((s) => (
                  <div
                    key={s.id}
                    className={`flex items-center justify-between px-3 py-1.5 rounded border text-xs font-medium ${CATEGORY_COLORS[cat]}`}
                  >
                    <span>{s.name}</span>
                    <span className="font-mono text-[10px] opacity-60">{s.id}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      <TransitionDiagram workflow={workflow} />
    </div>
  );
}

export function WorkflowPage() {
  const { workflows, fetchWorkflows } = useTaskStore();

  useEffect(() => {
    fetchWorkflows();
  }, [fetchWorkflows]);

  return (
    <div className="max-w-4xl mx-auto px-6 py-6">
      <div className="flex items-center gap-2 mb-6">
        <GitBranch size={20} className="text-blue-400" />
        <h1 className="text-xl font-bold text-white">工作流程</h1>
        <span className="text-gray-500 text-sm">({workflows.length})</span>
      </div>

      {workflows.length === 0 ? (
        <div className="text-center py-16 text-gray-500 text-sm">
          <p>尚無 Workflow 定義</p>
          <p className="mt-2 text-xs text-gray-600">
            在 <code className="text-blue-400">workflows/default.md</code> 中建立 workflow
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {workflows.map((w) => (
            <WorkflowCard key={w.id} workflow={w} />
          ))}
        </div>
      )}
    </div>
  );
}
