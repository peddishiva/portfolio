'use client';

import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '', showLabel = true }) => {
  const { theme, isDark, mounted, toggleTheme } = useTheme();

  const currentThemeLabel = mounted ? theme.toUpperCase() : 'LIGHT';
  const nextThemeLabel = mounted && isDark ? 'LIGHT' : 'DARK';

  return (
    <button
      id="theme-toggle-btn"
      type="button"
      onClick={toggleTheme}
      suppressHydrationWarning
      className={`group relative inline-flex items-center gap-2 border border-[#D8D8D5] dark:border-[#333333] bg-transparent hover:bg-[#E8E8E5] dark:hover:bg-[#1D1D1D] px-3 py-1.5 transition-colors text-[11px] font-mono tracking-wider uppercase text-[#111111] dark:text-[#F5F5F2] cursor-pointer ${className}`}
      title={`Current: ${currentThemeLabel} mode. Click to switch to ${nextThemeLabel} mode.`}
      aria-label={`Toggle theme, current is ${mounted ? theme : 'light'}`}
    >
      <span className="relative flex items-center justify-center w-3.5 h-3.5">
        <Moon className="hidden dark:block w-3.5 h-3.5 text-[#F5F5F2] transition-transform group-hover:-rotate-12" />
        <Sun className="block dark:hidden w-3.5 h-3.5 text-[#111111] transition-transform group-hover:rotate-45" />
      </span>
      {showLabel && (
        <span className="font-mono text-[10px] font-medium tracking-widest">
          <span className="hidden dark:inline">DARK</span>
          <span className="inline dark:hidden">LIGHT</span>
        </span>
      )}
      <span className="w-1.5 h-1.5 rounded-full transition-colors bg-emerald-600 dark:bg-amber-400" />
    </button>
  );
};

