import { eq, and } from 'drizzle-orm';
import { getDb, closeDb, schema } from '../db/index.js';
import type {
  ComponentWithBody,
  BugWithBody,
  ProjectWithBody,
  ProjectStats,
} from '../types/index.js';
import type { StorageAdapter } from './interface.js';

/**
 * PostgreSQL-based storage adapter for SaaS mode.
 * Reads/writes from the database (synced from GitHub repos).
 */
export class PostgresStorage implements StorageAdapter {
  private projectId: string;
  private cachedProject: ProjectWithBody | null = null;

  constructor(projectId: string) {
    this.projectId = projectId;
  }

  async init(): Promise<void> {
    const db = getDb();

    // Load project metadata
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

  getProject(): ProjectWithBody | null {
    return this.cachedProject;
  }

  // --- Components ---

  getComponents(): ComponentWithBody[] {
    // Synchronous access requires pre-loaded data
    // For SaaS, we'll use async variants in routes. For now, return empty.
    // This will be replaced with proper async pattern in Phase 2.
    throw new Error('Use getComponentsAsync() for PostgresStorage');
  }

  getComponent(_id: string): ComponentWithBody | undefined {
    throw new Error('Use getComponentAsync() for PostgresStorage');
  }

  async getComponentsAsync(): Promise<ComponentWithBody[]> {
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

  async getComponentAsync(id: string): Promise<ComponentWithBody | undefined> {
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

    // Map frontmatter field names to DB column names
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
    return this.getComponentAsync(id) ?? null;
  }

  // --- Bugs ---

  getBugs(): BugWithBody[] {
    throw new Error('Use getBugsAsync() for PostgresStorage');
  }

  getBug(_id: string): BugWithBody | undefined {
    throw new Error('Use getBugAsync() for PostgresStorage');
  }

  async getBugsAsync(): Promise<BugWithBody[]> {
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

  async getBugAsync(id: string): Promise<BugWithBody | undefined> {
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
    return this.getBugAsync(id) ?? null;
  }

  // --- Stats ---

  getStats(): ProjectStats {
    throw new Error('Use getStatsAsync() for PostgresStorage');
  }

  async getStatsAsync(): Promise<ProjectStats> {
    const components = await this.getComponentsAsync();
    const bugs = await this.getBugsAsync();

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
    };
  }

  // --- Lifecycle ---

  async close(): Promise<void> {
    await closeDb();
  }
}
