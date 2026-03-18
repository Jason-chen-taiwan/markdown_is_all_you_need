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

// --- TypeScript Types ---

export type Layer = z.infer<typeof LayerSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Dependency = z.infer<typeof DependencySchema>;
export type ComponentStatus = z.infer<typeof ComponentStatusSchema>;
export type Component = z.infer<typeof ComponentSchema>;
export type BugStatus = z.infer<typeof BugStatusSchema>;
export type BugSeverity = z.infer<typeof BugSeveritySchema>;
export type Bug = z.infer<typeof BugSchema>;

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

export interface ProjectStats {
  totalComponents: number;
  componentsByStatus: Record<string, number>;
  componentsByLayer: Record<string, number>;
  totalBugs: number;
  bugsByStatus: Record<string, number>;
  bugsBySeverity: Record<string, number>;
  overallProgress: number;
}
