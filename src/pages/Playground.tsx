import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { LanguageMode, Project, WebTab } from '../types/project';
import { LANGUAGES, STARTER_CODE, STARTER_WEB, createNewProject } from '../utils/languages';
import { storageService } from '../services/storageService';
import { exportService } from '../services/exportService';
import { formatCode } from '../services/formatService';
import { useProjects } from '../hooks/useProjects';
import { useAutosave } from '../hooks/useAutosave';
import { useTheme } from '../hooks/useTheme';
import { useWorkspaceLayout } from '../hooks/useWorkspaceLayout';
import { useCodeExecution } from '../hooks/useCodeExecution';
import { CodeEditor, EditorLanguage } from '../components/editor/CodeEditor';
import { EditorHeader } from '../components/editor/EditorHeader';
import { PreviewPanel } from '../components/preview/PreviewPanel';
import { ConsolePanel } from '../components/console/ConsolePanel';
import { SplitPane } from '../components/common/SplitPane';
import { Toolbar } from '../components/toolbar/Toolbar';
import { Footer } from '../components/common/Footer';

/**
 * Resolves the initial project for the playground:
 * 1. Explicit `:id` route parameter
 * 2. Last opened project ID from localStorage
 * 3. Most recent saved project
 * 4. Fresh JavaScript interview starter project
 */
function resolveInitialProject(routeId?: string): Project {
  const all = storageService.loadProjects();
  if (routeId) {
    const found = all.find((p) => p.id === routeId);
    if (found) {
      storageService.setLastProjectId(found.id);
      return found;
    }
  }
  const lastId = storageService.getLastProjectId();
  if (lastId) {
    const found = all.find((p) => p.id === lastId);
    if (found) return found;
  }
  if (all.length > 0) {
    storageService.setLastProjectId(all[0].id);
    return all[0];
  }
  const starter = createNewProject('javascript', 'JS Interview Pad');
  storageService.upsertProject(starter);
  storageService.setLastProjectId(starter.id);
  return starter;
}

