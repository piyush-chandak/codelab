import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Pin,
  Terminal,
  Trash2,
} from 'lucide-react';
import { ConsoleEntry, ConsoleLogType } from '../../types/project';

interface ConsolePanelProps {
  entries: ConsoleEntry[];
  collapsed: boolean;
  onToggleCollapse: () => void;
  onClear: () => void;
  preserveLogs: boolean;
  onTogglePreserveLogs: () => void;
}

type FilterType = 'all' | 'log' | 'info' | 'warn' | 'error';

function formatSerializedValue(val: unknown): string {
  if (val === null) return 'null';
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);

  if (typeof val === 'object' && val !== null) {
    const typed = val as Record<string, unknown>;
    if (typed.__type === 'undefined') return 'undefined';
    if (typed.__type === 'number') return String(typed.value);
    if (typed.__type === 'bigint') return String(typed.value);
    if (typed.__type === 'symbol') return String(typed.value);
    if (typed.__type === 'function') return `[Function: ${typed.name}]`;
    if (typed.__type === 'circular') return '[Circular]';
    if (typed.__type === 'truncated') return String(typed.value);
    if (typed.__type === 'date') return String(typed.value);
    if (typed.__type === 'regexp') return String(typed.value);
    if (typed.__type === 'dom') {
      const idPart = typed.id ? `#${typed.id}` : '';
      return `<${typed.tag}${idPart}>`;
    }
    if (typed.__type === 'error') {
      return `${typed.name}: ${typed.message}`;
    }
    if (typed.__type === 'map') {
      const entries = (typed.entries as [unknown, unknown][])
        .map(([k, v]) => `${formatSerializedValue(k)} => ${formatSerializedValue(v)}`)
        .join(', ');
      return `Map { ${entries} }`;
    }
    if (typed.__type === 'set') {
      const vals = (typed.values as unknown[]).map(formatSerializedValue).join(', ');
      return `Set { ${vals} }`;
    }
    try {
      return JSON.stringify(val, null, 2);
    } catch {
      return String(val);
    }
  }

  return String(val);
}

function formatTimestamp(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '';
  }
}

function getEntryStyle(type: ConsoleLogType): string {
  switch (type) {
    case 'error':
      return 'border-l-2 border-red-500 bg-red-500/8 text-red-700 dark:text-red-300';
    case 'warn':
      return 'border-l-2 border-amber-500 bg-amber-500/8 text-amber-700 dark:text-amber-300';
    case 'info':
      return 'border-l-2 border-blue-500 bg-blue-500/5 text-blue-700 dark:text-blue-300';
    case 'system':
      return 'border-l-2 border-neutral-400 text-neutral-500 dark:border-[#30363d] dark:text-[#8b949e] italic';
    default:
      return 'border-l-2 border-transparent text-neutral-800 dark:text-[#e6edf3]';
  }
}

export const ConsolePanel: React.FC<ConsolePanelProps> = ({
  entries,
  collapsed,
  onToggleCollapse,
  onClear,
  preserveLogs,
  onTogglePreserveLogs,
}) => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [copied, setCopied] = useState(false);

  const counts = useMemo(() => {
    let errors = 0;
    let warns = 0;
    for (const e of entries) {
      if (e.type === 'error') errors++;
      if (e.type === 'warn') warns++;
    }
    return { errors, warns };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (filter === 'all') return entries;
    if (filter === 'log') {
      return entries.filter((e) => e.type === 'log' || e.type === 'table');
    }
    return entries.filter((e) => e.type === filter);
  }, [entries, filter]);

  const handleCopy = async () => {
    const text = filteredEntries
      .map((e) => {
        const ts = formatTimestamp(e.timestamp);
        const body = e.tableData
          ? JSON.stringify(e.tableData.rows)
          : e.args.map(formatSerializedValue).join(' ');
        return `[${ts}] [${e.type.toUpperCase()}] ${body}${e.stack ? `\n${e.stack}` : ''}`;
      })
      .join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API fallback ignored
    }
  };

  return (
    <div className="flex h-full w-full flex-col bg-white dark:bg-[#0d1117]">
      {/* Console Header */}
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-neutral-200 bg-neutral-100 px-2.5 text-xs dark:border-[#21262d] dark:bg-[#161b22]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex items-center gap-1.5 font-medium text-neutral-700 hover:text-neutral-950 dark:text-[#c9d1d9] dark:hover:text-white"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>Console</span>
            {collapsed ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          {counts.errors > 0 && (
            <span className="rounded bg-red-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-red-600 dark:text-red-400">
              {counts.errors} err
            </span>
          )}
          {counts.warns > 0 && (
            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-600 dark:text-amber-400">
              {counts.warns} warn
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {!collapsed && (
            <>
              <div className="mr-1 hidden items-center rounded border border-neutral-200 bg-white p-0.5 sm:flex dark:border-[#30363d] dark:bg-[#0d1117]">
                {(['all', 'log', 'info', 'warn', 'error'] as FilterType[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium capitalize transition-colors ${
                      filter === f
                        ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                        : 'text-neutral-500 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:text-[#e6edf3]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onTogglePreserveLogs}
                title="Preserve logs between runs"
                className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] transition-colors ${
                  preserveLogs
                    ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                    : 'text-neutral-500 hover:bg-neutral-200 dark:text-[#8b949e] dark:hover:bg-[#21262d]'
                }`}
              >
                <Pin className="h-3 w-3" />
                <span className="hidden md:inline">Preserve</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                title="Copy console output"
                className="rounded p-1 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={onClear}
                title="Clear console"
                className="rounded p-1 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Console Output */}
      {!collapsed && (
        <div className="flex-1 overflow-auto font-mono text-xs">
          {filteredEntries.length === 0 ? (
            <div className="flex h-full items-center justify-center text-neutral-400 dark:text-[#484f58]">
              No console output
            </div>
          ) : (
            <div className="divide-y divide-neutral-100 dark:divide-[#161b22]">
              {filteredEntries.map((entry) => (
                <div
                  key={entry.id}
                  className={`flex items-start justify-between gap-2 px-3 py-1.5 ${getEntryStyle(
                    entry.type,
                  )}`}
                >
                  <div className="min-w-0 flex-1">
                    {entry.tableData ? (
                      <div className="my-1 overflow-x-auto rounded border border-neutral-200 dark:border-[#30363d]">
                        <table className="w-full border-collapse text-left text-[11px]">
                          <thead className="bg-neutral-100 dark:bg-[#161b22]">
                            <tr>
                              {entry.tableData.columns.map((col) => (
                                <th
                                  key={col}
                                  className="border-b border-neutral-200 px-2 py-1 font-semibold dark:border-[#30363d]"
                                >
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {entry.tableData.rows.map((row, idx) => (
                              <tr
                                key={idx}
                                className="border-b border-neutral-100 last:border-0 dark:border-[#21262d]"
                              >
                                {entry.tableData!.columns.map((col) => (
                                  <td key={col} className="px-2 py-1">
                                    {formatSerializedValue(row[col])}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="whitespace-pre-wrap break-words">
                        {entry.args.map((arg, i) => (
                          <span key={i} className="mr-2">
                            {formatSerializedValue(arg)}
                          </span>
                        ))}
                      </div>
                    )}

                    {entry.stack && (
                      <pre className="mt-1 overflow-x-auto text-[11px] opacity-80">
                        {entry.stack}
                      </pre>
                    )}
                  </div>

                  <span className="shrink-0 text-[10px] text-neutral-400 dark:text-[#6e7681]">
                    {formatTimestamp(entry.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
