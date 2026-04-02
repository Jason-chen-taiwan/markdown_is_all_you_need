import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ToastMessage {
  id: number;
  message: string;
  type: 'error' | 'success' | 'info';
}

let _id = 0;
const listeners = new Set<(msg: ToastMessage) => void>();

export function showToast(message: string, type: ToastMessage['type'] = 'info') {
  const msg: ToastMessage = { id: ++_id, message, type };
  listeners.forEach((l) => l(msg));
}

const COLORS: Record<ToastMessage['type'], string> = {
  error:   'bg-red-900 border-red-700 text-red-100',
  success: 'bg-green-900 border-green-700 text-green-100',
  info:    'bg-gray-800 border-gray-700 text-gray-100',
};

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const handler = (msg: ToastMessage) => {
      setToasts((prev) => [...prev, msg]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== msg.id));
      }, 3500);
    };
    listeners.add(handler);
    return () => { listeners.delete(handler); };
  }, []);

  if (toasts.length === 0) return null;

  return createPortal(
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-4 py-2.5 rounded-lg border text-sm shadow-lg pointer-events-auto transition-all ${COLORS[t.type]}`}
        >
          <span className="flex-1">{t.message}</span>
          <button
            onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
            className="opacity-60 hover:opacity-100 transition-opacity shrink-0"
          >
            <X size={13} />
          </button>
        </div>
      ))}
    </div>,
    document.body
  );
}
