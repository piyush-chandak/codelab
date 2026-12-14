# CodeLab — Browser-Based Code Playground

A fast, distraction-free, 100% client-side browser code playground and lightweight IDE built for **JavaScript, TypeScript, and Web (HTML/CSS/JS)** technical interviews, multi-file snippets, and rapid prototyping.

Built by **[Piyush Chandak](https://piyush-chandak.github.io/)**.

---

## Features

- **Distraction-Free Interview Mode**: Opens directly into the coding workspace with a **Focus** toggle to hide navigation chrome. Defaults to JavaScript-only mode (`JS Interview Pad`) with minimal Hello World starter templates and supports switching languages anytime without overwriting your code.
- **Multi-File Projects & Collapsible Files Sidebar**:
  - Create, switch, rename, and delete multiple files within a single project via file tabs or the collapsible **Files** sidebar (`FileSidebar`).
  - Automatically detects language from file extensions (`.js`, `.ts`, `.html`, `.css`, `.json`, `.md`, `.py`, `.sql`) and runs the currently active file.
- **Code Descriptions & Tags**:
  - Add descriptions and color-coded tags to individual files/snippets as well as project-level tags via the collapsible **Tags** bar (`FileMetaBar`).
- **Customizable Interview Timer & Stopwatch**:
  - Countdown timer and stopwatch in the top toolbar with Play/Pause, Reset, and `<5m` / expired visual alerts.
  - Click the timer to pick quick presets (`5m`, `10m`, `15m`, `25m`, `30m`, `45m`, `60m`, `90m`) or set any custom minutes/seconds duration (persisted in `localStorage`).
- **CodeMirror 6 Editor**:
  - Syntax highlighting for JavaScript, TypeScript, HTML, CSS, JSON, Markdown, Python, and SQL.
  - Configurable method & API autosuggestions (`Suggest` toggle, enabled by default) covering `Array`, `String`, `Object`, `Math`, `JSON`, `Promise`, `Map`, `Set`, `console`, and DOM APIs.
  - Code folding, bracket matching, auto-closing brackets, multiple cursors, search & replace, word wrap toggle, adjustable font size (`A-` / `A+`), dark/light themes, and Prettier formatting (`Cmd/Ctrl + Shift + F`).
- **Isolated Execution**:
  - **JavaScript & TypeScript**: Transpiles TypeScript in-browser (`typescript`) and runs code inside an isolated **Web Worker** with a **Stop** button to terminate long/infinite loops and execution timing (`Executed in Xms`).
  - **Web / HTML / CSS / Markdown**: Renders inside an isolated `<iframe sandbox="allow-scripts allow-modals">` (without `allow-same-origin`) with responsive viewport presets (Desktop, 768px Tablet, 375px Mobile), fullscreen preview, and optional Live auto-run.
  - **Edit-Only Modes (Python, SQL)**: Syntax highlighting without fake execution.
- **Developer Console**: Captures `console.log`, `info`, `warn`, `error`, `table`, `clear`, runtime errors, and unhandled promise rejections with timestamps, type filters, preserve-logs toggle, and copy output.
- **Autosave Toggle & Toast Notifications**:
  - Toolbar **Autosave** switch (ON by default) with debounced IndexedDB + `localStorage` persistence and manual save (`Cmd/Ctrl + S`).
  - Real-time toast notifications for saves, file/project actions, formatting, clipboard copies, exports/imports, and timer completion.
- **Saved Projects Library (`/#/projects`)**:
  - Quick stats strip (Projects, Total Files, Favorites, Tags), clickable project cards and table rows, multi-file badge previews, and bulk multi-select delete.
  - Search across project names, descriptions, file names, and `#tags`, plus a clickable tag filter bar, language/favorites filters, and an **Edit Project Details** modal.
  - Duplicate, delete confirmation, and export/import (ZIP, JSON, or individual source files).
- **Static & GitHub Pages Ready**: Configured with `base: './'` and `HashRouter` for zero-config static deployments.

---

## Tech Stack

- **Framework**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS v4, Lucide React icons
- **Editor**: CodeMirror 6 (`@codemirror/*`)
- **In-Browser Tooling**: `typescript` (transpilation), `prettier` (standalone formatting), `marked` (Markdown preview), `jszip` (ZIP export)
- **Routing**: `react-router-dom` (`HashRouter`)

---

## Project Architecture

```text
src/
├── components/
│   ├── common/          # Reusable UI primitives (BrandLogo, Footer, SplitPane, Toast)
│   ├── console/         # Developer ConsolePanel with table & stack trace rendering
│   ├── editor/          # CodeEditor (CodeMirror 6), EditorHeader, FileSidebar, FileMetaBar, completions
│   ├── preview/         # Sandboxed iframe PreviewPanel with responsive viewports
│   └── toolbar/         # Top IDE Toolbar and customizable InterviewTimer
├── hooks/               # Business logic & state management hooks
│   ├── useAutosave.ts
│   ├── useCodeExecution.ts
│   ├── useProjects.ts
│   ├── useTheme.ts
│   └── useWorkspaceLayout.ts
├── pages/
│   ├── Playground.tsx   # Main IDE workspace (/ and /projects/:id)
│   └── Projects.tsx     # Lazy-loaded Saved Projects library (/projects)
├── services/            # Infrastructure & persistence adapters
│   ├── executionService.ts
│   ├── exportService.ts
│   ├── formatService.ts
│   ├── indexedDbService.ts
│   └── storageService.ts
├── types/
│   └── project.ts
└── utils/
    ├── languages.ts     # Language metadata, file helpers & Hello World templates
    └── tags.ts          # Tag normalization, badge colors & language badge styles
```

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Cmd / Ctrl + Enter` | Run code |
| `Cmd / Ctrl + S` | Save project |
| `Cmd / Ctrl + Shift + F` | Format code (Prettier) |
| `Cmd / Ctrl + /` | Toggle line comment |
| `Cmd / Ctrl + F` | Search & replace in editor |
| `Ctrl / Cmd + Space` | Trigger method autocomplete |

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check and build for production
npm run build

# Preview production build
npm run preview
```

---

## Security & Isolation

- **No backend or external execution server**: Everything runs 100% in the browser.
- **Sandboxed Preview**: HTML/CSS/JS runs inside `<iframe sandbox="allow-scripts allow-modals">` without `allow-same-origin`, preventing executed code from reading parent `localStorage`, `indexedDB`, or DOM state.
- **Web Worker Isolation**: Standalone JS/TS runs in a dedicated `Blob` Web Worker that can be terminated immediately via the **Stop** button.

---

## License

MIT © [Piyush Chandak](https://piyush-chandak.github.io/)
