import { useCallback, useEffect, useState } from 'react';
import { LanguageMode, Project } from '../types/project';
import { storageService } from '../services/storageService';
import { createNewProject } from '../utils/languages';

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>(() => storageService.loadProjects());
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    storageService.loadProjectsAsync().then((idbProjects) => {
      if (active && idbProjects.length > 0) {
        setProjects(idbProjects);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const refreshProjects = useCallback(() => {
    storageService.loadProjectsAsync().then(setProjects);
  }, []);

  const saveProject = useCallback((project: Project): boolean => {
    const updated: Project = {
      ...project,
      updatedAt: new Date().toISOString(),
    };
    storageService.setLastProjectId(updated.id);
    storageService.upsertProject(updated);

    // Optimistic state update + async IndexedDB persistence
    setProjects((prev) => {
      const idx = prev.findIndex((p) => p.id === updated.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updated;
        return next;
      }
      return [updated, ...prev];
    });

    storageService.upsertProjectAsync(updated).then((res) => {
      if (!res.ok) {
        setStorageError(res.error ?? 'Failed to save project.');
      } else {
        setStorageError(null);
      }
    });
    return true;
  }, []);

  const createProject = useCallback(
    (language: LanguageMode = 'javascript', name?: string): Project => {
      const project = createNewProject(language, name);
      storageService.setLastProjectId(project.id);
      storageService.upsertProject(project);
      setProjects((prev) => [project, ...prev]);
      storageService.upsertProjectAsync(project).then((res) => {
        if (!res.ok) {
          setStorageError(res.error ?? 'Failed to create project.');
        } else {
          setStorageError(null);
        }
      });
      return project;
    },
    [],
  );

  const duplicateProject = useCallback(
    (id: string): Project | null => {
      const existing = projects.find((p) => p.id === id);
      if (!existing) return null;
      const now = new Date().toISOString();
      const copy: Project = {
        ...existing,
        id:
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `proj_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        name: `${existing.name} (Copy)`,
        createdAt: now,
        updatedAt: now,
      };
      setProjects((prev) => [copy, ...prev]);
      storageService.upsertProjectAsync(copy).then((res) => {
        if (!res.ok) {
          setStorageError(res.error ?? 'Failed to duplicate project.');
        } else {
          setStorageError(null);
        }
      });
      return copy;
    },
    [projects],
  );

  const renameProject = useCallback(
    (id: string, newName: string): void => {
      const trimmed = newName.trim();
      if (!trimmed) return;
      const existing = projects.find((p) => p.id === id);
      if (!existing) return;
      const updated: Project = {
        ...existing,
        name: trimmed,
        updatedAt: new Date().toISOString(),
      };
      setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
      storageService.upsertProjectAsync(updated).then((res) => {
        if (!res.ok) {
          setStorageError(res.error ?? 'Failed to rename project.');
        } else {
          setStorageError(null);
        }
      });
    },
    [projects],
  );

  const toggleFavorite = useCallback(
    (id: string): void => {
      const existing = projects.find((p) => p.id === id);
      if (!existing) return;
      const updated: Project = {
        ...existing,
        isFavorite: !existing.isFavorite,
      };
      setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
      storageService.upsertProjectAsync(updated);
    },
    [projects],
  );

  const deleteProject = useCallback((id: string): void => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    storageService.deleteProjectAsync(id).then((res) => {
      if (!res.ok) {
        setStorageError(res.error ?? 'Failed to delete project.');
      } else {
        setStorageError(null);
      }
    });
  }, []);

  return {
    projects,
    storageError,
    clearStorageError: () => setStorageError(null),
    refreshProjects,
    saveProject,
    createProject,
    duplicateProject,
    renameProject,
    toggleFavorite,
    deleteProject,
  };
}
