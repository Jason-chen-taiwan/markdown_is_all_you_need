import { useEffect } from 'react';
import { X, Keyboard } from 'lucide-react';

interface ShortcutGroup {
  title: string;
  shortcuts: { keys: string[]; description: string }[];
}

const GROUPS: ShortcutGroup[] = [
  {
    title: '全域',
    shortcuts: [
      { keys: ['C'],        description: '快速建立任務' },
      { keys: ['⌘', 'K'],   description: '全域搜尋' },
      { keys: ['?'],        description: '顯示快捷鍵說明' },
      { keys: ['Esc'],      description: '關閉 Modal / 取消' },
    ],
  },
  {
    title: '導覽',
    shortcuts: [
      { keys: ['G', 'B'],   description: '前往看板 (Board)' },
      { keys: ['G', 'L'],   description: '前往待辦清單 (Backlog)' },
      { keys: ['G', 'S'],   description: '前往 Sprints' },
      { keys: ['G', 'E'],   description: '前往 Epics' },
      { keys: ['G', 'D'],   description: '前往總覽 (Dashboard)' },
    ],
  },
  {
    title: '任務詳情',
    shortcuts: [
      { keys: ['E'],        description: '編輯標題' },
      { keys: ['⌘', 'Enter'], description: '送出留言' },
    ],
  },
];

interface KeyboardShortcutsModalProps {
  onClose: () => void;
}

export function KeyboardShortcutsModal({ onClose }: KeyboardShortcutsModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: 'rgba(0,0,0,0.65)' }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-md bg-gray-900 border border-gray-700 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Keyboard size={16} className="text-gray-400" />
            鍵盤快捷鍵
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300 transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
          {GROUPS.map((group) => (
            <div key={group.title}>
              <p className="text-[11px] uppercase tracking-widest text-gray-500 font-semibold mb-2">{group.title}</p>
              <div className="space-y-1.5">
                {group.shortcuts.map(({ keys, description }) => (
                  <div key={description} className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">{description}</span>
                    <div className="flex items-center gap-1">
                      {keys.map((k, i) => (
                        <kbd
                          key={i}
                          className="px-2 py-0.5 text-xs font-mono bg-gray-800 border border-gray-700 rounded text-gray-300"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
