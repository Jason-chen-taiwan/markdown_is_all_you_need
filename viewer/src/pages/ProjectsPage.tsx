import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FolderGit2, GitBranch, Clock, Trash2 } from 'lucide-react';
import { useT } from '@/i18n';
import { saasApi, type SaasProject } from '@/api/client';
import { useAuthStore } from '@/stores/authStore';

export function ProjectsPage() {
  const t = useT();
  const currentOrgId = useAuthStore((s) => s.currentOrgId);
  const [projects, setProjects] = useState<SaasProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProjects();
  }, [currentOrgId]);

  async function loadProjects() {
    try {
      setLoading(true);
      const data = await saasApi.getProjects();
      setProjects(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`${t('projects.confirmDelete')} "${name}"?`)) return;
    try {
      await saasApi.deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete project');
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        {t('common.loading')}
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('projects.title')}</h1>
        <Link
          to="/projects/new"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          <Plus size={16} />
          {t('projects.newProject')}
        </Link>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {projects.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <FolderGit2 className="mx-auto text-gray-300 mb-4" size={48} />
          <h2 className="text-lg font-medium text-gray-700 mb-2">{t('projects.empty')}</h2>
          <p className="text-gray-500 text-sm mb-4">{t('projects.emptyHint')}</p>
          <Link
            to="/projects/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            <Plus size={16} />
            {t('projects.newProject')}
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="block bg-white rounded-xl border border-gray-200 p-5 hover:border-blue-300 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">{project.name}</h2>
                  {project.repoUrl && (
                    <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                      <FolderGit2 size={14} />
                      <span>{project.repoUrl}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                    {project.branch && (
                      <span className="flex items-center gap-1">
                        <GitBranch size={12} />
                        {project.branch}
                      </span>
                    )}
                    {project.lastSyncedAt && (
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {new Date(project.lastSyncedAt).toLocaleDateString()}
                      </span>
                    )}
                    {project.componentCount !== undefined && (
                      <span>{project.componentCount} {t('projects.components')}</span>
                    )}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDelete(project.id, project.name);
                  }}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
