import { Router } from 'express';
import type { StorageAdapter } from '../storage/interface.js';

export function createWorkflowRoutes(storage: StorageAdapter): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    const workflows = await storage.getWorkflows();
    res.json(workflows);
  });

  return router;
}
