import { eq, and, ilike, or } from 'drizzle-orm';
import { getDb, closeDb, schema } from '../db/index.js';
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
import type { StorageAdapter, SearchResult } from './interface.js';

/**
 * PostgreSQL-based storage adapter for SaaS mode.
 * Reads/writes from the database (synced from GitHub repos).
 *
 * NOTE: Task/Epic/Sprint/Workflow methods are stubbed pending Phase H implementation.
 * Only Component and Bug methods have full DB implementations.
 */
export class PostgresStorage implements StorageAdapter {
  private projectId: string;
  private cachedProject: ProjectWithBody | null = null;

  constructor(projectId: string) {
    this.projectId = projectId;
  }

  async init(): Promise<void> {
    const db = getDb();

    const meta = await db.query.projectMeta.findFirst({
      where: eq(schema.projectMeta.projectId, this.projectId),
    });

    if (meta) {
      this.cachedProject = {
        name: meta.name,
        version: meta.version ?? undefined,
        description: meta.description ?? undefined,
        owner: meta.owner ?? undefined,
        layers: meta.layers ?? [],
        tags: meta.tags ?? undefined,
        body: meta.body ?? '',
      };
    }

    const componentCount = await db.query.components.findMany({
      where: eq(schema.components.projectId, this.projectId),
      columns: { id: true },
    });
    const bugCount = await db.query.bugs.findMany({
      where: eq(schema.bugs.projectId, this.projectId),
      columns: { id: true },
    });

    console.log(`Loaded project ${this.projectId}: ${componentCount.length} components, ${bugCount.length} bugs`);
  }

  // --- Project ---

  async getProject(): Promise<ProjectWithBody | null> {
    return this.cachedProject;
  }

  // --- Components ---

  async getComponents(): Promise<ComponentWithBody[]> {
    const db = getDb();
    const rows = await db.query.components.findMany({
      where: eq(schema.components.projectId, this.projectId),
    });

    return rows.map((row) => ({
      id: row.componentId,
      name: row.name,
      layer: row.layer,
      status: row.status as ComponentWithBody['status'],
      progress: row.progress ?? undefined,
      owner: row.owner ?? undefined,
      tags: row.tags ?? undefined,
      dependencies: row.dependencies as ComponentWithBody['dependencies'],
      priority: row.priority as ComponentWithBody['priority'],
      created: row.created ?? undefined,
      updated: row.updated ?? undefined,
      body: row.body ?? '',
      filePath: row.filePath ?? '',
    }));
  }

  async getComponent(id: string): Promise<ComponentWithBody | undefined> {
    const db = getDb();
    const row = await db.query.components.findFirst({
      where: and(
        eq(schema.components.projectId, this.projectId),
        eq(schema.components.componentId, id)
      ),
    });

    if (!row) return undefined;

    return {
      id: row.componentId,
      name: row.name,
      layer: row.layer,
      status: row.status as ComponentWithBody['status'],
      progress: row.progress ?? undefined,
      owner: row.owner ?? undefined,
      tags: row.tags ?? undefined,
      dependencies: row.dependencies as ComponentWithBody['dependencies'],
      priority: row.priority as ComponentWithBody['priority'],
      created: row.created ?? undefined,
      updated: row.updated ?? undefined,
      body: row.body ?? '',
      filePath: row.filePath ?? '',
    };
  }

  async updateComponent(
    id: string,
    updates: Record<string, unknown>
  ): Promise<ComponentWithBody | null> {
    const db = getDb();

    const dbUpdates: Record<string, unknown> = {};
    if ('name' in updates) dbUpdates.name = updates.name;
    if ('layer' in updates) dbUpdates.layer = updates.layer;
    if ('status' in updates) dbUpdates.status = updates.status;
    if ('progress' in updates) dbUpdates.progress = updates.progress;
    if ('owner' in updates) dbUpdates.owner = updates.owner;
    if ('tags' in updates) dbUpdates.tags = updates.tags;
    if ('dependencies' in updates) dbUpdates.dependencies = updates.dependencies;
    if ('priority' in updates) dbUpdates.priority = updates.priority;
    if ('updated' in updates) dbUpdates.updated = updates.updated;

    const result = await db
      .update(schema.components)
      .set(dbUpdates)
      .where(
        and(
          eq(schema.components.projectId, this.projectId),
          eq(schema.components.componentId, id)
        )
      )
      .returning();

    if (result.length === 0) return null;
    return (await this.getComponent(id)) ?? null;
  }

