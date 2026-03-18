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
    // TODO: Phase 1 — PostgresStorage will be implemented later
    throw new Error('PostgreSQL storage not yet implemented. Use STORAGE=filesystem');
  }

  // Default: filesystem mode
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

  // Routes — existing (workspace-scoped, works in both modes)
  app.use('/api/project', createProjectRoutes(storage));
  app.use('/api/components', createComponentRoutes(storage));
  app.use('/api/bugs', createBugRoutes(storage));

  // Routes — SaaS (auth + multi-project, only active in postgres mode)
  if (STORAGE_MODE === 'postgres') {
    app.use('/auth', createAuthRoutes());
    app.use('/api/projects', createProjectsCrudRoutes());
  }

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', storage: STORAGE_MODE, workspace: WORKSPACE_PATH });
  });

  // HTTP server
  const server = createServer(app);

  // File watcher + WebSocket (filesystem mode only)
  if (STORAGE_MODE === 'filesystem') {
    const watcher = createWatcher(WORKSPACE_PATH, storage);
    watcher.attachWebSocket(server);

    process.on('SIGINT', () => {
      console.log('\nShutting down...');
      watcher.close();
      storage.close();
      server.close();
      process.exit(0);
    });
  } else {
    process.on('SIGINT', () => {
      console.log('\nShutting down...');
      storage.close();
      server.close();
      process.exit(0);
    });
  }

  server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`WebSocket at ws://localhost:${PORT}/ws`);
  });
}

main().catch(console.error);
