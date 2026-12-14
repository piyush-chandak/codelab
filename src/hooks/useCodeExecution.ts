import { useCallback, useEffect, useRef, useState } from 'react';
import { marked } from 'marked';
import { ConsoleEntry, ConsoleLogType, Project, ThemeMode } from '../types/project';

const ALLOWED_LOG_TYPES = new Set<ConsoleLogType>([
  'log',
  'info',
  'warn',
  'error',
  'table',
  'system',
]);
import { LANGUAGES } from '../utils/languages';
import {
  SerializedConsolePayload,
  buildCssSrcDoc,
  buildHtmlSrcDoc,
  buildMarkdownSrcDoc,
  buildWebSrcDoc,
  createWorkerExecution,
  transpileTypeScript,
} from '../services/executionService';

interface UseCodeExecutionOptions {
  project: Project;
  theme: ThemeMode;
  autoRun: boolean;
  preserveLogs: boolean;
}

/**
 * Encapsulates isolated code execution (Web Workers for JS/TS, sandboxed iframes
 * for Web/HTML/CSS/Markdown, JSON validation) and console message aggregation.
 */
export function useCodeExecution({
  project,
  theme,
  autoRun,
  preserveLogs,
}: UseCodeExecutionOptions) {
  const [consoleEntries, setConsoleEntries] = useState<ConsoleEntry[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [previewSrcDoc, setPreviewSrcDoc] = useState('');
  const [runKey, setRunKey] = useState(0);
  const [hasRunOnce, setHasRunOnce] = useState(false);

  // Tracks the latest execution ID so late messages from superseded runs are ignored.
  const runIdRef = useRef<string>('');
  const activeWorkerRef = useRef<{ terminate: () => void } | null>(null);
  const autoRunTimerRef = useRef<number | null>(null);

  const appendConsole = useCallback(
    (entry: Omit<ConsoleEntry, 'id' | 'timestamp'> & { timestamp?: string }) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      setConsoleEntries((prev) => [
        // Cap retained entries to prevent unbounded DOM growth during loops.
        ...prev.slice(-299),
        {
          id,
          timestamp: entry.timestamp ?? new Date().toISOString(),
          type: entry.type,
          args: entry.args,
          stack: entry.stack,
          tableData: entry.tableData,
        },
      ]);
    },
    [],
  );

  const clearConsole = useCallback(() => {
    setConsoleEntries([]);
  }, []);

  const resetExecutionState = useCallback(() => {
    activeWorkerRef.current?.terminate();
    activeWorkerRef.current = null;
    setIsRunning(false);
    setConsoleEntries([]);
    setHasRunOnce(false);
  }, []);

  // Listen for console messages posted from the sandboxed preview iframe.
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Sandboxed iframes without allow-same-origin always have an opaque 'null' origin.
      if (event.origin !== 'null') return;

      const data = event.data as SerializedConsolePayload | undefined;
      if (!data || typeof data !== 'object') return;
      if (data.source !== 'codelab-preview') return;
      if (typeof data.runId !== 'string' || data.runId !== runIdRef.current) return;

      if (data.action === 'clear') {
        setConsoleEntries([]);
        return;
      }
      if (data.action === 'log' && data.type && ALLOWED_LOG_TYPES.has(data.type)) {
        appendConsole({
          type: data.type,
          args: Array.isArray(data.args) ? data.args.slice(0, 50) : [],
          stack: typeof data.stack === 'string' ? data.stack : undefined,
          tableData: data.tableData,
          timestamp: typeof data.timestamp === 'string' ? data.timestamp : undefined,
        });
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [appendConsole]);

  // Terminate any active worker on unmount to avoid leaked background threads.
  useEffect(() => {
    return () => {
      activeWorkerRef.current?.terminate();
    };
  }, []);

  const stopExecution = useCallback(() => {
    if (activeWorkerRef.current) {
      activeWorkerRef.current.terminate();
      activeWorkerRef.current = null;
      setIsRunning(false);
      appendConsole({
        type: 'system',
        args: ['Execution stopped by user.'],
      });
    }
  }, [appendConsole]);

  const runCode = useCallback(async () => {
    const activeFile =
      project.language !== 'web' && project.files?.length
        ? project.files.find((f) => f.id === project.activeFileId) ?? project.files[0]
        : null;
    const effectiveLanguage = activeFile ? activeFile.language : project.language;
    const effectiveCode = activeFile ? activeFile.content : project.code;

    const meta = LANGUAGES[effectiveLanguage];
    if (!meta.executable) return;

    if (activeWorkerRef.current) {
      activeWorkerRef.current.terminate();
      activeWorkerRef.current = null;
    }

    const newRunId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `run_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
    runIdRef.current = newRunId;

    if (!preserveLogs) {
      setConsoleEntries([]);
    }

    if (meta.executionMode === 'iframe') {
      let doc = '';
      if (effectiveLanguage === 'web') {
        doc = buildWebSrcDoc(project.html, project.css, project.javascript, newRunId);
      } else if (effectiveLanguage === 'html') {
        doc = buildHtmlSrcDoc(effectiveCode, newRunId);
      } else if (effectiveLanguage === 'css') {
        doc = buildCssSrcDoc(effectiveCode, newRunId);
      }
      setPreviewSrcDoc(doc);
      setRunKey((k) => k + 1);
      setHasRunOnce(true);
      return;
    }

    if (meta.executionMode === 'markdown') {
      const rendered = await marked.parse(effectiveCode);
      setPreviewSrcDoc(buildMarkdownSrcDoc(rendered, theme));
      setRunKey((k) => k + 1);
      setHasRunOnce(true);
      return;
    }

    if (meta.executionMode === 'json') {
      try {
        const parsed = JSON.parse(effectiveCode);
        appendConsole({
          type: 'info',
          args: ['Valid JSON:', parsed],
        });
      } catch (err) {
        appendConsole({
          type: 'error',
          args: [err instanceof Error ? err.message : 'Invalid JSON'],
        });
      }
      return;
    }

    if (meta.executionMode === 'worker') {
      setIsRunning(true);
      let jsToRun = effectiveCode;

      if (effectiveLanguage === 'typescript') {
        try {
          const transpiled = await transpileTypeScript(effectiveCode);
          if (transpiled.errors.length > 0) {
            for (const err of transpiled.errors) {
              appendConsole({ type: 'error', args: [err] });
            }
          }
          jsToRun = transpiled.js;
        } catch (err) {
          appendConsole({
            type: 'error',
            args: [err instanceof Error ? err.message : 'TypeScript transpilation failed'],
          });
          setIsRunning(false);
          return;
        }
      }

      const startedAt = performance.now();
      activeWorkerRef.current = createWorkerExecution(
        jsToRun,
        newRunId,
        (payload) => {
          if (payload.action === 'clear') {
            setConsoleEntries([]);
          } else if (payload.action === 'log' && payload.type) {
            appendConsole({
              type: payload.type,
              args: payload.args ?? [],
              stack: payload.stack,
              tableData: payload.tableData,
              timestamp: payload.timestamp,
            });
          }
        },
        () => {
          const elapsed = Math.max(1, Math.round(performance.now() - startedAt));
          activeWorkerRef.current = null;
          setIsRunning(false);
          appendConsole({
            type: 'system',
            args: [`Executed in ${elapsed}ms`],
          });
        },
      );
    }
  }, [project, preserveLogs, theme, appendConsole]);

  // Debounced auto-run when Live mode is enabled.
  useEffect(() => {
    if (!autoRun) return;
    const activeFile =
      project.language !== 'web' && project.files?.length
        ? project.files.find((f) => f.id === project.activeFileId) ?? project.files[0]
        : null;
    const effectiveLanguage = activeFile ? activeFile.language : project.language;
    const meta = LANGUAGES[effectiveLanguage];
    if (!meta.executable) return;

    if (autoRunTimerRef.current) {
      window.clearTimeout(autoRunTimerRef.current);
    }
    autoRunTimerRef.current = window.setTimeout(() => {
      runCode();
    }, 500);

    return () => {
      if (autoRunTimerRef.current) {
        window.clearTimeout(autoRunTimerRef.current);
      }
    };
  }, [
    autoRun,
    project.html,
    project.css,
    project.javascript,
    project.code,
    project.files,
    project.activeFileId,
    project.language,
    runCode,
  ]);

  return {
    consoleEntries,
    isRunning,
    previewSrcDoc,
    runKey,
    hasRunOnce,
    runCode,
    stopExecution,
    clearConsole,
    appendConsole,
    resetExecutionState,
  };
}
