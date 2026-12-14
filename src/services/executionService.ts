import { ConsoleLogType } from '../types/project';

export interface SerializedConsolePayload {
  source: 'codelab-preview' | 'codelab-worker';
  runId: string;
  action: 'log' | 'clear';
  type?: ConsoleLogType;
  args?: unknown[];
  stack?: string;
  tableData?: {
    columns: string[];
    rows: Record<string, unknown>[];
  };
  timestamp: string;
}

const CONSOLE_BRIDGE_SCRIPT = (source: 'codelab-preview' | 'codelab-worker', runId: string) => `
(function() {
  const SOURCE = ${JSON.stringify(source)};
  const RUN_ID = ${JSON.stringify(runId)};
  const post = (payload) => {
    try {
      const msg = { source: SOURCE, runId: RUN_ID, timestamp: new Date().toISOString(), ...payload };
      if (typeof window !== 'undefined' && window.parent) {
        window.parent.postMessage(msg, '*');
      } else {
        self.postMessage(msg);
      }
    } catch (e) {}
  };

  function safeSerialize(val, seen = new WeakSet(), depth = 0) {
    if (val === null) return null;
    if (val === undefined) return { __type: 'undefined' };
    if (typeof val === 'boolean' || typeof val === 'number' || typeof val === 'string') {
      if (typeof val === 'number' && Number.isNaN(val)) return { __type: 'number', value: 'NaN' };
      if (val === Infinity) return { __type: 'number', value: 'Infinity' };
      if (val === -Infinity) return { __type: 'number', value: '-Infinity' };
      return val;
    }
    if (typeof val === 'bigint') return { __type: 'bigint', value: val.toString() + 'n' };
    if (typeof val === 'symbol') return { __type: 'symbol', value: val.toString() };
    if (typeof val === 'function') return { __type: 'function', name: val.name || 'anonymous' };
    if (val instanceof Error) {
      return { __type: 'error', name: val.name, message: val.message, stack: val.stack };
    }
    if (typeof Element !== 'undefined' && val instanceof Element) {
      return { __type: 'dom', tag: val.tagName.toLowerCase(), id: val.id || undefined, className: val.className || undefined };
    }
    if (val instanceof Date) return { __type: 'date', value: val.toISOString() };
    if (val instanceof RegExp) return { __type: 'regexp', value: val.toString() };
    if (typeof val === 'object') {
      if (seen.has(val)) return { __type: 'circular' };
      if (depth > 4) return { __type: 'truncated', value: Array.isArray(val) ? '[Array]' : '[Object]' };
      seen.add(val);
      if (val instanceof Map) {
        return { __type: 'map', entries: Array.from(val.entries()).slice(0, 50).map(([k, v]) => [safeSerialize(k, seen, depth + 1), safeSerialize(v, seen, depth + 1)]) };
      }
      if (val instanceof Set) {
        return { __type: 'set', values: Array.from(val.values()).slice(0, 50).map((v) => safeSerialize(v, seen, depth + 1)) };
      }
      if (Array.isArray(val)) {
        return val.slice(0, 100).map((item) => safeSerialize(item, seen, depth + 1));
      }
      const out = {};
      const keys = Object.keys(val).slice(0, 50);
      for (const k of keys) {
        try {
          out[k] = safeSerialize(val[k], seen, depth + 1);
        } catch {
          out[k] = '[Unreadable]';
        }
      }
      return out;
    }
    return String(val);
  }

  function buildTable(data) {
    if (!data || typeof data !== 'object') return null;
    const rows = [];
    const colSet = new Set();
    if (Array.isArray(data)) {
      data.slice(0, 100).forEach((item, idx) => {
        if (item && typeof item === 'object' && !Array.isArray(item)) {
          const row = { '(index)': idx };
          Object.keys(item).forEach((k) => {
            colSet.add(k);
            row[k] = safeSerialize(item[k]);
          });
          rows.push(row);
        } else {
          colSet.add('Value');
          rows.push({ '(index)': idx, Value: safeSerialize(item) });
        }
      });
      return { columns: ['(index)', ...Array.from(colSet)], rows };
    }
    Object.keys(data).slice(0, 100).forEach((k) => {
      const item = data[k];
      if (item && typeof item === 'object') {
        const row = { '(index)': k };
        Object.keys(item).forEach((subKey) => {
          colSet.add(subKey);
          row[subKey] = safeSerialize(item[subKey]);
        });
        rows.push(row);
      } else {
        colSet.add('Value');
        rows.push({ '(index)': k, Value: safeSerialize(item) });
      }
    });
    return { columns: ['(index)', ...Array.from(colSet)], rows };
  }

  const origConsole = typeof console !== 'undefined' ? console : {};
  const methods = ['log', 'info', 'warn', 'error'];
  methods.forEach((method) => {
    const orig = origConsole[method];
    console[method] = function(...args) {
      post({
        action: 'log',
        type: method,
        args: args.map((a) => safeSerialize(a)),
      });
      if (typeof orig === 'function') {
        try { orig.apply(origConsole, args); } catch {}
      }
    };
  });

  console.table = function(data) {
    const tableData = buildTable(data);
    if (tableData) {
      post({
        action: 'log',
        type: 'table',
        args: [],
        tableData,
      });
    } else {
      post({
        action: 'log',
        type: 'log',
        args: [safeSerialize(data)],
      });
    }
  };

  console.clear = function() {
    post({ action: 'clear' });
  };

  const globalTarget = typeof window !== 'undefined' ? window : self;
  globalTarget.addEventListener('error', function(event) {
    const err = event.error;
    post({
      action: 'log',
      type: 'error',
      args: [event.message || (err ? err.message : 'Runtime Error')],
      stack: err && err.stack ? err.stack : (event.filename ? event.filename + ':' + event.lineno + ':' + event.colno : undefined),
    });
  });

  globalTarget.addEventListener('unhandledrejection', function(event) {
    const reason = event.reason;
    const message = reason instanceof Error ? reason.message : String(reason);
    post({
      action: 'log',
      type: 'error',
      args: ['Unhandled Promise Rejection: ' + message],
      stack: reason instanceof Error ? reason.stack : undefined,
    });
  });
})();
`;