  // --- Bugs ---

  async getBugs(): Promise<BugWithBody[]> {
    const db = getDb();
    const rows = await db.query.bugs.findMany({
      where: eq(schema.bugs.projectId, this.projectId),
    });

    return rows.map((row) => ({
      id: row.bugId,
      title: row.title,
      component: row.component,
      affected_components: row.affectedComponents ?? undefined,
      status: row.status as BugWithBody['status'],
      severity: row.severity as BugWithBody['severity'],
      priority: row.priority as BugWithBody['priority'],
      reporter: row.reporter ?? undefined,
      assignee: row.assignee ?? undefined,
      tags: row.tags ?? undefined,
      created: row.created ?? undefined,
      updated: row.updated ?? undefined,
      body: row.body ?? '',
      filePath: row.filePath ?? '',
    }));
  }

  async getBug(id: string): Promise<BugWithBody | undefined> {
    const db = getDb();
    const row = await db.query.bugs.findFirst({
      where: and(
        eq(schema.bugs.projectId, this.projectId),
        eq(schema.bugs.bugId, id)
      ),
    });

    if (!row) return undefined;

    return {
      id: row.bugId,
      title: row.title,
      component: row.component,
      affected_components: row.affectedComponents ?? undefined,
      status: row.status as BugWithBody['status'],
      severity: row.severity as BugWithBody['severity'],
      priority: row.priority as BugWithBody['priority'],
      reporter: row.reporter ?? undefined,
      assignee: row.assignee ?? undefined,
      tags: row.tags ?? undefined,
      created: row.created ?? undefined,
      updated: row.updated ?? undefined,
      body: row.body ?? '',
      filePath: row.filePath ?? '',
    };
  }

  async updateBug(
    id: string,
    updates: Record<string, unknown>
  ): Promise<BugWithBody | null> {
    const db = getDb();

    const dbUpdates: Record<string, unknown> = {};
    if ('title' in updates) dbUpdates.title = updates.title;
    if ('component' in updates) dbUpdates.component = updates.component;
    if ('status' in updates) dbUpdates.status = updates.status;
    if ('severity' in updates) dbUpdates.severity = updates.severity;
    if ('priority' in updates) dbUpdates.priority = updates.priority;
    if ('assignee' in updates) dbUpdates.assignee = updates.assignee;
    if ('tags' in updates) dbUpdates.tags = updates.tags;
    if ('updated' in updates) dbUpdates.updated = updates.updated;

    const result = await db
      .update(schema.bugs)
      .set(dbUpdates)
      .where(
        and(
          eq(schema.bugs.projectId, this.projectId),
          eq(schema.bugs.bugId, id)
        )
      )
      .returning();

    if (result.length === 0) return null;
    return (await this.getBug(id)) ?? null;
  }

  // --- Tasks ---

  private rowToTask(row: typeof schema.tasks.$inferSelect): TaskWithBody {
    return {
      id: row.taskId,
      title: row.title,
      type: row.type as TaskWithBody['type'],
      status: row.status as TaskWithBody['status'],
      priority: row.priority as TaskWithBody['priority'],
      epic: row.epic ?? undefined,
      parent: row.parent ?? undefined,
      severity: row.severity as TaskWithBody['severity'] ?? undefined,
      assignee: row.assignee ?? undefined,
      reporter: row.reporter ?? undefined,
      sprint: row.sprint ?? undefined,
      estimate: row.estimate ?? undefined,
      labels: row.labels ?? undefined,
      component: row.component ?? undefined,
      blocked_by: row.blockedBy ?? undefined,
      blocks: row.blocks ?? undefined,
      due_date: row.dueDate ?? undefined,
      pr_url: row.prUrl ?? undefined,
      resolved: row.resolved ?? undefined,
      created: row.created ?? undefined,
      updated: row.updated ?? undefined,
      body: row.body ?? '',
      filePath: row.filePath ?? '',
      comments: [],
    };
  }

