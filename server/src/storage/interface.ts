import type {
  ComponentWithBody,
  BugWithBody,
  ProjectWithBody,
  ProjectStats,
} from '../types/index.js';

/**
 * StorageAdapter abstracts data access for MD Trace.
 * - FilesystemStorage: reads .md files from local disk (current behavior)
 * - PostgresStorage: reads from DB cache (SaaS, synced from GitHub repos)
 */
export interface StorageAdapter {
  /** Initialize the storage (scan files, verify DB, etc.) */
  init(): Promise<void>;

  // --- Project ---
  getProject(): ProjectWithBody | null;

  // --- Components ---
  getComponents(): ComponentWithBody[];
  getComponent(id: string): ComponentWithBody | undefined;
  updateComponent(id: string, updates: Record<string, unknown>): Promise<ComponentWithBody | null>;

  // --- Bugs ---
  getBugs(): BugWithBody[];
  getBug(id: string): BugWithBody | undefined;
  updateBug(id: string, updates: Record<string, unknown>): Promise<BugWithBody | null>;

  // --- Stats ---
  getStats(): ProjectStats;

  // --- Lifecycle ---
  /** Handle a file/record change notification (for live reload) */
  onFileChange?(filePath: string): Promise<void>;
  /** Handle a file/record removal notification */
  onFileRemove?(filePath: string): void;

  /** Cleanup resources */
  close(): Promise<void>;
}
