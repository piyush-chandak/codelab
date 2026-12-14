import { useCallback, useEffect, useState } from 'react';
import { ThemeMode } from '../types/project';
import { storageService } from '../services/storageService';

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => storageService.loadTheme());

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    storageService.saveTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, setTheme, toggleTheme };
}
