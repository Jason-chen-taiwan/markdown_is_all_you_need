import { Router } from 'express';
import type { StorageAdapter } from '../storage/interface.js';
import type { TaskFilters } from '../types/index.js';
import { recordActivity } from '../services/activity.js';
import type { Broadcast } from './types.js';

export function createTaskRoutes(storage: StorageAdapter, broadcast?: Broadcast): Router {
  const router = Router();

  // All used labels (for autocomplete)
  router.get('/labels', async (_req, res) => {
    const tasks = await storage.getTasks();
    const labelSet = new Set<string>();
    for (const t of tasks) {
      for (const l of t.labels ?? []) labelSet.add(l);
    }
    res.json([...labelSet].sort());
  });

  // List tasks with optional filters
  router.get('/', async (req, res) => {
    const filters: TaskFilters = {};
    if (req.query.status) filters.status = req.query.status as string;
    if (req.query.type) filters.type = req.query.type as string;
    if (req.query.assignee) filters.assignee = req.query.assignee as string;
    if (req.query.sprint) filters.sprint = req.query.sprint as string;
    if (req.query.epic) filters.epic = req.query.epic as string;
    if (req.query.component) filters.component = req.query.component as string;
    if (req.query.priority) filters.priority = req.query.priority as string;
    if (req.query.labels) {
      filters.labels = (req.query.labels as string).split(',');
    }

    const tasks = await storage.getTasks(
      Object.keys(filters).length > 0 ? filters : undefined
    );
    // Return without body/comments for list view
    const list = tasks.map(({ body: _b, filePath: _fp, comments: _c, ...rest }) => rest);
    res.json(list);
  });

  // Get single task with body + comments
  router.get('/:id', async (req, res) => {
    const task = await storage.getTask(req.params.id);
    if (!task) {
      return res.status(404).json({ error: `Task '${req.params.id}' not found` });
    }
    res.json(task);
  });

  // Create task
  router.post('/', async (req, res) => {
    try {
      const task = await storage.createTask(req.body);
      const event = recordActivity('created', 'task', task.id, task.title, {
        actor: req.body.reporter,
      });
      broadcast?.({ type: 'activity', event });
      res.status(201).json(task);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create task';
      res.status(400).json({ error: message });
    }
  });

  // Update task (with optional workflow transition validation)
  router.put('/:id', async (req, res) => {
    const newStatus = req.body.status as string | undefined;

    // Validate workflow transition if status is changing
    if (newStatus) {
      const task = await storage.getTask(req.params.id);
      if (!task) {
        return res.status(404).json({ error: `Task '${req.params.id}' not found` });
      }
      const currentStatus = task.status;

      if (currentStatus !== newStatus) {
        const workflows = await storage.getWorkflows();
        const workflow = workflows.find((w) => w.applies_to.includes(task.type as never)) ?? workflows[0];

        if (workflow) {
          const transition = workflow.transitions.find((t) => t.from === currentStatus);
          if (transition && !transition.to.includes(newStatus)) {
            return res.status(400).json({
              error: `Workflow violation: cannot transition '${currentStatus}' → '${newStatus}'. Allowed: ${transition.to.join(', ')}`,
              allowed: transition.to,
            });
          }
        }
      }
    }

    const before = await storage.getTask(req.params.id);
    const updated = await storage.updateTask(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: `Task '${req.params.id}' not found or update failed` });
    }

    const action = newStatus && before && before.status !== newStatus ? 'status_changed' : 'updated';
    const detail = action === 'status_changed' ? `${before!.status} → ${newStatus}` : undefined;
    const event = recordActivity(action, 'task', updated.id, updated.title, { detail });
    broadcast?.({ type: 'activity', event });

    res.json(updated);
  });

  // Delete task
  router.delete('/:id', async (req, res) => {
    const task = await storage.getTask(req.params.id);
    const deleted = await storage.deleteTask(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: `Task '${req.params.id}' not found` });
    }
    if (task) {
      const event = recordActivity('deleted', 'task', task.id, task.title);
      broadcast?.({ type: 'activity', event });
    }
    res.json({ ok: true });
  });

  // Add comment to task
  router.post('/:id/comments', async (req, res) => {
    const { author, body } = req.body;
    if (!author || !body) {
      return res.status(400).json({ error: 'author and body are required' });
    }
    const updated = await storage.addComment(req.params.id, author, body);
    if (!updated) {
      return res.status(404).json({ error: `Task '${req.params.id}' not found` });
    }
    const event = recordActivity('commented', 'task', updated.id, updated.title, { actor: author });
    broadcast?.({ type: 'activity', event });
    res.json(updated);
  });

  return router;
}
