import path from 'path';
import { mkdirSync, existsSync } from 'fs';
import simpleGit from 'simple-git';
import { glob } from 'glob';
import { eq } from 'drizzle-orm';
import { getDb, schema } from '../db/index.js';
import {
  parseComponentFile,
  parseBugFile,
  parseProjectFile,
  parseTaskFile,
  parseEpicFile,
  parseSprintFile,
  parseWorkflowFile,
} from './markdown.js';

const REPOS_BASE = process.env.REPOS_PATH ?? '/tmp/md-trace-repos';

function repoDir(projectId: string): string {
  return path.join(REPOS_BASE, projectId);
}

/**
 * Clone or pull a project's repository, then sync all markdown files into the DB.
 */
export async function syncProject(projectId: string): Promise<{ synced: number; errors: string[] }> {
  const db = getDb();
  const project = await db.query.projects.findFirst({
    where: eq(schema.projects.id, projectId),
  });

  if (!project) throw new Error(`Project ${projectId} not found`);
  if (!project.repoUrl) throw new Error(`Project ${projectId} has no repoUrl`);

  const dir = repoDir(projectId);
  const branch = project.branch ?? 'main';
  const mdtracePath = project.mdtracePath ?? '.mdtrace';

  // Build authenticated URL if token available
  let cloneUrl = project.repoUrl;
  if (project.accessTokenEncrypted) {
    // Simple pass-through (encryption/decryption handled externally in production)
    const token = project.accessTokenEncrypted;
    cloneUrl = project.repoUrl.replace('https://', `https://oauth2:${token}@`);
  }

  // Clone or pull
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    const git = simpleGit();
    await git.clone(cloneUrl, dir, ['--branch', branch, '--depth', '1']);
  } else {
    const git = simpleGit(dir);
    await git.fetch('origin', branch);
    await git.reset(['--hard', `origin/${branch}`]);
  }

  const workspacePath = path.join(dir, mdtracePath);
  if (!existsSync(workspacePath)) {
    throw new Error(`mdtrace path '${mdtracePath}' not found in repo`);
  }

  const errors: string[] = [];
  let synced = 0;

  // Sync project.md
  const projectFiles = await glob('project.md', { cwd: workspacePath, absolute: true });
  if (projectFiles[0]) {
    const parsed = await parseProjectFile(projectFiles[0]);
    if (parsed) {
      await db.insert(schema.projectMeta).values({
        projectId,
        name: parsed.name,
        version: parsed.version,
        description: parsed.description,
        owner: parsed.owner,
        layers: parsed.layers,
        tags: parsed.tags,
        body: parsed.body,
      }).onConflictDoUpdate({
        target: schema.projectMeta.projectId,
        set: { name: parsed.name, version: parsed.version, description: parsed.description,
               owner: parsed.owner, layers: parsed.layers, tags: parsed.tags, body: parsed.body,
               syncedAt: new Date() },
      });
      synced++;
    }
  }

  // Sync components
  const componentFiles = await glob('components/*.md', { cwd: workspacePath, absolute: true });
  for (const filePath of componentFiles) {
    try {
      const parsed = await parseComponentFile(filePath);
      if (!parsed) continue;
      await db.insert(schema.components).values({
        projectId,
        componentId: parsed.id,
        name: parsed.name,
        layer: parsed.layer,
        status: parsed.status,
        progress: parsed.progress,
        owner: parsed.owner,
        tags: parsed.tags,
        dependencies: parsed.dependencies as never,
        priority: parsed.priority,
        body: parsed.body,
        filePath: path.relative(dir, filePath),
        created: parsed.created,
        updated: parsed.updated,
      }).onConflictDoUpdate({
        target: [schema.components.projectId, schema.components.componentId],
        set: { name: parsed.name, layer: parsed.layer, status: parsed.status,
               progress: parsed.progress, owner: parsed.owner, body: parsed.body,
               updated: parsed.updated, syncedAt: new Date() },
      });
      synced++;
    } catch (err) {
      errors.push(`component ${filePath}: ${(err as Error).message}`);
    }
  }

  // Sync bugs
  const bugFiles = await glob('bugs/*.md', { cwd: workspacePath, absolute: true });
  for (const filePath of bugFiles) {
    try {
      const parsed = await parseBugFile(filePath);
      if (!parsed) continue;
      await db.insert(schema.bugs).values({
        projectId,
        bugId: parsed.id,
        title: parsed.title,
        component: parsed.component,
        affectedComponents: parsed.affected_components,
        status: parsed.status,
        severity: parsed.severity,
        priority: parsed.priority,
        reporter: parsed.reporter,
        assignee: parsed.assignee,
        tags: parsed.tags,
        body: parsed.body,
        filePath: path.relative(dir, filePath),
        created: parsed.created,
        updated: parsed.updated,
      }).onConflictDoUpdate({
        target: [schema.bugs.projectId, schema.bugs.bugId],
        set: { title: parsed.title, status: parsed.status, severity: parsed.severity,
               assignee: parsed.assignee, body: parsed.body, updated: parsed.updated,
               syncedAt: new Date() },
      });
      synced++;
    } catch (err) {
      errors.push(`bug ${filePath}: ${(err as Error).message}`);
    }
  }

  // Sync tasks
  const taskFiles = await glob('tasks/*.md', { cwd: workspacePath, absolute: true });
  for (const filePath of taskFiles) {
    try {
      const parsed = await parseTaskFile(filePath);
      if (!parsed) continue;
      await db.insert(schema.tasks).values({
        projectId,
        taskId: parsed.id,
        title: parsed.title,
        type: parsed.type,
        status: parsed.status,
        priority: parsed.priority,
        epic: parsed.epic,
        parent: parsed.parent ?? undefined,
        severity: parsed.severity,
        assignee: parsed.assignee,
        reporter: parsed.reporter,
        sprint: parsed.sprint,
        estimate: parsed.estimate,
        labels: parsed.labels,
        component: parsed.component,
        blockedBy: parsed.blocked_by,
        blocks: parsed.blocks,
        dueDate: parsed.due_date,
        prUrl: parsed.pr_url,
        resolved: parsed.resolved ?? undefined,
        body: parsed.body,
        filePath: path.relative(dir, filePath),
        created: parsed.created,
        updated: parsed.updated,
      }).onConflictDoUpdate({
        target: [schema.tasks.projectId, schema.tasks.taskId],
        set: { title: parsed.title, status: parsed.status, priority: parsed.priority,
               assignee: parsed.assignee, sprint: parsed.sprint, epic: parsed.epic,
               body: parsed.body, updated: parsed.updated, syncedAt: new Date() },
      });
      synced++;
    } catch (err) {
      errors.push(`task ${filePath}: ${(err as Error).message}`);
    }
  }

  // Sync epics
  const epicFiles = await glob('epics/*.md', { cwd: workspacePath, absolute: true });
  for (const filePath of epicFiles) {
    try {
      const parsed = await parseEpicFile(filePath);
      if (!parsed) continue;
      await db.insert(schema.epics).values({
        projectId,
        epicId: parsed.id,
        title: parsed.title,
        status: parsed.status,
        owner: parsed.owner,
        targetDate: parsed.target_date,
        labels: parsed.labels,
        body: parsed.body,
        filePath: path.relative(dir, filePath),
        created: parsed.created,
        updated: parsed.updated,
      }).onConflictDoUpdate({
        target: [schema.epics.projectId, schema.epics.epicId],
        set: { title: parsed.title, status: parsed.status, owner: parsed.owner,
               body: parsed.body, updated: parsed.updated, syncedAt: new Date() },
      });
      synced++;
    } catch (err) {
      errors.push(`epic ${filePath}: ${(err as Error).message}`);
    }
  }

  // Sync sprints
  const sprintFiles = await glob('sprints/*.md', { cwd: workspacePath, absolute: true });
  for (const filePath of sprintFiles) {
    try {
      const parsed = await parseSprintFile(filePath);
      if (!parsed) continue;
      await db.insert(schema.sprints).values({
        projectId,
        sprintId: parsed.id,
        name: parsed.name,
        status: parsed.status,
        startDate: parsed.start_date,
        endDate: parsed.end_date,
        goal: parsed.goal,
        velocityPlanned: parsed.velocity_planned,
        velocityCompleted: parsed.velocity_completed,
        body: parsed.body,
        filePath: path.relative(dir, filePath),
        created: parsed.created,
      }).onConflictDoUpdate({
        target: [schema.sprints.projectId, schema.sprints.sprintId],
        set: { name: parsed.name, status: parsed.status, goal: parsed.goal,
               velocityPlanned: parsed.velocity_planned, velocityCompleted: parsed.velocity_completed,
               body: parsed.body, syncedAt: new Date() },
      });
      synced++;
    } catch (err) {
      errors.push(`sprint ${filePath}: ${(err as Error).message}`);
    }
  }

  // Sync workflows
  const workflowFiles = await glob('workflows/*.md', { cwd: workspacePath, absolute: true });
  for (const filePath of workflowFiles) {
    try {
      const parsed = await parseWorkflowFile(filePath);
      if (!parsed) continue;
      await db.insert(schema.workflows).values({
        projectId,
        workflowId: parsed.id,
        name: parsed.name,
        appliesTo: parsed.applies_to as string[],
        states: parsed.states as never,
        transitions: parsed.transitions as never,
      }).onConflictDoUpdate({
        target: [schema.workflows.projectId, schema.workflows.workflowId],
        set: { name: parsed.name, appliesTo: parsed.applies_to as string[],
               states: parsed.states as never, transitions: parsed.transitions as never,
               syncedAt: new Date() },
      });
      synced++;
    } catch (err) {
      errors.push(`workflow ${filePath}: ${(err as Error).message}`);
    }
  }

  // Update lastSyncedAt
  await db.update(schema.projects)
    .set({ lastSyncedAt: new Date() })
    .where(eq(schema.projects.id, projectId));

  return { synced, errors };
}