export const Playground: React.FC = () => {
  const { id: routeProjectId } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { saveProject, storageError, clearStorageError } = useProjects();

  const [project, setProject] = useState<Project>(() =>
    resolveInitialProject(routeProjectId),
  );
  const [isDirty, setIsDirty] = useState(false);
  const [webTab, setWebTab] = useState<WebTab>('html');
  const [copiedCode, setCopiedCode] = useState(false);
  const [formattedCode, setFormattedCode] = useState(false);
  const [swapPanes, setSwapPanes] = useState(false);

  const {
    layout,
    distractionFree,
    setEditorRatio,
    setConsoleRatio,
    toggleOrientation,
    toggleWordWrap,
    toggleAutocomplete,
    toggleAutoRun,
    togglePreserveLogs,
    toggleConsoleCollapse,
    toggleExpandedPanel,
    setPreviewViewport,
    decreaseFontSize,
    increaseFontSize,
    toggleDistractionFree,
  } = useWorkspaceLayout();

  const {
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
  } = useCodeExecution({
    project,
    theme,
    autoRun: layout.autoRun,
    preserveLogs: layout.preserveLogs,
  });

  // Sync active project when navigating to a different /projects/:id route.
  useEffect(() => {
    if (routeProjectId && routeProjectId !== project.id) {
      setProject(resolveInitialProject(routeProjectId));
      setIsDirty(false);
      resetExecutionState();
    }
  }, [routeProjectId, project.id, resetExecutionState]);

  const { status: saveStatus, saveNow } = useAutosave({
    project,
    isDirty,
    onSave: (proj) => {
      const ok = saveProject(proj);
      if (ok) setIsDirty(false);
      return ok;
    },
  });

  // Global keyboard shortcuts fallback when focus is outside CodeMirror.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key === 's') {
        e.preventDefault();
        saveNow();
      } else if (mod && e.key === 'Enter') {
        e.preventDefault();
        runCode();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [saveNow, runCode]);

  const currentEditorValue = useMemo(
    () => (project.language === 'web' ? project[webTab] : project.code),
    [project, webTab],
  );

  const currentEditorLanguage: EditorLanguage = useMemo(
    () => (project.language === 'web' ? webTab : project.language),
    [project.language, webTab],
  );

  const handleEditorChange = useCallback(
    (nextVal: string) => {
      setIsDirty(true);
      setProject((prev) =>
        prev.language === 'web'
          ? { ...prev, [webTab]: nextVal }
          : { ...prev, code: nextVal },
      );
    },
    [webTab],
  );

  const handleLanguageChange = useCallback(
    (nextLang: LanguageMode) => {
      setIsDirty(true);
      resetExecutionState();
      setProject((prev) => {
        if (nextLang === 'web') {
          return {
            ...prev,
            language: 'web',
            html: prev.html || STARTER_WEB.html,
            css: prev.css || STARTER_WEB.css,
            javascript: prev.javascript || STARTER_WEB.javascript,
          };
        }
        return {
          ...prev,
          language: nextLang,
          code:
            prev.language === 'web' || !prev.code.trim()
              ? STARTER_CODE[nextLang]
              : prev.code,
        };
      });
    },
    [resetExecutionState],
  );

  const handleFormat = useCallback(async () => {
    try {
      const formatted = await formatCode(currentEditorValue, project.language, webTab);
      if (formatted !== currentEditorValue) {
        handleEditorChange(formatted);
      }
      setFormattedCode(true);
      setTimeout(() => setFormattedCode(false), 1400);
    } catch (err) {
      appendConsole({
        type: 'error',
        args: [`Format error: ${err instanceof Error ? err.message : 'Unable to format code'}`],
      });
    }
  }, [currentEditorValue, project.language, webTab, handleEditorChange, appendConsole]);

  const handleCopyCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(currentEditorValue);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1500);
    } catch {
      // Clipboard API unavailable
    }
  }, [currentEditorValue]);

  const handleReset = useCallback(() => {
    setIsDirty(true);
    resetExecutionState();
    setProject((prev) =>
      prev.language === 'web'
        ? { ...prev, html: STARTER_WEB.html, css: STARTER_WEB.css, javascript: STARTER_WEB.javascript }
        : { ...prev, code: STARTER_CODE[prev.language] },
    );
  }, [resetExecutionState]);

  const handleNewProject = useCallback(() => {
    const fresh = createNewProject(project.language);
    saveProject(fresh);
    setProject(fresh);
    setIsDirty(false);
    resetExecutionState();
    navigate(`/projects/${fresh.id}`, { replace: true });
  }, [project.language, saveProject, resetExecutionState, navigate]);

  const handleExportFiles = useCallback(() => {
    if (project.language === 'web') {
      exportService.exportSingleFile(project.html, 'index.html', 'text/html');
      exportService.exportSingleFile(project.css, 'styles.css', 'text/css');
      exportService.exportSingleFile(project.javascript, 'script.js', 'application/javascript');
    } else {
      const ext = LANGUAGES[project.language].fileExtension;
      exportService.exportSingleFile(project.code, `main.${ext}`);
    }
  }, [project]);

  const handleImportJson = useCallback(
    async (file: File) => {
      try {
        const imported = exportService.parseImportedJson(await file.text());
        saveProject(imported);
        setProject(imported);
        setIsDirty(false);
        resetExecutionState();
        navigate(`/projects/${imported.id}`, { replace: true });
      } catch (err) {
        appendConsole({
          type: 'error',
          args: [err instanceof Error ? err.message : 'Failed to import JSON'],
        });
      }
    },
    [saveProject, resetExecutionState, navigate, appendConsole],
  );

  const langMeta = LANGUAGES[project.language];
  const hasPreviewPanel =
    langMeta.executionMode === 'iframe' || langMeta.executionMode === 'markdown';
  const hasConsolePanel = langMeta.executionMode !== 'none';
  const hasOutputPane = hasPreviewPanel || hasConsolePanel;

  const editorPanel = (
    <div className="flex h-full w-full flex-col bg-white dark:bg-[#0d1117]">
      <EditorHeader
        language={project.language}
        webTab={webTab}
        onWebTabChange={setWebTab}
        supportsFormatting={langMeta.supportsFormatting}
        isExecutable={langMeta.executable}
        formattedCode={formattedCode}
        copiedCode={copiedCode}
        onFormat={handleFormat}
        onCopy={handleCopyCode}
        autocomplete={layout.autocomplete ?? true}
        onToggleAutocomplete={toggleAutocomplete}
        onDecreaseFontSize={decreaseFontSize}
        onIncreaseFontSize={increaseFontSize}
        hasOutputPane={hasOutputPane}
        swapPanes={swapPanes}
        onToggleSwapPanes={() => setSwapPanes((s) => !s)}
        wordWrap={layout.wordWrap}
        onToggleWordWrap={toggleWordWrap}
        isExpanded={layout.expandedPanel === 'editor'}
        onToggleExpand={() => toggleExpandedPanel('editor')}
      />

      <div className="min-h-0 flex-1">
        <CodeEditor
          value={currentEditorValue}
          language={currentEditorLanguage}
          theme={theme}
          wordWrap={layout.wordWrap}
          fontSize={layout.fontSize || 13}
          autocomplete={layout.autocomplete ?? true}
          onChange={handleEditorChange}
          onRun={runCode}
          onSave={saveNow}
          onFormat={handleFormat}
        />
      </div>
    </div>
  );

  const consoleNode = (
    <ConsolePanel
      entries={consoleEntries}
      collapsed={layout.consoleCollapsed}
      onToggleCollapse={toggleConsoleCollapse}
      onClear={clearConsole}
      preserveLogs={layout.preserveLogs}
      onTogglePreserveLogs={togglePreserveLogs}
    />
  );

  const previewNode = (
    <PreviewPanel
      srcDoc={previewSrcDoc}
      runKey={runKey}
      viewport={layout.previewViewport}
      onViewportChange={setPreviewViewport}
      autoRun={layout.autoRun}
      onToggleAutoRun={toggleAutoRun}
      onRefresh={runCode}
      isExpanded={layout.expandedPanel === 'preview'}
      onToggleExpand={() => toggleExpandedPanel('preview')}
      hasRunOnce={hasRunOnce}
    />
  );

  let rightPane: React.ReactNode = null;
  if (hasPreviewPanel && hasConsolePanel) {
    rightPane = layout.consoleCollapsed ? (
      <div className="flex h-full w-full flex-col">
        <div className="min-h-0 flex-1">{previewNode}</div>
        <div className="h-8 shrink-0 border-t border-neutral-200 dark:border-[#21262d]">
          {consoleNode}
        </div>
      </div>
    ) : (
      <SplitPane
        direction="vertical"
        ratio={1 - layout.consoleRatio}
        minRatio={0.2}
        maxRatio={0.85}
        onRatioChange={(r) => setConsoleRatio(1 - r)}
        first={previewNode}
        second={consoleNode}
        hideSecond={layout.expandedPanel === 'preview'}
      />
    );
  } else if (hasConsolePanel) {
    rightPane = consoleNode;
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-white text-neutral-900 dark:bg-[#0d1117] dark:text-[#e6edf3]">
      <Toolbar
        projectName={project.name}
        onRenameProject={(name) => {
          setIsDirty(true);
          setProject((p) => ({ ...p, name }));
        }}
        language={project.language}
        onLanguageChange={handleLanguageChange}
        saveStatus={saveStatus}
        isRunning={isRunning}
        onRun={runCode}
        onStop={stopExecution}
        onSave={saveNow}
        onReset={handleReset}
        onNewProject={handleNewProject}
        orientation={layout.orientation}
        onToggleOrientation={toggleOrientation}
        theme={theme}
        onToggleTheme={toggleTheme}
        distractionFree={distractionFree}
        onToggleDistractionFree={toggleDistractionFree}
        onExportJson={() => exportService.exportAsJson(project)}
        onExportZip={() => exportService.exportAsZip(project)}
        onExportFiles={handleExportFiles}
        onImportJson={handleImportJson}
      />

      {storageError && (
        <div className="flex items-center justify-between border-b border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-600 dark:text-red-400">
          <span>{storageError}</span>
          <button
            type="button"
            onClick={clearStorageError}
            className="underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <main className="min-h-0 flex-1 overflow-hidden">
        {!rightPane ? (
          editorPanel
        ) : (
          <SplitPane
            direction={layout.orientation}
            ratio={layout.editorRatio}
            minRatio={0.2}
            maxRatio={0.85}
            onRatioChange={setEditorRatio}
            first={swapPanes ? rightPane : editorPanel}
            second={swapPanes ? editorPanel : rightPane}
            hideFirst={
              swapPanes
                ? layout.expandedPanel === 'editor'
                : layout.expandedPanel === 'preview'
            }
            hideSecond={
              swapPanes
                ? layout.expandedPanel === 'preview'
                : layout.expandedPanel === 'editor'
            }
          />
        )}
      </main>

      <Footer
        languageLabel={langMeta.label}
        lineCount={currentEditorValue.split('\n').length}
        fontSize={layout.fontSize || 13}
      />
    </div>
  );
};

export default Playground;
