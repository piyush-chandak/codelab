import { Project, ThemeMode, WorkspaceLayout } from '../types/project';
import { indexedDbService } from './indexedDbService';

const STORAGE_KEYS = {
  PROJECTS: 'codelab.projects.v1',
  LAST_PROJECT_ID: 'codelab.lastProjectId.v1',
  LAYOUT: 'codelab.layout.v1',
  THEME: 'codelab.theme.v1',
  DISTRACTION_FREE: 'codelab.distractionFree.v1',
} as const;

export const DEFAULT_LAYOUT: WorkspaceLayout = {
  orientation: 'horizontal',
  editorRatio: 0.5,
  consoleRatio: 0.3,
  consoleCollapsed: false,
  expandedPanel: 'none',
  wordWrap: false,
  autoRun: false,
  preserveLogs: false,
  previewViewport: 'desktop',
  fontSize: 13,
  autocomplete: true,
  autosave: true,
};

export interface StorageResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): StorageResult<void> {
  try {
    window.localStorage.setItem(key, value);
    return { ok: true };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    return {
      ok: false,
      error: isQuota
        ? 'Browser storage quota exceeded. Export or delete old projects to free space.'
        : 'Unable to access localStorage.',
    };
  }
}

export const storageService = {
  loadProjects(): Project[] {
    const raw = safeGetItem(STORAGE_KEYS.PROJECTS);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (p): p is Project =>
          typeof p === 'object' &&
          p !== null &&
          typeof p.id === 'string' &&
          typeof p.name === 'string' &&
          typeof p.language === 'string',
      );
    } catch {
      return [];
    }
  },

  saveProjects(projects: Project[]): StorageResult<void> {
    return safeSetItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
  },

  upsertProject(project: Project): StorageResult<Project[]> {
    const projects = this.loadProjects();
    const index = projects.findIndex((p) => p.id === project.id);
    const next = [...projects];
    if (index >= 0) {
      next[index] = project;
    } else {
      next.unshift(project);
    }
    const result = this.saveProjects(next);
    if (!result.ok) {
      return { ok: false, error: result.error };
    }
    return { ok: true, data: next };
  },

  deleteProject(id: string): StorageResult<Project[]> {
    const projects = this.loadProjects().filter((p) => p.id !== id);
    const result = this.saveProjects(projects);
    if (!result.ok) {
      return { ok: false, error: result.error };
    }
    if (this.getLastProjectId() === id) {
      this.setLastProjectId(projects[0]?.id ?? null);
    }
    return { ok: true, data: projects };
  },

  /**
   * Loads projects from IndexedDB, automatically migrating any legacy
   * localStorage projects on first run. Falls back to localStorage if IndexedDB
   * is unavailable.
   */
  async loadProjectsAsync(): Promise<Project[]> {
    try {
      const idbProjects = await indexedDbService.getAllProjects();
      if (idbProjects.length > 0) {
        return idbProjects;
      }
      const legacy = this.loadProjects();
      if (legacy.length > 0) {
        await indexedDbService.putManyProjects(legacy);
        return legacy;
      }
      return [];
    } catch {
      return this.loadProjects();
    }
  },

  async upsertProjectAsync(project: Project): Promise<StorageResult<Project[]>> {
    try {
      await indexedDbService.putProject(project);
      const all = await indexedDbService.getAllProjects();
      // Keep localStorage mirror best-effort for synchronous initial boot.
      this.upsertProject(project);
      return { ok: true, data: all };
    } catch {
      return this.upsertProject(project);
    }
  },

  async deleteProjectAsync(id: string): Promise<StorageResult<Project[]>> {
    try {
      await indexedDbService.deleteProject(id);
      const all = await indexedDbService.getAllProjects();
      this.deleteProject(id);
      if (this.getLastProjectId() === id) {
        this.setLastProjectId(all[0]?.id ?? null);
      }
      return { ok: true, data: all };
    } catch {
      return this.deleteProject(id);
    }
  },

  getLastProjectId(): string | null {
    return safeGetItem(STORAGE_KEYS.LAST_PROJECT_ID);
  },

  setLastProjectId(id: string | null): void {
    try {
      if (id === null) {
        window.localStorage.removeItem(STORAGE_KEYS.LAST_PROJECT_ID);
      } else {
        window.localStorage.setItem(STORAGE_KEYS.LAST_PROJECT_ID, id);
      }
    } catch {
      // Ignore storage errors for non-critical preference
    }
  },

  loadLayout(): WorkspaceLayout {
    const raw = safeGetItem(STORAGE_KEYS.LAYOUT);
    if (!raw) return DEFAULT_LAYOUT;
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object') return DEFAULT_LAYOUT;

      const clamp = (val: unknown, min: number, max: number, fallback: number) =>
        typeof val === 'number' && Number.isFinite(val)
          ? Math.min(max, Math.max(min, val))
          : fallback;

      return {
        orientation:
          parsed.orientation === 'vertical' ? 'vertical' : 'horizontal',
        editorRatio: clamp(parsed.editorRatio, 0.15, 0.85, DEFAULT_LAYOUT.editorRatio),
        consoleRatio: clamp(parsed.consoleRatio, 0.15, 0.85, DEFAULT_LAYOUT.consoleRatio),
        consoleCollapsed: Boolean(parsed.consoleCollapsed),
        expandedPanel:
          parsed.expandedPanel === 'editor' || parsed.expandedPanel === 'preview'
            ? parsed.expandedPanel
            : 'none',
        wordWrap: Boolean(parsed.wordWrap),
        autoRun: Boolean(parsed.autoRun),
        preserveLogs: Boolean(parsed.preserveLogs),
        previewViewport:
          parsed.previewViewport === 'tablet' || parsed.previewViewport === 'mobile'
            ? parsed.previewViewport
            : 'desktop',
        fontSize: clamp(parsed.fontSize, 11, 20, DEFAULT_LAYOUT.fontSize),
        autocomplete:
          typeof parsed.autocomplete === 'boolean'
            ? parsed.autocomplete
            : DEFAULT_LAYOUT.autocomplete,
        autosave:
          typeof parsed.autosave === 'boolean'
            ? parsed.autosave
            : DEFAULT_LAYOUT.autosave,
      };
    } catch {
      return DEFAULT_LAYOUT;
    }
  },

  saveLayout(layout: WorkspaceLayout): void {
    safeSetItem(STORAGE_KEYS.LAYOUT, JSON.stringify(layout));
  },

  loadTheme(): ThemeMode {
    const raw = safeGetItem(STORAGE_KEYS.THEME);
    return raw === 'light' ? 'light' : 'dark';
  },

  saveTheme(theme: ThemeMode): void {
    safeSetItem(STORAGE_KEYS.THEME, theme);
  },

  loadDistractionFree(): boolean {
    return safeGetItem(STORAGE_KEYS.DISTRACTION_FREE) === 'true';
  },

  saveDistractionFree(enabled: boolean): void {
    safeSetItem(STORAGE_KEYS.DISTRACTION_FREE, String(enabled));
  },
};