export function buildWebSrcDoc(
  html: string,
  css: string,
  javascript: string,
  runId: string,
): string {
  const escapedCss = css.replace(/<\/style/gi, '<\\/style');
  const escapedJs = javascript.replace(/<\/script/gi, '<\\/script');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script>${CONSOLE_BRIDGE_SCRIPT('codelab-preview', runId)}</script>
  <style>${escapedCss}</style>
</head>
<body>
${html}
<script>
try {
${escapedJs}
} catch (err) {
  console.error(err);
}
</script>
</body>
</html>`;
}

export function buildHtmlSrcDoc(html: string, runId: string): string {
  const bridge = `<script>${CONSOLE_BRIDGE_SCRIPT('codelab-preview', runId)}</script>`;
  if (/<head[^>]*>/i.test(html)) {
    return html.replace(/<head[^>]*>/i, (match) => `${match}\n${bridge}`);
  }
  return `<!DOCTYPE html><html><head>${bridge}</head><body>${html}</body></html>`;
}

export function buildCssSrcDoc(css: string, runId: string): string {
  const sampleHtml = `
    <div class="preview-card">
      <h2>CSS Preview</h2>
      <p>Edit the CSS panel to style this preview card or body.</p>
      <button type="button">Sample Button</button>
    </div>
  `;
  return buildWebSrcDoc(sampleHtml, css, '', runId);
}

export function buildMarkdownSrcDoc(renderedHtml: string, theme: 'dark' | 'light'): string {
  const isDark = theme === 'dark';
  // Strict CSP blocks inline scripts, event handlers, and arbitrary external requests in Markdown preview.
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src https: data:;" />
  <style>
    :root { color-scheme: ${isDark ? 'dark' : 'light'}; }
    body {
      font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      line-height: 1.65;
      padding: 24px 32px;
      margin: 0;
      background: ${isDark ? '#0d1117' : '#ffffff'};
      color: ${isDark ? '#e6edf3' : '#1f2328'};
      max-width: 820px;
    }
    h1, h2, h3, h4 { border-bottom: 1px solid ${isDark ? '#21262d' : '#d0d7de'}; padding-bottom: 0.3em; }
    code {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      background: ${isDark ? '#161b22' : '#f6f8fa'};
      padding: 0.15em 0.4em;
      border-radius: 4px;
      font-size: 0.88em;
    }
    pre {
      background: ${isDark ? '#161b22' : '#f6f8fa'};
      border: 1px solid ${isDark ? '#30363d' : '#d0d7de'};
      padding: 14px;
      border-radius: 6px;
      overflow-x: auto;
    }
    pre code { background: transparent; padding: 0; }
    blockquote {
      border-left: 3px solid ${isDark ? '#30363d' : '#d0d7de'};
      margin-left: 0;
      padding-left: 16px;
      color: ${isDark ? '#8b949e' : '#656d76'};
    }
    a { color: #58a6ff; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid ${isDark ? '#30363d' : '#d0d7de'}; padding: 6px 12px; text-align: left; }
  </style>
</head>
<body>${renderedHtml}</body>
</html>`;
}

