import { Router } from 'express';
import type { StorageAdapter } from '../storage/interface.js';

export function createSprintRoutes(storage: StorageAdapter): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    const sprints = await storage.getSprints();
    const list = sprints.map(({ body: _b, filePath: _fp, ...rest }) => rest);
    res.json(list);
  });

  router.get('/:id', async (req, res) => {
    const sprint = await storage.getSprint(req.params.id);
    if (!sprint) {
      return res.status(404).json({ error: `Sprint '${req.params.id}' not found` });
    }
    // Include task stats for this sprint
    const tasks = await storage.getTasks({ sprint: req.params.id });
    const totalTasks = tasks.length;
    const doneTasks = tasks.filter((t) => t.status === 'done').length;
    const totalPoints = tasks.reduce((sum, t) => sum + (t.estimate ?? 0), 0);
    const donePoints = tasks
      .filter((t) => t.status === 'done')
      .reduce((sum, t) => sum + (t.estimate ?? 0), 0);
    res.json({ ...sprint, totalTasks, doneTasks, totalPoints, donePoints });
  });

  router.post('/', async (req, res) => {
    try {
      const sprint = await storage.createSprint(req.body);
      res.status(201).json(sprint);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create sprint';
      res.status(400).json({ error: message });
    }
  });

  router.put('/:id', async (req, res) => {
    const updated = await storage.updateSprint(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: `Sprint '${req.params.id}' not found or update failed` });
    }
    res.json(updated);
  });

  return router;
}
