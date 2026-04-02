import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Plus, Pencil, Trash2, MessageSquare, ArrowRight } from 'lucide-react';
import { api } from '@/api/client';
import type { ActivityEvent, ActivityAction, ActivityEntityType } from '@/api/client';

const ACTION_ICON: Record<ActivityAction, React.ReactNode> = {
  created:        <Plus size={11} className="text-green-400 shrink-0" />,
  updated:        <Pencil size={11} className="text-blue-400 shrink-0" />,
  deleted:        <Trash2 size={11} className="text-red-400 shrink-0" />,
  commented:      <MessageSquare size={11} className="text-yellow-400 shrink-0" />,
  status_changed: <ArrowRight size={11} className="text-purple-400 shrink-0" />,
};

const ENTITY_PATH: Record<ActivityEntityType, (id: string) => string> = {
  task:      (id) => `/tasks/${id}`,
  epic:      (id) => `/epics/${id}`,
  sprint:    (id) => `/sprints/${id}`,
  component: (id) => `/components/${id}`,
  bug:       (id) => `/bugs/${id}`,
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return '剛剛';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

export function ActivityFeed() {
  const [events, setEvents] = useState<ActivityEvent[]>([]);

  useEffect(() => {
    api.getActivity(10).then(setEvents).catch(() => {});
  }, []);

  if (events.length === 0) return null;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-blue-500" />
          <h3 className="text-sm font-semibold text-gray-700">最近活動</h3>
        </div>
        <Link to="/activity" className="text-xs text-blue-500 hover:text-blue-700 transition-colors">
          查看全部
        </Link>
      </div>
      <div className="space-y-2">
        {events.map((ev) => {
          const path = ENTITY_PATH[ev.entityType]?.(ev.entityId);
          return (
            <div key={ev.id} className="flex items-start gap-2 py-1">
              <span className="mt-0.5">{ACTION_ICON[ev.action]}</span>
              <div className="flex-1 min-w-0">
                {path ? (
                  <Link to={path} className="text-xs text-gray-700 hover:text-gray-900 font-medium truncate block">
                    {ev.entityTitle}
                  </Link>
                ) : (
                  <span className="text-xs text-gray-700 font-medium truncate block">
                    {ev.entityTitle}
                  </span>
                )}
                {ev.detail && (
                  <span className="text-[10px] text-gray-400">{ev.detail}</span>
                )}
              </div>
              <span className="text-[10px] text-gray-400 shrink-0">{timeAgo(ev.timestamp)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
