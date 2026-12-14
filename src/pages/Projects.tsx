import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Copy,
  Download,
  Edit3,
  FileCode2,
  FolderArchive,
  LayoutGrid,
  List,
  Moon,
  Plus,
  Search,
  Star,
  Sun,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo';
import { LanguageMode, Project } from '../types/project';
import { LANGUAGE_LIST, LANGUAGES } from '../utils/languages';
import {
  LANGUAGE_BADGE_CLASS,
  getTagBadgeClass,
  normalizeTag,
} from '../utils/tags';
import { useProjects } from '../hooks/useProjects';
import { useTheme } from '../hooks/useTheme';
import { exportService } from '../services/exportService';
import { Footer } from '../components/common/Footer';
import { useToast } from '../components/common/Toast';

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
  if (project.language === 'web') {
    const raw = project.javascript || project.html || project.css;
    return raw.split('\n').slice(0, 3).join('\n').trim();
  }
  const activeFile =
    project.files?.find((f) => f.id === project.activeFileId) ??
    project.files?.[0];
  const raw = activeFile ? activeFile.content : project.code;
  return raw.split('\n').slice(0, 3).join('\n').trim();
}

function getAllTagsForProject(project: Project): string[] {
  const set = new Set<string>();
  for (const t of project.tags ?? []) {
    if (t.trim()) set.add(t.trim().toLowerCase());
  }
  for (const f of project.files ?? []) {
    for (const t of f.tags ?? []) {
      if (t.trim()) set.add(t.trim().toLowerCase());
    }
  }
  return Array.from(set);
}

