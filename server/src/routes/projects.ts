import { Router } from 'express';
import type { StorageAdapter } from '../storage/interface.js';

export function createProjectRoutes(storage: StorageAdapter): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    const project = storage.getProject();
    if (!project) {
      return res.status(404).json({ error: 'No project.md found' });
    }
    res.json(project);
  });

  router.get('/stats', (_req, res) => {
    res.json(storage.getStats());
  });

  return router;
}
