'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

type Theme = 'light' | 'dark';

const ADMIN_THEME_KEY = 'admin-theme';

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  mounted: boolean;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function applyDocumentTheme(nextTheme: Theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (nextTheme === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
    root.setAttribute('data-theme', 'dark');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.classList.add('light');
    root.setAttribute('data-theme', 'light');
    root.style.colorScheme = 'light';
  }
}

function readStoredAdminTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    return localStorage.getItem(ADMIN_THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const isAdminRoute = pathname === '/admin' || (pathname?.startsWith('/admin/') ?? false);

  // Deterministic initial state for SSR and first client hydration pass
  const [adminTheme, setAdminTheme] = useState<Theme>('light');
  const [mounted, setMounted] = useState(false);

  // One-time mount: load saved admin theme preference and clear legacy global keys
  useEffect(() => {
    try {
      localStorage.removeItem('portfolio-theme');
      localStorage.removeItem('theme-mode');
    } catch {
      // ignore localStorage errors
    }
    const stored = readStoredAdminTheme();
    setAdminTheme(stored);
    setMounted(true);
    applyDocumentTheme(isAdminRoute ? stored : 'light');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync document theme whenever navigating between /admin and the public website
  useEffect(() => {
    if (!mounted) return;
    applyDocumentTheme(isAdminRoute ? adminTheme : 'light');
  }, [isAdminRoute, adminTheme, mounted]);

  const setTheme = useCallback(
    (nextTheme: Theme) => {
      if (!isAdminRoute) {
        applyDocumentTheme('light');
        return;
      }
      setAdminTheme(nextTheme);
      applyDocumentTheme(nextTheme);
      try {
        localStorage.setItem(ADMIN_THEME_KEY, nextTheme);
      } catch {
        // ignore localStorage errors
      }
    },
    [isAdminRoute]
  );

  const toggleTheme = useCallback(() => {
    if (!isAdminRoute) {
      applyDocumentTheme('light');
      return;
    }
    const nextTheme: Theme = adminTheme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  }, [adminTheme, isAdminRoute, setTheme]);

  const activeTheme: Theme = isAdminRoute ? adminTheme : 'light';

  return (
    <ThemeContext.Provider
      value={{
        theme: activeTheme,
        isDark: activeTheme === 'dark',
        mounted,
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
