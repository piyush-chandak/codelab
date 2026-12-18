import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Edit3,
  FileCode2,
  FilePlus,
  Tag,
  Trash2,
} from 'lucide-react';
import { LanguageMode, ProjectFile, WebTab } from '../../types/project';
import { LANGUAGES } from '../../utils/languages';
import { LANGUAGE_BADGE_CLASS } from '../../utils/tags';

interface FileSidebarProps {
  projectName: string;
  language: LanguageMode;
  webTab: WebTab;
  onWebTabChange: (tab: WebTab) => void;
  files: ProjectFile[];
  openFileIds: string[];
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
  projectName,
  language,
  webTab,
  onWebTabChange,
  files,
  openFileIds,
  activeFileId,
  onSelectFile,
  onAddFile,
  onRenameFile,
  onDeleteFile,
}) => {
  const [sectionOpen, setSectionOpen] = useState(true);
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
    <aside className="flex h-full w-56 shrink-0 flex-col border-r border-neutral-200 bg-[#f3f3f3] text-xs select-none dark:border-[#2b2b2b] dark:bg-[#252526]">
      {/* VS Code Explorer Header */}
      <div className="flex h-9 items-center justify-between px-3 text-[11px] font-semibold tracking-wider text-neutral-600 uppercase dark:text-[#bbbbbb]">
        <span>Explorer</span>
      </div>

      {/* Project Section Header */}
      <div className="flex h-7 items-center justify-between border-y border-neutral-200/70 bg-neutral-200/40 px-1.5 dark:border-[#2b2b2b] dark:bg-[#2a2d2e]/60">
        <button
          type="button"
          onClick={() => setSectionOpen((o) => !o)}
          className="flex min-w-0 flex-1 items-center gap-1 text-left text-[11px] font-bold tracking-wide text-neutral-700 uppercase dark:text-[#cccccc]"
        >
          {sectionOpen ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className="truncate">{projectName}</span>
        </button>

        {language !== 'web' && (
          <button
            type="button"
            onClick={() => {
              setSectionOpen(true);
              setIsAdding(true);
            }}
            title="New File..."
            className="rounded p-1 text-neutral-500 hover:bg-neutral-300/70 hover:text-neutral-900 dark:text-[#cccccc] dark:hover:bg-[#3c3c3c] dark:hover:text-white"
          >
            <FilePlus className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* File Tree */}
      {sectionOpen && (
        <div className="flex-1 space-y-0.5 overflow-y-auto py-1">
          {language === 'web' ? (
            WEB_FILES.map((wf) => {
              const active = webTab === wf.tab;
              return (
                <button
                  key={wf.tab}
                  type="button"
                  onClick={() => onWebTabChange(wf.tab)}
                  className={`flex w-full items-center justify-between px-3 py-1 text-left font-mono text-[12px] transition-colors ${
                    active
                      ? 'bg-[#e4e6f1] font-medium text-neutral-900 dark:bg-[#37373d] dark:text-white'
                      : 'text-neutral-700 hover:bg-neutral-200/70 dark:text-[#cccccc] dark:hover:bg-[#2a2d2e]'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <FileCode2 className="h-3.5 w-3.5 shrink-0 text-[#007acc]" />
                    <span className="truncate">{wf.name}</span>
                  </span>
                  <span
                    className={`rounded border px-1 text-[9px] font-semibold ${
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
                const active = file.id === activeFileId && openFileIds.includes(file.id);
                const isOpen = openFileIds.includes(file.id);
                const tagCount = file.tags?.length ?? 0;

                return renamingId === file.id ? (
                  <div key={file.id} className="px-2 py-0.5">
                    <input
                      type="text"
                      autoFocus
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      onBlur={() => commitRename(file.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename(file.id);
                        if (e.key === 'Escape') setRenamingId(null);
                      }}
                      className="h-6 w-full rounded-xs border border-[#007acc] bg-white px-2 font-mono text-[12px] outline-none dark:bg-[#1e1e1e] dark:text-white"
                    />
                  </div>
                ) : (
                  <div
                    key={file.id}
                    onClick={() => onSelectFile(file.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') onSelectFile(file.id);
                    }}
                    className={`group flex cursor-pointer items-center justify-between gap-1 px-3 py-1 font-mono text-[12px] transition-colors ${
                      active
                        ? 'bg-[#e4e6f1] font-medium text-neutral-900 dark:bg-[#37373d] dark:text-white'
                        : 'text-neutral-700 hover:bg-neutral-200/70 dark:text-[#cccccc] dark:hover:bg-[#2a2d2e]'
                    }`}
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-2">
                      <FileCode2
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isOpen ? 'text-[#007acc]' : 'opacity-60'
                        }`}
                      />
                      <span className="truncate">{file.name}</span>
                    </span>

                    <div className="flex shrink-0 items-center gap-1">
                      {tagCount > 0 && (
                        <span
                          title={`${tagCount} tag(s)`}
                          className="flex items-center gap-0.5 text-[9px] text-[#007acc] group-hover:hidden"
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
                          className="rounded p-0.5 hover:bg-neutral-300 dark:hover:bg-[#454545]"
                        >
                          <Edit3 className="h-3 w-3" />
                        </button>
                        {files.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeleteFile(file.id)}
                            title="Delete file permanently"
                            className="rounded p-0.5 hover:bg-rose-500/20 hover:text-rose-500"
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
                <div className="px-2 py-0.5">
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
                    className="h-6 w-full rounded-xs border border-[#007acc] bg-white px-2 font-mono text-[12px] outline-none dark:bg-[#1e1e1e] dark:text-white"
                  />
                </div>
              )}
            </>
          )}
        </div>
      )}
    </aside>
  );
};
