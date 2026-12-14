import React, { useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
  Zap,
} from 'lucide-react';
import { PreviewViewport } from '../../types/project';

interface PreviewPanelProps {
  srcDoc: string;
  runKey: number;
  viewport: PreviewViewport;
  onViewportChange: (vp: PreviewViewport) => void;
  autoRun: boolean;
  onToggleAutoRun: () => void;
  onRefresh: () => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
  hasRunOnce: boolean;
}

const VIEWPORT_WIDTHS: Record<PreviewViewport, string> = {
  desktop: '100%',
  tablet: '768px',
  mobile: '375px',
};

export const PreviewPanel: React.FC<PreviewPanelProps> = ({
  srcDoc,
  runKey,
  viewport,
  onViewportChange,
  autoRun,
  onToggleAutoRun,
  onRefresh,
  isExpanded,
  onToggleExpand,
  hasRunOnce,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="flex h-full w-full flex-col bg-neutral-50 dark:bg-[#0d1117]"
    >
      {/* Compact Preview Header */}
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-neutral-200 bg-neutral-100 px-2.5 text-xs dark:border-[#21262d] dark:bg-[#161b22]">
        <div className="flex items-center gap-2">
          <span className="font-medium text-neutral-700 dark:text-[#c9d1d9]">
            Preview
          </span>
          {viewport !== 'desktop' && (
            <span className="rounded bg-neutral-200 px-1.5 py-0.5 font-mono text-[10px] text-neutral-600 dark:bg-[#21262d] dark:text-[#8b949e]">
              {VIEWPORT_WIDTHS[viewport]}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {/* Responsive viewport switcher */}
          <div className="mr-1 flex items-center rounded border border-neutral-200 bg-white p-0.5 dark:border-[#30363d] dark:bg-[#0d1117]">
            <button
              type="button"
              onClick={() => onViewportChange('desktop')}
              title="Desktop (100%)"
              className={`rounded p-0.5 transition-colors ${
                viewport === 'desktop'
                  ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                  : 'text-neutral-500 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:text-[#e6edf3]'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onViewportChange('tablet')}
              title="Tablet (768px)"
              className={`rounded p-0.5 transition-colors ${
                viewport === 'tablet'
                  ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                  : 'text-neutral-500 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:text-[#e6edf3]'
              }`}
            >
              <Tablet className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onViewportChange('mobile')}
              title="Mobile (375px)"
              className={`rounded p-0.5 transition-colors ${
                viewport === 'mobile'
                  ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                  : 'text-neutral-500 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:text-[#e6edf3]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleAutoRun}
            title="Toggle Live Auto-Run on edit"
            className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
              autoRun
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'text-neutral-500 hover:bg-neutral-200 dark:text-[#8b949e] dark:hover:bg-[#21262d]'
            }`}
          >
            <Zap className="h-3 w-3" />
            Live
          </button>

          <button
            type="button"
            onClick={onRefresh}
            title="Refresh preview"
            className="rounded p-1 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleExpand}
            title={isExpanded ? 'Restore layout' : 'Expand preview'}
            className="rounded p-1 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
          >
            {isExpanded ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            title="Fullscreen preview"
            className="rounded px-1.5 py-0.5 text-[11px] text-neutral-500 hover:bg-neutral-200 hover:text-neutral-800 dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
          >
            {isFullscreen ? 'Exit' : 'Full'}
          </button>
        </div>
      </div>

      {/* Sandboxed Iframe Container */}
      <div className="relative flex flex-1 items-start justify-center overflow-auto bg-neutral-200/70 dark:bg-[#090c10]">
        {!hasRunOnce ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-xs text-neutral-500 dark:text-[#8b949e]">
            <span>Click Run (or press Cmd/Ctrl + Enter) to render preview</span>
          </div>
        ) : (
          <div
            style={{ width: VIEWPORT_WIDTHS[viewport] }}
            className={`h-full bg-white transition-[width] duration-150 ${
              viewport !== 'desktop'
                ? 'my-2 h-[calc(100%-16px)] rounded border border-neutral-300 shadow-lg dark:border-[#30363d]'
                : ''
            }`}
          >
            <iframe
              key={runKey}
              title="Sandboxed Preview"
              sandbox="allow-scripts allow-modals"
              srcDoc={srcDoc}
              className="h-full w-full border-0 bg-white"
            />
          </div>
        )}
      </div>
    </div>
  );
};
