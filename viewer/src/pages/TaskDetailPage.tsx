import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, ExternalLink } from 'lucide-react';
import { api, type TaskDetail, type Comment } from '@/api/client';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';
import { TaskMetaSidebar } from '@/components/task/TaskMetaSidebar';
import { CommentThread } from '@/components/task/CommentThread';
import { AiPanel } from '@/components/task/AiPanel';
import { useTaskStore } from '@/stores/taskStore';

const TYPE_COLORS: Record<string, string> = {
  task:        'bg-blue-600',
  bug:         'bg-red-600',
  story:       'bg-purple-600',
  subtask:     'bg-gray-600',
  improvement: 'bg-green-600',
};

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<TaskDetail | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const { deleteTask } = useTaskStore();

  const loadDetail = async () => {
    if (!id) return;
    try {
      const data = await api.getTask(id);
      setDetail(data);
      setComments(data.comments ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadDetail();
  }, [id]);

  const handleUpdate = async (updates: Record<string, unknown>) => {
    if (!detail) return;
    setDetail((prev) => prev ? { ...prev, ...updates } : prev);
  };

  const handleDelete = async () => {
    if (!id || !window.confirm(`確定要刪除 ${id}？`)) return;
    setDeleting(true);
    try {
      await deleteTask(id);
      navigate('/board');
    } finally {
      setDeleting(false);
    }
  };

  const handleCommentAdded = (newComments: Comment[]) => {
    setComments(newComments);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        載入中...
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="p-6">
        <p className="text-red-400 text-sm">找不到任務</p>
        <Link to="/board" className="text-blue-400 text-sm mt-2 inline-block">← 返回看板</Link>
      </div>
    );
  }

  // Strip the ## Comments section from body for display
  const displayBody = detail.body.split('## Comments\n')[0].trim();

  return (
    <div className="flex flex-col h-full overflow-auto">
      <div className="max-w-6xl mx-auto w-full px-6 py-6">
        {/* Back nav */}
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/board"
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={14} />
            返回看板
          </Link>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-400 transition-colors px-2 py-1 rounded hover:bg-gray-800"
          >
            <Trash2 size={13} />
            {deleting ? '刪除中...' : '刪除任務'}
          </button>
        </div>

        <div className="flex gap-8 items-start">
          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Task header */}
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-3">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded text-white ${TYPE_COLORS[detail.type] ?? 'bg-gray-600'}`}>
                  {detail.type.toUpperCase()}
                </span>
                <span className="text-sm font-mono text-gray-500">{detail.id}</span>
              </div>
              <h1 className="text-2xl font-bold text-white leading-tight">
                {detail.title}
              </h1>
            </div>

            {/* Markdown body */}
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              {displayBody ? (
                <MarkdownRenderer content={displayBody} />
              ) : (
                <p className="text-gray-500 text-sm italic">尚無描述內容</p>
              )}
            </div>

            {/* File path + PR hint */}
            <div className="mt-3 flex items-center gap-3 flex-wrap">
              {detail.filePath && (
                <div className="flex items-center gap-1.5 text-xs text-gray-600">
                  <ExternalLink size={11} />
                  <span className="font-mono truncate">{detail.filePath}</span>
                </div>
              )}
              {detail.pr_url && (
                <a
                  href={detail.pr_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs bg-gray-800 hover:bg-gray-700 text-blue-400 hover:text-blue-300 px-2 py-0.5 rounded border border-gray-700 transition-colors"
                >
                  <ExternalLink size={11} />
                  PR
                </a>
              )}
            </div>

            {/* AI Analysis */}
            <AiPanel task={detail} />

            {/* Comments */}
            <CommentThread
              taskId={detail.id}
              comments={comments}
              onCommentAdded={handleCommentAdded}
            />
          </div>

          {/* Sidebar */}
          <TaskMetaSidebar task={detail} onUpdate={handleUpdate} />
        </div>
      </div>
    </div>
  );
}
