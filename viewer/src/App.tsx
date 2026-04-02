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
import { BoardPage } from '@/pages/BoardPage';
import { TaskDetailPage } from '@/pages/TaskDetailPage';
import { BacklogPage } from '@/pages/BacklogPage';
import { EpicListPage } from '@/pages/EpicListPage';
import { EpicDetailPage } from '@/pages/EpicDetailPage';
import { SprintListPage } from '@/pages/SprintListPage';
import { SprintDetailPage } from '@/pages/SprintDetailPage';
import { SprintPlanningPage } from '@/pages/SprintPlanningPage';
import { SearchPage } from '@/pages/SearchPage';
import { WorkflowPage } from '@/pages/WorkflowPage';
import { AiTriagePage } from '@/pages/AiTriagePage';
import { ActivityPage } from '@/pages/ActivityPage';
import { MembersPage } from '@/pages/MembersPage';
import { ExportPage } from '@/pages/ExportPage';
import DependencyGraphPage from '@/pages/DependencyGraphPage';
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
          <Route path="/board" element={<BoardPage />} />
          <Route path="/tasks/:id" element={<TaskDetailPage />} />
          <Route path="/backlog" element={<BacklogPage />} />
          <Route path="/epics" element={<EpicListPage />} />
          <Route path="/epics/:id" element={<EpicDetailPage />} />
          <Route path="/sprints" element={<SprintListPage />} />
          <Route path="/sprints/:id" element={<SprintDetailPage />} />
          <Route path="/sprint-planning" element={<SprintPlanningPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/workflows" element={<WorkflowPage />} />
          <Route path="/ai-triage" element={<AiTriagePage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="/members" element={<MembersPage />} />
          <Route path="/export" element={<ExportPage />} />
          <Route path="/dependencies" element={<DependencyGraphPage />} />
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
