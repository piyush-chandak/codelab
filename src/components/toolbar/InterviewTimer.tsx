import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';

const DEFAULT_INTERVIEW_SECONDS = 45 * 60;

type TimerMode = 'countdown' | 'stopwatch';

function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const InterviewTimer: React.FC = () => {
  const [mode, setMode] = useState<TimerMode>('countdown');
  const [seconds, setSeconds] = useState<number>(DEFAULT_INTERVIEW_SECONDS);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSeconds((prev) => {
        if (mode === 'countdown') {
          if (prev <= 1) {
            setIsRunning(false);
            return 0;
          }
          return prev - 1;
        }
        return prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [isRunning, mode]);

  const toggleMode = () => {
    setIsRunning(false);
    setMode((prev) => {
      const next = prev === 'countdown' ? 'stopwatch' : 'countdown';
      setSeconds(next === 'countdown' ? DEFAULT_INTERVIEW_SECONDS : 0);
      return next;
    });
  };

  const reset = () => {
    setIsRunning(false);
    setSeconds(mode === 'countdown' ? DEFAULT_INTERVIEW_SECONDS : 0);
  };

  const isLow = mode === 'countdown' && seconds > 0 && seconds <= 300;
  const isExpired = mode === 'countdown' && seconds === 0;

  return (
    <div
      className={`hidden h-7 items-center gap-1 rounded border px-1.5 text-[11px] sm:flex ${
        isExpired
          ? 'border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400'
          : isLow
          ? 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400'
          : 'border-neutral-200 bg-white text-neutral-700 dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#c9d1d9]'
      }`}
    >
      <button
        type="button"
        onClick={toggleMode}
        title={
          mode === 'countdown'
            ? '45m Interview Countdown (click to switch to Stopwatch)'
            : 'Interview Stopwatch (click to switch to 45m Countdown)'
        }
        className="flex items-center gap-1 rounded px-1 py-0.5 font-mono font-medium hover:bg-neutral-100 dark:hover:bg-[#21262d]"
      >
        <Timer className="h-3 w-3 opacity-75" />
        <span>{formatSeconds(seconds)}</span>
      </button>

      <button
        type="button"
        onClick={() => setIsRunning((r) => !r)}
        title={isRunning ? 'Pause interview timer' : 'Start interview timer'}
        className="rounded p-0.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
      >
        {isRunning ? (
          <Pause className="h-3 w-3" />
        ) : (
          <Play className="h-3 w-3" />
        )}
      </button>

      <button
        type="button"
        onClick={reset}
        title="Reset interview timer"
        className="rounded p-0.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
      >
        <RotateCcw className="h-3 w-3" />
      </button>
    </div>
  );
};
