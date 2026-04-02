import { glob } from 'glob';
import path from 'path';
import { existsSync, mkdirSync } from 'fs';
import { unlink } from 'fs/promises';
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
import {
  parseComponentFile,
  parseBugFile,
  parseProjectFile,
  parseTaskFile,
  parseEpicFile,
  parseSprintFile,
  parseWorkflowFile,
  updateFrontmatter,
  createMarkdownFile,
  appendComment,
} from '../services/markdown.js';
import type { StorageAdapter, SearchResult } from './interface.js';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .substring(0, 50)
    .replace(/-$/, '');
}

function ensureDir(dirPath: string): void {
  if (!existsSync(dirPath)) {
    mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Filesystem-based storage adapter.
 * Reads/writes .md files directly from a workspace directory.
 * This is the original behavior — used for local/self-hosted mode.
 */
export class FilesystemStorage implements StorageAdapter {
  private workspacePath: string;
  private components: Map<string, ComponentWithBody> = new Map();
  private bugs: Map<string, BugWithBody> = new Map();
  private project: ProjectWithBody | null = null;
  private tasks: Map<string, TaskWithBody> = new Map();
  private epics: Map<string, EpicWithBody> = new Map();
  private sprints: Map<string, SprintWithBody> = new Map();
  private workflows: Map<string, WorkflowDef> = new Map();

  constructor(workspacePath: string) {
    this.workspacePath = workspacePath;
  }

  get path(): string {
    return this.workspacePath;
  }

  async init(): Promise<void> {
    await Promise.all([
      this.scanProject(),
      this.scanComponents(),
      this.scanBugs(),
      this.scanTasks(),
      this.scanEpics(),
      this.scanSprints(),
      this.scanWorkflows(),
    ]);
    console.log(
      `Scanned: ${this.components.size} components, ${this.bugs.size} bugs, ${this.tasks.size} tasks, ${this.epics.size} epics, ${this.sprints.size} sprints, ${this.workflows.size} workflows`
    );
  }

  // --- Project ---

  async getProject(): Promise<ProjectWithBody | null> {
    return this.project;
  }

  // --- Components ---

  async getComponents(): Promise<ComponentWithBody[]> {
    return Array.from(this.components.values());
  }

  async getComponent(id: string): Promise<ComponentWithBody | undefined> {
    return this.components.get(id);
  }

  async updateComponent(
    id: string,
    updates: Record<string, unknown>
  ): Promise<ComponentWithBody | null> {
    const component = this.components.get(id);
    if (!component) return null;

    const success = await updateFrontmatter(component.filePath, updates);
    if (!success) return null;

    await this.rescanFile(component.filePath);
    return this.components.get(id) ?? null;
  }

  // --- Bugs (legacy) ---

  async getBugs(): Promise<BugWithBody[]> {
    return Array.from(this.bugs.values());
  }

  async getBug(id: string): Promise<BugWithBody | undefined> {
    return this.bugs.get(id);
  }

  async updateBug(
    id: string,
    updates: Record<string, unknown>
  ): Promise<BugWithBody | null> {
    const bug = this.bugs.get(id);
    if (!bug) return null;

    const success = await updateFrontmatter(bug.filePath, updates);
    if (!success) return null;

    await this.rescanFile(bug.filePath);
    return this.bugs.get(id) ?? null;
  }

  // --- Tasks ---

  async getTasks(filters?: TaskFilters): Promise<TaskWithBody[]> {
    let tasks = Array.from(this.tasks.values());

    if (!filters) return tasks;

    if (filters.status) {
      const statuses = Array.isArray(filters.status) ? filters.status : [filters.status];
      tasks = tasks.filter((t) => statuses.includes(t.status));
    }
    if (filters.type) {
      tasks = tasks.filter((t) => t.type === filters.type);
    }
    if (filters.assignee) {
      tasks = tasks.filter((t) => t.assignee === filters.assignee);
    }
    if (filters.sprint) {
      tasks = tasks.filter((t) => t.sprint === filters.sprint);
    }
    if (filters.epic) {
      tasks = tasks.filter((t) => t.epic === filters.epic);
    }
    if (filters.component) {
      tasks = tasks.filter((t) => t.component === filters.component);
    }
    if (filters.priority) {
      tasks = tasks.filter((t) => t.priority === filters.priority);
    }
    if (filters.labels && filters.labels.length > 0) {
      tasks = tasks.filter((t) =>
        filters.labels!.some((label) => t.labels?.includes(label))
      );
    }

    return tasks;
  }

  async getTask(id: string): Promise<TaskWithBody | undefined> {
    return this.tasks.get(id);
  }

  async createTask(data: CreateTaskInput): Promise<TaskWithBody> {
    const tasksDir = path.join(this.workspacePath, 'tasks');
    ensureDir(tasksDir);

    const nextId = this.getNextTaskId();
    const id = `TASK-${String(nextId).padStart(3, '0')}`;
    const slug = slugify(data.title);
    const fileName = `${id}-${slug}.md`;
    const filePath = path.join(tasksDir, fileName);

    const now = new Date().toISOString().split('T')[0];
    const frontmatter: Record<string, unknown> = {
      id,
      title: data.title,
      type: data.type || 'task',
      status: 'backlog',
      priority: data.priority || 'medium',
      created: now,
      updated: now,
    };
    if (data.assignee) frontmatter.assignee = data.assignee;
    if (data.sprint) frontmatter.sprint = data.sprint;
    if (data.epic) frontmatter.epic = data.epic;
    if (data.component) frontmatter.component = data.component;
    if (data.labels && data.labels.length > 0) frontmatter.labels = data.labels;

    const body = `# ${id}: ${data.title}\n\n${data.description || ''}`;
    await createMarkdownFile(filePath, frontmatter, body);

    const task = await parseTaskFile(filePath);
    if (!task) throw new Error(`Failed to parse created task file: ${filePath}`);

    this.tasks.set(id, task);
    return task;
  }

  async updateTask(
    id: string,
    updates: Record<string, unknown>
  ): Promise<TaskWithBody | null> {
    const task = this.tasks.get(id);
    if (!task) return null;

    updates.updated = new Date().toISOString().split('T')[0];
    if (updates.status === 'done' && !task.resolved) {
      updates.resolved = updates.updated;
    }

    const success = await updateFrontmatter(task.filePath, updates);
    if (!success) return null;

    await this.rescanFile(task.filePath);
    return this.tasks.get(id) ?? null;
  }

  async deleteTask(id: string): Promise<boolean> {
    const task = this.tasks.get(id);
    if (!task) return false;

    try {
      await unlink(task.filePath);
      this.tasks.delete(id);
      return true;
    } catch (err) {
      console.error(`Error deleting task file ${task.filePath}:`, err);
      return false;
    }
  }

  async addComment(
    taskId: string,
    author: string,
    commentBody: string
  ): Promise<TaskWithBody | null> {
    const task = this.tasks.get(taskId);
    if (!task) return null;

    const success = await appendComment(task.filePath, author, commentBody);
    if (!success) return null;

    await this.rescanFile(task.filePath);
    return this.tasks.get(taskId) ?? null;
  }

  // --- Epics ---

  async getEpics(): Promise<EpicWithBody[]> {
    return Array.from(this.epics.values());
  }

  async getEpic(id: string): Promise<EpicWithBody | undefined> {
    return this.epics.get(id);
  }

  async createEpic(data: CreateEpicInput): Promise<EpicWithBody> {
    const epicsDir = path.join(this.workspacePath, 'epics');
    ensureDir(epicsDir);

    const nextId = this.getNextEpicId();
    const id = `EPIC-${String(nextId).padStart(3, '0')}`;
    const slug = slugify(data.title);
    const fileName = `${id}-${slug}.md`;
    const filePath = path.join(epicsDir, fileName);

    const now = new Date().toISOString().split('T')[0];
    const frontmatter: Record<string, unknown> = {
      id,
      title: data.title,
      status: 'not-started',
      created: now,
      updated: now,
    };
    if (data.owner) frontmatter.owner = data.owner;
    if (data.target_date) frontmatter.target_date = data.target_date;
    if (data.labels && data.labels.length > 0) frontmatter.labels = data.labels;

    const body = `# ${id}: ${data.title}\n\n${data.description || ''}`;
    await createMarkdownFile(filePath, frontmatter, body);

    const epic = await parseEpicFile(filePath);
    if (!epic) throw new Error(`Failed to parse created epic file: ${filePath}`);

    this.epics.set(id, epic);
    return epic;
  }

  async updateEpic(
    id: string,
    updates: Record<string, unknown>
  ): Promise<EpicWithBody | null> {
    const epic = this.epics.get(id);
    if (!epic) return null;

    updates.updated = new Date().toISOString().split('T')[0];
    const success = await updateFrontmatter(epic.filePath, updates);
    if (!success) return null;

    await this.rescanFile(epic.filePath);
    return this.epics.get(id) ?? null;
  }

  // --- Sprints ---

  async getSprints(): Promise<SprintWithBody[]> {
    return Array.from(this.sprints.values());
  }

  async getSprint(id: string): Promise<SprintWithBody | undefined> {
    return this.sprints.get(id);
  }

  async createSprint(data: CreateSprintInput): Promise<SprintWithBody> {
    const sprintsDir = path.join(this.workspacePath, 'sprints');
    ensureDir(sprintsDir);

    const slug = slugify(data.name);
    const id = `sprint-${slug}`;
    const fileName = `${id}.md`;
    const filePath = path.join(sprintsDir, fileName);

    const now = new Date().toISOString().split('T')[0];
    const frontmatter: Record<string, unknown> = {
      id,
      name: data.name,
      status: 'planning',
      created: now,
    };
    if (data.start_date) frontmatter.start_date = data.start_date;
    if (data.end_date) frontmatter.end_date = data.end_date;
    if (data.goal) frontmatter.goal = data.goal;
    if (data.velocity_planned) frontmatter.velocity_planned = data.velocity_planned;

    const body = `# ${data.name}\n\n${data.goal ? `## Sprint Goal\n${data.goal}\n` : ''}`;
    await createMarkdownFile(filePath, frontmatter, body);

    const sprint = await parseSprintFile(filePath);
    if (!sprint) throw new Error(`Failed to parse created sprint file: ${filePath}`);

    this.sprints.set(id, sprint);
    return sprint;
  }

  async updateSprint(
    id: string,
    updates: Record<string, unknown>
  ): Promise<SprintWithBody | null> {
    const sprint = this.sprints.get(id);
    if (!sprint) return null;

    const success = await updateFrontmatter(sprint.filePath, updates);
    if (!success) return null;

    await this.rescanFile(sprint.filePath);
    return this.sprints.get(id) ?? null;
  }

  // --- Workflows ---

  async getWorkflows(): Promise<WorkflowDef[]> {
    return Array.from(this.workflows.values());
  }

  // --- Stats ---

  async getStats(): Promise<ProjectStats> {
    const components = await this.getComponents();
    const bugs = await this.getBugs();
    const tasks = await this.getTasks();

    const componentsByStatus: Record<string, number> = {};
    const componentsByLayer: Record<string, number> = {};
    let totalProgress = 0;

    for (const comp of components) {
      componentsByStatus[comp.status] = (componentsByStatus[comp.status] || 0) + 1;
      componentsByLayer[comp.layer] = (componentsByLayer[comp.layer] || 0) + 1;
      totalProgress += comp.progress ?? 0;
    }

    const bugsByStatus: Record<string, number> = {};
    const bugsBySeverity: Record<string, number> = {};

    for (const bug of bugs) {
      bugsByStatus[bug.status] = (bugsByStatus[bug.status] || 0) + 1;
      bugsBySeverity[bug.severity] = (bugsBySeverity[bug.severity] || 0) + 1;
    }

    const tasksByStatus: Record<string, number> = {};
    const tasksByType: Record<string, number> = {};
    const tasksByPriority: Record<string, number> = {};

    for (const task of tasks) {
      tasksByStatus[task.status] = (tasksByStatus[task.status] || 0) + 1;
      tasksByType[task.type] = (tasksByType[task.type] || 0) + 1;
      tasksByPriority[task.priority] = (tasksByPriority[task.priority] || 0) + 1;
    }

    return {
      totalComponents: components.length,
      componentsByStatus,
      componentsByLayer,
      totalBugs: bugs.length,
      bugsByStatus,
      bugsBySeverity,
      overallProgress:
        components.length > 0
          ? Math.round(totalProgress / components.length)
          : 0,
      totalTasks: tasks.length,
      tasksByStatus,
      tasksByType,
      tasksByPriority,
    };
  }

  // --- File watching callbacks ---

  async onFileChange(filePath: string): Promise<void> {
    await this.rescanFile(filePath);
  }

  onFileRemove(filePath: string): void {
    this.removeFile(filePath);
  }

  // --- Search ---

  async search(query: string, types?: string[]): Promise<SearchResult[]> {
    const q = query.toLowerCase().trim();
    if (!q) return [];

    const results: SearchResult[] = [];
    const include = (type: string) => !types || types.length === 0 || types.includes(type);

    if (include('task')) {
      for (const t of this.tasks.values()) {
        if (t.title.toLowerCase().includes(q) || t.body.toLowerCase().includes(q)) {
          const idx = t.body.toLowerCase().indexOf(q);
          const excerpt = idx >= 0 ? t.body.slice(Math.max(0, idx - 30), idx + 80).replace(/\n/g, ' ') : undefined;
          results.push({ id: t.id, title: t.title, type: 'task', status: t.status, excerpt });
        }
      }
    }

    if (include('epic')) {
      for (const e of this.epics.values()) {
        if (e.title.toLowerCase().includes(q) || e.body.toLowerCase().includes(q)) {
          const idx = e.body.toLowerCase().indexOf(q);
          const excerpt = idx >= 0 ? e.body.slice(Math.max(0, idx - 30), idx + 80).replace(/\n/g, ' ') : undefined;
          results.push({ id: e.id, title: e.title, type: 'epic', status: e.status, excerpt });
        }
      }
    }

    if (include('sprint')) {
      for (const s of this.sprints.values()) {
        if (s.name.toLowerCase().includes(q) || s.body.toLowerCase().includes(q)) {
          results.push({ id: s.id, title: s.name, type: 'sprint', status: s.status });
        }
      }
    }

    if (include('component')) {
      for (const c of this.components.values()) {
        if (c.name.toLowerCase().includes(q) || c.body.toLowerCase().includes(q)) {
          results.push({ id: c.id, title: c.name, type: 'component', status: c.status });
        }
      }
    }

    if (include('bug')) {
      for (const b of this.bugs.values()) {
        if (b.title.toLowerCase().includes(q) || b.body.toLowerCase().includes(q)) {
          results.push({ id: b.id, title: b.title, type: 'bug', status: b.status });
        }
      }
    }

    // Sort: title matches first, then body matches
    return results.sort((a, b) => {
      const aTitle = a.title.toLowerCase().includes(q) ? 0 : 1;
      const bTitle = b.title.toLowerCase().includes(q) ? 0 : 1;
      return aTitle - bTitle;
    });
  }

  // --- Lifecycle ---

  async close(): Promise<void> {
    // No resources to cleanup for filesystem
  }

  // --- Internal helpers ---

  private getNextTaskId(): number {
    let max = 0;
    for (const id of this.tasks.keys()) {
      const match = id.match(/^TASK-(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > max) max = num;
      }
    }
    return max + 1;
  }

  private getNextEpicId(): number {
    let max = 0;
    for (const id of this.epics.keys()) {
      const match = id.match(/^EPIC-(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > max) max = num;
      }
    }
    return max + 1;
  }

  private async scanProject(): Promise<void> {
    const projectPath = path.join(this.workspacePath, 'project.md');
    this.project = await parseProjectFile(projectPath);
  }

  private async scanComponents(): Promise<void> {
    const pattern = path.join(this.workspacePath, 'components', '*.md');
    const files = await glob(pattern);
    this.components.clear();
    const results = await Promise.all(files.map(parseComponentFile));
    for (const comp of results) {
      if (comp) this.components.set(comp.id, comp);
    }
  }

  private async scanBugs(): Promise<void> {
    const pattern = path.join(this.workspacePath, 'bugs', '*.md');
    const files = await glob(pattern);
    this.bugs.clear();
    const results = await Promise.all(files.map(parseBugFile));
    for (const bug of results) {
      if (bug) this.bugs.set(bug.id, bug);
    }
  }

  private async scanTasks(): Promise<void> {
    const pattern = path.join(this.workspacePath, 'tasks', '*.md');
    const files = await glob(pattern);
    this.tasks.clear();
    const results = await Promise.all(files.map(parseTaskFile));
    for (const task of results) {
      if (task) this.tasks.set(task.id, task);
    }
  }

  private async scanEpics(): Promise<void> {
    const pattern = path.join(this.workspacePath, 'epics', '*.md');
    const files = await glob(pattern);
    this.epics.clear();
    const results = await Promise.all(files.map(parseEpicFile));
    for (const epic of results) {
      if (epic) this.epics.set(epic.id, epic);
    }
  }

  private async scanSprints(): Promise<void> {
    const pattern = path.join(this.workspacePath, 'sprints', '*.md');
    const files = await glob(pattern);
    this.sprints.clear();
    const results = await Promise.all(files.map(parseSprintFile));
    for (const sprint of results) {
      if (sprint) this.sprints.set(sprint.id, sprint);
    }
  }

  private async scanWorkflows(): Promise<void> {
    const pattern = path.join(this.workspacePath, 'workflows', '*.md');
    const files = await glob(pattern);
    this.workflows.clear();
    const results = await Promise.all(files.map(parseWorkflowFile));
    for (const wf of results) {
      if (wf) this.workflows.set(wf.id, wf);
    }
  }

  private async rescanFile(filePath: string): Promise<void> {
    const relative = path.relative(this.workspacePath, filePath);

    if (relative === 'project.md') {
      await this.scanProject();
    } else if (relative.startsWith('components/')) {
      const comp = await parseComponentFile(filePath);
      if (comp) this.components.set(comp.id, comp);
    } else if (relative.startsWith('bugs/')) {
      const bug = await parseBugFile(filePath);
      if (bug) this.bugs.set(bug.id, bug);
    } else if (relative.startsWith('tasks/')) {
      const task = await parseTaskFile(filePath);
      if (task) this.tasks.set(task.id, task);
    } else if (relative.startsWith('epics/')) {
      const epic = await parseEpicFile(filePath);
      if (epic) this.epics.set(epic.id, epic);
    } else if (relative.startsWith('sprints/')) {
      const sprint = await parseSprintFile(filePath);
      if (sprint) this.sprints.set(sprint.id, sprint);
    } else if (relative.startsWith('workflows/')) {
      const wf = await parseWorkflowFile(filePath);
      if (wf) this.workflows.set(wf.id, wf);
    }
  }

  private removeFile(filePath: string): void {
    const relative = path.relative(this.workspacePath, filePath);

    const removeFromMap = <T extends { filePath: string }>(
      map: Map<string, T>
    ): void => {
      for (const [id, item] of map) {
        if (item.filePath === filePath) {
          map.delete(id);
          break;
        }
      }
    };

    if (relative.startsWith('components/')) {
      removeFromMap(this.components);
    } else if (relative.startsWith('bugs/')) {
      removeFromMap(this.bugs);
    } else if (relative.startsWith('tasks/')) {
      removeFromMap(this.tasks);
    } else if (relative.startsWith('epics/')) {
      removeFromMap(this.epics);
    } else if (relative.startsWith('sprints/')) {
      removeFromMap(this.sprints);
    }
  }
}
