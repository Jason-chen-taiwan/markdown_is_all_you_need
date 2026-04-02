import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, Plus, Pencil, Trash2, MessageSquare, ArrowRight, RefreshCw,
} from 'lucide-react';
import { api } from '@/api/client';
import type { ActivityEvent, ActivityAction, ActivityEntityType } from '@/api/client';
import { createWebSocket } from '@/api/client';

const ACTION_ICON: Record<ActivityAction, React.ReactNode> = {
  created:        <Plus size={12} className="text-green-400" />,
  updated:        <Pencil size={12} className="text-blue-400" />,
  deleted:        <Trash2 size={12} className="text-red-400" />,
  commented:      <MessageSquare size={12} className="text-yellow-400" />,
  status_changed: <ArrowRight size={12} className="text-purple-400" />,
};

const ACTION_LABEL: Record<ActivityAction, string> = {
  created:        '建立',
  updated:        '更新',
  deleted:        '刪除',
  commented:      '留言',
  status_changed: '狀態變更',
};

const ENTITY_PATH: Record<ActivityEntityType, (id: string) => string> = {
  task:      (id) => `/tasks/${id}`,
  epic:      (id) => `/epics/${id}`,
  sprint:    (id) => `/sprints/${id}`,
  component: (id) => `/components/${id}`,
  bug:       (id) => `/bugs/${id}`,
};

const ENTITY_LABEL: Record<ActivityEntityType, string> = {
  task:      '任務',
  epic:      'Epic',
  sprint:    'Sprint',
  component: '元件',
  bug:       'Bug',
};

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return '剛剛';
  if (diffMin < 60) return `${diffMin} 分鐘前`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} 小時前`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay} 天前`;
  return d.toLocaleDateString('zh-TW');
}

export function ActivityPage() {
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const wsRef = useRef<WebSocket | null>(null);

  const load = async () => {
    try {
      const data = await api.getActivity(100);
      setEvents(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();

    // Subscribe to live activity events via WebSocket
    wsRef.current = createWebSocket(() => {/* handled below */});
    const ws = wsRef.current;
    if (ws) {
      const orig = ws.onmessage;
      ws.onmessage = (event) => {
        orig?.call(ws, event);
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'activity' && data.event) {
            setEvents((prev) => [data.event as ActivityEvent, ...prev].slice(0, 100));
          }
        } catch {
          // ignore
        }
      };
    }

    return () => {
      wsRef.current?.close();
    };
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-6 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Activity size={20} className="text-blue-400" />
          <div>
            <h1 className="text-xl font-bold text-white">活動串流</h1>
            <p className="text-sm text-gray-500">即時顯示所有建立、更新、留言事件</p>
          </div>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition-colors px-2 py-1.5 rounded hover:bg-gray-800"
        >
          <RefreshCw size={13} />
          重新整理
        </button>
      </div>

      {loading && (
        <div className="text-center py-20 text-gray-500 text-sm">載入中...</div>
      )}

      {!loading && events.length === 0 && (
        <div className="text-center py-20 text-gray-600">
          <Activity size={32} className="mx-auto mb-3 text-gray-700" />
          <p className="text-sm">尚無活動記錄。開始建立任務後即會出現。</p>
        </div>
      )}

      {/* Timeline */}
      {events.length > 0 && (
        <div className="relative">
          {/* vertical line */}
          <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-800" />

          <div className="space-y-1">
            {events.map((ev) => {
              const path = ENTITY_PATH[ev.entityType]?.(ev.entityId);
              return (
                <div key={ev.id} className="relative flex gap-4 pl-10 py-3 group">
                  {/* dot */}
                  <div className="absolute left-3 top-4 w-2.5 h-2.5 rounded-full bg-gray-700 border-2 border-gray-900 group-hover:border-gray-700 transition-colors" />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 flex-wrap">
                      {/* action badge */}
                      <span className="inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-400">
                        {ACTION_ICON[ev.action]}
                        {ACTION_LABEL[ev.action]}
                      </span>

                      {/* entity type */}
                      <span className="text-[11px] text-gray-600">
                        {ENTITY_LABEL[ev.entityType]}
                      </span>

                      {/* entity title */}
                      {path ? (
                        <Link
                          to={path}
                          className="text-sm font-medium text-gray-300 hover:text-white transition-colors truncate"
                        >
                          {ev.entityTitle}
                        </Link>
                      ) : (
                        <span className="text-sm font-medium text-gray-300 truncate">
                          {ev.entityTitle}
                        </span>
                      )}

                      {/* entity id */}
                      <span className="text-[11px] font-mono text-gray-600">
                        {ev.entityId}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 mt-1">
                      {ev.actor && (
                        <span className="text-[11px] text-gray-600">
                          @{ev.actor}
                        </span>
                      )}
                      {ev.detail && (
                        <span className="text-[11px] text-gray-500 italic">
                          {ev.detail}
                        </span>
                      )}
                      <span className="text-[11px] text-gray-700">
                        {formatTime(ev.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
