import { useEffect, useState } from 'react';
import { Boxes, TrendingUp, Bug, CheckSquare } from 'lucide-react';
import { useProjectStore } from '@/stores/projectStore';
import { useSprintStore } from '@/stores/sprintStore';
import { useTaskStore } from '@/stores/taskStore';
import { useT } from '@/i18n';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { StatusSummary } from '@/components/dashboard/StatusSummary';
import { BugSummary } from '@/components/dashboard/BugSummary';
import { TaskSummary } from '@/components/dashboard/TaskSummary';
import { SprintVelocityChart } from '@/components/dashboard/SprintVelocityChart';
import { WorkloadChart } from '@/components/dashboard/WorkloadChart';
import { CycleTimeChart } from '@/components/dashboard/CycleTimeChart';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { SeverityBadge } from '@/components/shared/SeverityBadge';
import { Link } from 'react-router-dom';
import type { ComponentStatus } from '@/api/client';

export function DashboardPage() {
  const t = useT();
  const { stats, components, bugs, isLoading } = useProjectStore();
  const { sprints, fetchSprints } = useSprintStore();
  const { tasks, fetchTasks } = useTaskStore();
  const [sprintsLoaded, setSprintsLoaded] = useState(false);

  useEffect(() => {
    if (!sprintsLoaded) {
      fetchSprints().then(() => setSprintsLoaded(true));
      fetchTasks();
    }
  }, [fetchSprints, fetchTasks, sprintsLoaded]);

  if (isLoading || !stats) {
    return <div className="text-gray-400 text-sm">{t('common.loading')}</div>;
  }

  const openBugs = bugs.filter(
    (b) => b.status === 'open' || b.status === 'investigating' || b.status === 'in-progress'
  );

  // Recent items sorted by updated date
  const recentComponents = [...components]
    .sort((a, b) => (b.updated ?? '').localeCompare(a.updated ?? ''))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-gray-800">{t('dashboard.title')}</h2>

      {/* Metric Cards */}
      <div className="grid grid-cols-4 gap-4">
        <MetricCard
          title={t('dashboard.totalComponents')}
          value={stats.totalComponents}
          icon={<Boxes size={20} />}
          color="#8B5CF6"
        />
        <MetricCard
          title={t('dashboard.overallProgress')}
          value={`${stats.overallProgress}%`}
          icon={<TrendingUp size={20} />}
          color="#10B981"
        />
        <MetricCard
          title={t('dashboard.totalBugs')}
          value={openBugs.length}
          icon={<Bug size={20} />}
          color="#EF4444"
        />
        <MetricCard
          title="總任務數"
          value={stats.totalTasks}
          icon={<CheckSquare size={20} />}
          color="#3B82F6"
        />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-2 gap-4">
        <StatusSummary data={stats.componentsByStatus} total={stats.totalComponents} />
        <BugSummary data={stats.bugsBySeverity} total={stats.totalBugs} />
      </div>

      {/* Charts row 2 — Tasks */}
      {stats.totalTasks > 0 && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <TaskSummary data={stats.tasksByStatus} total={stats.totalTasks} />
            <SprintVelocityChart sprints={sprints} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <WorkloadChart tasks={tasks} />
            <CycleTimeChart tasks={tasks} />
          </div>
        </>
      )}

      {/* Recent Updates */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">{t('dashboard.recentUpdates')}</h3>
        <div className="space-y-2">
          {recentComponents.map((comp) => (
            <Link
              key={comp.id}
              to={`/components/${comp.id}`}
              className="flex items-center justify-between py-2 px-3 rounded hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-700">{comp.name}</span>
                <StatusBadge status={comp.status as ComponentStatus} />
              </div>
              <div className="flex items-center gap-2">
                {comp.progress !== undefined && (
                  <div className="flex items-center gap-1">
                    <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${comp.progress}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-400">{comp.progress}%</span>
                  </div>
                )}
                <span className="text-xs text-gray-400">{comp.updated}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Activity Feed */}
      <ActivityFeed />

      {/* Open Bugs */}
      {openBugs.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            {t('dashboard.totalBugs')} ({openBugs.length})
          </h3>
          <div className="space-y-2">
            {openBugs.map((bug) => (
              <Link
                key={bug.id}
                to={`/bugs/${bug.id}`}
                className="flex items-center justify-between py-2 px-3 rounded hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-gray-400">{bug.id}</span>
                  <span className="text-sm text-gray-700">{bug.title}</span>
                </div>
                <SeverityBadge severity={bug.severity} />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
