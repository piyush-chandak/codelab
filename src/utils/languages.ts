import { LanguageMode, Project, ProjectFile } from '../types/project';

export interface LanguageMeta {
  id: LanguageMode;
  label: string;
  shortLabel: string;
  executable: boolean;
  executionMode: 'iframe' | 'worker' | 'markdown' | 'json' | 'none';
  executionNote?: string;
  fileExtension: string;
  supportsFormatting: boolean;
}

export const LANGUAGES: Record<LanguageMode, LanguageMeta> = {
  web: {
    id: 'web',
    label: 'Web (HTML/CSS/JS)',
    shortLabel: 'Web',
    executable: true,
    executionMode: 'iframe',
    fileExtension: 'html',
    supportsFormatting: true,
  },
  javascript: {
    id: 'javascript',
    label: 'JavaScript',
    shortLabel: 'JS',
    executable: true,
    executionMode: 'worker',
    fileExtension: 'js',
    supportsFormatting: true,
  },
  typescript: {
    id: 'typescript',
    label: 'TypeScript',
    shortLabel: 'TS',
    executable: true,
    executionMode: 'worker',
    fileExtension: 'ts',
    supportsFormatting: true,
  },
  html: {
    id: 'html',
    label: 'HTML',
    shortLabel: 'HTML',
    executable: true,
    executionMode: 'iframe',
    fileExtension: 'html',
    supportsFormatting: true,
  },
  css: {
    id: 'css',
    label: 'CSS',
    shortLabel: 'CSS',
    executable: true,
    executionMode: 'iframe',
    fileExtension: 'css',
    supportsFormatting: true,
  },
  json: {
    id: 'json',
    label: 'JSON',
    shortLabel: 'JSON',
    executable: true,
    executionMode: 'json',
    fileExtension: 'json',
    supportsFormatting: true,
  },
  markdown: {
    id: 'markdown',
    label: 'Markdown',
    shortLabel: 'MD',
    executable: true,
    executionMode: 'markdown',
    fileExtension: 'md',
    supportsFormatting: true,
  },
  python: {
    id: 'python',
    label: 'Python',
    shortLabel: 'PY',
    executable: false,
    executionMode: 'none',
    executionNote: 'Syntax highlighting only — no browser Python runtime attached.',
    fileExtension: 'py',
    supportsFormatting: false,
  },
  sql: {
    id: 'sql',
    label: 'SQL',
    shortLabel: 'SQL',
    executable: false,
    executionMode: 'none',
    executionNote: 'Syntax highlighting only — no database engine attached.',
    fileExtension: 'sql',
    supportsFormatting: false,
  },
};

export const LANGUAGE_LIST: LanguageMeta[] = Object.values(LANGUAGES);

export const STARTER_WEB = {
  html: `<h1>Hello, World!</h1>`,
  css: `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
}`,
  javascript: `console.log('Hello, World!');`,
};

export const STARTER_CODE: Record<LanguageMode, string> = {
  web: '',
  javascript: `console.log('Hello, World!');`,
  typescript: `const message: string = 'Hello, World!';
console.log(message);`,
  html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Hello World</title>
</head>
<body>
  <h1>Hello, World!</h1>
</body>
</html>`,
  css: `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
}`,
  json: `{
  "message": "Hello, World!"
}`,
  markdown: `# Hello, World!`,
  python: `print("Hello, World!")`,
  sql: `SELECT 'Hello, World!' AS greeting;`,
};

export function generateId(prefix = 'id'): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function inferLanguageFromFilename(
  filename: string,
  fallback: LanguageMode = 'javascript',
): LanguageMode {
  const ext = filename.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'js':
    case 'mjs':
    case 'cjs':
      return 'javascript';
    case 'ts':
    case 'tsx':
      return 'typescript';
    case 'html':
    case 'htm':
      return 'html';
    case 'css':
      return 'css';
    case 'json':
      return 'json';
    case 'md':
    case 'markdown':
      return 'markdown';
    case 'py':
      return 'python';
    case 'sql':
      return 'sql';
    default:
      return fallback === 'web' ? 'javascript' : fallback;
  }
}

export function createProjectFile(
  language: LanguageMode = 'javascript',
  name?: string,
  content = '',
): ProjectFile {
  const effectiveLang: LanguageMode = language === 'web' ? 'javascript' : language;
  const ext = LANGUAGES[effectiveLang].fileExtension;
  return {
    id: generateId('file'),
    name: name?.trim() || `main.${ext}`,
    language: effectiveLang,
    content,
    description: '',
    tags: [],
  };
}

export function createNewProject(
  language: LanguageMode = 'javascript',
  name?: string,
): Project {
  const now = new Date().toISOString();
  const id = generateId('proj');
  const starterCode = language === 'web' ? '' : STARTER_CODE[language];
  const initialFile =
    language === 'web' ? null : createProjectFile(language, undefined, starterCode);

  return {
    id,
    name:
      name?.trim() ||
      (language === 'web'
        ? 'Untitled Web Project'
        : `Untitled ${LANGUAGES[language].shortLabel}`),
    description: '',
    tags: [],
    language,
    html: language === 'web' ? STARTER_WEB.html : '',
    css: language === 'web' ? STARTER_WEB.css : '',
    javascript: language === 'web' ? STARTER_WEB.javascript : '',
    code: starterCode,
    files: initialFile ? [initialFile] : [],
    openFileIds: initialFile ? [initialFile.id] : [],
    activeFileId: initialFile?.id,
    createdAt: now,
    updatedAt: now,
    isFavorite: false,
  };
}
