'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  mounted: boolean;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Deterministic initial state for SSR and first client hydration pass
  const [theme] = useState<Theme>('light');
  const [mounted, setMounted] = useState(false);

  const applyLightTheme = () => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.remove('dark');
    root.classList.add('light');
    root.setAttribute('data-theme', 'light');
    root.style.colorScheme = 'light';
    try {
      localStorage.removeItem('portfolio-theme');
      localStorage.removeItem('theme-mode');
    } catch {
      // ignore localStorage errors
    }
  };

  useEffect(() => {
    setMounted(true);
    applyLightTheme();
  }, []);

  const toggleTheme = () => {
    applyLightTheme();
  };

  const setTheme = () => {
    applyLightTheme();
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: false,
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

