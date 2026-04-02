import { Router } from 'express';
import { getRecentActivity } from '../services/activity.js';

export function createActivityRoutes(): Router {
  const router = Router();

  /**
   * GET /api/activity?limit=50
   */
  router.get('/', (_req, res) => {
    const limit = Math.min(parseInt(String(_req.query.limit ?? '50'), 10) || 50, 200);
    res.json(getRecentActivity(limit));
  });

  return router;
}
