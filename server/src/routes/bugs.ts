import { Router } from 'express';
import type { StorageAdapter } from '../storage/interface.js';

export function createBugRoutes(storage: StorageAdapter): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    const bugs = await storage.getBugs();
    const list = bugs.map(({ body: _body, filePath: _fp, ...rest }) => rest);
    res.json(list);
  });

  router.get('/:id', async (req, res) => {
    const bug = await storage.getBug(req.params.id);
    if (!bug) {
      return res.status(404).json({ error: `Bug '${req.params.id}' not found` });
    }
    res.json(bug);
  });

  router.put('/:id', async (req, res) => {
    const updated = await storage.updateBug(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: `Bug '${req.params.id}' not found or update failed` });
    }
    res.json(updated);
  });

  return router;
}
