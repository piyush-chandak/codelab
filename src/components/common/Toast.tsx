import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
  warning: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_STYLES: Record<
  ToastType,
  { border: string; iconBg: string; icon: React.ReactNode }
> = {
  success: {
    border: 'border-emerald-500/30 bg-white/95 dark:bg-[#131a26]/95',
    iconBg: 'bg-emerald-500/15 text-emerald-500',
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  error: {
    border: 'border-rose-500/30 bg-white/95 dark:bg-[#131a26]/95',
    iconBg: 'bg-rose-500/15 text-rose-500',
    icon: <AlertCircle className="h-4 w-4" />,
  },
  warning: {
    border: 'border-amber-500/30 bg-white/95 dark:bg-[#131a26]/95',
    iconBg: 'bg-amber-500/15 text-amber-500',
    icon: <AlertTriangle className="h-4 w-4" />,
  },
  info: {
    border: 'border-indigo-500/30 bg-white/95 dark:bg-[#131a26]/95',
    iconBg: 'bg-indigo-500/15 text-indigo-400',
    icon: <Info className="h-4 w-4" />,
  },
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-4), { id, type, message }]);
      window.setTimeout(() => {
        dismiss(id);
      }, 2800);
    },
    [dismiss],
  );

  const value: ToastContextValue = {
    showToast,
    success: useCallback((msg: string) => showToast(msg, 'success'), [showToast]),
    error: useCallback((msg: string) => showToast(msg, 'error'), [showToast]),
    info: useCallback((msg: string) => showToast(msg, 'info'), [showToast]),
    warning: useCallback((msg: string) => showToast(msg, 'warning'), [showToast]),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-8 z-50 flex flex-col gap-2"
      >
        {toasts.map((toast) => {
          const style = TOAST_STYLES[toast.type];
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex min-w-[240px] max-w-sm items-center gap-2.5 rounded-lg border px-3 py-2 text-xs font-medium text-neutral-800 shadow-lg backdrop-blur-md transition-all dark:text-slate-100 ${style.border}`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${style.iconBg}`}
              >
                {style.icon}
              </span>
              <span className="flex-1 leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="rounded p-0.5 text-neutral-400 transition-colors hover:bg-neutral-200/60 hover:text-neutral-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
