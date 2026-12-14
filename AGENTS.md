# AGENTS.md — AI Developer Handoff Guide

> Read this file first before exploring the codebase. It gives you the exact architecture, invariants, security rules, and extension points for **CodeLab** so you can start making changes immediately without re-reading every file.

## 1. Project Identity
- **App Name**: CodeLab (`v1.0.0`)
- **Author**: Piyush Chandak (`https://piyush-chandak.github.io/`)
- **Purpose**: 100% client-side, distraction-free browser code playground for JavaScript, TypeScript, and Web (`HTML`/`CSS`/`JS`) technical interviews. Zero backend, zero auth, zero API server.
- **Stack**: React 19, TypeScript, Vite 6, Tailwind CSS v4, CodeMirror 6, Lucide React, `react-router-dom`.

## 2. Directory & Layer Boundaries (Strict Separation of Concerns)

| Layer | Path | Responsibility |
| --- | --- | --- |
| **Pages (Composition)** | `src/pages/Playground.tsx`, `src/pages/Projects.tsx` | Thin route-level composition wiring hooks + UI. `Projects` is lazy-loaded in `src/App.tsx`. |
| **Business Logic Hooks** | `src/hooks/` | `useCodeExecution`, `useWorkspaceLayout`, `useProjects`, `useAutosave`, `useTheme`. Keep execution/storage logic here, never inside UI components. |
| **Services (Adapters)** | `src/services/` | `indexedDbService` (IndexedDB `codelab-db`), `storageService` (IndexedDB + `localStorage` fallback & preferences), `executionService` (iframe & Web Worker builders), `formatService` (lazy Prettier), `exportService` (JSON/ZIP/single-file). |
| **UI Components** | `src/components/` | `editor/` (`CodeEditor`, `EditorHeader`, `completions`), `preview/` (`PreviewPanel`), `console/` (`ConsolePanel`), `toolbar/` (`Toolbar`, `InterviewTimer`), `common/` (`SplitPane`, `BrandLogo`, `Footer`). |
| **Contracts & Templates** | `src/types/project.ts`, `src/utils/languages.ts` | `Project`, `LanguageMode`, `WorkspaceLayout`, `ConsoleEntry`, `LANGUAGES` registry, and starter templates. |

## 3. Critical Invariants (Do Not Break)
1. **Default Interview Experience**: Fresh sessions (`resolveInitialProject` in `Playground.tsx`) default to `javascript` (`JS Interview Pad`), NOT `web`, so JS interviews start with zero HTML/CSS clutter.
2. **CodeMirror Lifecycle (`src/components/editor/CodeEditor.tsx`)**:
   - The `EditorView` mounts **once**. Dynamic options (`language`, `theme`, `wordWrap`, `fontSize`, `autocomplete`) MUST be updated via CodeMirror `Compartment`s so undo history and cursor position are preserved.
   - `isExternalUpdateRef` MUST wrap programmatic `view.dispatch` doc replacements to prevent `updateListener` feedback loops.
3. **Web Worker `postMessage` Signature (`src/services/executionService.ts`)**:
   - `DedicatedWorkerGlobalScope.postMessage(msg)` does **NOT** accept a targetOrigin (`'*'`). Only `window.parent.postMessage(msg, '*')` does. Keep that branch intact in `CONSOLE_BRIDGE_SCRIPT`.
4. **No Fake Execution**: `python` and `sql` have `executable: false` in `src/utils/languages.ts`. Never enable Run for a language without an actual in-browser runtime/transpiler.
5. **Lazy Heavy Dependencies**: `typescript` (~3.6MB) and `prettier` plugins are dynamically imported on demand inside `executionService.ts` and `formatService.ts`. Never convert them to static top-level imports.

## 4. Security Boundaries (Non-Negotiable)
- **Sandboxed Preview**: `PreviewPanel.tsx` uses `<iframe sandbox="allow-scripts allow-modals">` **without** `allow-same-origin`. Executed HTML/JS cannot access parent `localStorage`, `indexedDB`, or DOM.
- **Origin & RunID Validation**: `useCodeExecution.ts` checks `event.origin === 'null'` and `data.runId === runIdRef.current` (UUID) before accepting iframe `postMessage` logs.
- **Worker Isolation**: `createWorkerExecution` shadows `indexedDB`, `caches`, and `importScripts` as `undefined` inside the `AsyncFunction` scope so user JS/TS cannot corrupt `codelab-db`.
- **Markdown CSP**: `buildMarkdownSrcDoc` enforces `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; img-src https: data:;` to block inline script execution.
- **Escaping & Prototype Pollution**: `buildWebSrcDoc` escapes `</style` and `</script`; `exportService.ts` escapes `<title>` HTML, enforces a 5MB import limit, and strips `__proto__`/`constructor`/`prototype` during `JSON.parse`.

## 5. Common Extension Recipes
- **Add a Language**: Update `LanguageMode` (`src/types/project.ts`) -> `EditorLanguage` & `getLanguageExtension` (`CodeEditor.tsx`) -> `LANGUAGES` & `STARTER_CODE` (`src/utils/languages.ts`) -> optional formatter (`formatService.ts`).
- **Add an Editor Setting**: Add field + default to `WorkspaceLayout` (`project.ts`) & `DEFAULT_LAYOUT` + `loadLayout()` validation (`storageService.ts`) -> mutator in `useWorkspaceLayout.ts` -> UI toggle in `EditorHeader.tsx` -> `Compartment` in `CodeEditor.tsx`.
- **Verify Changes**: Always run `npm run build` (`tsc -b && vite build`) after edits.
