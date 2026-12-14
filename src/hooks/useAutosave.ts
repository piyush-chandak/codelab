import { useEffect, useRef, useState } from 'react';
import { Project, SaveStatus } from '../types/project';

interface UseAutosaveOptions {
  project: Project;
  isDirty: boolean;
  onSave: (project: Project) => boolean;
  delayMs?: number;
}

export function useAutosave({
  project,
  isDirty,
  onSave,
  delayMs = 900,
}: UseAutosaveOptions) {
  const [status, setStatus] = useState<SaveStatus>('saved');
  const timerRef = useRef<number | null>(null);
  const latestProjectRef = useRef(project);
  latestProjectRef.current = project;

  useEffect(() => {
    if (!isDirty) {
      setStatus('saved');
      return;
    }

    setStatus('saving');
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      const ok = onSave(latestProjectRef.current);
      setStatus(ok ? 'saved' : 'error');
    }, delayMs);

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [project, isDirty, onSave, delayMs]);

  const saveNow = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    const ok = onSave(latestProjectRef.current);
    setStatus(ok ? 'saved' : 'error');
    return ok;
  };

  return { status, setStatus, saveNow };
}
