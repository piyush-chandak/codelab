# Contributing to CodeLab

Thank you for contributing to **CodeLab**!

## Architectural Guidelines

The codebase follows a strict separation of concerns:

- **UI Components (`src/components/`)**: Purely presentational/interactive components. Avoid placing persistence or execution logic inside UI components.
- **Hooks (`src/hooks/`)**: Encapsulate stateful business logic (`useCodeExecution`, `useWorkspaceLayout`, `useProjects`, `useAutosave`, `useTheme`).
- **Services (`src/services/`)**: Framework-agnostic browser adapters (`indexedDbService`, `storageService`, `executionService`, `formatService`, `exportService`).
- **Types & Metadata (`src/types/`, `src/utils/`)**: Shared TypeScript contracts and language configurations.

## Adding a New Language

1. Add the language ID to `LanguageMode` in `src/types/project.ts` and `EditorLanguage` in `src/components/editor/CodeEditor.tsx`.
2. Register its metadata and starter template in `src/utils/languages.ts` (`LANGUAGES` and `STARTER_CODE`).
   - Only set `executable: true` if a genuine browser-based runtime or transpiler is integrated.
3. Add the CodeMirror 6 language extension in `getLanguageExtension()` inside `src/components/editor/CodeEditor.tsx`.
4. (Optional) Add formatting support in `src/services/formatService.ts`.

## Verification

Before opening a PR, ensure TypeScript and the production Vite build pass:

```bash
npm run build
```
