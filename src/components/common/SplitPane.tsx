import React, { useCallback, useEffect, useRef, useState } from 'react';

interface SplitPaneProps {
  direction: 'horizontal' | 'vertical';
  ratio: number;
  minRatio?: number;
  maxRatio?: number;
  onRatioChange: (ratio: number) => void;
  first: React.ReactNode;
  second: React.ReactNode;
  hideFirst?: boolean;
  hideSecond?: boolean;
}

export const SplitPane: React.FC<SplitPaneProps> = ({
  direction,
  ratio,
  minRatio = 0.15,
  maxRatio = 0.85,
  onRatioChange,
  first,
  second,
  hideFirst = false,
  hideSecond = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const nextRatio =
        direction === 'horizontal'
          ? (e.clientX - rect.left) / rect.width
          : (e.clientY - rect.top) / rect.height;

      const clamped = Math.min(maxRatio, Math.max(minRatio, nextRatio));
      onRatioChange(clamped);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, direction, minRatio, maxRatio, onRatioChange]);

  if (hideFirst && hideSecond) {
    return null;
  }

  if (hideFirst) {
    return <div className="h-full w-full overflow-hidden">{second}</div>;
  }

  if (hideSecond) {
    return <div className="h-full w-full overflow-hidden">{first}</div>;
  }

  const isHorizontal = direction === 'horizontal';
  const firstStyle = isHorizontal
    ? { width: `calc(${ratio * 100}% - 2px)` }
    : { height: `calc(${ratio * 100}% - 2px)` };
  const secondStyle = isHorizontal
    ? { width: `calc(${(1 - ratio) * 100}% - 2px)` }
    : { height: `calc(${(1 - ratio) * 100}% - 2px)` };

  return (
    <div
      ref={containerRef}
      className={`relative flex h-full w-full overflow-hidden ${
        isHorizontal ? 'flex-row' : 'flex-col'
      }`}
    >
      <div style={firstStyle} className="min-h-0 min-w-0 overflow-hidden">
        {first}
      </div>

      <div
        role="separator"
        aria-orientation={isHorizontal ? 'vertical' : 'horizontal'}
        onMouseDown={handleMouseDown}
        onDoubleClick={() => onRatioChange(0.5)}
        title="Drag to resize (double-click to reset)"
        className={`group relative z-10 flex shrink-0 items-center justify-center transition-colors ${
          isHorizontal
            ? 'h-full w-1.5 cursor-col-resize hover:bg-blue-500/70'
            : 'h-1.5 w-full cursor-row-resize hover:bg-blue-500/70'
        } ${
          isDragging
            ? 'bg-blue-500'
            : 'bg-neutral-200 dark:bg-[#21262d]'
        }`}
      >
        <span
          className={`rounded-full bg-neutral-400/70 transition-colors group-hover:bg-white dark:bg-[#484f58] ${
            isHorizontal ? 'h-6 w-0.5' : 'h-0.5 w-6'
          }`}
        />
      </div>

      <div style={secondStyle} className="min-h-0 min-w-0 overflow-hidden">
        {second}
      </div>

      {isDragging && (
        <div
          className={`fixed inset-0 z-50 ${
            isHorizontal ? 'cursor-col-resize' : 'cursor-row-resize'
          }`}
        />
      )}
    </div>
  );
};
