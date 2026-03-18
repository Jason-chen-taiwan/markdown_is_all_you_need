import matter from 'gray-matter';
import { readFile, writeFile } from 'fs/promises';
import {
  ComponentSchema,
  BugSchema,
  ProjectSchema,
  type ComponentWithBody,
  type BugWithBody,
  type ProjectWithBody,
} from '../types/index.js';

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
