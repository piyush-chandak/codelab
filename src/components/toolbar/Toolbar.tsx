import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Columns2,
  Download,
  FolderOpen,
  Maximize2,
  Minimize2,
  Moon,
  Play,
  Plus,
  RotateCcw,
  Rows2,
  Save,
  Square,
  Sun,
  Upload,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { InterviewTimer } from './InterviewTimer';
import {
  LanguageMode,
  LayoutOrientation,
  SaveStatus,
  ThemeMode,
} from '../../types/project';
import { LANGUAGE_LIST, LANGUAGES } from '../../utils/languages';

interface ToolbarProps {
  projectName: string;
  onRenameProject: (name: string) => void;
  language: LanguageMode;
  onLanguageChange: (lang: LanguageMode) => void;
  saveStatus: SaveStatus;
  autosave: boolean;
  onToggleAutosave: () => void;
  isRunning: boolean;
  onRun: () => void;
  onStop: () => void;
  onSave: () => void;
  onReset: () => void;
  onNewProject: () => void;
  orientation: LayoutOrientation;
  onToggleOrientation: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  distractionFree: boolean;
  onToggleDistractionFree: () => void;
  onExportJson: () => void;
  onExportZip: () => void;
  onExportFiles: () => void;
  onImportJson: (file: File) => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  projectName,
  onRenameProject,
  language,
  onLanguageChange,
  saveStatus,
  autosave,
  onToggleAutosave,
  isRunning,
  onRun,
  onStop,
  onSave,
  onReset,
  onNewProject,
  orientation,
  onToggleOrientation,
  theme,
  onToggleTheme,
  distractionFree,
  onToggleDistractionFree,
  onExportJson,
  onExportZip,
  onExportFiles,
  onImportJson,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(projectName);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const langMeta = LANGUAGES[language];

  const commitName = () => {
    setIsEditingName(false);
    const trimmed = draftName.trim();
    if (trimmed && trimmed !== projectName) {
      onRenameProject(trimmed);
    } else {
      setDraftName(projectName);
    }
  };

