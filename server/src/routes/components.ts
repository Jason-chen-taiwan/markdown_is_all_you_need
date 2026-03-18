import { Router } from 'express';
import type { StorageAdapter } from '../storage/interface.js';

export function createComponentRoutes(storage: StorageAdapter): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    const components = storage.getComponents();
    // Return without body for list view (lighter payload)
    const list = components.map(({ body: _body, filePath: _fp, ...rest }) => rest);
    res.json(list);
  });

  router.get('/:id', (req, res) => {
    const component = storage.getComponent(req.params.id);
    if (!component) {
      return res.status(404).json({ error: `Component '${req.params.id}' not found` });
    }
    res.json(component);
  });

  router.put('/:id', async (req, res) => {
    const updated = await storage.updateComponent(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: `Component '${req.params.id}' not found or update failed` });
    }
    res.json(updated);
  });

  return router;
}