export const Projects: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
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
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [languageFilter, setLanguageFilter] = useState<LanguageMode | 'all'>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortBy>('updatedAt');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [newLang, setNewLang] = useState<LanguageMode>('javascript');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [editingProjectModal, setEditingProjectModal] = useState<Project | null>(null);
  const [modalName, setModalName] = useState('');
  const [modalDesc, setModalDesc] = useState('');
  const [modalTags, setModalTags] = useState<string[]>([]);
  const [modalTagInput, setModalTagInput] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [addingTagProjectId, setAddingTagProjectId] = useState<string | null>(null);
  const [draftTag, setDraftTag] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const allUniqueTags = useMemo(() => {
    const tagSet = new Set<string>();
    for (const p of projects) {
      for (const t of getAllTagsForProject(p)) {
        tagSet.add(t);
      }
    }
    return Array.from(tagSet).sort();
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects
      .filter((p) => {
        if (favoritesOnly && !p.isFavorite) return false;
        if (languageFilter !== 'all' && p.language !== languageFilter) return false;

        const projTags = getAllTagsForProject(p);
        if (selectedTag && !projTags.includes(selectedTag)) return false;

        if (q) {
          const queryNoHash = q.startsWith('#') ? q.slice(1) : q;
          const matchesName = p.name.toLowerCase().includes(q);
          const matchesDesc = (p.description ?? '').toLowerCase().includes(q);
          const matchesTag = projTags.some((t) => t.includes(queryNoHash));
          const matchesFile = (p.files ?? []).some(
            (f) =>
              f.name.toLowerCase().includes(q) ||
              (f.description ?? '').toLowerCase().includes(q),
          );
          if (!matchesName && !matchesDesc && !matchesTag && !matchesFile) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        const ta = new Date(a[sortBy]).getTime();
        const tb = new Date(b[sortBy]).getTime();
        return tb - ta;
      });
  }, [projects, search, selectedTag, languageFilter, favoritesOnly, sortBy]);

  const handleCreate = () => {
    const proj = createProject(newLang);
    toast.success(`Created "${proj.name}"`);
    navigate(`/projects/${proj.id}`);
  };

  const handleImport = async (file: File) => {
    try {
      setImportError(null);
      const text = await file.text();
      const imported = exportService.parseImportedJson(text);
      saveProject(imported);
      toast.success(`Imported "${imported.name}"`);
      navigate(`/projects/${imported.id}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to import JSON.';
      setImportError(msg);
      toast.error(msg);
    }
  };

  const handleAddProjectTag = (proj: Project) => {
    const clean = normalizeTag(draftTag);
    if (!clean) {
      setAddingTagProjectId(null);
      setDraftTag('');
      return;
    }
    const existing = proj.tags ?? [];
    if (!existing.includes(clean)) {
      saveProject({ ...proj, tags: [...existing, clean] });
      toast.success(`Added #${clean}`);
    }
    setDraftTag('');
    setAddingTagProjectId(null);
  };

  const handleRemoveProjectTag = (proj: Project, tag: string) => {
    saveProject({
      ...proj,
      tags: (proj.tags ?? []).filter((t) => t !== tag),
    });
  };

  const totalFilesCount = useMemo(
    () =>
      projects.reduce(
        (acc, p) => acc + (p.language === 'web' ? 3 : p.files?.length || 1),
        0,
      ),
    [projects],
  );
  const favoritesCount = useMemo(
    () => projects.filter((p) => p.isFavorite).length,
    [projects],
  );

  const hasActiveFilters =
    Boolean(search.trim()) ||
    languageFilter !== 'all' ||
    favoritesOnly ||
    selectedTag !== null;

  const clearAllFilters = () => {
    setSearch('');
    setLanguageFilter('all');
    setFavoritesOnly(false);
    setSelectedTag(null);
  };

  const openEditModal = (proj: Project) => {
    setEditingProjectModal(proj);
    setModalName(proj.name);
    setModalDesc(proj.description ?? '');
    setModalTags(proj.tags ?? []);
    setModalTagInput('');
  };

  const saveEditModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProjectModal) return;
    const cleanName = modalName.trim() || editingProjectModal.name;
    saveProject({
      ...editingProjectModal,
      name: cleanName,
      description: modalDesc.trim(),
      tags: modalTags,
    });
    toast.success(`Updated "${cleanName}"`);
    setEditingProjectModal(null);
  };

  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    const count = selectedIds.size;
    for (const id of selectedIds) {
      deleteProject(id);
    }
    setSelectedIds(new Set());
    toast.info(`Deleted ${count} project${count === 1 ? '' : 's'}`);
  };

  const projectToDelete = projects.find((p) => p.id === confirmDeleteId);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-neutral-900 dark:bg-[#0b0f17] dark:text-slate-100">
      {/* Compact Header */}
      <header className="sticky top-0 z-20 flex h-12 items-center justify-between border-b border-neutral-200 bg-white/95 px-4 text-xs backdrop-blur-md dark:border-slate-800 dark:bg-[#111827]/95">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-1.5 rounded-md px-2 py-1 font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Playground</span>
          </Link>
          <span className="text-neutral-300 dark:text-slate-700">|</span>
          <div className="flex items-center gap-2 font-semibold">
            <BrandLogo />
            <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-600 dark:text-indigo-300">
              {projects.length} {projects.length === 1 ? 'Project' : 'Projects'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex h-7 items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-slate-700 dark:bg-[#0b0f17] dark:text-slate-200 dark:hover:bg-slate-800"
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
              className="h-7 rounded-l-md border border-r-0 border-neutral-200 bg-white px-2 text-xs text-neutral-800 outline-none dark:border-slate-700 dark:bg-[#0b0f17] dark:text-slate-100"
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
              className="flex h-7 items-center gap-1 rounded-r-md bg-gradient-to-r from-blue-600 to-indigo-600 px-2.5 font-medium text-white shadow-sm shadow-indigo-500/20 transition-all hover:from-blue-500 hover:to-indigo-500"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New</span>
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            title="Toggle theme"
            className="flex h-7 items-center justify-center rounded-md border border-neutral-200 bg-white px-2 text-neutral-700 hover:bg-neutral-100 dark:border-slate-700 dark:bg-[#0b0f17] dark:text-slate-200 dark:hover:bg-slate-800"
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
        {/* Quick Stats Strip */}
        <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#111827]">
            <div className="text-[10px] font-medium uppercase tracking-wider text-neutral-400 dark:text-slate-400">
              Projects
            </div>
            <div className="mt-0.5 text-base font-bold text-neutral-900 dark:text-white">
              {projects.length}
            </div>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#111827]">
            <div className="text-[10px] font-medium uppercase tracking-wider text-neutral-400 dark:text-slate-400">
              Total Files
            </div>
            <div className="mt-0.5 text-base font-bold text-indigo-600 dark:text-indigo-400">
              {totalFilesCount}
            </div>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#111827]">
            <div className="text-[10px] font-medium uppercase tracking-wider text-neutral-400 dark:text-slate-400">
              Favorites
            </div>
            <div className="mt-0.5 text-base font-bold text-amber-500">
              {favoritesCount}
            </div>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#111827]">
            <div className="text-[10px] font-medium uppercase tracking-wider text-neutral-400 dark:text-slate-400">
              Tags
            </div>
            <div className="mt-0.5 text-base font-bold text-emerald-600 dark:text-emerald-400">
              {allUniqueTags.length}
            </div>
          </div>
        </div>

        {(storageError || importError) && (
          <div className="mb-3 flex items-center justify-between rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-400">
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

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3 text-xs dark:border-slate-800">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search projects, files, or #tags..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-7 w-full rounded-md border border-neutral-200 bg-white pl-8 pr-2.5 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-100"
              />
            </div>

            <select
              aria-label="Filter by language"
              value={languageFilter}
              onChange={(e) =>
                setLanguageFilter(e.target.value as LanguageMode | 'all')
              }
              className="h-7 rounded-md border border-neutral-200 bg-white px-2 text-xs outline-none dark:border-slate-700 dark:bg-[#111827] dark:text-slate-100"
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
              className={`flex h-7 items-center gap-1 rounded-md border px-2.5 transition-colors ${
                favoritesOnly
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-400'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${favoritesOnly ? 'fill-current' : ''}`}
              />
              <span>Favorites</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="h-7 rounded-md px-2 text-[11px] font-medium text-indigo-600 hover:bg-indigo-500/10 dark:text-indigo-400"
              >
                Reset filters
              </button>
            )}

            {selectedIds.size > 0 && (
              <button
                type="button"
                onClick={handleBulkDelete}
                className="flex h-7 items-center gap-1 rounded-md bg-rose-600 px-2.5 text-[11px] font-medium text-white hover:bg-rose-500"
              >
                <Trash2 className="h-3 w-3" />
                <span>Delete ({selectedIds.size})</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sort projects"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="h-7 rounded-md border border-neutral-200 bg-white px-2 text-xs outline-none dark:border-slate-700 dark:bg-[#111827] dark:text-slate-100"
            >
              <option value="updatedAt">Recently updated</option>
              <option value="createdAt">Recently created</option>
            </select>

            <div className="flex items-center rounded-md border border-neutral-200 bg-white p-0.5 dark:border-slate-700 dark:bg-[#111827]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                title="Card view"
                className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] ${
                  viewMode === 'grid'
                    ? 'bg-indigo-600 font-medium text-white'
                    : 'text-neutral-500 dark:text-slate-400'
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
                    ? 'bg-indigo-600 font-medium text-white'
                    : 'text-neutral-500 dark:text-slate-400'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Table</span>
              </button>
            </div>
          </div>
        </div>

        {/* Clickable Tag Filter Bar */}
        {allUniqueTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2.5 text-[11px]">
            <span className="flex items-center gap-1 font-medium text-neutral-400 dark:text-slate-400">
              <Tag className="h-3 w-3 text-indigo-400" />
              Tags:
            </span>
            {allUniqueTags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(active ? null : tag)}
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-medium transition-all ${
                    active
                      ? 'border-indigo-500 bg-indigo-600 text-white shadow-xs'
                      : `${getTagBadgeClass(tag)} hover:opacity-85`
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
            {selectedTag && (
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className="ml-1 text-[10px] text-neutral-500 underline hover:text-neutral-800 dark:text-slate-400 dark:hover:text-white"
              >
                Clear tag
              </button>
            )}
          </div>
        )}
      </div>

      {/* Projects Grid / List */}
      <main className="mx-auto w-full max-w-6xl flex-1 p-4">
        {filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-xs text-neutral-500 dark:text-slate-400">
            <p className="mb-3">No matching projects found.</p>
            <button
              type="button"
              onClick={handleCreate}
              className="flex items-center gap-1.5 rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 font-medium text-white shadow-sm hover:from-blue-500 hover:to-indigo-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Create New Project
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((proj) => {
              const langMeta = LANGUAGES[proj.language];
              const snippet = getPreviewSnippet(proj);
              const tags = getAllTagsForProject(proj);
              const fileCount = proj.files?.length ?? 0;

              return (
                <div
                  key={proj.id}
                  onClick={() => {
                    if (editingId !== proj.id) {
                      navigate(`/projects/${proj.id}`);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && editingId !== proj.id) {
                      navigate(`/projects/${proj.id}`);
                    }
                  }}
                  className="group flex cursor-pointer flex-col justify-between rounded-xl border border-neutral-200 bg-white p-3.5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-500/40 hover:shadow-md dark:border-slate-800 dark:bg-[#111827] dark:hover:border-indigo-500/40"
                >
                  <div>
                    <div className="mb-2 flex items-start justify-between gap-2">
                      {editingId === proj.id ? (
                        <input
                          type="text"
                          autoFocus
                          value={draftName}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => setDraftName(e.target.value)}
                          onBlur={() => {
                            renameProject(proj.id, draftName);
                            setEditingId(null);
                            toast.info('Project renamed');
                          }}
                          onKeyDown={(e) => {
                            e.stopPropagation();
                            if (e.key === 'Enter') {
                              renameProject(proj.id, draftName);
                              setEditingId(null);
                              toast.info('Project renamed');
                            }
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          className="w-full rounded border border-indigo-500 bg-white px-1.5 py-0.5 text-xs font-semibold outline-none dark:bg-[#0b0f17]"
                        />
                      ) : (
                        <h3 className="truncate text-sm font-semibold text-neutral-900 transition-colors group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-300">
                          {proj.name}
                        </h3>
                      )}

                      <div className="flex shrink-0 items-center gap-1">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(proj.id)}
                          onClick={(e) => e.stopPropagation()}
                          onChange={() => toggleSelectId(proj.id)}
                          aria-label={`Select ${proj.name}`}
                          className="h-3.5 w-3.5 cursor-pointer accent-indigo-600"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(proj.id);
                            toast.info(
                              proj.isFavorite
                                ? 'Removed from favorites'
                                : 'Added to favorites',
                            );
                          }}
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
                    </div>

                    {proj.description && (
                      <p className="mb-2 line-clamp-1 text-[11px] text-neutral-500 dark:text-slate-400">
                        {proj.description}
                      </p>
                    )}

                    <pre className="mb-2.5 h-14 overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50 p-2 font-mono text-[11px] leading-snug text-neutral-600 dark:border-slate-800 dark:bg-[#0b0f17] dark:text-slate-400">
                      {snippet || '// Empty project'}
                    </pre>

                    {proj.files && proj.files.length > 1 && (
                      <div className="mb-2 flex flex-wrap gap-1">
                        {proj.files.slice(0, 4).map((f) => (
                          <span
                            key={f.id}
                            className="inline-flex items-center gap-1 rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] text-neutral-600 dark:bg-slate-800/80 dark:text-slate-300"
                          >
                            <FileCode2 className="h-2.5 w-2.5 text-indigo-400" />
                            {f.name}
                          </span>
                        ))}
                        {proj.files.length > 4 && (
                          <span className="text-[10px] text-neutral-400">
                            +{proj.files.length - 4} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* Tags row */}
                    <div
                      className="mb-2.5 flex flex-wrap items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${getTagBadgeClass(
                            tag,
                          )}`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedTag(selectedTag === tag ? null : tag)
                            }
                            className="hover:underline"
                          >
                            #{tag}
                          </button>
                          {(proj.tags ?? []).includes(tag) && (
                            <button
                              type="button"
                              onClick={() => handleRemoveProjectTag(proj, tag)}
                              aria-label={`Remove tag ${tag}`}
                              className="opacity-60 hover:opacity-100"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          )}
                        </span>
                      ))}

                      {addingTagProjectId === proj.id ? (
                        <input
                          type="text"
                          autoFocus
                          value={draftTag}
                          onChange={(e) => setDraftTag(e.target.value)}
                          onBlur={() => handleAddProjectTag(proj)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ',') {
                              e.preventDefault();
                              handleAddProjectTag(proj);
                            }
                            if (e.key === 'Escape') {
                              setAddingTagProjectId(null);
                              setDraftTag('');
                            }
                          }}
                          placeholder="tag..."
                          className="h-5 w-16 rounded-full border border-indigo-500 bg-white px-2 text-[10px] outline-none dark:bg-[#0b0f17]"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setAddingTagProjectId(proj.id);
                            setDraftTag('');
                          }}
                          className="inline-flex items-center gap-0.5 rounded-full border border-dashed border-neutral-300 px-1.5 py-0.5 text-[10px] text-neutral-400 hover:border-indigo-400 hover:text-indigo-500 dark:border-slate-700 dark:text-slate-500 dark:hover:text-indigo-400"
                        >
                          <Plus className="h-2.5 w-2.5" />
                          <span>tag</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-neutral-100 pt-2 text-[11px] text-neutral-500 dark:border-slate-800 dark:text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          LANGUAGE_BADGE_CLASS[proj.language]
                        }`}
                      >
                        {langMeta.shortLabel}
                      </span>
                      {fileCount > 1 && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-medium text-neutral-600 dark:bg-slate-800 dark:text-slate-300">
                          <FileCode2 className="h-2.5 w-2.5" />
                          {fileCount}
                        </span>
                      )}
                      <span>{formatRelativeDate(proj.updatedAt)}</span>
                    </div>

                    <div
                      className="flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => openEditModal(proj)}
                        title="Edit project details & tags"
                        className="rounded p-1 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-slate-800 dark:hover:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          duplicateProject(proj.id);
                          toast.success(`Duplicated "${proj.name}"`);
                        }}
                        title="Duplicate"
                        className="rounded p-1 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-slate-800 dark:hover:text-white"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await exportService.exportAsZip(proj);
                          toast.success('Exported ZIP');
                        }}
                        title="Download ZIP"
                        className="rounded p-1 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-slate-800 dark:hover:text-white"
                      >
                        <FolderArchive className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          exportService.exportAsJson(proj);
                          toast.success('Exported JSON');
                        }}
                        title="Export JSON"
                        className="rounded p-1 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-slate-800 dark:hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(proj.id)}
                        title="Delete"
                        className="rounded p-1 hover:bg-rose-500/10 hover:text-rose-500"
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
          <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-slate-800 dark:bg-[#111827]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-medium text-neutral-500 dark:border-slate-800 dark:bg-[#0b0f17] dark:text-slate-400">
                  <th className="w-9 px-3 py-2 text-center">Fav</th>
                  <th className="px-3 py-2">Project Name</th>
                  <th className="px-3 py-2">Language</th>
                  <th className="hidden px-3 py-2 sm:table-cell">Tags</th>
                  <th className="hidden px-3 py-2 md:table-cell">Updated</th>
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-slate-800">
                {filteredProjects.map((proj) => {
                  const langMeta = LANGUAGES[proj.language];
                  const tags = getAllTagsForProject(proj);
                  return (
                    <tr
                      key={proj.id}
                      onClick={() => {
                        if (editingId !== proj.id) {
                          navigate(`/projects/${proj.id}`);
                        }
                      }}
                      className="cursor-pointer transition-colors hover:bg-neutral-50 dark:hover:bg-slate-800/50"
                    >
                      <td
                        className="px-3 py-2 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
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
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => setDraftName(e.target.value)}
                            onBlur={() => {
                              renameProject(proj.id, draftName);
                              setEditingId(null);
                            }}
                            onKeyDown={(e) => {
                              e.stopPropagation();
                              if (e.key === 'Enter') {
                                renameProject(proj.id, draftName);
                                setEditingId(null);
                              }
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            className="rounded border border-indigo-500 bg-white px-1.5 py-0.5 text-xs font-medium outline-none dark:bg-[#0b0f17]"
                          />
                        ) : (
                          <span className="text-neutral-900 dark:text-slate-100">
                            {proj.name}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                            LANGUAGE_BADGE_CLASS[proj.language]
                          }`}
                        >
                          {langMeta.label}
                        </span>
                      </td>
                      <td
                        className="hidden px-3 py-2 sm:table-cell"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex flex-wrap gap-1">
                          {tags.slice(0, 3).map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              onClick={() =>
                                setSelectedTag(selectedTag === tag ? null : tag)
                              }
                              className={`rounded-full border px-1.5 py-0.5 text-[10px] ${getTagBadgeClass(
                                tag,
                              )}`}
                            >
                              #{tag}
                            </button>
                          ))}
                          {tags.length > 3 && (
                            <span className="text-[10px] text-neutral-400">
                              +{tags.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="hidden px-3 py-2 text-[11px] text-neutral-500 md:table-cell dark:text-slate-400">
                        {formatRelativeDate(proj.updatedAt)}
                      </td>
                      <td
                        className="px-3 py-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1 text-neutral-500 dark:text-slate-400">
                          <button
                            type="button"
                            onClick={() => openEditModal(proj)}
                            title="Edit project details & tags"
                            className="rounded p-1 hover:bg-neutral-200 hover:text-neutral-900 dark:hover:bg-slate-700 dark:hover:text-white"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              duplicateProject(proj.id);
                              toast.success(`Duplicated "${proj.name}"`);
                            }}
                            title="Duplicate"
                            className="rounded p-1 hover:bg-neutral-200 hover:text-neutral-900 dark:hover:bg-slate-700 dark:hover:text-white"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await exportService.exportAsZip(proj);
                              toast.success('Exported ZIP');
                            }}
                            title="Download ZIP"
                            className="rounded p-1 hover:bg-neutral-200 hover:text-neutral-900 dark:hover:bg-slate-700 dark:hover:text-white"
                          >
                            <FolderArchive className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              exportService.exportAsJson(proj);
                              toast.success('Exported JSON');
                            }}
                            title="Export JSON"
                            className="rounded p-1 hover:bg-neutral-200 hover:text-neutral-900 dark:hover:bg-slate-700 dark:hover:text-white"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(proj.id)}
                            title="Delete"
                            className="rounded p-1 hover:bg-rose-500/10 hover:text-rose-500"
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

      {/* Edit Project Details Modal */}
      {editingProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={saveEditModal}
            className="w-full max-w-md rounded-xl border border-neutral-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-[#111827]"
          >
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-slate-100">
              Edit Project Details
            </h2>

            <div className="mt-3 space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-neutral-500 dark:text-slate-400">
                  Project Name
                </label>
                <input
                  type="text"
                  autoFocus
                  value={modalName}
                  onChange={(e) => setModalName(e.target.value)}
                  className="w-full rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-[#0b0f17] dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-neutral-500 dark:text-slate-400">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={modalDesc}
                  onChange={(e) => setModalDesc(e.target.value)}
                  placeholder="Describe what this project or snippet does..."
                  className="w-full resize-none rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-[#0b0f17] dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-neutral-500 dark:text-slate-400">
                  Project Tags
                </label>
                <div className="mb-1.5 flex flex-wrap gap-1">
                  {modalTags.map((tag) => (
                    <span
                      key={tag}
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${getTagBadgeClass(
                        tag,
                      )}`}
                    >
                      #{tag}
                      <button
                        type="button"
                        onClick={() =>
                          setModalTags((prev) => prev.filter((t) => t !== tag))
                        }
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={modalTagInput}
                    onChange={(e) => setModalTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        const clean = normalizeTag(modalTagInput);
                        if (clean && !modalTags.includes(clean)) {
                          setModalTags((prev) => [...prev, clean]);
                        }
                        setModalTagInput('');
                      }
                    }}
                    placeholder="Add tag and press Enter..."
                    className="flex-1 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-[#0b0f17] dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const clean = normalizeTag(modalTagInput);
                      if (clean && !modalTags.includes(clean)) {
                        setModalTags((prev) => [...prev, clean]);
                      }
                      setModalTagInput('');
                    }}
                    className="rounded-md border border-neutral-200 px-2.5 py-1 text-xs font-medium hover:bg-neutral-100 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setEditingProjectModal(null)}
                className="rounded-md border border-neutral-200 px-3 py-1.5 font-medium text-neutral-700 hover:bg-neutral-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-indigo-600 px-3 py-1.5 font-medium text-white hover:bg-indigo-500"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-[#111827]">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-slate-100">
              Delete project?
            </h2>
            <p className="mt-1.5 text-xs text-neutral-600 dark:text-slate-400">
              Are you sure you want to permanently delete{' '}
              <strong className="text-neutral-900 dark:text-slate-100">
                {projectToDelete.name}
              </strong>
              ? This action cannot be undone.
            </p>
            <div className="mt-4 flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="rounded-md border border-neutral-200 px-3 py-1.5 font-medium text-neutral-700 hover:bg-neutral-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const name = projectToDelete.name;
                  deleteProject(projectToDelete.id);
                  setConfirmDeleteId(null);
                  toast.info(`Deleted "${name}"`);
                }}
                className="rounded-md bg-rose-600 px-3 py-1.5 font-medium text-white hover:bg-rose-500"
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