  return (
    <header className="relative z-30 flex h-11 shrink-0 items-center justify-between border-b border-neutral-200 bg-white/95 px-2.5 text-xs backdrop-blur-sm dark:border-slate-800 dark:bg-[#111827]">
      {/* Left: Brand, Library link (hidden in distraction-free), Project Name */}
      <div className="flex min-w-0 items-center gap-2">
        <BrandLogo />

        {!distractionFree && (
          <>
            <span className="text-neutral-300 dark:text-[#30363d]">/</span>
            <Link
              to="/projects"
              title="Open Saved Projects Library"
              className="flex items-center gap-1 rounded px-1.5 py-1 text-neutral-600 transition-colors hover:bg-neutral-200 hover:text-neutral-900 dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Projects</span>
            </Link>
            <button
              type="button"
              onClick={onNewProject}
              title="New blank project"
              className="flex items-center gap-1 rounded px-1.5 py-1 text-neutral-600 transition-colors hover:bg-neutral-200 hover:text-neutral-900 dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </>
        )}

        <span className="text-neutral-300 dark:text-[#30363d]">/</span>

        {isEditingName ? (
          <input
            type="text"
            autoFocus
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitName();
              if (e.key === 'Escape') {
                setDraftName(projectName);
                setIsEditingName(false);
              }
            }}
            className="w-40 rounded border border-blue-500 bg-white px-1.5 py-0.5 text-xs font-medium text-neutral-900 outline-none dark:bg-[#0d1117] dark:text-[#e6edf3]"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setDraftName(projectName);
              setIsEditingName(true);
            }}
            title="Click to rename project"
            className="max-w-[160px] truncate rounded px-1.5 py-0.5 font-medium text-neutral-800 hover:bg-neutral-200 dark:text-[#e6edf3] dark:hover:bg-[#21262d]"
          >
            {projectName}
          </button>
        )}

        {/* Save Status Indicator */}
        <span
          className={`hidden items-center gap-1 text-[11px] sm:inline-flex ${
            saveStatus === 'error'
              ? 'text-red-500'
              : saveStatus === 'saving'
              ? 'text-amber-500'
              : 'text-neutral-400 dark:text-[#6e7681]'
          }`}
        >
          {saveStatus === 'saved' && <Check className="h-3 w-3 text-emerald-500" />}
          {saveStatus === 'saved'
            ? 'Saved'
            : saveStatus === 'saving'
            ? 'Saving...'
            : saveStatus === 'error'
            ? 'Storage full'
            : 'Unsaved'}
        </span>
      </div>

      {/* Center / Right: Timer + Language + Execution + IDE Actions */}
      <div className="flex items-center gap-1.5">
        <InterviewTimer />

        {/* Language Selector */}
        <select
          aria-label="Select language"
          value={language}
          onChange={(e) => onLanguageChange(e.target.value as LanguageMode)}
          className="h-7 rounded border border-neutral-200 bg-white px-2 text-xs font-medium text-neutral-800 outline-none focus:border-blue-500 dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3]"
        >
          {LANGUAGE_LIST.map((lang) => (
            <option key={lang.id} value={lang.id}>
              {lang.label}
            </option>
          ))}
        </select>

        {/* Run / Stop */}
        {isRunning ? (
          <button
            type="button"
            onClick={onStop}
            className="flex h-7 items-center gap-1 rounded bg-red-600 px-2.5 font-medium text-white transition-colors hover:bg-red-500"
          >
            <Square className="h-3 w-3 fill-current" />
            <span>Stop</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onRun}
            disabled={!langMeta.executable}
            title={
              langMeta.executable
                ? 'Run code (Cmd/Ctrl + Enter)'
                : langMeta.executionNote
            }
            className={`flex h-7 items-center gap-1 rounded-md px-2.5 font-medium transition-all ${
              langMeta.executable
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-sm shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400'
                : 'cursor-not-allowed bg-neutral-200 text-neutral-400 dark:bg-slate-800 dark:text-slate-500'
            }`}
          >
            <Play className="h-3 w-3 fill-current" />
            <span>Run</span>
          </button>
        )}

        {/* Autosave Toggle Bar */}
        <button
          type="button"
          role="switch"
          aria-checked={autosave}
          onClick={onToggleAutosave}
          title={autosave ? 'Autosave is ON (click to disable)' : 'Autosave is OFF (click to enable)'}
          className={`hidden h-7 items-center gap-1.5 rounded-md border px-2 text-[11px] font-medium transition-colors md:flex ${
            autosave
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-100 dark:border-slate-700/80 dark:bg-[#0b0f17] dark:text-slate-400 dark:hover:bg-slate-800'
          }`}
        >
          <span>Autosave</span>
          <span
            className={`relative inline-flex h-3.5 w-6 items-center rounded-full transition-colors ${
              autosave ? 'bg-emerald-500' : 'bg-neutral-300 dark:bg-slate-600'
            }`}
          >
            <span
              className={`inline-block h-2.5 w-2.5 transform rounded-full bg-white shadow-xs transition-transform ${
                autosave ? 'translate-x-3' : 'translate-x-0.5'
              }`}
            />
          </span>
        </button>

        {/* Save */}
        <button
          type="button"
          onClick={onSave}
          title="Save project locally (Cmd/Ctrl + S)"
          className="flex h-7 items-center gap-1 rounded-md border border-neutral-200 bg-white px-2 text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-slate-700/80 dark:bg-[#0b0f17] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Save className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Save</span>
        </button>

        {/* Reset */}
        <button
          type="button"
          onClick={onReset}
          title="Reset code to starter template"
          className="flex h-7 items-center justify-center rounded border border-neutral-200 bg-white px-2 text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#c9d1d9] dark:hover:bg-[#21262d]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        {/* Layout Orientation */}
        <button
          type="button"
          onClick={onToggleOrientation}
          title={`Switch to ${orientation === 'horizontal' ? 'vertical' : 'horizontal'} split`}
          className="hidden h-7 items-center justify-center rounded border border-neutral-200 bg-white px-2 text-neutral-700 transition-colors hover:bg-neutral-100 sm:flex dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#c9d1d9] dark:hover:bg-[#21262d]"
        >
          {orientation === 'horizontal' ? (
            <Rows2 className="h-3.5 w-3.5" />
          ) : (
            <Columns2 className="h-3.5 w-3.5" />
          )}
        </button>

        {/* Export / Import Menu */}
        {!distractionFree && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowExportMenu((v) => !v)}
              title="Export / Import"
              className="flex h-7 items-center justify-center rounded border border-neutral-200 bg-white px-2 text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#c9d1d9] dark:hover:bg-[#21262d]"
            >
              <Download className="h-3.5 w-3.5" />
            </button>

            {showExportMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowExportMenu(false)}
                />
                <div className="absolute right-0 top-8 z-50 w-48 rounded-md border border-neutral-200 bg-white py-1 shadow-lg dark:border-[#30363d] dark:bg-[#161b22]">
                  <button
                    type="button"
                    onClick={() => {
                      setShowExportMenu(false);
                      onExportZip();
                    }}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-neutral-700 hover:bg-neutral-100 dark:text-[#c9d1d9] dark:hover:bg-[#21262d]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download as ZIP
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowExportMenu(false);
                      onExportJson();
                    }}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-neutral-700 hover:bg-neutral-100 dark:text-[#c9d1d9] dark:hover:bg-[#21262d]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export Project JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowExportMenu(false);
                      onExportFiles();
                    }}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-neutral-700 hover:bg-neutral-100 dark:text-[#c9d1d9] dark:hover:bg-[#21262d]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export Source File(s)
                  </button>
                  <div className="my-1 border-t border-neutral-200 dark:border-[#21262d]" />
                  <button
                    type="button"
                    onClick={() => {
                      setShowExportMenu(false);
                      fileInputRef.current?.click();
                    }}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-neutral-700 hover:bg-neutral-100 dark:text-[#c9d1d9] dark:hover:bg-[#21262d]"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Import Project JSON
                  </button>
                </div>
              </>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onImportJson(file);
                  e.target.value = '';
                }
              }}
            />
          </div>
        )}

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          className="flex h-7 items-center justify-center rounded border border-neutral-200 bg-white px-2 text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#c9d1d9] dark:hover:bg-[#21262d]"
        >
          {theme === 'dark' ? (
            <Sun className="h-3.5 w-3.5" />
          ) : (
            <Moon className="h-3.5 w-3.5" />
          )}
        </button>

        {/* Distraction-Free / Interview Mode Toggle */}
        <button
          type="button"
          onClick={onToggleDistractionFree}
          title={
            distractionFree
              ? 'Exit Distraction-Free Mode'
              : 'Distraction-Free / Interview Mode'
          }
          className={`flex h-7 items-center gap-1 rounded border px-2 transition-colors ${
            distractionFree
              ? 'border-blue-500/40 bg-blue-500/15 text-blue-600 dark:text-blue-400'
              : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#c9d1d9] dark:hover:bg-[#21262d]'
          }`}
        >
          {distractionFree ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
          <span className="hidden md:inline">
            {distractionFree ? 'Exit Focus' : 'Focus'}
          </span>
        </button>
      </div>
    </header>
  );
};
