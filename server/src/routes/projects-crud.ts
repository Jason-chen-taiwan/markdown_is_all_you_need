import { Router } from 'express';
import { eq, and } from 'drizzle-orm';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { getDb, schema } from '../db/index.js';
import { syncProject } from '../services/gitSync.js';

export function createProjectsCrudRoutes(): Router {
  const router = Router();

  // All routes require auth
  router.use(requireAuth);

  /**
   * GET /api/projects — List projects for user's organizations
   */
  router.get('/', async (req: AuthRequest, res) => {
    try {
      const db = getDb();
      const userId = req.user!.id;

      // Get orgs user belongs to
      const memberships = await db
        .select({ orgId: schema.orgMembers.orgId })
        .from(schema.orgMembers)
        .where(eq(schema.orgMembers.userId, userId));

      const orgIds = memberships.map((m) => m.orgId);
      if (orgIds.length === 0) {
        return res.json([]);
      }

      // Get projects for those orgs
      const projects = await db.query.projects.findMany({
        where: (p, { inArray }) => inArray(p.orgId, orgIds),
      });

      res.json(projects);
    } catch (err) {
      console.error('List projects error:', err);
      res.status(500).json({ error: 'Failed to list projects' });
    }
  });

  /**
   * POST /api/projects — Create a new project (connect a repo)
   */
  router.post('/', async (req: AuthRequest, res) => {
    try {
      const db = getDb();
      const { orgId, name, repoUrl, repoProvider, branch, mdtracePath } = req.body;

      if (!orgId || !name) {
        return res.status(400).json({ error: 'orgId and name are required' });
      }

      // Verify user is member of the org
      const membership = await db.query.orgMembers.findFirst({
        where: and(
          eq(schema.orgMembers.orgId, orgId),
          eq(schema.orgMembers.userId, req.user!.id)
        ),
      });

      if (!membership) {
        return res.status(403).json({ error: 'Not a member of this organization' });
      }

      const [project] = await db
        .insert(schema.projects)
        .values({
          orgId,
          name,
          repoUrl: repoUrl || null,
          repoProvider: repoProvider || null,
          branch: branch || 'main',
          mdtracePath: mdtracePath || '.mdtrace',
        })
        .returning();

      res.status(201).json(project);
    } catch (err) {
      console.error('Create project error:', err);
      res.status(500).json({ error: 'Failed to create project' });
    }
  });

  /**
   * GET /api/projects/:id — Project detail
   */
  router.get('/:id', async (req: AuthRequest, res) => {
    try {
      const db = getDb();
      const project = await db.query.projects.findFirst({
        where: eq(schema.projects.id, req.params.id),
      });

      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      // Verify user has access
      const membership = await db.query.orgMembers.findFirst({
        where: and(
          eq(schema.orgMembers.orgId, project.orgId),
          eq(schema.orgMembers.userId, req.user!.id)
        ),
      });

      if (!membership) {
        return res.status(403).json({ error: 'Access denied' });
      }

      // Include component/bug counts
      const componentCount = await db.query.components.findMany({
        where: eq(schema.components.projectId, project.id),
        columns: { id: true },
      });
      const bugCount = await db.query.bugs.findMany({
        where: eq(schema.bugs.projectId, project.id),
        columns: { id: true },
      });

      res.json({
        ...project,
        componentCount: componentCount.length,
        bugCount: bugCount.length,
      });
    } catch (err) {
      console.error('Get project error:', err);
      res.status(500).json({ error: 'Failed to get project' });
    }
  });

  /**
   * DELETE /api/projects/:id — Remove project
   */
  router.delete('/:id', async (req: AuthRequest, res) => {
    try {
      const db = getDb();
      const project = await db.query.projects.findFirst({
        where: eq(schema.projects.id, req.params.id),
      });

      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      // Verify user is admin/owner
      const membership = await db.query.orgMembers.findFirst({
        where: and(
          eq(schema.orgMembers.orgId, project.orgId),
          eq(schema.orgMembers.userId, req.user!.id)
        ),
      });

      if (!membership || membership.role === 'member') {
        return res.status(403).json({ error: 'Only admins can delete projects' });
      }

      await db.delete(schema.projects).where(eq(schema.projects.id, req.params.id));
      res.json({ ok: true });
    } catch (err) {
      console.error('Delete project error:', err);
      res.status(500).json({ error: 'Failed to delete project' });
    }
  });

  /**
   * POST /api/projects/:id/sync — Manual sync from repo
   */
  router.post('/:id/sync', async (req: AuthRequest, res) => {
    try {
      const db = getDb();
      const project = await db.query.projects.findFirst({
        where: eq(schema.projects.id, req.params.id),
      });

      if (!project) return res.status(404).json({ error: 'Project not found' });

      // Verify user has access
      const membership = await db.query.orgMembers.findFirst({
        where: and(
          eq(schema.orgMembers.orgId, project.orgId),
          eq(schema.orgMembers.userId, req.user!.id)
        ),
      });
      if (!membership) return res.status(403).json({ error: 'Access denied' });

      const result = await syncProject(req.params.id);
      res.json({ ok: true, ...result });
    } catch (err) {
      console.error('Sync error:', err);
      res.status(500).json({ error: (err as Error).message });
    }
  });

  return router;
}
