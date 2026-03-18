import { glob } from 'glob';
import path from 'path';
import type {
  ComponentWithBody,
  BugWithBody,
  ProjectWithBody,
  ProjectStats,
} from '../types/index.js';
import {
  parseComponentFile,
  parseBugFile,
  parseProjectFile,
  updateFrontmatter,
} from '../services/markdown.js';
import type { StorageAdapter } from './interface.js';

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
    ]);
    console.log(
      `Scanned: ${this.components.size} components, ${this.bugs.size} bugs`
    );
  }

  // --- Project ---

  getProject(): ProjectWithBody | null {
    return this.project;
  }

  // --- Components ---

  getComponents(): ComponentWithBody[] {
    return Array.from(this.components.values());
  }

  getComponent(id: string): ComponentWithBody | undefined {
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

  // --- Bugs ---

  getBugs(): BugWithBody[] {
    return Array.from(this.bugs.values());
  }

  getBug(id: string): BugWithBody | undefined {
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

  // --- Stats ---

  getStats(): ProjectStats {
    const components = this.getComponents();
    const bugs = this.getBugs();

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

  // --- File watching callbacks ---

  async onFileChange(filePath: string): Promise<void> {
    await this.rescanFile(filePath);
  }

  onFileRemove(filePath: string): void {
    this.removeFile(filePath);
  }

  // --- Lifecycle ---

  async close(): Promise<void> {
    // No resources to cleanup for filesystem
  }

  // --- Internal helpers ---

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

  private async rescanFile(filePath: string): Promise<void> {
    const relative = path.relative(this.workspacePath, filePath);

    if (relative === 'project.md') {
      await this.scanProject();
    } else if (relative.startsWith('components/')) {
      const comp = await parseComponentFile(filePath);
      if (comp) {
        this.components.set(comp.id, comp);
      }
    } else if (relative.startsWith('bugs/')) {
      const bug = await parseBugFile(filePath);
      if (bug) {
        this.bugs.set(bug.id, bug);
      }
    }
  }

  private removeFile(filePath: string): void {
    const relative = path.relative(this.workspacePath, filePath);

    if (relative.startsWith('components/')) {
      for (const [id, comp] of this.components) {
        if (comp.filePath === filePath) {
          this.components.delete(id);
          break;
        }
      }
    } else if (relative.startsWith('bugs/')) {
      for (const [id, bug] of this.bugs) {
        if (bug.filePath === filePath) {
          this.bugs.delete(id);
          break;
        }
      }
    }
  }
}
