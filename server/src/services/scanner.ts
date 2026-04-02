import { glob } from 'glob';
import path from 'path';
import {
  type ComponentWithBody,
  type BugWithBody,
  type ProjectWithBody,
  type ProjectStats,
} from '../types/index.js';
import { parseComponentFile, parseBugFile, parseProjectFile } from './markdown.js';

export class ProjectScanner {
  private workspacePath: string;
  private components: Map<string, ComponentWithBody> = new Map();
  private bugs: Map<string, BugWithBody> = new Map();
  private project: ProjectWithBody | null = null;

  constructor(workspacePath: string) {
    this.workspacePath = workspacePath;
  }

  async scan(): Promise<void> {
    await Promise.all([
      this.scanProject(),
      this.scanComponents(),
      this.scanBugs(),
    ]);
    console.log(
      `Scanned: ${this.components.size} components, ${this.bugs.size} bugs`
    );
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

  async rescanFile(filePath: string): Promise<void> {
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

  removeFile(filePath: string): void {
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

  getProject(): ProjectWithBody | null {
    return this.project;
  }

  getComponents(): ComponentWithBody[] {
    return Array.from(this.components.values());
  }

  getComponent(id: string): ComponentWithBody | undefined {
    return this.components.get(id);
  }

  getBugs(): BugWithBody[] {
    return Array.from(this.bugs.values());
  }

  getBug(id: string): BugWithBody | undefined {
    return this.bugs.get(id);
  }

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
      overallProgress: components.length > 0 ? Math.round(totalProgress / components.length) : 0,
      totalTasks: 0,
      tasksByStatus: {},
      tasksByType: {},
      tasksByPriority: {},
    };
  }
}
