import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  FileCode2,
  Lightbulb,
  Maximize2,
  Minimize2,
  PanelLeft,
  Plus,
  Sparkles,
  Tag,
  WrapText,
  X,
} from 'lucide-react';
import { LanguageMode, ProjectFile, WebTab } from '../../types/project';

interface EditorHeaderProps {
  language: LanguageMode;
  webTab: WebTab;
  onWebTabChange: (tab: WebTab) => void;
  files: ProjectFile[];
  activeFileId?: string;
  onSelectFile: (fileId: string) => void;
  onAddFile: (name: string) => void;
  onRenameFile: (fileId: string, newName: string) => void;
  onDeleteFile: (fileId: string) => void;
  showSidebar: boolean;
  onToggleSidebar: () => void;
  showMeta: boolean;
  onToggleMeta: () => void;
  metaCount: number;
  supportsFormatting: boolean;
  isExecutable: boolean;
  formattedCode: boolean;
  copiedCode: boolean;
  onFormat: () => void;
  onCopy: () => void;
  autocomplete: boolean;
  onToggleAutocomplete: () => void;
  onDecreaseFontSize: () => void;
  onIncreaseFontSize: () => void;
  hasOutputPane: boolean;
  swapPanes: boolean;
  onToggleSwapPanes: () => void;
  wordWrap: boolean;
  onToggleWordWrap: () => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

export const EditorHeader: React.FC<EditorHeaderProps> = ({
  language,
  webTab,
  onWebTabChange,
  files,
  activeFileId,
  onSelectFile,
  onAddFile,
  onRenameFile,
  onDeleteFile,
  showSidebar,
  onToggleSidebar,
  showMeta,
  onToggleMeta,
  metaCount,
  supportsFormatting,
  isExecutable,
  formattedCode,
  copiedCode,
  onFormat,
  onCopy,
  autocomplete,
  onToggleAutocomplete,
  onDecreaseFontSize,
  onIncreaseFontSize,
  hasOutputPane,
  swapPanes,
  onToggleSwapPanes,
  wordWrap,
  onToggleWordWrap,
  isExpanded,
  onToggleExpand,
}) => {
  const [isAddingFile, setIsAddingFile] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [draftFileName, setDraftFileName] = useState('');

  const submitNewFile = () => {
    const trimmed = newFileName.trim();
    if (trimmed) {
      onAddFile(trimmed);
    }
    setNewFileName('');
    setIsAddingFile(false);
  };

  const commitRename = (fileId: string) => {
    const trimmed = draftFileName.trim();
    if (trimmed) {
      onRenameFile(fileId, trimmed);
    }
    setRenamingId(null);
  };

  return (
    <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-100/90 px-2 text-xs dark:border-slate-800 dark:bg-[#111827]">
      {/* Left: File tabs */}
      <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
        <button
          type="button"
          onClick={onToggleSidebar}
          title={showSidebar ? 'Hide files sidebar' : 'Show files sidebar'}
          className={`flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium transition-colors ${
            showSidebar
              ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
              : 'text-neutral-500 hover:bg-neutral-200 hover:text-neutral-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <PanelLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Files</span>
        </button>
        {language === 'web' ? (
          (['html', 'css', 'javascript'] as WebTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => onWebTabChange(tab)}
              title={`Switch to ${tab.toUpperCase()} editor tab`}
              className={`shrink-0 rounded-md px-2.5 py-1 font-mono text-[11px] font-medium uppercase transition-colors ${
                webTab === tab
                  ? 'border border-indigo-500/30 bg-white text-indigo-600 shadow-xs dark:bg-[#0b0f17] dark:text-indigo-300'
                  : 'text-neutral-500 hover:text-neutral-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {tab === 'javascript' ? 'JS' : tab}
            </button>
          ))
        ) : (
          <>
            {files.map((file) => {
              const isActive = file.id === activeFileId;
              return renamingId === file.id ? (
                <input
                  key={file.id}
                  type="text"
                  autoFocus
                  value={draftFileName}
                  onChange={(e) => setDraftFileName(e.target.value)}
                  onBlur={() => commitRename(file.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitRename(file.id);
                    if (e.key === 'Escape') setRenamingId(null);
                  }}
                  className="h-6 w-28 shrink-0 rounded border border-indigo-500 bg-white px-1.5 font-mono text-[11px] outline-none dark:bg-[#0b0f17] dark:text-slate-100"
                />
              ) : (
                <div
                  key={file.id}
                  className={`group flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                    isActive
                      ? 'border-indigo-500/30 bg-white text-indigo-600 shadow-xs dark:bg-[#0b0f17] dark:text-indigo-300'
                      : 'border-transparent text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectFile(file.id)}
                    onDoubleClick={() => {
                      setRenamingId(file.id);
                      setDraftFileName(file.name);
                    }}
                    title="Click to switch file, double-click to rename"
                    className="flex items-center gap-1"
                  >
                    <FileCode2 className="h-3 w-3 opacity-75" />
                    <span>{file.name}</span>
                  </button>
                  {files.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteFile(file.id);
                      }}
                      title={`Delete ${file.name}`}
                      className="ml-0.5 rounded p-0.5 opacity-50 transition-opacity hover:bg-rose-500/15 hover:text-rose-500 group-hover:opacity-100"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  )}
                </div>
              );
            })}

            {isAddingFile ? (
              <input
                type="text"
                autoFocus
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                onBlur={submitNewFile}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitNewFile();
                  if (e.key === 'Escape') {
                    setNewFileName('');
                    setIsAddingFile(false);
                  }
                }}
                placeholder="utils.ts"
                className="h-6 w-28 shrink-0 rounded border border-indigo-500 bg-white px-2 font-mono text-[11px] outline-none dark:bg-[#0b0f17] dark:text-slate-100"
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsAddingFile(true)}
                title="Add new file to project"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            )}
          </>
        )}

        {!isExecutable && (
          <span className="ml-1 shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-600 dark:text-amber-400">
            Edit-only
          </span>
        )}
      </div>

      {/* Right: Editor controls */}
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onToggleMeta}
          title="Toggle file description & tags"
          className={`flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
            showMeta || metaCount > 0
              ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
              : 'text-neutral-500 hover:bg-neutral-200 dark:text-slate-400 dark:hover:bg-slate-800'
          }`}
        >
          <Tag className="h-3 w-3" />
          <span className="hidden md:inline">Tags</span>
          {metaCount > 0 && (
            <span className="rounded-full bg-indigo-500/20 px-1 text-[9px] font-semibold">
              {metaCount}
            </span>
          )}
        </button>

        {supportsFormatting && (
          <button
            type="button"
            onClick={onFormat}
            title="Format code with Prettier (Cmd/Ctrl + Shift + F)"
            className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            {formattedCode ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-emerald-500">Formatted</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Format</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onCopy}
          title="Copy code to clipboard"
          className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          {copiedCode ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-emerald-500">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Copy</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleAutocomplete}
          title={
            autocomplete
              ? 'Code autosuggestions: On (click to disable)'
              : 'Code autosuggestions: Off (click to enable)'
          }
          className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] transition-colors ${
            autocomplete
              ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
              : 'text-neutral-500 hover:bg-neutral-200 dark:text-slate-400 dark:hover:bg-slate-800'
          }`}
        >
          <Lightbulb className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Suggest</span>
        </button>

        <div className="hidden items-center rounded border border-neutral-200 bg-white p-0.5 sm:flex dark:border-slate-700/80 dark:bg-[#0b0f17]">
          <button
            type="button"
            onClick={onDecreaseFontSize}
            title="Decrease editor font size"
            className="rounded px-1 text-[10px] font-medium text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            A-
          </button>
          <button
            type="button"
            onClick={onIncreaseFontSize}
            title="Increase editor font size"
            className="rounded px-1 text-[10px] font-medium text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            A+
          </button>
        </div>

        {hasOutputPane && (
          <button
            type="button"
            onClick={onToggleSwapPanes}
            title="Swap editor and output sides"
            className={`rounded p-1 transition-colors ${
              swapPanes
                ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                : 'text-neutral-500 hover:bg-neutral-200 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={onToggleWordWrap}
          title="Toggle word wrap"
          className={`rounded p-1 transition-colors ${
            wordWrap
              ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
              : 'text-neutral-500 hover:bg-neutral-200 dark:text-slate-400 dark:hover:bg-slate-800'
          }`}
        >
          <WrapText className="h-3.5 w-3.5" />
        </button>

        {hasOutputPane && (
          <button
            type="button"
            onClick={onToggleExpand}
            title={isExpanded ? 'Restore layout' : 'Expand editor'}
            className="rounded p-1 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {isExpanded ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>
    </div>
  );
};
