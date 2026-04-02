import { Router } from 'express';
import type { StorageAdapter } from '../storage/interface.js';

export function createSearchRoutes(storage: StorageAdapter): Router {
  const router = Router();

  // GET /api/search?q=foo&type=task,epic
  router.get('/', async (req, res) => {
    const q = (req.query.q as string | undefined) ?? '';
    if (!q.trim()) {
      return res.json([]);
    }
    const types = req.query.type
      ? (req.query.type as string).split(',').map((t) => t.trim())
      : undefined;

    const results = await storage.search(q, types);
    res.json(results);
  });

  return router;
}
