import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { createServer } from 'http';
import { FilesystemStorage } from './storage/filesystem.js';
import { createWatcher } from './services/watcher.js';
import { createProjectRoutes } from './routes/projects.js';
import { createComponentRoutes } from './routes/components.js';
import { createBugRoutes } from './routes/bugs.js';
import { createTaskRoutes } from './routes/tasks.js';
import { createEpicRoutes } from './routes/epics.js';
import { createSprintRoutes } from './routes/sprints.js';
import { createWorkflowRoutes } from './routes/workflows.js';
import { createSearchRoutes } from './routes/search.js';
import { createAiRoutes } from './routes/ai.js';
import { createActivityRoutes } from './routes/activity.js';
import { createAuthRoutes } from './routes/auth.js';
import { createProjectsCrudRoutes } from './routes/projects-crud.js';
import type { StorageAdapter } from './storage/interface.js';

const PORT = parseInt(process.env.PORT || '3001', 10);
const STORAGE_MODE = process.env.STORAGE || 'filesystem';
const WORKSPACE_PATH = process.env.WORKSPACE_PATH || path.resolve(
  import.meta.dirname, '../../workspaces/arcsign'
);

async function createStorage(): Promise<StorageAdapter> {
  if (STORAGE_MODE === 'postgres') {
    throw new Error('PostgreSQL storage not yet implemented. Use STORAGE=filesystem');
  }
  const storage = new FilesystemStorage(WORKSPACE_PATH);
  await storage.init();
  return storage;
}

async function main() {
  console.log(`Storage mode: ${STORAGE_MODE}`);
  console.log(`Workspace path: ${WORKSPACE_PATH}`);

  const storage = await createStorage();

  // Express app
  const app = express();
  app.use(cors());
  app.use(express.json());

  // File watcher + WebSocket (filesystem mode only) — init early so broadcast is available
  let broadcast: ((data: object) => void) | undefined;
  if (STORAGE_MODE === 'filesystem') {
    const watcher = createWatcher(WORKSPACE_PATH, storage);
    const server = createServer(app);
    watcher.attachWebSocket(server);
    broadcast = watcher.broadcast;

    process.on('SIGINT', () => {
      console.log('\nShutting down...');
      watcher.close();
      storage.close();
      server.close();
      process.exit(0);
    });

    // Routes — workspace-scoped
    app.use('/api/project', createProjectRoutes(storage));
    app.use('/api/components', createComponentRoutes(storage));
    app.use('/api/bugs', createBugRoutes(storage));
    app.use('/api/tasks', createTaskRoutes(storage, broadcast));
    app.use('/api/epics', createEpicRoutes(storage));
    app.use('/api/sprints', createSprintRoutes(storage));
    app.use('/api/workflows', createWorkflowRoutes(storage));
    app.use('/api/search', createSearchRoutes(storage));
    app.use('/api/ai', createAiRoutes(storage));
    app.use('/api/activity', createActivityRoutes());

    app.get('/api/health', (_req, res) => {
      res.json({ status: 'ok', storage: STORAGE_MODE, workspace: WORKSPACE_PATH });
    });

    server.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
      console.log(`WebSocket at ws://localhost:${PORT}/ws`);
    });
  } else {
    const server = createServer(app);

    process.on('SIGINT', () => {
      console.log('\nShutting down...');
      storage.close();
      server.close();
      process.exit(0);
    });

    app.use('/api/project', createProjectRoutes(storage));
    app.use('/api/components', createComponentRoutes(storage));
    app.use('/api/bugs', createBugRoutes(storage));
    app.use('/api/tasks', createTaskRoutes(storage));
    app.use('/api/epics', createEpicRoutes(storage));
    app.use('/api/sprints', createSprintRoutes(storage));
    app.use('/api/workflows', createWorkflowRoutes(storage));
    app.use('/api/search', createSearchRoutes(storage));
    app.use('/api/ai', createAiRoutes(storage));
    app.use('/api/activity', createActivityRoutes());

    if (STORAGE_MODE === 'postgres') {
      app.use('/auth', createAuthRoutes());
      app.use('/api/projects', createProjectsCrudRoutes());
    }

    app.get('/api/health', (_req, res) => {
      res.json({ status: 'ok', storage: STORAGE_MODE, workspace: WORKSPACE_PATH });
    });

    server.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  }
}

main().catch(console.error);
