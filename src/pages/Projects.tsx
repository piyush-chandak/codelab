import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Copy,
  Download,
  Edit3,
  FolderArchive,
  LayoutGrid,
  List,
  Moon,
  Plus,
  Search,
  Star,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo';
import { LanguageMode, Project } from '../types/project';
import { LANGUAGE_LIST, LANGUAGES } from '../utils/languages';
import { useProjects } from '../hooks/useProjects';
import { useTheme } from '../hooks/useTheme';
import { exportService } from '../services/exportService';
import { Footer } from '../components/common/Footer';

type SortBy = 'updatedAt' | 'createdAt';
type ViewMode = 'grid' | 'list';

function formatRelativeDate(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function getPreviewSnippet(project: Project): string {
  const raw =
    project.language === 'web'
      ? project.javascript || project.html || project.css
      : project.code;
  return raw
    .split('\n')
    .slice(0, 3)
    .join('\n')
    .trim();
}

export const Projects: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const {
    projects,
    storageError,
    clearStorageError,
    createProject,
    duplicateProject,
    renameProject,
    toggleFavorite,
    deleteProject,
    saveProject,
  } = useProjects();

  const [search, setSearch] = useState('');
  const [languageFilter, setLanguageFilter] = useState<LanguageMode | 'all'>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortBy>('updatedAt');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [newLang, setNewLang] = useState<LanguageMode>('javascript');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects
      .filter((p) => {
        if (favoritesOnly && !p.isFavorite) return false;
        if (languageFilter !== 'all' && p.language !== languageFilter) return false;
        if (q && !p.name.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        const ta = new Date(a[sortBy]).getTime();
        const tb = new Date(b[sortBy]).getTime();
        return tb - ta;
      });
  }, [projects, search, languageFilter, favoritesOnly, sortBy]);

  const handleCreate = () => {
    const proj = createProject(newLang);
    navigate(`/projects/${proj.id}`);
  };

  const handleImport = async (file: File) => {
    try {
      setImportError(null);
      const text = await file.text();
      const imported = exportService.parseImportedJson(text);
      saveProject(imported);
      navigate(`/projects/${imported.id}`);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to import JSON.');
    }
  };

  const projectToDelete = projects.find((p) => p.id === confirmDeleteId);

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900 dark:bg-[#0d1117] dark:text-[#e6edf3]">
      {/* Compact Header */}
      <header className="sticky top-0 z-20 flex h-12 items-center justify-between border-b border-neutral-200 bg-white px-4 text-xs dark:border-[#21262d] dark:bg-[#161b22]">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-1.5 rounded px-2 py-1 font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Playground</span>
          </Link>
          <span className="text-neutral-300 dark:text-[#30363d]">|</span>
          <div className="flex items-center gap-2 font-semibold">
            <BrandLogo />
            <span className="rounded bg-neutral-200/70 px-1.5 py-0.5 text-[10px] font-medium text-neutral-700 dark:bg-[#21262d] dark:text-[#c9d1d9]">
              Saved Projects ({projects.length})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex h-7 items-center gap-1.5 rounded border border-neutral-200 bg-white px-2.5 font-medium text-neutral-700 hover:bg-neutral-100 dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#c9d1d9] dark:hover:bg-[#21262d]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                handleImport(file);
                e.target.value = '';
              }
            }}
          />

          <div className="flex items-center">
            <select
              aria-label="New project language"
              value={newLang}
              onChange={(e) => setNewLang(e.target.value as LanguageMode)}
              className="h-7 rounded-l border border-r-0 border-neutral-200 bg-white px-2 text-xs text-neutral-800 outline-none dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3]"
            >
              {LANGUAGE_LIST.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.shortLabel}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleCreate}
              className="flex h-7 items-center gap-1 rounded-r bg-blue-600 px-2.5 font-medium text-white transition-colors hover:bg-blue-500"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New</span>
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            title="Toggle theme"
            className="flex h-7 items-center justify-center rounded border border-neutral-200 bg-white px-2 text-neutral-700 hover:bg-neutral-100 dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#c9d1d9] dark:hover:bg-[#21262d]"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </header>

      {/* Filter & Search Bar */}
      <div className="mx-auto w-full max-w-6xl px-4 pt-4">
        {(storageError || importError) && (
          <div className="mb-3 flex items-center justify-between rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
            <span>{storageError || importError}</span>
            <button
              type="button"
              onClick={() => {
                clearStorageError();
                setImportError(null);
              }}
              className="underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3 text-xs dark:border-[#21262d]">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search projects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-7 w-full rounded border border-neutral-200 bg-white pl-8 pr-2.5 text-xs outline-none focus:border-blue-500 dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#e6edf3]"
              />
            </div>

            <select
              aria-label="Filter by language"
              value={languageFilter}
              onChange={(e) =>
                setLanguageFilter(e.target.value as LanguageMode | 'all')
              }
              className="h-7 rounded border border-neutral-200 bg-white px-2 text-xs outline-none dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#e6edf3]"
            >
              <option value="all">All languages</option>
              {LANGUAGE_LIST.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setFavoritesOnly((f) => !f)}
              className={`flex h-7 items-center gap-1 rounded border px-2.5 transition-colors ${
                favoritesOnly
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100 dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#8b949e]'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${favoritesOnly ? 'fill-current' : ''}`}
              />
              <span>Favorites</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sort projects"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="h-7 rounded border border-neutral-200 bg-white px-2 text-xs outline-none dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#e6edf3]"
            >
              <option value="updatedAt">Recently updated</option>
              <option value="createdAt">Recently created</option>
            </select>

            <div className="flex items-center rounded border border-neutral-200 bg-white p-0.5 dark:border-[#30363d] dark:bg-[#161b22]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                title="Card view"
                className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] ${
                  viewMode === 'grid'
                    ? 'bg-neutral-200 font-medium text-neutral-900 dark:bg-[#30363d] dark:text-white'
                    : 'text-neutral-500'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                title="Tabular view"
                className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] ${
                  viewMode === 'list'
                    ? 'bg-neutral-200 font-medium text-neutral-900 dark:bg-[#30363d] dark:text-white'
                    : 'text-neutral-500'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Table</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Projects Grid / List */}
      <main className="mx-auto w-full max-w-6xl flex-1 p-4">
        {filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-xs text-neutral-500 dark:text-[#8b949e]">
            <p className="mb-3">No matching projects found.</p>
            <button
              type="button"
              onClick={handleCreate}
              className="flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Create New Project
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((proj) => {
              const langMeta = LANGUAGES[proj.language];
              const snippet = getPreviewSnippet(proj);
              return (
                <div
                  key={proj.id}
                  className="group flex flex-col justify-between rounded-md border border-neutral-200 bg-white p-3 transition-colors hover:border-neutral-300 dark:border-[#21262d] dark:bg-[#161b22] dark:hover:border-[#30363d]"
                >
                  <div>
                    <div className="mb-2 flex items-start justify-between gap-2">
                      {editingId === proj.id ? (
                        <input
                          type="text"
                          autoFocus
                          value={draftName}
                          onChange={(e) => setDraftName(e.target.value)}
                          onBlur={() => {
                            renameProject(proj.id, draftName);
                            setEditingId(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              renameProject(proj.id, draftName);
                              setEditingId(null);
                            }
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          className="w-full rounded border border-blue-500 bg-white px-1.5 py-0.5 text-xs font-semibold outline-none dark:bg-[#0d1117]"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate(`/projects/${proj.id}`)}
                          className="truncate text-left text-sm font-semibold text-neutral-900 hover:text-blue-500 dark:text-[#e6edf3] dark:hover:text-blue-400"
                        >
                          {proj.name}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => toggleFavorite(proj.id)}
                        title="Toggle favorite"
                        className={`shrink-0 rounded p-0.5 ${
                          proj.isFavorite
                            ? 'text-amber-500'
                            : 'text-neutral-400 hover:text-amber-500'
                        }`}
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${
                            proj.isFavorite ? 'fill-current' : ''
                          }`}
                        />
                      </button>
                    </div>

                    <pre className="mb-3 h-14 overflow-hidden rounded border border-neutral-100 bg-neutral-50 p-2 font-mono text-[11px] leading-snug text-neutral-600 dark:border-[#21262d] dark:bg-[#0d1117] dark:text-[#8b949e]">
                      {snippet || '// Empty project'}
                    </pre>
                  </div>

                  <div className="flex items-center justify-between border-t border-neutral-100 pt-2 text-[11px] text-neutral-500 dark:border-[#21262d] dark:text-[#8b949e]">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-blue-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-blue-600 dark:text-blue-400">
                        {langMeta.shortLabel}
                      </span>
                      <span>{formatRelativeDate(proj.updatedAt)}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(proj.id);
                          setDraftName(proj.name);
                        }}
                        title="Rename"
                        className="rounded p-1 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-[#21262d] dark:hover:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateProject(proj.id)}
                        title="Duplicate"
                        className="rounded p-1 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-[#21262d] dark:hover:text-white"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => exportService.exportAsZip(proj)}
                        title="Download ZIP"
                        className="rounded p-1 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-[#21262d] dark:hover:text-white"
                      >
                        <FolderArchive className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => exportService.exportAsJson(proj)}
                        title="Export JSON"
                        className="rounded p-1 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-[#21262d] dark:hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(proj.id)}
                        title="Delete"
                        className="rounded p-1 hover:bg-red-500/10 hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-md border border-neutral-200 bg-white dark:border-[#21262d] dark:bg-[#161b22]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-medium text-neutral-500 dark:border-[#21262d] dark:bg-[#0d1117] dark:text-[#8b949e]">
                  <th className="w-9 px-3 py-2 text-center">Fav</th>
                  <th className="px-3 py-2">Project Name</th>
                  <th className="px-3 py-2">Language</th>
                  <th className="hidden px-3 py-2 md:table-cell">Updated</th>
                  <th className="hidden px-3 py-2 lg:table-cell">Created</th>
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-[#21262d]">
                {filteredProjects.map((proj) => {
                  const langMeta = LANGUAGES[proj.language];
                  return (
                    <tr
                      key={proj.id}
                      className="transition-colors hover:bg-neutral-50 dark:hover:bg-[#1c2128]"
                    >
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => toggleFavorite(proj.id)}
                          title="Toggle favorite"
                          className={`${
                            proj.isFavorite
                              ? 'text-amber-500'
                              : 'text-neutral-400 hover:text-amber-500'
                          }`}
                        >
                          <Star
                            className={`inline h-3.5 w-3.5 ${
                              proj.isFavorite ? 'fill-current' : ''
                            }`}
                          />
                        </button>
                      </td>
                      <td className="px-3 py-2 font-medium">
                        {editingId === proj.id ? (
                          <input
                            type="text"
                            autoFocus
                            value={draftName}
                            onChange={(e) => setDraftName(e.target.value)}
                            onBlur={() => {
                              renameProject(proj.id, draftName);
                              setEditingId(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                renameProject(proj.id, draftName);
                                setEditingId(null);
                              }
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            className="rounded border border-blue-500 bg-white px-1.5 py-0.5 text-xs font-medium outline-none dark:bg-[#0d1117]"
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => navigate(`/projects/${proj.id}`)}
                            className="text-left text-neutral-900 hover:text-blue-500 dark:text-[#e6edf3] dark:hover:text-blue-400"
                          >
                            {proj.name}
                          </button>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <span className="rounded bg-blue-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-blue-600 dark:text-blue-400">
                          {langMeta.label}
                        </span>
                      </td>
                      <td className="hidden px-3 py-2 text-[11px] text-neutral-500 md:table-cell dark:text-[#8b949e]">
                        {formatRelativeDate(proj.updatedAt)}
                      </td>
                      <td className="hidden px-3 py-2 text-[11px] text-neutral-500 lg:table-cell dark:text-[#8b949e]">
                        {formatRelativeDate(proj.createdAt)}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center justify-end gap-1 text-neutral-500 dark:text-[#8b949e]">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(proj.id);
                              setDraftName(proj.name);
                            }}
                            title="Rename"
                            className="rounded p-1 hover:bg-neutral-200 hover:text-neutral-900 dark:hover:bg-[#30363d] dark:hover:text-white"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateProject(proj.id)}
                            title="Duplicate"
                            className="rounded p-1 hover:bg-neutral-200 hover:text-neutral-900 dark:hover:bg-[#30363d] dark:hover:text-white"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => exportService.exportAsZip(proj)}
                            title="Download ZIP"
                            className="rounded p-1 hover:bg-neutral-200 hover:text-neutral-900 dark:hover:bg-[#30363d] dark:hover:text-white"
                          >
                            <FolderArchive className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => exportService.exportAsJson(proj)}
                            title="Export JSON"
                            className="rounded p-1 hover:bg-neutral-200 hover:text-neutral-900 dark:hover:bg-[#30363d] dark:hover:text-white"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(proj.id)}
                            title="Delete"
                            className="rounded p-1 hover:bg-red-500/10 hover:text-red-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>

      <Footer />

      {/* Delete Confirmation Modal */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-md border border-neutral-200 bg-white p-4 shadow-xl dark:border-[#30363d] dark:bg-[#161b22]">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-[#e6edf3]">
              Delete project?
            </h2>
            <p className="mt-1.5 text-xs text-neutral-600 dark:text-[#8b949e]">
              Are you sure you want to permanently delete{' '}
              <strong className="text-neutral-900 dark:text-[#e6edf3]">
                {projectToDelete.name}
              </strong>
              ? This action cannot be undone.
            </p>
            <div className="mt-4 flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="rounded border border-neutral-200 px-3 py-1.5 font-medium text-neutral-700 hover:bg-neutral-100 dark:border-[#30363d] dark:text-[#c9d1d9] dark:hover:bg-[#21262d]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProject(projectToDelete.id);
                  setConfirmDeleteId(null);
                }}
                className="rounded bg-red-600 px-3 py-1.5 font-medium text-white hover:bg-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
