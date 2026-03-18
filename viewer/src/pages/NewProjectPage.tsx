import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FolderGit2 } from 'lucide-react';
import { useT } from '@/i18n';
import { saasApi } from '@/api/client';
import { useAuthStore } from '@/stores/authStore';

export function NewProjectPage() {
  const t = useT();
  const navigate = useNavigate();
  const currentOrgId = useAuthStore((s) => s.currentOrgId);

  const [name, setName] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [branch, setBranch] = useState('main');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim()) {
      setError(t('projects.nameRequired'));
      return;
    }

    if (!currentOrgId) {
      setError('No organization selected');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const project = await saasApi.createProject({
        orgId: currentOrgId,
        name: name.trim(),
        repoUrl: repoUrl.trim() || undefined,
        repoProvider: repoUrl.includes('github') ? 'github' : repoUrl.includes('gitlab') ? 'gitlab' : undefined,
        branch: branch.trim() || undefined,
      });

      navigate(`/projects/${project.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <button
        onClick={() => navigate('/projects')}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6"
      >
        <ArrowLeft size={16} />
        {t('common.back')}
      </button>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <FolderGit2 className="text-blue-600" size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{t('projects.newProject')}</h1>
            <p className="text-sm text-gray-500">{t('projects.newProjectHint')}</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('projects.projectName')} *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Project"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('projects.repoUrl')}
            </label>
            <input
              type="text"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/user/repo"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
            <p className="mt-1 text-xs text-gray-400">{t('projects.repoUrlHint')}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('projects.branch')}
            </label>
            <input
              type="text"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              placeholder="main"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>

          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/projects')}
              className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium disabled:opacity-50"
            >
              {loading ? t('common.loading') : t('projects.create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
