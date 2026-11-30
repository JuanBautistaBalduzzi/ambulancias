import { useEffect, useState } from 'react';
import type { Theme } from '../domain/types';

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    try { return window.localStorage.getItem('ambulancias-theme') === 'light' ? 'light' : 'dark'; }
    catch { return 'dark'; }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { window.localStorage.setItem('ambulancias-theme', theme); } catch { /* El tema funciona sin almacenamiento. */ }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  };

  return { theme, toggleTheme };
}
