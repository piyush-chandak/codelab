import React, { useState } from 'react';
import {
  Edit3,
  FileCode2,
  FolderOpen,
  Plus,
  Tag,
  Trash2,
} from 'lucide-react';
import { LanguageMode, ProjectFile, WebTab } from '../../types/project';
import { LANGUAGES } from '../../utils/languages';
import { LANGUAGE_BADGE_CLASS } from '../../utils/tags';

interface FileSidebarProps {
  language: LanguageMode;
  webTab: WebTab;
  onWebTabChange: (tab: WebTab) => void;
  files: ProjectFile[];
  activeFileId?: string;
  onSelectFile: (fileId: string) => void;
  onAddFile: (name: string) => void;
  onRenameFile: (fileId: string, newName: string) => void;
  onDeleteFile: (fileId: string) => void;
}

const WEB_FILES: { tab: WebTab; name: string; lang: LanguageMode }[] = [
  { tab: 'html', name: 'index.html', lang: 'html' },
  { tab: 'css', name: 'styles.css', lang: 'css' },
  { tab: 'javascript', name: 'script.js', lang: 'javascript' },
];

export const FileSidebar: React.FC<FileSidebarProps> = ({
  language,
  webTab,
  onWebTabChange,
  files,
  activeFileId,
  onSelectFile,
  onAddFile,
  onRenameFile,
  onDeleteFile,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');

  const submitAdd = () => {
    const trimmed = newName.trim();
    if (trimmed) {
      onAddFile(trimmed);
    }
    setNewName('');
    setIsAdding(false);
  };

  const commitRename = (fileId: string) => {
    const trimmed = draftName.trim();
    if (trimmed) {
      onRenameFile(fileId, trimmed);
    }
    setRenamingId(null);
  };

  return (
    <aside className="flex h-full w-48 shrink-0 flex-col border-r border-neutral-200 bg-neutral-50/90 text-xs dark:border-slate-800 dark:bg-[#0f1520]">
      <div className="flex h-8 items-center justify-between border-b border-neutral-200 px-2.5 dark:border-slate-800">
        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-slate-400">
          <FolderOpen className="h-3.5 w-3.5 text-indigo-400" />
          Files
          <span className="rounded-full bg-neutral-200/80 px-1.5 py-0.2 text-[9px] text-neutral-600 dark:bg-slate-800 dark:text-slate-300">
            {language === 'web' ? 3 : files.length}
          </span>
        </span>
        {language !== 'web' && (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            title="New file"
            className="rounded p-0.5 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex-1 space-y-0.5 overflow-y-auto p-1.5">
        {language === 'web' ? (
          WEB_FILES.map((wf) => {
            const active = webTab === wf.tab;
            return (
              <button
                key={wf.tab}
                type="button"
                onClick={() => onWebTabChange(wf.tab)}
                className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left font-mono text-[11px] transition-colors ${
                  active
                    ? 'bg-indigo-500/15 font-medium text-indigo-600 dark:text-indigo-300'
                    : 'text-neutral-600 hover:bg-neutral-200/60 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-75" />
                  <span className="truncate">{wf.name}</span>
                </span>
                <span
                  className={`rounded border px-1 py-0.2 text-[9px] font-semibold ${
                    LANGUAGE_BADGE_CLASS[wf.lang]
                  }`}
                >
                  {LANGUAGES[wf.lang].shortLabel}
                </span>
              </button>
            );
          })
        ) : (
          <>
            {files.map((file) => {
              const active = file.id === activeFileId;
              const tagCount = file.tags?.length ?? 0;
              return renamingId === file.id ? (
                <input
                  key={file.id}
                  type="text"
                  autoFocus
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  onBlur={() => commitRename(file.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitRename(file.id);
                    if (e.key === 'Escape') setRenamingId(null);
                  }}
                  className="h-7 w-full rounded border border-indigo-500 bg-white px-2 font-mono text-[11px] outline-none dark:bg-[#0b0f17] dark:text-slate-100"
                />
              ) : (
                <div
                  key={file.id}
                  onClick={() => onSelectFile(file.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onSelectFile(file.id);
                  }}
                  className={`group flex cursor-pointer items-center justify-between gap-1 rounded-md px-2 py-1.5 font-mono text-[11px] transition-colors ${
                    active
                      ? 'bg-indigo-500/15 font-medium text-indigo-600 dark:text-indigo-300'
                      : 'text-neutral-600 hover:bg-neutral-200/60 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-200'
                  }`}
                >
                  <span className="flex min-w-0 flex-1 items-center gap-1.5">
                    <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-75" />
                    <span className="truncate">{file.name}</span>
                  </span>

                  <div className="flex shrink-0 items-center gap-1">
                    {tagCount > 0 && (
                      <span
                        title={`${tagCount} tag(s)`}
                        className="flex items-center gap-0.5 text-[9px] text-indigo-400 group-hover:hidden"
                      >
                        <Tag className="h-2.5 w-2.5" />
                        {tagCount}
                      </span>
                    )}
                    <span
                      className={`rounded border px-1 text-[9px] font-semibold group-hover:hidden ${
                        LANGUAGE_BADGE_CLASS[file.language]
                      }`}
                    >
                      {LANGUAGES[file.language].shortLabel}
                    </span>

                    <div
                      className="hidden items-center gap-0.5 group-hover:flex"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingId(file.id);
                          setDraftName(file.name);
                        }}
                        title="Rename file"
                        className="rounded p-0.5 hover:bg-neutral-200 dark:hover:bg-slate-700"
                      >
                        <Edit3 className="h-3 w-3" />
                      </button>
                      {files.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteFile(file.id)}
                          title="Delete file"
                          className="rounded p-0.5 hover:bg-rose-500/15 hover:text-rose-500"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {isAdding && (
              <input
                type="text"
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onBlur={submitAdd}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitAdd();
                  if (e.key === 'Escape') {
                    setNewName('');
                    setIsAdding(false);
                  }
                }}
                placeholder="e.g. helper.ts"
                className="h-7 w-full rounded border border-indigo-500 bg-white px-2 font-mono text-[11px] outline-none dark:bg-[#0b0f17] dark:text-slate-100"
              />
            )}
          </>
        )}
      </div>
    </aside>
  );
};
