export type LanguageMode =
  | 'web'
  | 'javascript'
  | 'typescript'
  | 'html'
  | 'css'
  | 'json'
  | 'markdown'
  | 'python'
  | 'sql';

export type WebTab = 'html' | 'css' | 'javascript';

export interface ProjectFile {
  id: string;
  name: string;
  language: LanguageMode;
  content: string;
  description?: string;
  tags?: string[];
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  tags?: string[];
  language: LanguageMode;
  html: string;
  css: string;
  javascript: string;
  code: string;
  files?: ProjectFile[];
  openFileIds?: string[];
  activeFileId?: string;
  createdAt: string;
  updatedAt: string;
  isFavorite: boolean;
}

export type ConsoleLogType = 'log' | 'info' | 'warn' | 'error' | 'table' | 'system';

export interface ConsoleEntry {
  id: string;
  type: ConsoleLogType;
  args: unknown[];
  timestamp: string;
  stack?: string;
  tableData?: {
    columns: string[];
    rows: Record<string, unknown>[];
  };
}

export type LayoutOrientation = 'horizontal' | 'vertical';
export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';
export type ExpandedPanel = 'none' | 'editor' | 'preview';

export interface WorkspaceLayout {
  orientation: LayoutOrientation;
  editorRatio: number;
  consoleRatio: number;
  consoleCollapsed: boolean;
  expandedPanel: ExpandedPanel;
  wordWrap: boolean;
  autoRun: boolean;
  preserveLogs: boolean;
  previewViewport: PreviewViewport;
  fontSize: number;
  autocomplete: boolean;
  autosave: boolean;
}

export type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error';

export type ThemeMode = 'dark' | 'light';
