import { Router } from 'express';
import type { StorageAdapter } from '../storage/interface.js';

export function createEpicRoutes(storage: StorageAdapter): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    const epics = await storage.getEpics();
    const list = epics.map(({ body: _b, filePath: _fp, ...rest }) => rest);
    res.json(list);
  });

  router.get('/:id', async (req, res) => {
    const epic = await storage.getEpic(req.params.id);
    if (!epic) {
      return res.status(404).json({ error: `Epic '${req.params.id}' not found` });
    }
    // Include child task count
    const tasks = await storage.getTasks({ epic: req.params.id });
    const totalTasks = tasks.length;
    const doneTasks = tasks.filter((t) => t.status === 'done').length;
    res.json({ ...epic, totalTasks, doneTasks });
  });

  router.post('/', async (req, res) => {
    try {
      const epic = await storage.createEpic(req.body);
      res.status(201).json(epic);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create epic';
      res.status(400).json({ error: message });
    }
  });

  router.put('/:id', async (req, res) => {
    const updated = await storage.updateEpic(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: `Epic '${req.params.id}' not found or update failed` });
    }
    res.json(updated);
  });

  return router;
}
