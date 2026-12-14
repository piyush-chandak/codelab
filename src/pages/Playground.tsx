import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { LanguageMode, Project, ProjectFile, WebTab } from '../types/project';
import {
  LANGUAGES,
  createNewProject,
  createProjectFile,
  inferLanguageFromFilename,
} from '../utils/languages';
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
import { FileMetaBar } from '../components/editor/FileMetaBar';
import { FileSidebar } from '../components/editor/FileSidebar';
import { PreviewPanel } from '../components/preview/PreviewPanel';
import { ConsolePanel } from '../components/console/ConsolePanel';
import { SplitPane } from '../components/common/SplitPane';
import { Toolbar } from '../components/toolbar/Toolbar';
import { Footer } from '../components/common/Footer';
import { useToast } from '../components/common/Toast';

/**
 * Ensures non-web projects always have at least one ProjectFile entry
 * for multi-file editing while preserving backward compatibility with `project.code`.
 */
function ensureProjectFiles(proj: Project): ProjectFile[] {
  if (proj.files && proj.files.length > 0) {
    return proj.files;
  }
  if (proj.language === 'web') {
    return [];
  }
  return [createProjectFile(proj.language, undefined, proj.code ?? '')];
}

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
  const toast = useToast();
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
  const [showMeta, setShowMeta] = useState(false);
  const [showSidebar, setShowSidebar] = useState<boolean>(
    () => (project.files?.length ?? 0) > 1,
  );

  const {
    layout,
    distractionFree,
    setEditorRatio,
    setConsoleRatio,
    toggleOrientation,
    toggleWordWrap,
    toggleAutocomplete,
    toggleAutosave,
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
    enabled: layout.autosave,
    onSave: (proj) => {
      const ok = saveProject(proj);
      if (ok) setIsDirty(false);
      return ok;
    },
  });

  const handleManualSave = useCallback(() => {
    const ok = saveNow();
    if (ok) {
      toast.success('Project saved');
    } else {
      toast.error('Failed to save project');
    }
  }, [saveNow, toast]);

  // Global keyboard shortcuts fallback when focus is outside CodeMirror.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key === 's') {
        e.preventDefault();
        handleManualSave();
      } else if (mod && e.key === 'Enter') {
        e.preventDefault();
        runCode();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleManualSave, runCode]);

  const projectFiles = useMemo(() => ensureProjectFiles(project), [project]);
  const activeFile = useMemo(() => {
    if (project.language === 'web' || projectFiles.length === 0) return null;
    return (
      projectFiles.find((f) => f.id === project.activeFileId) ?? projectFiles[0]
    );
  }, [project.language, project.activeFileId, projectFiles]);

  const activeLanguage: LanguageMode = useMemo(
    () => (project.language === 'web' ? 'web' : activeFile?.language ?? project.language),
    [project.language, activeFile],
  );

  const currentEditorValue = useMemo(() => {
    if (project.language === 'web') return project[webTab];
    return activeFile ? activeFile.content : project.code;
  }, [project, webTab, activeFile]);

  const currentEditorLanguage: EditorLanguage = useMemo(
    () =>
      project.language === 'web'
        ? webTab
        : activeLanguage === 'web'
        ? 'javascript'
        : activeLanguage,
    [project.language, webTab, activeLanguage],
  );

  const handleEditorChange = useCallback(
    (nextVal: string) => {
      setIsDirty(true);
      setProject((prev) => {
        if (prev.language === 'web') {
          return { ...prev, [webTab]: nextVal };
        }
        const files = ensureProjectFiles(prev);
        const targetId = prev.activeFileId ?? files[0]?.id;
        const nextFiles = files.map((f) =>
          f.id === targetId ? { ...f, content: nextVal } : f,
        );
        const isFirstFile = nextFiles[0]?.id === targetId;
        return {
          ...prev,
          files: nextFiles,
          activeFileId: targetId,
          code: isFirstFile ? nextVal : prev.code,
        };
      });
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
          };
        }
        const files = ensureProjectFiles(prev);
        const targetId = prev.activeFileId ?? files[0]?.id;
        const nextExt = LANGUAGES[nextLang].fileExtension;

        if (prev.language === 'web' || files.length === 0) {
          const freshFile = createProjectFile(nextLang, `main.${nextExt}`, prev.code || '');
          return {
            ...prev,
            language: nextLang,
            files: [freshFile],
            activeFileId: freshFile.id,
          };
        }

        const nextFiles = files.map((f) => {
          if (f.id !== targetId) return f;
          const baseName = f.name.replace(/\.[^.]+$/, '');
          return {
            ...f,
            language: nextLang,
            name: `${baseName || 'main'}.${nextExt}`,
          };
        });

        return {
          ...prev,
          language: nextLang,
          files: nextFiles,
          activeFileId: targetId,
        };
      });
      toast.info(`Switched to ${LANGUAGES[nextLang].label}`);
    },
    [resetExecutionState, toast],
  );

  const handleSelectFile = useCallback((fileId: string) => {
    setProject((prev) => ({ ...prev, activeFileId: fileId }));
  }, []);

  const handleAddFile = useCallback(
    (rawName: string) => {
      const inferred = inferLanguageFromFilename(rawName, project.language);
      const ext = LANGUAGES[inferred].fileExtension;
      const finalName = rawName.includes('.') ? rawName : `${rawName}.${ext}`;
      const newFile = createProjectFile(inferred, finalName, '');

      setIsDirty(true);
      setProject((prev) => {
        const files = ensureProjectFiles(prev);
        return {
          ...prev,
          files: [...files, newFile],
          activeFileId: newFile.id,
        };
      });
      toast.success(`Added ${finalName}`);
    },
    [project.language, toast],
  );

  const handleRenameFile = useCallback(
    (fileId: string, newName: string) => {
      const inferred = inferLanguageFromFilename(newName, project.language);
      setIsDirty(true);
      setProject((prev) => {
        const files = ensureProjectFiles(prev);
        return {
          ...prev,
          files: files.map((f) =>
            f.id === fileId ? { ...f, name: newName, language: inferred } : f,
          ),
        };
      });
      toast.info(`Renamed file to ${newName}`);
    },
    [project.language, toast],
  );

  const handleDeleteFile = useCallback(
    (fileId: string) => {
      setIsDirty(true);
      setProject((prev) => {
        const files = ensureProjectFiles(prev);
        if (files.length <= 1) return prev;
        const remaining = files.filter((f) => f.id !== fileId);
        const nextActive =
          prev.activeFileId === fileId ? remaining[0]?.id : prev.activeFileId;
        return {
          ...prev,
          files: remaining,
          activeFileId: nextActive,
          code: remaining[0]?.content ?? '',
        };
      });
      toast.info('File removed');
    },
    [toast],
  );

  const handleUpdateFileDescription = useCallback((description: string) => {
    setIsDirty(true);
    setProject((prev) => {
      if (prev.language === 'web') {
        return { ...prev, description };
      }
      const files = ensureProjectFiles(prev);
      const targetId = prev.activeFileId ?? files[0]?.id;
      return {
        ...prev,
        files: files.map((f) => (f.id === targetId ? { ...f, description } : f)),
      };
    });
  }, []);

  const handleAddFileTag = useCallback(
    (tag: string) => {
      setIsDirty(true);
      setProject((prev) => {
        if (prev.language === 'web') {
          const existing = prev.tags ?? [];
          if (existing.includes(tag)) return prev;
          return { ...prev, tags: [...existing, tag] };
        }
        const files = ensureProjectFiles(prev);
        const targetId = prev.activeFileId ?? files[0]?.id;
        return {
          ...prev,
          files: files.map((f) => {
            if (f.id !== targetId) return f;
            const existing = f.tags ?? [];
            if (existing.includes(tag)) return f;
            return { ...f, tags: [...existing, tag] };
          }),
        };
      });
      toast.success(`Added tag #${tag}`);
    },
    [toast],
  );

  const handleRemoveFileTag = useCallback((tag: string) => {
    setIsDirty(true);
    setProject((prev) => {
      if (prev.language === 'web') {
        return { ...prev, tags: (prev.tags ?? []).filter((t) => t !== tag) };
      }
      const files = ensureProjectFiles(prev);
      const targetId = prev.activeFileId ?? files[0]?.id;
      return {
        ...prev,
        files: files.map((f) =>
          f.id === targetId
            ? { ...f, tags: (f.tags ?? []).filter((t) => t !== tag) }
            : f,
        ),
      };
    });
  }, []);

  const handleAddProjectTag = useCallback(
    (tag: string) => {
      setIsDirty(true);
      setProject((prev) => {
        const existing = prev.tags ?? [];
        if (existing.includes(tag)) return prev;
        return { ...prev, tags: [...existing, tag] };
      });
      toast.success(`Added project tag #${tag}`);
    },
    [toast],
  );

  const handleRemoveProjectTag = useCallback((tag: string) => {
    setIsDirty(true);
    setProject((prev) => ({
      ...prev,
      tags: (prev.tags ?? []).filter((t) => t !== tag),
    }));
  }, []);

  const handleFormat = useCallback(async () => {
    try {
      const formatted = await formatCode(currentEditorValue, activeLanguage, webTab);
      if (formatted !== currentEditorValue) {
        handleEditorChange(formatted);
      }
      setFormattedCode(true);
      setTimeout(() => setFormattedCode(false), 1400);
      toast.success('Code formatted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to format code');
      appendConsole({
        type: 'error',
        args: [`Format error: ${err instanceof Error ? err.message : 'Unable to format code'}`],
      });
    }
  }, [currentEditorValue, activeLanguage, webTab, handleEditorChange, appendConsole, toast]);

  const handleCopyCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(currentEditorValue);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1500);
      toast.success('Code copied to clipboard');
    } catch {
      toast.error('Clipboard access unavailable');
    }
  }, [currentEditorValue, toast]);

  const handleReset = useCallback(() => {
    setIsDirty(true);
    resetExecutionState();
    setProject((prev) => {
      if (prev.language === 'web') {
        return { ...prev, html: '', css: '', javascript: '' };
      }
      const files = ensureProjectFiles(prev);
      const targetId = prev.activeFileId ?? files[0]?.id;
      return {
        ...prev,
        code: files[0]?.id === targetId ? '' : prev.code,
        files: files.map((f) => (f.id === targetId ? { ...f, content: '' } : f)),
      };
    });
    toast.info('Editor cleared');
  }, [resetExecutionState, toast]);

  const handleNewProject = useCallback(() => {
    const all = storageService.loadProjects();
    const shortLabel = LANGUAGES[project.language].shortLabel;
    const baseLabel =
      project.language === 'web'
        ? 'Untitled Web Project'
        : `Untitled ${shortLabel}`;
    const existingCount = all.filter((p) => p.name.startsWith(baseLabel)).length;
    const nextName = existingCount > 0 ? `${baseLabel} #${existingCount + 1}` : baseLabel;

    const fresh = createNewProject(project.language, nextName);
    storageService.upsertProject(fresh);
    storageService.setLastProjectId(fresh.id);
    saveProject(fresh);
    setProject(fresh);
    setIsDirty(false);
    resetExecutionState();
    navigate(`/projects/${fresh.id}`, { replace: true });
    toast.success(`Created "${fresh.name}"`);
  }, [project.language, saveProject, resetExecutionState, navigate, toast]);

  const handleExportFiles = useCallback(() => {
    if (project.language === 'web') {
      exportService.exportSingleFile(project.html, 'index.html', 'text/html');
      exportService.exportSingleFile(project.css, 'styles.css', 'text/css');
      exportService.exportSingleFile(project.javascript, 'script.js', 'application/javascript');
    } else if (projectFiles.length > 0) {
      for (const f of projectFiles) {
        exportService.exportSingleFile(f.content, f.name);
      }
    } else {
      const ext = LANGUAGES[project.language].fileExtension;
      exportService.exportSingleFile(project.code, `main.${ext}`);
    }
    toast.success('Exported source file(s)');
  }, [project, projectFiles, toast]);

  const handleImportJson = useCallback(
    async (file: File) => {
      try {
        const imported = exportService.parseImportedJson(await file.text());
        saveProject(imported);
        setProject(imported);
        setIsDirty(false);
        resetExecutionState();
        navigate(`/projects/${imported.id}`, { replace: true });
        toast.success(`Imported "${imported.name}"`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to import JSON';
        toast.error(msg);
        appendConsole({
          type: 'error',
          args: [msg],
        });
      }
    },
    [saveProject, resetExecutionState, navigate, appendConsole, toast],
  );

  const langMeta = LANGUAGES[activeLanguage];
  const hasPreviewPanel =
    langMeta.executionMode === 'iframe' || langMeta.executionMode === 'markdown';
  const hasConsolePanel = langMeta.executionMode !== 'none';
  const hasOutputPane = hasPreviewPanel || hasConsolePanel;

  const currentFileDescription =
    project.language === 'web'
      ? project.description ?? ''
      : activeFile?.description ?? '';
  const currentFileTags =
    project.language === 'web' ? project.tags ?? [] : activeFile?.tags ?? [];
  const projectTags = project.tags ?? [];
  const metaCount =
    currentFileTags.length +
    projectTags.length +
    (currentFileDescription.trim() ? 1 : 0);

  const editorPanel = (
    <div className="flex h-full w-full flex-col bg-white dark:bg-[#0b0f17]">
      <EditorHeader
        language={project.language}
        webTab={webTab}
        onWebTabChange={setWebTab}
        files={projectFiles}
        activeFileId={activeFile?.id}
        onSelectFile={handleSelectFile}
        onAddFile={handleAddFile}
        onRenameFile={handleRenameFile}
        onDeleteFile={handleDeleteFile}
        showSidebar={showSidebar}
        onToggleSidebar={() => setShowSidebar((s) => !s)}
        showMeta={showMeta}
        onToggleMeta={() => setShowMeta((s) => !s)}
        metaCount={metaCount}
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

      {showMeta && (
        <FileMetaBar
          fileLabel={
            project.language === 'web'
              ? 'Project'
              : activeFile?.name ?? `main.${langMeta.fileExtension}`
          }
          fileDescription={currentFileDescription}
          onFileDescriptionChange={handleUpdateFileDescription}
          fileTags={currentFileTags}
          onAddFileTag={handleAddFileTag}
          onRemoveFileTag={handleRemoveFileTag}
          projectTags={projectTags}
          onAddProjectTag={handleAddProjectTag}
          onRemoveProjectTag={handleRemoveProjectTag}
        />
      )}

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {showSidebar && (
          <FileSidebar
            language={project.language}
            webTab={webTab}
            onWebTabChange={setWebTab}
            files={projectFiles}
            activeFileId={activeFile?.id}
            onSelectFile={handleSelectFile}
            onAddFile={handleAddFile}
            onRenameFile={handleRenameFile}
            onDeleteFile={handleDeleteFile}
          />
        )}
        <div className="min-h-0 min-w-0 flex-1">
          <CodeEditor
            value={currentEditorValue}
            language={currentEditorLanguage}
            theme={theme}
            wordWrap={layout.wordWrap}
            fontSize={layout.fontSize || 13}
            autocomplete={layout.autocomplete ?? true}
            onChange={handleEditorChange}
            onRun={runCode}
            onSave={handleManualSave}
            onFormat={handleFormat}
          />
        </div>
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
        <div className="h-8 shrink-0 border-t border-neutral-200 dark:border-slate-800">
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
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-white text-neutral-900 dark:bg-[#0b0f17] dark:text-slate-100">
      <Toolbar
        projectName={project.name}
        onRenameProject={(name) => {
          setIsDirty(true);
          setProject((p) => ({ ...p, name }));
          toast.info(`Renamed project to "${name}"`);
        }}
        language={activeLanguage}
        onLanguageChange={handleLanguageChange}
        saveStatus={saveStatus}
        autosave={layout.autosave}
        onToggleAutosave={() => {
          const next = !layout.autosave;
          toggleAutosave();
          toast.info(next ? 'Autosave enabled' : 'Autosave disabled');
        }}
        isRunning={isRunning}
        onRun={runCode}
        onStop={stopExecution}
        onSave={handleManualSave}
        onReset={handleReset}
        onNewProject={handleNewProject}
        orientation={layout.orientation}
        onToggleOrientation={toggleOrientation}
        theme={theme}
        onToggleTheme={toggleTheme}
        distractionFree={distractionFree}
        onToggleDistractionFree={toggleDistractionFree}
        onExportJson={() => {
          exportService.exportAsJson(project);
          toast.success('Exported project JSON');
        }}
        onExportZip={async () => {
          await exportService.exportAsZip(project);
          toast.success('Exported project ZIP');
        }}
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
