# Technical Architecture — CodeLab

## 1. State & Data Flow

```text
User Input (CodeEditor)
  └─▶ Playground.tsx (handleEditorChange)
        ├─▶ setProject(...) + setIsDirty(true)
        ├─▶ useAutosave (900ms debounce) ─▶ useProjects.saveProject()
        │                                     ├─▶ Optimistic React state
        │                                     └─▶ storageService.upsertProjectAsync()
        │                                           ├─▶ IndexedDB (codelab-db)
        │                                           └─▶ localStorage mirror (fallback)
        └─▶ useCodeExecution (manual Run or 500ms autoRun)
              ├─▶ Web / HTML / CSS / MD ─▶ srcDoc ─▶ <iframe sandbox="allow-scripts allow-modals">
              │                                         └─▶ postMessage (origin === 'null', runId) ─▶ ConsolePanel
              └─▶ JS / TS ─▶ (optional ts.transpileModule) ─▶ Blob Web Worker ─▶ ConsolePanel
```

## 2. Storage Schema

- **IndexedDB (`codelab-db`, v1)**:
  - Object store: `projects`, `keyPath: 'id'`.
  - On startup, `storageService.loadProjectsAsync()` migrates any legacy `codelab.projects.v1` entries from `localStorage` into IndexedDB automatically.
- **`localStorage` Keys**:
  - `codelab.projects.v1` — synchronous boot cache / fallback
  - `codelab.lastProjectId.v1` — last active project UUID
  - `codelab.layout.v1` — validated `WorkspaceLayout` JSON
  - `codelab.theme.v1` — `'dark' | 'light'`
  - `codelab.distractionFree.v1` — `'true' | 'false'`

## 3. Execution Bridge Protocol

Both the iframe bridge (`source: 'codelab-preview'`) and Web Worker bridge (`source: 'codelab-worker'`) emit `SerializedConsolePayload`:
- `action: 'log' | 'clear' | 'done'`
- `type: 'log' | 'info' | 'warn' | 'error' | 'table' | 'system'`
- `args`: safely serialized values (handles `undefined`, `NaN`, `Infinity`, `BigInt`, `Symbol`, `Function`, `Error`, `Map`, `Set`, `DOM Element`, circular refs, and max depth `4`).
- `tableData`: `{ columns, rows }` for `console.table()`.
