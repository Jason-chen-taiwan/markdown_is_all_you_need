import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { ArchitecturePage } from '@/pages/ArchitecturePage';
import { ComponentDetailPage } from '@/pages/ComponentDetailPage';
import { BugListPage } from '@/pages/BugListPage';
import { BugDetailPage } from '@/pages/BugDetailPage';
import { LoginPage } from '@/pages/LoginPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { NewProjectPage } from '@/pages/NewProjectPage';
import { useProjectStore } from '@/stores/projectStore';
import { createWebSocket } from '@/api/client';

export default function App() {
  const fetchAll = useProjectStore((s) => s.fetchAll);

  useEffect(() => {
    fetchAll();

    // WebSocket for live reload
    const ws = createWebSocket(() => {
      fetchAll();
    });

    return () => {
      ws?.close();
    };
  }, [fetchAll]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth routes (no shell) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/auth/callback" element={<LoginPage />} />

        {/* Main app routes (with shell) */}
        <Route element={<AppShell />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/architecture" element={<ArchitecturePage />} />
          <Route path="/components/:id" element={<ComponentDetailPage />} />
          <Route path="/bugs" element={<BugListPage />} />
          <Route path="/bugs/:id" element={<BugDetailPage />} />

          {/* SaaS project management routes */}
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/new" element={<NewProjectPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
