import { z } from 'zod';

// --- Zod Schemas ---

export const LayerSchema = z.object({
  id: z.string(),
  name: z.string(),
  order: z.number(),
  color: z.string(),
});

export const ProjectSchema = z.object({
  name: z.string(),
  version: z.string().optional(),
  description: z.string().optional(),
  owner: z.string().optional(),
  layers: z.array(LayerSchema),
  tags: z.array(z.string()).optional(),
});

export const DependencySchema = z.object({
  id: z.string(),
  type: z.enum(['requires', 'uses', 'optional']),
  description: z.string().optional(),
});

export const ComponentStatusSchema = z.enum([
  'planned',
  'in-development',
  'completed',
  'deprecated',
]);

export const ComponentSchema = z.object({
  id: z.string(),
  name: z.string(),
  layer: z.string(),
  status: ComponentStatusSchema,
  progress: z.number().min(0).max(100).optional(),
  dependencies: z.array(DependencySchema).optional(),
  owner: z.string().optional(),
  team: z.string().optional(),
  tags: z.array(z.string()).optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  created: z.string().optional(),
  updated: z.string().optional(),
});

export const BugStatusSchema = z.enum([
  'open',
  'investigating',
  'in-progress',
  'resolved',
  'closed',
  'wont-fix',
]);

export const BugSeveritySchema = z.enum(['low', 'medium', 'high', 'critical']);

export const BugSchema = z.object({
  id: z.string(),
  title: z.string(),
  component: z.string(),
  affected_components: z.array(z.string()).optional(),
  status: BugStatusSchema,
  severity: BugSeveritySchema,
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  reporter: z.string().optional(),
  assignee: z.string().optional(),
  tags: z.array(z.string()).optional(),
  created: z.string().optional(),
  updated: z.string().optional(),
  resolved: z.string().nullable().optional(),
  due_date: z.string().optional(),
});

// --- Task (universal work item, replaces Jira Issue) ---

export const TaskTypeSchema = z.enum(['task', 'bug', 'story', 'subtask', 'improvement']);
export const TaskStatusSchema = z.enum(['backlog', 'todo', 'in-progress', 'review', 'done', 'cancelled']);
export const PrioritySchema = z.enum(['critical', 'high', 'medium', 'low']);

export const TaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  type: TaskTypeSchema,
  epic: z.string().optional(),
  parent: z.string().nullable().optional(),
  status: TaskStatusSchema,
  priority: PrioritySchema,
  severity: BugSeveritySchema.optional(),
  assignee: z.string().optional(),
  reporter: z.string().optional(),
  sprint: z.string().optional(),
  estimate: z.number().optional(),
  labels: z.array(z.string()).optional(),
  component: z.string().optional(),
  blocked_by: z.array(z.string()).optional(),
  blocks: z.array(z.string()).optional(),
  due_date: z.string().optional(),
  pr_url: z.string().url().optional(),
  created: z.string().optional(),
  updated: z.string().optional(),
  resolved: z.string().nullable().optional(),
});

// --- Epic ---

export const EpicStatusSchema = z.enum(['not-started', 'in-progress', 'done']);

export const EpicSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: EpicStatusSchema,
  owner: z.string().optional(),
  target_date: z.string().optional(),
  labels: z.array(z.string()).optional(),
  created: z.string().optional(),
  updated: z.string().optional(),
});

// --- Sprint ---

export const SprintStatusSchema = z.enum(['planning', 'active', 'completed', 'cancelled']);

export const SprintSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: SprintStatusSchema,
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  goal: z.string().optional(),
  velocity_planned: z.number().optional(),
  velocity_completed: z.number().optional(),
  created: z.string().optional(),
});

// --- Workflow ---

export const WorkflowStateSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.enum(['todo', 'in-progress', 'done']),
});

export const WorkflowTransitionSchema = z.object({
  from: z.string(),
  to: z.array(z.string()),
});

export const WorkflowSchema = z.object({
  id: z.string(),
  name: z.string(),
  applies_to: z.array(TaskTypeSchema),
  states: z.array(WorkflowStateSchema),
  transitions: z.array(WorkflowTransitionSchema),
});

// --- Comment (parsed from markdown body) ---

export const CommentSchema = z.object({
  author: z.string(),
  timestamp: z.string(),
  body: z.string(),
});

// --- TypeScript Types ---

export type Layer = z.infer<typeof LayerSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Dependency = z.infer<typeof DependencySchema>;
export type ComponentStatus = z.infer<typeof ComponentStatusSchema>;
export type Component = z.infer<typeof ComponentSchema>;
export type BugStatus = z.infer<typeof BugStatusSchema>;
export type BugSeverity = z.infer<typeof BugSeveritySchema>;
export type Bug = z.infer<typeof BugSchema>;
export type TaskType = z.infer<typeof TaskTypeSchema>;
export type TaskStatus = z.infer<typeof TaskStatusSchema>;
export type Priority = z.infer<typeof PrioritySchema>;
export type Task = z.infer<typeof TaskSchema>;
export type EpicStatus = z.infer<typeof EpicStatusSchema>;
export type Epic = z.infer<typeof EpicSchema>;
export type SprintStatus = z.infer<typeof SprintStatusSchema>;
export type Sprint = z.infer<typeof SprintSchema>;
export type WorkflowState = z.infer<typeof WorkflowStateSchema>;
export type WorkflowTransition = z.infer<typeof WorkflowTransitionSchema>;
export type WorkflowDef = z.infer<typeof WorkflowSchema>;
export type Comment = z.infer<typeof CommentSchema>;

// --- API Response Types ---

export interface ComponentWithBody extends Component {
  body: string;
  filePath: string;
}

export interface BugWithBody extends Bug {
  body: string;
  filePath: string;
}

export interface ProjectWithBody extends Project {
  body: string;
}

export interface TaskWithBody extends Task {
  body: string;
  filePath: string;
  comments: Comment[];
}

export interface EpicWithBody extends Epic {
  body: string;
  filePath: string;
}

export interface SprintWithBody extends Sprint {
  body: string;
  filePath: string;
}

export interface ProjectStats {
  totalComponents: number;
  componentsByStatus: Record<string, number>;
  componentsByLayer: Record<string, number>;
  totalBugs: number;
  bugsByStatus: Record<string, number>;
  bugsBySeverity: Record<string, number>;
  overallProgress: number;
  totalTasks: number;
  tasksByStatus: Record<string, number>;
  tasksByType: Record<string, number>;
  tasksByPriority: Record<string, number>;
}

// --- Input Types ---

export interface CreateTaskInput {
  title: string;
  type: string;
  priority?: string;
  assignee?: string;
  sprint?: string;
  epic?: string;
  component?: string;
  labels?: string[];
  description?: string;
}

export interface CreateEpicInput {
  title: string;
  owner?: string;
  target_date?: string;
  labels?: string[];
  description?: string;
}

export interface CreateSprintInput {
  name: string;
  start_date?: string;
  end_date?: string;
  goal?: string;
  velocity_planned?: number;
}

export interface TaskFilters {
  status?: string | string[];
  type?: string;
  assignee?: string;
  sprint?: string;
  epic?: string;
  component?: string;
  labels?: string[];
  priority?: string;
}
