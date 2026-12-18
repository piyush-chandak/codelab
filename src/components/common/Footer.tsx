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
      <footer className="flex h-6 shrink-0 items-center justify-between bg-[#007acc] px-3 text-[11px] text-white">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-300" title="Client-side runtime ready" />
            <span className="font-semibold text-white">
              CodeLab
            </span>
            <span className="rounded bg-white/15 px-1.5 py-0.2 font-mono text-[10px] text-white/90">
              v1.0.0
            </span>
          </div>

          {languageLabel && (
            <span className="hidden font-mono text-[11px] text-white/90 sm:inline">
              {languageLabel}
            </span>
          )}

          {typeof lineCount === 'number' && (
            <span className="hidden font-mono text-[11px] text-white/85 md:inline">
              Ln {lineCount}
            </span>
          )}

          {typeof fontSize === 'number' && (
            <span className="hidden font-mono text-[11px] text-white/80 lg:inline">
              {fontSize}px · UTF-8
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowShortcuts(true)}
            title="View keyboard shortcuts"
            className="hidden items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-white/90 transition-colors hover:bg-white/15 sm:inline-flex"
          >
            <Keyboard className="h-3 w-3" />
            <span>Shortcuts</span>
          </button>

          <div className="flex items-center gap-1 text-white/90">
            <span className="hidden sm:inline">Built by</span>
            <a
              href="https://piyush-chandak.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              title="Visit Piyush Chandak's portfolio"
              className="inline-flex items-center gap-1 font-medium text-white hover:underline"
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
