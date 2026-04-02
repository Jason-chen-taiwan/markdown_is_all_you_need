import { Router } from 'express';
import type { StorageAdapter } from '../storage/interface.js';

export function createProjectRoutes(storage: StorageAdapter): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    const project = await storage.getProject();
    if (!project) {
      return res.status(404).json({ error: 'No project.md found' });
    }
    res.json(project);
  });

  router.get('/stats', async (_req, res) => {
    res.json(await storage.getStats());
  });

  return router;
}
