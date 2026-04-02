import chokidar from 'chokidar';
import { WebSocketServer, WebSocket } from 'ws';
import type { Server } from 'http';
import type { StorageAdapter } from '../storage/interface.js';

export function createWatcher(workspacePath: string, storage: StorageAdapter) {
  const watcher = chokidar.watch(`${workspacePath}/**/*.md`, {
    ignoreInitial: true,
    awaitWriteFinish: { stabilityThreshold: 300, pollInterval: 100 },
  });

  let wss: WebSocketServer | null = null;

  function broadcast(data: object) {
    if (!wss) return;
    const msg = JSON.stringify(data);
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(msg);
      }
    }
  }

  watcher.on('change', async (filePath) => {
    console.log(`File changed: ${filePath}`);
    await storage.onFileChange?.(filePath);
    broadcast({ type: 'refresh', file: filePath });
  });

  watcher.on('add', async (filePath) => {
    console.log(`File added: ${filePath}`);
    await storage.onFileChange?.(filePath);
    broadcast({ type: 'refresh', file: filePath });
  });

  watcher.on('unlink', (filePath) => {
    console.log(`File removed: ${filePath}`);
    storage.onFileRemove?.(filePath);
    broadcast({ type: 'refresh', file: filePath });
  });

  return {
    broadcast,
    attachWebSocket(server: Server) {
      wss = new WebSocketServer({ server, path: '/ws' });
      wss.on('connection', (ws) => {
        console.log('WebSocket client connected');
        ws.on('close', () => console.log('WebSocket client disconnected'));
      });
      console.log('WebSocket server attached at /ws');
    },
    close() {
      watcher.close();
      wss?.close();
    },
  };
}