export async function transpileTypeScript(code: string): Promise<{
  js: string;
  errors: string[];
}> {
  const ts = await import('typescript');
  const result = ts.transpileModule(code, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.None,
      strict: true,
      esModuleInterop: true,
    },
    reportDiagnostics: true,
  });

  const errors: string[] = [];
  if (result.diagnostics && result.diagnostics.length > 0) {
    for (const diag of result.diagnostics) {
      const msg = ts.flattenDiagnosticMessageText(diag.messageText, '\n');
      if (diag.file && typeof diag.start === 'number') {
        const { line, character } = diag.file.getLineAndCharacterOfPosition(diag.start);
        errors.push(`TS Error (${line + 1}:${character + 1}): ${msg}`);
      } else {
        errors.push(`TS Error: ${msg}`);
      }
    }
  }

  return { js: result.outputText, errors };
}

export function createWorkerExecution(
  jsCode: string,
  runId: string,
  onMessage: (payload: SerializedConsolePayload) => void,
  onComplete: () => void,
): { terminate: () => void } {
  // Shadow storage/worker APIs so executed user code cannot access or corrupt
  // the host app's IndexedDB database or import arbitrary external worker scripts.
  const workerSource = `
    ${CONSOLE_BRIDGE_SCRIPT('codelab-worker', runId)}
    try {
      const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
      const fn = new AsyncFunction('indexedDB', 'caches', 'importScripts', ${JSON.stringify(jsCode)});
      Promise.resolve(fn(undefined, undefined, undefined)).then(
        () => self.postMessage({ source: 'codelab-worker', runId: ${JSON.stringify(runId)}, action: 'done' }),
        (err) => {
          console.error(err);
          self.postMessage({ source: 'codelab-worker', runId: ${JSON.stringify(runId)}, action: 'done' });
        }
      );
    } catch (err) {
      console.error(err);
      self.postMessage({ source: 'codelab-worker', runId: ${JSON.stringify(runId)}, action: 'done' });
    }
  `;

  const blob = new Blob([workerSource], { type: 'application/javascript' });
  const url = URL.createObjectURL(blob);
  const worker = new Worker(url);
  let settled = false;

  const cleanup = () => {
    if (!settled) {
      settled = true;
      worker.terminate();
      URL.revokeObjectURL(url);
    }
  };

  worker.onmessage = (event) => {
    const data = event.data;
    if (!data || data.runId !== runId) return;
    if (data.action === 'done') {
      cleanup();
      onComplete();
    } else if (data.source === 'codelab-worker') {
      onMessage(data as SerializedConsolePayload);
    }
  };

  worker.onerror = (event) => {
    onMessage({
      source: 'codelab-worker',
      runId,
      action: 'log',
      type: 'error',
      args: [event.message || 'Worker execution error'],
      timestamp: new Date().toISOString(),
    });
    cleanup();
    onComplete();
  };

  return {
    terminate: () => {
      cleanup();
      onComplete();
    },
  };
}
