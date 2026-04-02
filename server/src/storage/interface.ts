import type {
  ComponentWithBody,
  BugWithBody,
  ProjectWithBody,
  ProjectStats,
  TaskWithBody,
  EpicWithBody,
  SprintWithBody,
  WorkflowDef,
  TaskFilters,
  CreateTaskInput,
  CreateEpicInput,
  CreateSprintInput,
} from '../types/index.js';

export interface SearchResult {
  id: string;
  title: string;
  type: 'task' | 'epic' | 'sprint' | 'component' | 'bug';
  status?: string;
  excerpt?: string;
}

/**
 * StorageAdapter abstracts data access for MD Trace.
 * - FilesystemStorage: reads .md files from local disk (current behavior)
 * - PostgresStorage: reads from DB cache (SaaS, synced from GitHub repos)
 *
 * All methods are async to support both filesystem and database backends.
 */
export interface StorageAdapter {
  /** Initialize the storage (scan files, verify DB, etc.) */
  init(): Promise<void>;

  // --- Project ---
  getProject(): Promise<ProjectWithBody | null>;

  // --- Components (architecture) ---
  getComponents(): Promise<ComponentWithBody[]>;
  getComponent(id: string): Promise<ComponentWithBody | undefined>;
  updateComponent(id: string, updates: Record<string, unknown>): Promise<ComponentWithBody | null>;

  // --- Bugs (legacy — kept for backward compat) ---
  getBugs(): Promise<BugWithBody[]>;
  getBug(id: string): Promise<BugWithBody | undefined>;
  updateBug(id: string, updates: Record<string, unknown>): Promise<BugWithBody | null>;

  // --- Tasks (universal work items) ---
  getTasks(filters?: TaskFilters): Promise<TaskWithBody[]>;
  getTask(id: string): Promise<TaskWithBody | undefined>;
  createTask(data: CreateTaskInput): Promise<TaskWithBody>;
  updateTask(id: string, updates: Record<string, unknown>): Promise<TaskWithBody | null>;
  deleteTask(id: string): Promise<boolean>;
  addComment(taskId: string, author: string, body: string): Promise<TaskWithBody | null>;

  // --- Epics ---
  getEpics(): Promise<EpicWithBody[]>;
  getEpic(id: string): Promise<EpicWithBody | undefined>;
  createEpic(data: CreateEpicInput): Promise<EpicWithBody>;
  updateEpic(id: string, updates: Record<string, unknown>): Promise<EpicWithBody | null>;

  // --- Sprints ---
  getSprints(): Promise<SprintWithBody[]>;
  getSprint(id: string): Promise<SprintWithBody | undefined>;
  createSprint(data: CreateSprintInput): Promise<SprintWithBody>;
  updateSprint(id: string, updates: Record<string, unknown>): Promise<SprintWithBody | null>;

  // --- Workflows ---
  getWorkflows(): Promise<WorkflowDef[]>;

  // --- Search ---
  search(query: string, types?: string[]): Promise<SearchResult[]>;

  // --- Stats ---
  getStats(): Promise<ProjectStats>;

  // --- Lifecycle ---
  onFileChange?(filePath: string): Promise<void>;
  onFileRemove?(filePath: string): void;
  close(): Promise<void>;
}