  async getTasks(filters?: TaskFilters): Promise<TaskWithBody[]> {
    const db = getDb();
    const conditions = [eq(schema.tasks.projectId, this.projectId)];

    if (filters?.status) {
      const statuses = Array.isArray(filters.status) ? filters.status : [filters.status];
      if (statuses.length === 1) {
        conditions.push(eq(schema.tasks.status, statuses[0]));
      }
    }
    if (filters?.type) conditions.push(eq(schema.tasks.type, filters.type));
    if (filters?.assignee) conditions.push(eq(schema.tasks.assignee, filters.assignee));
    if (filters?.sprint) conditions.push(eq(schema.tasks.sprint, filters.sprint));
    if (filters?.epic) conditions.push(eq(schema.tasks.epic, filters.epic));
    if (filters?.component) conditions.push(eq(schema.tasks.component, filters.component));
    if (filters?.priority) conditions.push(eq(schema.tasks.priority, filters.priority));

    const rows = await db.query.tasks.findMany({
      where: and(...conditions),
    });

    return rows.map((r) => this.rowToTask(r));
  }

  async getTask(id: string): Promise<TaskWithBody | undefined> {
    const db = getDb();
    const row = await db.query.tasks.findFirst({
      where: and(eq(schema.tasks.projectId, this.projectId), eq(schema.tasks.taskId, id)),
    });
    return row ? this.rowToTask(row) : undefined;
  }

  async createTask(data: CreateTaskInput): Promise<TaskWithBody> {
    const db = getDb();
    const today = new Date().toISOString().slice(0, 10);

    // Generate next task ID
    const existing = await db.query.tasks.findMany({
      where: eq(schema.tasks.projectId, this.projectId),
      columns: { taskId: true },
    });
    let max = 0;
    for (const r of existing) {
      const m = r.taskId.match(/^TASK-(\d+)$/);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    }
    const taskId = `TASK-${String(max + 1).padStart(3, '0')}`;

    const [row] = await db.insert(schema.tasks).values({
      projectId: this.projectId,
      taskId,
      title: data.title,
      type: data.type || 'task',
      status: 'backlog',
      priority: data.priority || 'medium',
      assignee: data.assignee,
      sprint: data.sprint,
      epic: data.epic,
      component: data.component,
      labels: data.labels,
      body: data.description ?? '',
      created: today,
      updated: today,
    }).returning();

    return this.rowToTask(row);
  }

  async updateTask(id: string, updates: Record<string, unknown>): Promise<TaskWithBody | null> {
    const db = getDb();
    const allowed: Record<string, string> = {
      title: 'title', type: 'type', status: 'status', priority: 'priority',
      assignee: 'assignee', reporter: 'reporter', sprint: 'sprint', epic: 'epic',
      component: 'component', estimate: 'estimate', labels: 'labels', due_date: 'dueDate',
      pr_url: 'prUrl', resolved: 'resolved', blocked_by: 'blockedBy', blocks: 'blocks',
    };
    const dbUpdates: Record<string, unknown> = { updated: new Date().toISOString().slice(0, 10) };
    for (const [k, dbKey] of Object.entries(allowed)) {
      if (k in updates) dbUpdates[dbKey] = updates[k];
    }

    const result = await db.update(schema.tasks).set(dbUpdates)
      .where(and(eq(schema.tasks.projectId, this.projectId), eq(schema.tasks.taskId, id)))
      .returning();

    return result.length > 0 ? this.rowToTask(result[0]) : null;
  }

  async deleteTask(id: string): Promise<boolean> {
    const db = getDb();
    const result = await db.delete(schema.tasks)
      .where(and(eq(schema.tasks.projectId, this.projectId), eq(schema.tasks.taskId, id)))
      .returning({ id: schema.tasks.id });
    return result.length > 0;
  }

  async addComment(taskId: string, author: string, body: string): Promise<TaskWithBody | null> {
    const task = await this.getTask(taskId);
    if (!task) return null;

    const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const commentBlock = `\n\n### @${author} - ${timestamp}\n\n${body}`;
    let newBody = task.body;
    if (newBody.includes('## Comments\n')) {
      newBody = newBody + commentBlock;
    } else {
      newBody = newBody + '\n\n## Comments\n' + commentBlock;
    }

    return this.updateTask(taskId, { body: newBody });
  }

  // --- Epics ---

  private rowToEpic(row: typeof schema.epics.$inferSelect): EpicWithBody {
    return {
      id: row.epicId,
      title: row.title,
      status: row.status as EpicWithBody['status'],
      owner: row.owner ?? undefined,
      target_date: row.targetDate ?? undefined,
      labels: row.labels ?? undefined,
      created: row.created ?? undefined,
      updated: row.updated ?? undefined,
      body: row.body ?? '',
      filePath: row.filePath ?? '',
    };
  }

  async getEpics(): Promise<EpicWithBody[]> {
    const db = getDb();
    const rows = await db.query.epics.findMany({
      where: eq(schema.epics.projectId, this.projectId),
    });
    return rows.map((r) => this.rowToEpic(r));
  }

