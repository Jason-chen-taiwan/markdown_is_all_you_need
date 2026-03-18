import { NavLink } from 'react-router-dom';
import { LayoutDashboard, GitFork, Bug, FolderGit2 } from 'lucide-react';
import { useT } from '@/i18n';
import { useAuthStore } from '@/stores/authStore';

export function Sidebar() {
  const t = useT();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  // In SaaS mode, show project switcher at top
  // In local mode, show regular nav
  const navItems = [
    { to: '/', icon: LayoutDashboard, labelKey: 'nav.dashboard' as const },
    { to: '/architecture', icon: GitFork, labelKey: 'nav.architecture' as const },
    { to: '/bugs', icon: Bug, labelKey: 'nav.bugs' as const },
  ];

  return (
    <aside className="w-56 bg-gray-900 text-white flex flex-col shrink-0">
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-lg font-bold tracking-wide">{t('nav.title')}</h1>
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

      <nav className="flex-1 py-4">
        {navItems.map(({ to, icon: Icon, labelKey }) => (
          <NavLink
            key={to}
            to={to}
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
