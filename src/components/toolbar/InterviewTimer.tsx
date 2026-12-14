import React, { useEffect, useRef, useState } from 'react';
import { Clock, Pause, Play, RotateCcw, SlidersHorizontal, Timer } from 'lucide-react';
import { useToast } from '../common/Toast';

const DEFAULT_INTERVIEW_SECONDS = 45 * 60;
const TIMER_STORAGE_KEY = 'codelab.timerSeconds.v1';
const PRESET_MINUTES = [5, 10, 15, 25, 30, 45, 60, 90];

function loadSavedTimerSeconds(): number {
  try {
    const raw = window.localStorage.getItem(TIMER_STORAGE_KEY);
    if (!raw) return DEFAULT_INTERVIEW_SECONDS;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_INTERVIEW_SECONDS;
  } catch {
    return DEFAULT_INTERVIEW_SECONDS;
  }
}

function saveTimerSeconds(seconds: number): void {
  try {
    window.localStorage.setItem(TIMER_STORAGE_KEY, String(seconds));
  } catch {
    // Ignore storage errors
  }
}

type TimerMode = 'countdown' | 'stopwatch';

function formatSeconds(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const InterviewTimer: React.FC = () => {
  const toast = useToast();
  const [mode, setMode] = useState<TimerMode>('countdown');
  const [configuredSeconds, setConfiguredSeconds] = useState<number>(() =>
    loadSavedTimerSeconds(),
  );
  const [seconds, setSeconds] = useState<number>(() => loadSavedTimerSeconds());
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [showConfig, setShowConfig] = useState<boolean>(false);

  const [draftMinutes, setDraftMinutes] = useState<string>('45');
  const [draftSeconds, setDraftSeconds] = useState<string>('0');

  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSeconds((prev) => {
        if (mode === 'countdown') {
          if (prev <= 1) {
            setIsRunning(false);
            toast.warning('Interview timer finished!');
            return 0;
          }
          return prev - 1;
        }
        return prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [isRunning, mode, toast]);

  useEffect(() => {
    if (!showConfig) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setShowConfig(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [showConfig]);

  const openConfig = () => {
    const mins = Math.floor(configuredSeconds / 60);
    const secs = configuredSeconds % 60;
    setDraftMinutes(String(mins));
    setDraftSeconds(String(secs));
    setShowConfig((s) => !s);
  };

  const applyCustomTime = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(0, Number.parseInt(draftMinutes.trim() || '0', 10) || 0);
    const secs = Math.max(0, Number.parseInt(draftSeconds.trim() || '0', 10) || 0);
    const total = Math.min(999 * 60 + 59, mins * 60 + secs);
    if (total <= 0) {
      toast.error('Please enter a duration greater than 0 seconds.');
      return;
    }
    setIsRunning(false);
    setMode('countdown');
    setConfiguredSeconds(total);
    saveTimerSeconds(total);
    setSeconds(total);
    setShowConfig(false);
    toast.info(`Timer set to ${formatSeconds(total)}`);
  };

  const applyPreset = (minutes: number) => {
    const total = minutes * 60;
    setIsRunning(false);
    setMode('countdown');
    setConfiguredSeconds(total);
    saveTimerSeconds(total);
    setSeconds(total);
    setDraftMinutes(String(minutes));
    setDraftSeconds('0');
    setShowConfig(false);
    toast.info(`Default timer set to ${minutes}m`);
  };

  const switchMode = (nextMode: TimerMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSeconds(nextMode === 'countdown' ? configuredSeconds : 0);
  };

  const reset = () => {
    setIsRunning(false);
    setSeconds(mode === 'countdown' ? configuredSeconds : 0);
  };

  const isLow = mode === 'countdown' && seconds > 0 && seconds <= 300;
  const isExpired = mode === 'countdown' && seconds === 0;

  return (
    <div ref={containerRef} className="relative flex">
      <div
        className={`flex h-7 items-center gap-1 rounded-md border px-1.5 text-[11px] transition-colors ${
          isExpired
            ? 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400'
            : isLow
            ? 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400'
            : 'border-neutral-200 bg-white text-neutral-700 dark:border-slate-700/80 dark:bg-[#0b0f17] dark:text-slate-200'
        }`}
      >
        <button
          type="button"
          onClick={openConfig}
          title="Click to configure timer duration or mode"
          className="flex items-center gap-1 rounded px-1 py-0.5 font-mono font-medium hover:bg-neutral-100 dark:hover:bg-slate-800"
        >
          <Timer className="h-3 w-3 text-indigo-500 dark:text-indigo-400" />
          <span>{formatSeconds(seconds)}</span>
          <SlidersHorizontal className="h-2.5 w-2.5 opacity-60" />
        </button>

        <button
          type="button"
          onClick={() => setIsRunning((r) => !r)}
          title={isRunning ? 'Pause timer' : 'Start timer'}
          className="rounded p-0.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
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
          title="Reset timer"
          className="rounded p-0.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <RotateCcw className="h-3 w-3" />
        </button>
      </div>

      {showConfig && (
        <div className="absolute top-9 right-0 z-50 w-64 rounded-lg border border-neutral-200 bg-white p-3 text-xs shadow-xl dark:border-slate-700 dark:bg-[#131a26]">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-semibold text-neutral-800 dark:text-slate-100">
              <Clock className="h-3.5 w-3.5 text-indigo-500" />
              Timer Settings
            </span>
            <div className="flex rounded-md border border-neutral-200 p-0.5 text-[10px] dark:border-slate-700">
              <button
                type="button"
                onClick={() => switchMode('countdown')}
                className={`rounded px-1.5 py-0.5 font-medium ${
                  mode === 'countdown'
                    ? 'bg-indigo-600 text-white'
                    : 'text-neutral-500 dark:text-slate-400'
                }`}
              >
                Countdown
              </button>
              <button
                type="button"
                onClick={() => switchMode('stopwatch')}
                className={`rounded px-1.5 py-0.5 font-medium ${
                  mode === 'stopwatch'
                    ? 'bg-indigo-600 text-white'
                    : 'text-neutral-500 dark:text-slate-400'
                }`}
              >
                Stopwatch
              </button>
            </div>
          </div>

          <div className="mb-2.5">
            <div className="mb-1 text-[10px] font-medium uppercase tracking-wider text-neutral-400 dark:text-slate-400">
              Quick Presets
            </div>
            <div className="grid grid-cols-4 gap-1">
              {PRESET_MINUTES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => applyPreset(m)}
                  className="rounded border border-neutral-200 py-1 text-[11px] font-medium text-neutral-700 transition-colors hover:border-indigo-500/50 hover:bg-indigo-500/10 hover:text-indigo-500 dark:border-slate-700 dark:text-slate-300"
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={applyCustomTime}>
            <div className="mb-1 text-[10px] font-medium uppercase tracking-wider text-neutral-400 dark:text-slate-400">
              Custom Duration
            </div>
            <div className="flex items-center gap-1.5">
              <label className="flex flex-1 items-center gap-1 rounded border border-neutral-200 bg-neutral-50 px-2 py-1 dark:border-slate-700 dark:bg-[#0b0f17]">
                <input
                  type="text"
                  inputMode="numeric"
                  value={draftMinutes}
                  onChange={(e) => setDraftMinutes(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full bg-transparent font-mono text-xs outline-none dark:text-slate-100"
                  aria-label="Minutes"
                />
                <span className="text-[10px] text-neutral-400">min</span>
              </label>
              <label className="flex flex-1 items-center gap-1 rounded border border-neutral-200 bg-neutral-50 px-2 py-1 dark:border-slate-700 dark:bg-[#0b0f17]">
                <input
                  type="text"
                  inputMode="numeric"
                  value={draftSeconds}
                  onChange={(e) => setDraftSeconds(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full bg-transparent font-mono text-xs outline-none dark:text-slate-100"
                  aria-label="Seconds"
                />
                <span className="text-[10px] text-neutral-400">sec</span>
              </label>
              <button
                type="submit"
                className="rounded bg-indigo-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-indigo-500"
              >
                Set
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
