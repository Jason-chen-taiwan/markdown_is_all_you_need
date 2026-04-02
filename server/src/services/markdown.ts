import matter from 'gray-matter';
import { readFile, writeFile } from 'fs/promises';
import {
  ComponentSchema,
  BugSchema,
  ProjectSchema,
  TaskSchema,
  EpicSchema,
  SprintSchema,
  WorkflowSchema,
  type ComponentWithBody,
  type BugWithBody,
  type ProjectWithBody,
  type TaskWithBody,
  type EpicWithBody,
  type SprintWithBody,
  type WorkflowDef,
  type Comment,
} from '../types/index.js';

// --- Component ---

export async function parseComponentFile(filePath: string): Promise<ComponentWithBody | null> {
  try {
    const raw = await readFile(filePath, 'utf-8');
    const { data, content } = matter(raw);
    const parsed = ComponentSchema.safeParse(data);
    if (!parsed.success) {
      console.warn(`Invalid component frontmatter in ${filePath}:`, parsed.error.issues);
      return null;
    }
    return { ...parsed.data, body: content.trim(), filePath };
  } catch (err) {
    console.error(`Error reading component file ${filePath}:`, err);
    return null;
  }
}

// --- Bug (legacy) ---

export async function parseBugFile(filePath: string): Promise<BugWithBody | null> {
  try {
    const raw = await readFile(filePath, 'utf-8');
    const { data, content } = matter(raw);
    const parsed = BugSchema.safeParse(data);
    if (!parsed.success) {
      console.warn(`Invalid bug frontmatter in ${filePath}:`, parsed.error.issues);
      return null;
    }
    return { ...parsed.data, body: content.trim(), filePath };
  } catch (err) {
    console.error(`Error reading bug file ${filePath}:`, err);
    return null;
  }
}

// --- Project ---

export async function parseProjectFile(filePath: string): Promise<ProjectWithBody | null> {
  try {
    const raw = await readFile(filePath, 'utf-8');
    const { data, content } = matter(raw);
    const parsed = ProjectSchema.safeParse(data);
    if (!parsed.success) {
      console.warn(`Invalid project frontmatter in ${filePath}:`, parsed.error.issues);
      return null;
    }
    return { ...parsed.data, body: content.trim() };
  } catch (err) {
    console.error(`Error reading project file ${filePath}:`, err);
    return null;
  }
}

// --- Task ---

export async function parseTaskFile(filePath: string): Promise<TaskWithBody | null> {
  try {
    const raw = await readFile(filePath, 'utf-8');
    const { data, content } = matter(raw);
    const parsed = TaskSchema.safeParse(data);
    if (!parsed.success) {
      console.warn(`Invalid task frontmatter in ${filePath}:`, parsed.error.issues);
      return null;
    }
    const body = content.trim();
    const comments = parseComments(body);
    return { ...parsed.data, body, filePath, comments };
  } catch (err) {
    console.error(`Error reading task file ${filePath}:`, err);
    return null;
  }
}

// --- Epic ---

export async function parseEpicFile(filePath: string): Promise<EpicWithBody | null> {
  try {
    const raw = await readFile(filePath, 'utf-8');
    const { data, content } = matter(raw);
    const parsed = EpicSchema.safeParse(data);
    if (!parsed.success) {
      console.warn(`Invalid epic frontmatter in ${filePath}:`, parsed.error.issues);
      return null;
    }
    return { ...parsed.data, body: content.trim(), filePath };
  } catch (err) {
    console.error(`Error reading epic file ${filePath}:`, err);
    return null;
  }
}

// --- Sprint ---

export async function parseSprintFile(filePath: string): Promise<SprintWithBody | null> {
  try {
    const raw = await readFile(filePath, 'utf-8');
    const { data, content } = matter(raw);
    const parsed = SprintSchema.safeParse(data);
    if (!parsed.success) {
      console.warn(`Invalid sprint frontmatter in ${filePath}:`, parsed.error.issues);
      return null;
    }
    return { ...parsed.data, body: content.trim(), filePath };
  } catch (err) {
    console.error(`Error reading sprint file ${filePath}:`, err);
    return null;
  }
}

// --- Workflow ---

export async function parseWorkflowFile(filePath: string): Promise<WorkflowDef | null> {
  try {
    const raw = await readFile(filePath, 'utf-8');
    const { data } = matter(raw);
    const parsed = WorkflowSchema.safeParse(data);
    if (!parsed.success) {
      console.warn(`Invalid workflow frontmatter in ${filePath}:`, parsed.error.issues);
      return null;
    }
    return parsed.data;
  } catch (err) {
    console.error(`Error reading workflow file ${filePath}:`, err);
    return null;
  }
}

// --- Comments ---

export function parseComments(body: string): Comment[] {
  const parts = body.split('## Comments\n');
  if (parts.length < 2) return [];
  const commentSection = parts[1];
  const blocks = commentSection.split(/^### /m).filter(Boolean);
  return blocks
    .map((block) => {
      const firstLine = block.split('\n')[0];
      const match = firstLine.match(/^@(\S+)\s*-\s*(.+)$/);
      if (!match) return null;
      return {
        author: match[1],
        timestamp: match[2].trim(),
        body: block.split('\n').slice(1).join('\n').trim(),
      };
    })
    .filter((c): c is Comment => c !== null);
}

export async function appendComment(
  filePath: string,
  author: string,
  commentBody: string
): Promise<boolean> {
  try {
    const raw = await readFile(filePath, 'utf-8');
    const now = new Date();
    const timestamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const commentBlock = `\n### @${author} - ${timestamp}\n${commentBody}\n`;

    let updated: string;
    if (raw.includes('## Comments')) {
      updated = raw.trimEnd() + '\n' + commentBlock;
    } else {
      updated = raw.trimEnd() + '\n\n## Comments\n' + commentBlock;
    }
    await writeFile(filePath, updated, 'utf-8');
    return true;
  } catch (err) {
    console.error(`Error appending comment to ${filePath}:`, err);
    return false;
  }
}

// --- Generic helpers ---

export async function updateFrontmatter(
  filePath: string,
  updates: Record<string, unknown>
): Promise<boolean> {
  try {
    const raw = await readFile(filePath, 'utf-8');
    const { data, content } = matter(raw);
    const updatedData = { ...data, ...updates };
    const output = matter.stringify(content, updatedData);
    await writeFile(filePath, output, 'utf-8');
    return true;
  } catch (err) {
    console.error(`Error updating frontmatter in ${filePath}:`, err);
    return false;
  }
}

export async function createMarkdownFile(
  filePath: string,
  frontmatter: Record<string, unknown>,
  body: string
): Promise<boolean> {
  try {
    const output = matter.stringify(body, frontmatter);
    await writeFile(filePath, output, 'utf-8');
    return true;
  } catch (err) {
    console.error(`Error creating markdown file ${filePath}:`, err);
    return false;
  }
}
