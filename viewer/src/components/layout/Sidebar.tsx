import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, GitFork, GitBranch, Bug, FolderGit2, Kanban, List, Target, Zap, CalendarRange, Search, Sparkles, Activity, Users, Download, Share2 } from 'lucide-react';
import { useT } from '@/i18n';
import { useAuthStore } from '@/stores/authStore';

export function Sidebar() {
  const t = useT();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const primaryNav = [
    { to: '/',        icon: LayoutDashboard, labelKey: 'nav.dashboard' as const },
    { to: '/board',   icon: Kanban,          labelKey: 'nav.board'     as const },
    { to: '/backlog',         icon: List,          labelKey: 'nav.backlog'        as const },
    { to: '/epics',           icon: Target,        labelKey: 'nav.epics'          as const },
    { to: '/sprints',         icon: Zap,           labelKey: 'nav.sprints'        as const },
    { to: '/sprint-planning', icon: CalendarRange, labelKey: 'nav.sprintPlanning' as const },
  ];

  const secondaryNav = [
    { to: '/architecture', icon: GitFork,    labelKey: 'nav.architecture' as const },
    { to: '/bugs',         icon: Bug,        labelKey: 'nav.bugs'         as const },
    { to: '/workflows',    icon: GitBranch,  labelKey: 'nav.workflows'    as const },
    { to: '/ai-triage',    icon: Sparkles,   labelKey: 'nav.aiTriage'     as const },
    { to: '/activity',      icon: Activity,   labelKey: 'nav.activity'      as const },
    { to: '/dependencies',  icon: Share2,     labelKey: 'nav.dependencies'  as const },
    { to: '/members',       icon: Users,      labelKey: 'nav.members'       as const },
    { to: '/export',        icon: Download,   labelKey: 'nav.export'        as const },
  ];

  return (
    <aside className="w-56 bg-gray-900 text-white flex flex-col shrink-0">
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-lg font-bold tracking-wide">{t('nav.title')}</h1>
      </div>

      {/* Search bar */}
      <div className="px-3 py-2 border-b border-gray-800">
        <button
          onClick={() => navigate('/search')}
          className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-500 bg-gray-800 hover:bg-gray-700 rounded transition-colors"
        >
          <Search size={12} />
          <span>搜尋...</span>
          <span className="ml-auto text-[10px] text-gray-600">⌘K</span>
        </button>
      </div>

      {isAuthenticated && (
        <div className="px-3 py-2 border-b border-gray-700">
          <NavLink
            to="/projects"
            className={({ isActive }) =>
              `flex items-center gap-2 px-2 py-2 text-xs rounded transition-colors ${
                isActive
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`
            }
          >
            <FolderGit2 size={14} />
            {t('nav.projects')}
          </NavLink>
        </div>
      )}

      {/* Primary: project management */}
      <nav className="py-3 border-b border-gray-800">
        <p className="px-4 pb-1 text-[10px] font-semibold uppercase tracking-widest text-gray-600">
          專案管理
        </p>
        {primaryNav.map(({ to, icon: Icon, labelKey }) => (
          <NavLink
            key={`${to}-${labelKey}`}
            to={to}
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'bg-gray-700 text-white border-l-2 border-blue-400'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`
            }
          >
            <Icon size={18} />
            {t(labelKey)}
          </NavLink>
        ))}
      </nav>

      {/* Secondary: architecture */}
      <nav className="flex-1 py-3">
        <p className="px-4 pb-1 text-[10px] font-semibold uppercase tracking-widest text-gray-600">
          架構
        </p>
        {secondaryNav.map(({ to, icon: Icon, labelKey }) => (
          <NavLink
            key={`${to}-${labelKey}`}
            to={to}
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'bg-gray-700 text-white border-l-2 border-blue-400'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`
            }
          >
            <Icon size={18} />
            {t(labelKey)}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 text-xs text-gray-500 border-t border-gray-700">
        v1.0.0
      </div>
    </aside>
  );
}
