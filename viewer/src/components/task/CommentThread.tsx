import { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { api, type Comment } from '@/api/client';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';

interface CommentThreadProps {
  taskId: string;
  comments: Comment[];
  onCommentAdded: (updated: Comment[]) => void;
}

function CommentItem({ comment }: { comment: Comment }) {
  return (
    <div className="flex gap-3">
      {/* Avatar */}
      <div className="w-7 h-7 rounded-full bg-gray-700 flex items-center justify-center text-xs text-gray-300 font-medium shrink-0 mt-0.5">
        {comment.author.charAt(0).toUpperCase()}
      </div>
      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-sm font-medium text-gray-200">@{comment.author}</span>
          <span className="text-xs text-gray-500">{comment.timestamp}</span>
        </div>
        <div className="text-sm text-gray-300 leading-relaxed">
          {comment.body.includes('\n') ? (
            <MarkdownRenderer content={comment.body} />
          ) : (
            <p>{comment.body}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function CommentThread({ taskId, comments, onCommentAdded }: CommentThreadProps) {
  const [author, setAuthor] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !body.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const updated = await api.addComment(taskId, author.trim(), body.trim());
      onCommentAdded(updated.comments);
      setBody('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-8">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <MessageSquare size={16} className="text-gray-400" />
        <h3 className="text-sm font-semibold text-gray-300">
          留言 {comments.length > 0 && <span className="text-gray-500">({comments.length})</span>}
        </h3>
      </div>

      {/* Comment list */}
      {comments.length > 0 ? (
        <div className="space-y-5 mb-6">
          {comments.map((c, i) => (
            <CommentItem key={`${c.author}-${c.timestamp}-${i}`} comment={c} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-600 mb-6 italic">尚無留言</p>
      )}

      {/* Add comment form */}
      <form onSubmit={handleSubmit} className="border border-gray-700 rounded-lg p-4 bg-gray-900/50">
        <div className="mb-3">
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="你的名稱（例：alice）"
            className="w-full text-sm bg-gray-800 border border-gray-700 text-gray-200 placeholder-gray-500 rounded px-3 py-2 outline-none focus:border-blue-500"
          />
        </div>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.metaKey) handleSubmit(e as unknown as React.FormEvent);
          }}
          placeholder="留言內容...（支援 Markdown，⌘+Enter 送出）"
          rows={3}
          className="w-full text-sm bg-gray-800 border border-gray-700 text-gray-200 placeholder-gray-500 rounded px-3 py-2 resize-none outline-none focus:border-blue-500 mb-3"
        />
        {error && <p className="text-xs text-red-400 mb-2">{error}</p>}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!author.trim() || !body.trim() || submitting}
            className="flex items-center gap-2 text-sm bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white px-4 py-1.5 rounded transition-colors"
          >
            <Send size={14} />
            {submitting ? '送出中...' : '送出留言'}
          </button>
        </div>
      </form>
    </div>
  );
}
