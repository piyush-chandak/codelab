import React, { useState } from 'react';
import { ExternalLink, Keyboard, X } from 'lucide-react';

interface FooterProps {
  languageLabel?: string;
  lineCount?: number;
  fontSize?: number;
}

const SHORTCUTS = [
  { keys: 'Cmd / Ctrl + Enter', action: 'Run code' },
  { keys: 'Cmd / Ctrl + S', action: 'Save project' },
  { keys: 'Cmd / Ctrl + Shift + F', action: 'Format code' },
  { keys: 'Cmd / Ctrl + /', action: 'Toggle line comment' },
  { keys: 'Cmd / Ctrl + F', action: 'Search & replace in editor' },
  { keys: 'Ctrl / Cmd + Space', action: 'Trigger method autocomplete' },
];

export const Footer: React.FC<FooterProps> = ({
  languageLabel,
  lineCount,
  fontSize,
}) => {
  const [showShortcuts, setShowShortcuts] = useState(false);

  return (
    <>
      <footer className="flex h-7 shrink-0 items-center justify-between border-t border-neutral-200 bg-neutral-50 px-3 text-[11px] text-neutral-500 dark:border-[#21262d] dark:bg-[#161b22] dark:text-[#8b949e]">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" title="Client-side runtime ready" />
            <span className="font-semibold text-neutral-700 dark:text-[#c9d1d9]">
              CodeLab
            </span>
            <span className="rounded bg-neutral-200/80 px-1.5 py-0.5 font-mono text-[10px] text-neutral-600 dark:bg-[#21262d] dark:text-[#8b949e]">
              v1.0.0
            </span>
          </div>

          {languageLabel && (
            <>
              <span className="hidden text-neutral-300 sm:inline dark:text-[#30363d]">|</span>
              <span className="hidden font-mono text-[10px] text-neutral-600 sm:inline dark:text-[#8b949e]">
                {languageLabel}
              </span>
            </>
          )}

          {typeof lineCount === 'number' && (
            <>
              <span className="hidden text-neutral-300 md:inline dark:text-[#30363d]">|</span>
              <span className="hidden font-mono text-[10px] text-neutral-500 md:inline dark:text-[#8b949e]">
                {lineCount} {lineCount === 1 ? 'line' : 'lines'}
              </span>
            </>
          )}

          {typeof fontSize === 'number' && (
            <span className="hidden font-mono text-[10px] text-neutral-400 lg:inline dark:text-[#6e7681]">
              · {fontSize}px
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowShortcuts(true)}
            title="View keyboard shortcuts"
            className="hidden items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-800 sm:inline-flex dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
          >
            <Keyboard className="h-3 w-3" />
            <span>Shortcuts</span>
          </button>

          <div className="flex items-center gap-1">
            <span>Built by</span>
            <a
              href="https://piyush-chandak.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              title="Visit Piyush Chandak's portfolio"
              className="inline-flex items-center gap-1 font-medium text-blue-600 transition-colors hover:text-blue-500 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
            >
              <span>Piyush Chandak</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>

      {showShortcuts && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowShortcuts(false)}
        >
          <div
            className="w-full max-w-md rounded-md border border-neutral-200 bg-white p-4 shadow-xl dark:border-[#30363d] dark:bg-[#161b22]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900 dark:text-[#e6edf3]">
                <Keyboard className="h-4 w-4 text-blue-500" />
                <span>Keyboard Shortcuts</span>
              </div>
              <button
                type="button"
                onClick={() => setShowShortcuts(false)}
                title="Close shortcuts"
                className="rounded p-1 text-neutral-500 hover:bg-neutral-100 dark:text-[#8b949e] dark:hover:bg-[#21262d]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="divide-y divide-neutral-100 text-xs dark:divide-[#21262d]">
              {SHORTCUTS.map((item) => (
                <div
                  key={item.keys}
                  className="flex items-center justify-between py-2"
                >
                  <span className="text-neutral-600 dark:text-[#c9d1d9]">
                    {item.action}
                  </span>
                  <kbd className="rounded border border-neutral-200 bg-neutral-100 px-2 py-0.5 font-mono text-[11px] text-neutral-800 dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3]">
                    {item.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
