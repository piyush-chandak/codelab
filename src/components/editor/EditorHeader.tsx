import React from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Lightbulb,
  Maximize2,
  Minimize2,
  Sparkles,
  WrapText,
} from 'lucide-react';
import { LanguageMode, WebTab } from '../../types/project';
import { LANGUAGES } from '../../utils/languages';

interface EditorHeaderProps {
  language: LanguageMode;
  webTab: WebTab;
  onWebTabChange: (tab: WebTab) => void;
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
  const langMeta = LANGUAGES[language];

  return (
    <div className="flex h-8 shrink-0 items-center justify-between border-b border-neutral-200 bg-neutral-100 px-2 text-xs dark:border-[#21262d] dark:bg-[#161b22]">
      {/* Left: File tabs */}
      <div className="flex items-center gap-1">
        {language === 'web' ? (
          (['html', 'css', 'javascript'] as WebTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => onWebTabChange(tab)}
              title={`Switch to ${tab.toUpperCase()} editor tab`}
              className={`rounded px-2.5 py-1 font-mono text-[11px] font-medium uppercase transition-colors ${
                webTab === tab
                  ? 'bg-white text-neutral-900 shadow-xs dark:bg-[#0d1117] dark:text-[#e6edf3]'
                  : 'text-neutral-500 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:text-[#e6edf3]'
              }`}
            >
              {tab === 'javascript' ? 'JS' : tab}
            </button>
          ))
        ) : (
          <span className="rounded bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-neutral-800 dark:bg-[#0d1117] dark:text-[#e6edf3]">
            main.{langMeta.fileExtension}
          </span>
        )}

        {!isExecutable && (
          <span className="ml-2 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-600 dark:text-amber-400">
            Edit-only (no browser runtime)
          </span>
        )}
      </div>

      {/* Right: Editor controls */}
      <div className="flex items-center gap-1">
        {supportsFormatting && (
          <button
            type="button"
            onClick={onFormat}
            title="Format code with Prettier (Cmd/Ctrl + Shift + F)"
            className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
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
          className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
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
              ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
              : 'text-neutral-500 hover:bg-neutral-200 dark:text-[#8b949e] dark:hover:bg-[#21262d]'
          }`}
        >
          <Lightbulb className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Suggest</span>
        </button>

        <div className="hidden items-center rounded border border-neutral-200 bg-white p-0.5 sm:flex dark:border-[#30363d] dark:bg-[#0d1117]">
          <button
            type="button"
            onClick={onDecreaseFontSize}
            title="Decrease editor font size"
            className="rounded px-1 text-[10px] font-medium text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
          >
            A-
          </button>
          <button
            type="button"
            onClick={onIncreaseFontSize}
            title="Increase editor font size"
            className="rounded px-1 text-[10px] font-medium text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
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
                ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                : 'text-neutral-500 hover:bg-neutral-200 dark:text-[#8b949e] dark:hover:bg-[#21262d]'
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
              ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
              : 'text-neutral-500 hover:bg-neutral-200 dark:text-[#8b949e] dark:hover:bg-[#21262d]'
          }`}
        >
          <WrapText className="h-3.5 w-3.5" />
        </button>

        {hasOutputPane && (
          <button
            type="button"
            onClick={onToggleExpand}
            title={isExpanded ? 'Restore layout' : 'Expand editor'}
            className="rounded p-1 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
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
