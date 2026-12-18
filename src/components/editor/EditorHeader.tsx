import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  FileCode2,
  Lightbulb,
  Maximize2,
  Minimize2,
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
  openFiles: ProjectFile[];
  activeFileId?: string;
  onSelectFile: (fileId: string) => void;
  onAddFile: (name: string) => void;
  onRenameFile: (fileId: string, newName: string) => void;
  onCloseFile: (fileId: string) => void;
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
  openFiles,
  activeFileId,
  onSelectFile,
  onAddFile,
  onRenameFile,
  onCloseFile,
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
    <div className="flex h-9 shrink-0 items-stretch justify-between border-b border-neutral-200 bg-[#ececec] text-xs dark:border-[#2b2b2b] dark:bg-[#252526]">
      {/* Left: VS Code Flush Editor Tabs */}
      <div className="flex min-w-0 flex-1 items-stretch overflow-x-auto">
        {language === 'web' ? (
          (['html', 'css', 'javascript'] as WebTab[]).map((tab) => {
            const isActive = webTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onWebTabChange(tab)}
                title={`Switch to ${tab.toUpperCase()} editor tab`}
                className={`flex shrink-0 items-center gap-1.5 border-r border-neutral-200 px-3 font-mono text-[12px] transition-colors dark:border-[#1e1e1e] ${
                  isActive
                    ? 'border-t-2 border-t-[#007acc] bg-white font-medium text-neutral-900 dark:bg-[#1e1e1e] dark:text-white'
                    : 'border-t-2 border-t-transparent bg-[#ececec] text-neutral-500 hover:bg-neutral-200/70 dark:bg-[#2d2d2d] dark:text-[#969696] dark:hover:bg-[#2a2d2e]'
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5 text-[#007acc]" />
                <span>
                  {tab === 'html'
                    ? 'index.html'
                    : tab === 'css'
                    ? 'styles.css'
                    : 'script.js'}
                </span>
              </button>
            );
          })
        ) : (
          <>
            {openFiles.map((file) => {
              const isActive = file.id === activeFileId;
              return renamingId === file.id ? (
                <div
                  key={file.id}
                  className="flex items-center border-r border-neutral-200 bg-white px-2 dark:border-[#1e1e1e] dark:bg-[#1e1e1e]"
                >
                  <input
                    type="text"
                    autoFocus
                    value={draftFileName}
                    onChange={(e) => setDraftFileName(e.target.value)}
                    onBlur={() => commitRename(file.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitRename(file.id);
                      if (e.key === 'Escape') setRenamingId(null);
                    }}
                    className="h-6 w-28 rounded-xs border border-[#007acc] bg-transparent px-1.5 font-mono text-[12px] outline-none dark:text-white"
                  />
                </div>
              ) : (
                <div
                  key={file.id}
                  className={`group flex shrink-0 items-center gap-1.5 border-r border-neutral-200 px-3 font-mono text-[12px] transition-colors dark:border-[#1e1e1e] ${
                    isActive
                      ? 'border-t-2 border-t-[#007acc] bg-white font-medium text-neutral-900 dark:bg-[#1e1e1e] dark:text-white'
                      : 'border-t-2 border-t-transparent bg-[#ececec] text-neutral-600 hover:bg-neutral-200/70 dark:bg-[#2d2d2d] dark:text-[#969696] dark:hover:bg-[#2a2d2e]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectFile(file.id)}
                    onDoubleClick={() => {
                      setRenamingId(file.id);
                      setDraftFileName(file.name);
                    }}
                    title="Click to focus tab, double-click to rename"
                    className="flex items-center gap-1.5 py-1"
                  >
                    <FileCode2
                      className={`h-3.5 w-3.5 ${
                        isActive ? 'text-[#007acc]' : 'opacity-70'
                      }`}
                    />
                    <span>{file.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloseFile(file.id);
                    }}
                    title={`Close ${file.name}`}
                    className={`ml-0.5 rounded-xs p-0.5 transition-opacity hover:bg-neutral-300/80 dark:hover:bg-[#3c3c3c] ${
                      isActive ? 'opacity-75 hover:opacity-100' : 'opacity-0 group-hover:opacity-80 hover:!opacity-100'
                    }`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}

            {isAddingFile ? (
              <div className="flex items-center px-2">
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
                  className="h-6 w-28 shrink-0 rounded-xs border border-[#007acc] bg-white px-2 font-mono text-[11px] outline-none dark:bg-[#1e1e1e] dark:text-white"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsAddingFile(true)}
                title="New File..."
                className="flex w-8 shrink-0 items-center justify-center text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-[#969696] dark:hover:bg-[#2a2d2e] dark:hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            )}
          </>
        )}

        {!isExecutable && (
          <span className="ml-2 self-center rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-600 dark:text-amber-400">
            Edit-only
          </span>
        )}
      </div>

      {/* Right: Editor controls */}
      <div className="flex shrink-0 items-center gap-1 px-2">
        <button
          type="button"
          onClick={onToggleMeta}
          title="Toggle file description & tags"
          className={`flex items-center gap-1 rounded px-1.5 py-1 text-[11px] font-medium transition-colors ${
            showMeta || metaCount > 0
              ? 'bg-[#007acc]/15 text-[#007acc] dark:text-[#4fc1ff]'
              : 'text-neutral-500 hover:bg-neutral-200 dark:text-[#cccccc] dark:hover:bg-[#3c3c3c]'
          }`}
        >
          <Tag className="h-3 w-3" />
          <span className="hidden md:inline">Tags</span>
          {metaCount > 0 && (
            <span className="rounded-full bg-[#007acc]/20 px-1 text-[9px] font-semibold">
              {metaCount}
            </span>
          )}
        </button>

        {supportsFormatting && (
          <button
            type="button"
            onClick={onFormat}
            title="Format code with Prettier (Cmd/Ctrl + Shift + F)"
            className="flex items-center gap-1 rounded px-1.5 py-1 text-[11px] text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-800 dark:text-[#cccccc] dark:hover:bg-[#3c3c3c] dark:hover:text-white"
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
          className="flex items-center gap-1 rounded px-1.5 py-1 text-[11px] text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-800 dark:text-[#cccccc] dark:hover:bg-[#3c3c3c] dark:hover:text-white"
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
          className={`flex items-center gap-1 rounded px-1.5 py-1 text-[11px] transition-colors ${
            autocomplete
              ? 'bg-[#007acc]/15 text-[#007acc] dark:text-[#4fc1ff]'
              : 'text-neutral-500 hover:bg-neutral-200 dark:text-[#cccccc] dark:hover:bg-[#3c3c3c]'
          }`}
        >
          <Lightbulb className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Suggest</span>
        </button>

        <div className="hidden items-center rounded border border-neutral-300 bg-white p-0.5 sm:flex dark:border-[#3c3c3c] dark:bg-[#1e1e1e]">
          <button
            type="button"
            onClick={onDecreaseFontSize}
            title="Decrease editor font size"
            className="rounded px-1 text-[10px] font-medium text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 dark:text-[#cccccc] dark:hover:bg-[#3c3c3c] dark:hover:text-white"
          >
            A-
          </button>
          <button
            type="button"
            onClick={onIncreaseFontSize}
            title="Increase editor font size"
            className="rounded px-1 text-[10px] font-medium text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 dark:text-[#cccccc] dark:hover:bg-[#3c3c3c] dark:hover:text-white"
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
                ? 'bg-[#007acc]/15 text-[#007acc] dark:text-[#4fc1ff]'
                : 'text-neutral-500 hover:bg-neutral-200 dark:text-[#cccccc] dark:hover:bg-[#3c3c3c]'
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
              ? 'bg-[#007acc]/15 text-[#007acc] dark:text-[#4fc1ff]'
              : 'text-neutral-500 hover:bg-neutral-200 dark:text-[#cccccc] dark:hover:bg-[#3c3c3c]'
          }`}
        >
          <WrapText className="h-3.5 w-3.5" />
        </button>

        {hasOutputPane && (
          <button
            type="button"
            onClick={onToggleExpand}
            title={isExpanded ? 'Restore layout' : 'Expand editor'}
            className="rounded p-1 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-800 dark:text-[#cccccc] dark:hover:bg-[#3c3c3c] dark:hover:text-white"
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