  async getEpic(id: string): Promise<EpicWithBody | undefined> {
    const db = getDb();
    const row = await db.query.epics.findFirst({
      where: and(eq(schema.epics.projectId, this.projectId), eq(schema.epics.epicId, id)),
    });
    return row ? this.rowToEpic(row) : undefined;
  }

  async createEpic(data: CreateEpicInput): Promise<EpicWithBody> {
    const db = getDb();
    const today = new Date().toISOString().slice(0, 10);

    const existing = await db.query.epics.findMany({
      where: eq(schema.epics.projectId, this.projectId),
      columns: { epicId: true },
    });
    let max = 0;
    for (const r of existing) {
      const m = r.epicId.match(/^EPIC-(\d+)$/);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    }
    const epicId = `EPIC-${String(max + 1).padStart(3, '0')}`;

    const [row] = await db.insert(schema.epics).values({
      projectId: this.projectId,
      epicId,
      title: data.title,
      status: 'not-started',
      owner: data.owner,
      targetDate: data.target_date,
      labels: data.labels,
      body: data.description ?? '',
      created: today,
      updated: today,
    }).returning();

    return this.rowToEpic(row);
  }

  async updateEpic(id: string, updates: Record<string, unknown>): Promise<EpicWithBody | null> {
    const db = getDb();
    const allowed: Record<string, string> = {
      title: 'title', status: 'status', owner: 'owner',
      target_date: 'targetDate', labels: 'labels',
    };
    const dbUpdates: Record<string, unknown> = { updated: new Date().toISOString().slice(0, 10) };
    for (const [k, dbKey] of Object.entries(allowed)) {
      if (k in updates) dbUpdates[dbKey] = updates[k];
    }

    const result = await db.update(schema.epics).set(dbUpdates)
      .where(and(eq(schema.epics.projectId, this.projectId), eq(schema.epics.epicId, id)))
      .returning();

    return result.length > 0 ? this.rowToEpic(result[0]) : null;
  }

  // --- Sprints ---

  private rowToSprint(row: typeof schema.sprints.$inferSelect): SprintWithBody {
    return {
      id: row.sprintId,
      name: row.name,
      status: row.status as SprintWithBody['status'],
      start_date: row.startDate ?? undefined,
      end_date: row.endDate ?? undefined,
      goal: row.goal ?? undefined,
      velocity_planned: row.velocityPlanned ?? undefined,
      velocity_completed: row.velocityCompleted ?? undefined,
      created: row.created ?? undefined,
      body: row.body ?? '',
      filePath: row.filePath ?? '',
    };
  }

  async getSprints(): Promise<SprintWithBody[]> {
    const db = getDb();
    const rows = await db.query.sprints.findMany({
      where: eq(schema.sprints.projectId, this.projectId),
    });
    return rows.map((r) => this.rowToSprint(r));
  }

  async getSprint(id: string): Promise<SprintWithBody | undefined> {
    const db = getDb();
    const row = await db.query.sprints.findFirst({
      where: and(eq(schema.sprints.projectId, this.projectId), eq(schema.sprints.sprintId, id)),
    });
    return row ? this.rowToSprint(row) : undefined;
  }

  async createSprint(data: CreateSprintInput): Promise<SprintWithBody> {
    const db = getDb();
    const today = new Date().toISOString().slice(0, 10);
    const slugId = data.name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '').substring(0, 50);

    const [row] = await db.insert(schema.sprints).values({
      projectId: this.projectId,
      sprintId: `sprint-${slugId}`,
      name: data.name,
      status: 'planning',
      startDate: data.start_date,
      endDate: data.end_date,
      goal: data.goal,
      velocityPlanned: data.velocity_planned,
      body: '',
      created: today,
    }).returning();

