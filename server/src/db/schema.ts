import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core';

// --- Users & Auth ---

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  githubId: integer('github_id').unique().notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const organizations = pgTable('organizations', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 100 }).unique().notNull(),
  plan: varchar('plan', { length: 50 }).default('free').notNull(),
  analysisQuota: integer('analysis_quota').default(3).notNull(),
  analysisUsed: integer('analysis_used').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orgMembers = pgTable(
  'org_members',
  {
    orgId: uuid('org_id').references(() => organizations.id, { onDelete: 'cascade' }).notNull(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
    role: varchar('role', { length: 20 }).default('member').notNull(), // owner | admin | member
    joinedAt: timestamp('joined_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('org_member_unique').on(table.orgId, table.userId),
  ]
);

// --- Projects ---

export const projects = pgTable(
  'projects',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orgId: uuid('org_id').references(() => organizations.id, { onDelete: 'cascade' }).notNull(),
    name: varchar('name', { length: 255 }).notNull(),
    repoUrl: text('repo_url'),
    repoProvider: varchar('repo_provider', { length: 20 }), // github | gitlab
    branch: varchar('branch', { length: 255 }).default('main'),
    mdtracePath: varchar('mdtrace_path', { length: 500 }).default('.mdtrace'),
    accessTokenEncrypted: text('access_token_encrypted'),
    lastSyncedAt: timestamp('last_synced_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('project_org_idx').on(table.orgId),
  ]
);

// --- Cached Components (synced from .mdtrace/) ---

export const components = pgTable(
  'components',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    projectId: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
    componentId: varchar('component_id', { length: 255 }).notNull(), // the md frontmatter id
    name: varchar('name', { length: 255 }).notNull(),
    layer: varchar('layer', { length: 100 }).notNull(),
    status: varchar('status', { length: 50 }).notNull(),
    progress: integer('progress'),
    owner: varchar('owner', { length: 255 }),
    tags: jsonb('tags').$type<string[]>(),
    dependencies: jsonb('dependencies').$type<Array<{ id: string; type: string; description?: string }>>(),
    priority: varchar('priority', { length: 20 }),
    body: text('body'),
    filePath: varchar('file_path', { length: 500 }),
    created: varchar('created', { length: 50 }),
    updated: varchar('updated', { length: 50 }),
    syncedAt: timestamp('synced_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('component_project_id_unique').on(table.projectId, table.componentId),
    index('component_project_idx').on(table.projectId),
  ]
);

// --- Cached Bugs ---

export const bugs = pgTable(
  'bugs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    projectId: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
    bugId: varchar('bug_id', { length: 255 }).notNull(),
    title: varchar('title', { length: 500 }).notNull(),
    component: varchar('component', { length: 255 }).notNull(),
    affectedComponents: jsonb('affected_components').$type<string[]>(),
    status: varchar('status', { length: 50 }).notNull(),
    severity: varchar('severity', { length: 20 }).notNull(),
    priority: varchar('priority', { length: 20 }),
    reporter: varchar('reporter', { length: 255 }),
    assignee: varchar('assignee', { length: 255 }),
    tags: jsonb('tags').$type<string[]>(),
    body: text('body'),
    filePath: varchar('file_path', { length: 500 }),
    created: varchar('created', { length: 50 }),
    updated: varchar('updated', { length: 50 }),
    syncedAt: timestamp('synced_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('bug_project_id_unique').on(table.projectId, table.bugId),
    index('bug_project_idx').on(table.projectId),
  ]
);

// --- Cached Project metadata ---

export const projectMeta = pgTable(
  'project_meta',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    projectId: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).unique().notNull(),
    name: varchar('name', { length: 255 }).notNull(),
    version: varchar('version', { length: 50 }),
    description: text('description'),
    owner: varchar('owner', { length: 255 }),
    layers: jsonb('layers').$type<Array<{ id: string; name: string; order: number; color: string }>>(),
    tags: jsonb('tags').$type<string[]>(),
    body: text('body'),
    syncedAt: timestamp('synced_at').defaultNow().notNull(),
  }
);

// --- Analysis Jobs ---

export const analysisJobs = pgTable(
  'analysis_jobs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    projectId: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
    userId: uuid('user_id').references(() => users.id).notNull(),
    status: varchar('status', { length: 20 }).default('queued').notNull(),
    progress: integer('progress').default(0).notNull(),
    progressMessage: text('progress_message'),
    resultJson: jsonb('result_json'),
    tokensUsed: integer('tokens_used'),
    modelUsed: varchar('model_used', { length: 100 }),
    error: text('error'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    completedAt: timestamp('completed_at'),
  },
  (table) => [
    index('job_project_idx').on(table.projectId),
    index('job_status_idx').on(table.status),
  ]
);
