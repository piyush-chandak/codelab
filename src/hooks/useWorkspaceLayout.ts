import { useCallback, useEffect, useState } from 'react';
import { PreviewViewport, WorkspaceLayout } from '../types/project';
import { storageService } from '../services/storageService';

/**
 * Manages workspace layout preferences (split ratios, orientation, font size,
 * autocomplete, word wrap, distraction-free mode) and persists them to localStorage.
 */
export function useWorkspaceLayout() {
  const [layout, setLayout] = useState<WorkspaceLayout>(() =>
    storageService.loadLayout(),
  );
  const [distractionFree, setDistractionFree] = useState<boolean>(() =>
    storageService.loadDistractionFree(),
  );

  useEffect(() => {
    storageService.saveLayout(layout);
  }, [layout]);

  useEffect(() => {
    storageService.saveDistractionFree(distractionFree);
  }, [distractionFree]);

  const setEditorRatio = useCallback((ratio: number) => {
    setLayout((prev) => ({ ...prev, editorRatio: ratio }));
  }, []);

  const setConsoleRatio = useCallback((ratio: number) => {
    setLayout((prev) => ({ ...prev, consoleRatio: ratio }));
  }, []);

  const toggleOrientation = useCallback(() => {
    setLayout((prev) => ({
      ...prev,
      orientation: prev.orientation === 'horizontal' ? 'vertical' : 'horizontal',
    }));
  }, []);

  const toggleWordWrap = useCallback(() => {
    setLayout((prev) => ({ ...prev, wordWrap: !prev.wordWrap }));
  }, []);

  const toggleAutocomplete = useCallback(() => {
    setLayout((prev) => ({ ...prev, autocomplete: !prev.autocomplete }));
  }, []);

  const toggleAutosave = useCallback(() => {
    setLayout((prev) => ({ ...prev, autosave: !prev.autosave }));
  }, []);

  const toggleAutoRun = useCallback(() => {
    setLayout((prev) => ({ ...prev, autoRun: !prev.autoRun }));
  }, []);

  const togglePreserveLogs = useCallback(() => {
    setLayout((prev) => ({ ...prev, preserveLogs: !prev.preserveLogs }));
  }, []);

  const toggleConsoleCollapse = useCallback(() => {
    setLayout((prev) => ({ ...prev, consoleCollapsed: !prev.consoleCollapsed }));
  }, []);

  const toggleExpandedPanel = useCallback((panel: 'editor' | 'preview') => {
    setLayout((prev) => ({
      ...prev,
      expandedPanel: prev.expandedPanel === panel ? 'none' : panel,
    }));
  }, []);

  const setPreviewViewport = useCallback((previewViewport: PreviewViewport) => {
    setLayout((prev) => ({ ...prev, previewViewport }));
  }, []);

  const decreaseFontSize = useCallback(() => {
    setLayout((prev) => ({
      ...prev,
      fontSize: Math.max(11, (prev.fontSize || 13) - 1),
    }));
  }, []);

  const increaseFontSize = useCallback(() => {
    setLayout((prev) => ({
      ...prev,
      fontSize: Math.min(20, (prev.fontSize || 13) + 1),
    }));
  }, []);

  const toggleDistractionFree = useCallback(() => {
    setDistractionFree((prev) => !prev);
  }, []);

  return {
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
  };
}
