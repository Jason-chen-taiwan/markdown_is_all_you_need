import { Globe, LogOut } from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { useProjectStore } from '@/stores/projectStore';
import { useAuthStore } from '@/stores/authStore';
import { useT } from '@/i18n';

export function Header() {
  const t = useT();
  const { locale, toggleLocale } = useSettingsStore();
  const project = useProjectStore((s) => s.project);
  const { user, isAuthenticated, logout } = useAuthStore();

  return (
    <header className="h-12 bg-white border-b border-gray-200 flex items-center justify-between px-4 shrink-0">
      <div className="flex items-center gap-2">
        {project && (
          <>
            <span className="font-semibold text-gray-800">{project.name}</span>
            {project.version && (
              <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                v{project.version}
              </span>
            )}
          </>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={toggleLocale}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
          title="Toggle language"
        >
          <Globe size={14} />
          {locale === 'en' ? '中文' : 'EN'}
        </button>

        {isAuthenticated && user && (
          <div className="flex items-center gap-2 ml-2 pl-2 border-l border-gray-200">
            {user.avatarUrl && (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="w-6 h-6 rounded-full"
              />
            )}
            <span className="text-xs text-gray-600">{user.name}</span>
            <button
              onClick={logout}
              className="flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
              title={t('common.logout')}
            >
              <LogOut size={12} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
