import JSZip from 'jszip';
import { LanguageMode, Project, ProjectFile } from '../types/project';
import { LANGUAGES, createNewProject, generateId } from '../utils/languages';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeFilename(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'project'
  );
}

export const exportService = {
  exportAsJson(project: Project): void {
    const payload = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      project,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    triggerDownload(blob, `${sanitizeFilename(project.name)}.codelab.json`);
  },

  exportSingleFile(content: string, filename: string, mimeType = 'text/plain'): void {
    const blob = new Blob([content], { type: mimeType });
    triggerDownload(blob, filename);
  },

  async exportAsZip(project: Project): Promise<void> {
    const zip = new JSZip();
    const baseName = sanitizeFilename(project.name);

    if (project.language === 'web') {
      const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(project.name)}</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
${project.html}
  <script src="script.js"></script>
</body>
</html>
`;
      zip.file('index.html', indexHtml);
      zip.file('styles.css', project.css);
      zip.file('script.js', project.javascript);
      if (project.files?.length) {
        for (const f of project.files) {
          zip.file(f.name, f.content);
        }
      }
    } else if (project.files?.length) {
      for (const f of project.files) {
        zip.file(f.name, f.content);
      }
    } else {
      const ext = LANGUAGES[project.language]?.fileExtension ?? 'txt';
      zip.file(`main.${ext}`, project.code);
    }

    zip.file('project.codelab.json', JSON.stringify(project, null, 2));

    const content = await zip.generateAsync({ type: 'blob' });
    triggerDownload(content, `${baseName}.zip`);
  },

  parseImportedJson(raw: string): Project {
    if (raw.length > 5 * 1024 * 1024) {
      throw new Error('Imported file exceeds the 5MB safety limit.');
    }

    const parsed = JSON.parse(raw, (key, value) => {
      // Guard against prototype pollution via __proto__/constructor/prototype keys.
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        return undefined;
      }
      return value;
    });
    const candidate = parsed?.project ?? parsed;

    if (!candidate || typeof candidate !== 'object') {
      throw new Error('Invalid project JSON format.');
    }

    const validLanguages: LanguageMode[] = [
      'web',
      'javascript',
      'typescript',
      'html',
      'css',
      'json',
      'markdown',
      'python',
      'sql',
    ];
    const language: LanguageMode = validLanguages.includes(candidate.language)
      ? candidate.language
      : 'javascript';

    const base = createNewProject(
      language,
      typeof candidate.name === 'string' && candidate.name.trim()
        ? `${candidate.name.trim()} (Imported)`
        : 'Imported Project',
    );

    const sanitizeTags = (rawTags: unknown): string[] =>
      Array.isArray(rawTags)
        ? rawTags
            .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
            .map((t) => t.trim().toLowerCase())
        : [];

    const importedFiles: ProjectFile[] | undefined = Array.isArray(candidate.files)
      ? candidate.files
          .filter(
            (f: unknown): f is Record<string, unknown> =>
              typeof f === 'object' && f !== null && typeof (f as Record<string, unknown>).name === 'string',
          )
          .map((f: Record<string, unknown>) => ({
            id: typeof f.id === 'string' && f.id ? f.id : generateId('file'),
            name: String(f.name).trim() || 'untitled.js',
            language: validLanguages.includes(f.language as LanguageMode)
              ? (f.language as LanguageMode)
              : language === 'web'
              ? 'javascript'
              : language,
            content: typeof f.content === 'string' ? f.content : '',
            description: typeof f.description === 'string' ? f.description : '',
            tags: sanitizeTags(f.tags),
          }))
      : undefined;

    return {
      ...base,
      description: typeof candidate.description === 'string' ? candidate.description : '',
      tags: sanitizeTags(candidate.tags),
      html: typeof candidate.html === 'string' ? candidate.html : base.html,
      css: typeof candidate.css === 'string' ? candidate.css : base.css,
      javascript: typeof candidate.javascript === 'string' ? candidate.javascript : base.javascript,
      code: typeof candidate.code === 'string' ? candidate.code : base.code,
      files: importedFiles && importedFiles.length > 0 ? importedFiles : base.files,
      openFileIds:
        importedFiles && importedFiles.length > 0
          ? importedFiles.map((f) => f.id)
          : base.openFileIds,
      activeFileId:
        importedFiles && importedFiles.length > 0
          ? importedFiles[0].id
          : base.activeFileId,
      isFavorite: Boolean(candidate.isFavorite),
    };
  },
};