    return this.rowToSprint(row);
  }

  async updateSprint(id: string, updates: Record<string, unknown>): Promise<SprintWithBody | null> {
    const db = getDb();
    const allowed: Record<string, string> = {
      name: 'name', status: 'status', start_date: 'startDate', end_date: 'endDate',
      goal: 'goal', velocity_planned: 'velocityPlanned', velocity_completed: 'velocityCompleted',
    };
    const dbUpdates: Record<string, unknown> = {};
    for (const [k, dbKey] of Object.entries(allowed)) {
      if (k in updates) dbUpdates[dbKey] = updates[k];
    }

    const result = await db.update(schema.sprints).set(dbUpdates)
      .where(and(eq(schema.sprints.projectId, this.projectId), eq(schema.sprints.sprintId, id)))
      .returning();

    return result.length > 0 ? this.rowToSprint(result[0]) : null;
  }

  // --- Workflows ---

  async getWorkflows(): Promise<WorkflowDef[]> {
    const db = getDb();
    const rows = await db.query.workflows.findMany({
      where: eq(schema.workflows.projectId, this.projectId),
    });
    return rows.map((row) => ({
      id: row.workflowId,
      name: row.name,
      applies_to: row.appliesTo as WorkflowDef['applies_to'],
      states: row.states as WorkflowDef['states'],
      transitions: row.transitions as WorkflowDef['transitions'],
    }));
  }

  // --- Stats ---

  async getStats(): Promise<ProjectStats> {
    const db = getDb();
    const [components, bugs, taskRows] = await Promise.all([
      this.getComponents(),
      this.getBugs(),
      db.query.tasks.findMany({
        where: eq(schema.tasks.projectId, this.projectId),
        columns: { status: true, type: true, priority: true },
      }),
    ]);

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
    for (const t of taskRows) {
      tasksByStatus[t.status] = (tasksByStatus[t.status] || 0) + 1;
      tasksByType[t.type] = (tasksByType[t.type] || 0) + 1;
      tasksByPriority[t.priority] = (tasksByPriority[t.priority] || 0) + 1;
    }

    return {
      totalComponents: components.length,
      componentsByStatus,
      componentsByLayer,
      totalBugs: bugs.length,
      bugsByStatus,
      bugsBySeverity,
      overallProgress: components.length > 0 ? Math.round(totalProgress / components.length) : 0,
      totalTasks: taskRows.length,
      tasksByStatus,
      tasksByType,
      tasksByPriority,
    };
  }

  // --- Search ---

  async search(query: string, types?: string[]): Promise<SearchResult[]> {
    if (!query.trim()) return [];
    const db = getDb();
    const q = `%${query}%`;
    const results: SearchResult[] = [];
    const include = (t: string) => !types || types.length === 0 || types.includes(t);

    if (include('task')) {
      const rows = await db.query.tasks.findMany({
        where: and(
          eq(schema.tasks.projectId, this.projectId),
          or(ilike(schema.tasks.title, q), ilike(schema.tasks.body, q))
        ),
        columns: { taskId: true, title: true, status: true, body: true },
      });
      for (const r of rows) {
        const idx = r.body?.toLowerCase().indexOf(query.toLowerCase()) ?? -1;
        const excerpt = idx >= 0 ? r.body!.slice(Math.max(0, idx - 30), idx + 80).replace(/\n/g, ' ') : undefined;
        results.push({ id: r.taskId, title: r.title, type: 'task', status: r.status, excerpt });
      }
    }

    if (include('epic')) {
      const rows = await db.query.epics.findMany({
        where: and(
          eq(schema.epics.projectId, this.projectId),
          or(ilike(schema.epics.title, q), ilike(schema.epics.body, q))
        ),
        columns: { epicId: true, title: true, status: true },
      });
      for (const r of rows) {
        results.push({ id: r.epicId, title: r.title, type: 'epic', status: r.status });
      }
    }

    if (include('component')) {
      const rows = await db.query.components.findMany({
        where: and(
          eq(schema.components.projectId, this.projectId),
          or(ilike(schema.components.name, q), ilike(schema.components.body, q))
        ),
        columns: { componentId: true, name: true, status: true },
      });
      for (const r of rows) {
        results.push({ id: r.componentId, title: r.name, type: 'component', status: r.status });
      }
    }

    if (include('bug')) {
      const rows = await db.query.bugs.findMany({
        where: and(
          eq(schema.bugs.projectId, this.projectId),
          or(ilike(schema.bugs.title, q), ilike(schema.bugs.body, q))
        ),
        columns: { bugId: true, title: true, status: true },
      });
      for (const r of rows) {
        results.push({ id: r.bugId, title: r.title, type: 'bug', status: r.status });
      }
    }

    return results.sort((a, b) => {
      const aTitle = a.title.toLowerCase().includes(query.toLowerCase()) ? 0 : 1;
      const bTitle = b.title.toLowerCase().includes(query.toLowerCase()) ? 0 : 1;
      return aTitle - bTitle;
    });
  }

  // --- Lifecycle ---

  async close(): Promise<void> {
    await closeDb();
  }
}
