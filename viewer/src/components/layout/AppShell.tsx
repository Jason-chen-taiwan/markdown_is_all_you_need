import { useEffect, useRef, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { QuickCreateModal } from '@/components/shared/QuickCreateModal';
import { KeyboardShortcutsModal } from '@/components/shared/KeyboardShortcutsModal';
import { ToastContainer } from '@/components/shared/Toast';

const G_ROUTES: Record<string, string> = {
  b: '/board',
  l: '/backlog',
  s: '/sprints',
  e: '/epics',
  d: '/',
  a: '/activity',
  m: '/members',
};

export function AppShell() {
  const navigate = useNavigate();
  const [showCreate, setShowCreate] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const gPending = useRef(false);
  const gTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const isTyping = (e: KeyboardEvent) =>
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement ||
      e.target instanceof HTMLSelectElement ||
      (e.target as HTMLElement).isContentEditable;

    const handler = (e: KeyboardEvent) => {
      // ⌘K / Ctrl+K → Search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        navigate('/search');
        return;
      }

      if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return;

      // G-chord navigation
      if (gPending.current) {
        gPending.current = false;
        if (gTimer.current) clearTimeout(gTimer.current);
        const route = G_ROUTES[e.key.toLowerCase()];
        if (route) { e.preventDefault(); navigate(route); }
        return;
      }

      switch (e.key) {
        case 'c':
        case 'C':
          e.preventDefault();
          setShowCreate(true);
          break;
        case '?':
          e.preventDefault();
          setShowHelp(true);
          break;
        case 'g':
        case 'G':
          e.preventDefault();
          gPending.current = true;
          gTimer.current = setTimeout(() => { gPending.current = false; }, 1500);
          break;
      }
    };

    window.addEventListener('keydown', handler);
    return () => {
      window.removeEventListener('keydown', handler);
      if (gTimer.current) clearTimeout(gTimer.current);
    };
  }, [navigate]);

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onCreateTask={() => setShowCreate(true)} onShowHelp={() => setShowHelp(true)} />
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
      {showCreate && <QuickCreateModal onClose={() => setShowCreate(false)} />}
      {showHelp && <KeyboardShortcutsModal onClose={() => setShowHelp(false)} />}
      <ToastContainer />
    </div>
  );
}
