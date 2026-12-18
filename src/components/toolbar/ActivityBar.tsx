import React from 'react';
import { Link } from 'react-router-dom';
import {
  Files,
  FolderKanban,
  Maximize2,
  Minimize2,
  Moon,
  Play,
  Square,
  Sun,
  Tag,
} from 'lucide-react';
import { ThemeMode } from '../../types/project';

interface ActivityBarProps {
  showSidebar: boolean;
  onToggleSidebar: () => void;
  showMeta: boolean;
  onToggleMeta: () => void;
  metaCount: number;
  isRunning: boolean;
  isExecutable: boolean;
  onRun: () => void;
  onStop: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  distractionFree: boolean;
  onToggleDistractionFree: () => void;
}

export const ActivityBar: React.FC<ActivityBarProps> = ({
  showSidebar,
  onToggleSidebar,
  showMeta,
  onToggleMeta,
  metaCount,
  isRunning,
  isExecutable,
  onRun,
  onStop,
  theme,
  onToggleTheme,
  distractionFree,
  onToggleDistractionFree,
}) => {
  return (
    <nav
      aria-label="Activity Bar"
      className="flex w-11 shrink-0 flex-col items-center justify-between border-r border-neutral-200 bg-[#f3f3f3] py-1.5 dark:border-[#2b2b2b] dark:bg-[#333333]"
    >
      <div className="flex w-full flex-col items-center gap-1">
        {/* Explorer */}
        <button
          type="button"
          onClick={onToggleSidebar}
          title="Explorer (Toggle Files Sidebar)"
          className={`relative flex h-10 w-full items-center justify-center transition-colors ${
            showSidebar
              ? 'text-neutral-900 dark:text-white'
              : 'text-neutral-500 hover:text-neutral-900 dark:text-[#858585] dark:hover:text-white'
          }`}
        >
          {showSidebar && (
            <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-[#007acc]" />
          )}
          <Files className="h-5 w-5 stroke-[1.6]" />
        </button>

        {/* Tags & Description */}
        <button
          type="button"
          onClick={onToggleMeta}
          title="Tags & File Description"
          className={`relative flex h-10 w-full items-center justify-center transition-colors ${
            showMeta
              ? 'text-neutral-900 dark:text-white'
              : 'text-neutral-500 hover:text-neutral-900 dark:text-[#858585] dark:hover:text-white'
          }`}
        >
          {showMeta && (
            <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-[#007acc]" />
          )}
          <Tag className="h-5 w-5 stroke-[1.6]" />
          {metaCount > 0 && (
            <span className="absolute right-1.5 bottom-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#007acc] px-1 text-[9px] font-bold text-white">
              {metaCount}
            </span>
          )}
        </button>

        {/* Run / Stop */}
        <button
          type="button"
          onClick={isRunning ? onStop : onRun}
          disabled={!isRunning && !isExecutable}
          title={isRunning ? 'Stop Execution' : 'Run Code (Cmd/Ctrl + Enter)'}
          className={`relative flex h-10 w-full items-center justify-center transition-colors ${
            isRunning
              ? 'text-rose-500'
              : isExecutable
              ? 'text-emerald-600 hover:text-emerald-500 dark:text-emerald-400'
              : 'cursor-not-allowed text-neutral-400 dark:text-[#5a5a5a]'
          }`}
        >
          {isRunning ? (
            <Square className="h-4.5 w-4.5 fill-current" />
          ) : (
            <Play className="h-5 w-5 stroke-[1.7]" />
          )}
        </button>

        {/* Saved Projects Library */}
        {!distractionFree && (
          <Link
            to="/projects"
            title="Saved Projects Library"
            className="relative flex h-10 w-full items-center justify-center text-neutral-500 transition-colors hover:text-neutral-900 dark:text-[#858585] dark:hover:text-white"
          >
            <FolderKanban className="h-5 w-5 stroke-[1.6]" />
          </Link>
        )}
      </div>

      <div className="flex w-full flex-col items-center gap-1">
        <button
          type="button"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light+' : 'Dark+'} theme`}
          className="flex h-10 w-full items-center justify-center text-neutral-500 transition-colors hover:text-neutral-900 dark:text-[#858585] dark:hover:text-white"
        >
          {theme === 'dark' ? (
            <Sun className="h-4.5 w-4.5 stroke-[1.6]" />
          ) : (
            <Moon className="h-4.5 w-4.5 stroke-[1.6]" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleDistractionFree}
          title={distractionFree ? 'Exit Focus Mode' : 'Focus Mode'}
          className={`flex h-10 w-full items-center justify-center transition-colors ${
            distractionFree
              ? 'text-[#007acc]'
              : 'text-neutral-500 hover:text-neutral-900 dark:text-[#858585] dark:hover:text-white'
          }`}
        >
          {distractionFree ? (
            <Minimize2 className="h-4.5 w-4.5 stroke-[1.6]" />
          ) : (
            <Maximize2 className="h-4.5 w-4.5 stroke-[1.6]" />
          )}
        </button>
      </div>
    </nav>
  );
};
