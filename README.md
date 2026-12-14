# CodeLab — Browser-Based Code Playground

A fast, distraction-free, 100% client-side browser code playground and lightweight IDE built for **JavaScript, TypeScript, and Web (HTML/CSS/JS)** technical interviews and rapid prototyping.

Built by **[Piyush Chandak](https://piyush-chandak.github.io/)**.

---

## Features

- **Distraction-Free Interview Mode**: Opens directly into the coding workspace with no dashboards or sidebar clutter. Defaults to JavaScript-only mode (`JS Interview Pad`) and supports switching to Web (`HTML/CSS/JS`) or other languages anytime.
- **Built-in Interview Timer & Stopwatch**: Compact 45-minute countdown timer and stopwatch in the top toolbar with Play/Pause, Reset, and <5m visual warnings.
- **CodeMirror 6 Editor**:
  - Syntax highlighting for JavaScript, TypeScript, HTML, CSS, JSON, Markdown, Python, and SQL.
  - Configurable method & API autosuggestions (`Suggest` toggle, enabled by default) covering `Array`, `String`, `Object`, `Math`, `JSON`, `Promise`, `Map`, `Set`, `console`, and DOM APIs.
  - Code folding, bracket matching, auto-closing brackets, multiple cursors, search & replace, word wrap toggle, adjustable font size (`A-` / `A+`), dark/light themes, and Prettier formatting (`Cmd/Ctrl + Shift + F`).
- **Isolated Execution**:
  - **JavaScript & TypeScript**: Transpiles TypeScript in-browser (`typescript`) and runs code inside an isolated **Web Worker** with a **Stop** button to terminate long/infinite loops and execution timing (`Executed in Xms`).
  - **Web / HTML / CSS / Markdown**: Renders inside an isolated `<iframe sandbox="allow-scripts allow-modals">` (without `allow-same-origin`) with responsive viewport presets (Desktop, 768px Tablet, 375px Mobile), fullscreen preview, and optional Live auto-run.
  - **Edit-Only Modes (Python, SQL)**: Syntax highlighting without fake execution.
- **Developer Console**: Captures `console.log`, `info`, `warn`, `error`, `table`, `clear`, runtime errors, and unhandled promise rejections with timestamps, type filters, preserve-logs toggle, and copy output.
- **IndexedDB + localStorage Persistence**:
  - Stores projects in browser **IndexedDB** (`codelab-db`) with automatic migration from `localStorage` and graceful fallback.
  - Debounced autosave + manual save (`Cmd/Ctrl + S`).
- **Separate Saved Projects Library (`/projects`)**:
  - Card (grid) and Tabular views, search, language/favorites filters, sort by updated/created date, inline rename, duplicate, delete confirmation, and export/import (ZIP, JSON, individual files).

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

## Security & Isolation

- **No backend or external execution server**: Everything runs 100% in the browser.
- **Sandboxed Preview**: HTML/CSS/JS runs inside `<iframe sandbox="allow-scripts allow-modals">` without `allow-same-origin`, preventing executed code from reading parent `localStorage`, `indexedDB`, or DOM state.
- **Web Worker Isolation**: Standalone JS/TS runs in a dedicated `Blob` Web Worker that can be terminated immediately via the **Stop** button.

---

## License

MIT © [Piyush Chandak](https://piyush-chandak.github.io/)
