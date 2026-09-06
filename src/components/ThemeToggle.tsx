import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '', showLabel = true }) => {
  const { theme, isDark, toggleTheme } = useTheme();

  return (
    <button
      id="theme-toggle-btn"
      type="button"
      onClick={toggleTheme}
      className={`group relative inline-flex items-center gap-2 border border-[#D8D8D5] dark:border-[#333333] bg-transparent hover:bg-[#E8E8E5] dark:hover:bg-[#1D1D1D] px-3 py-1.5 transition-colors text-[11px] font-mono tracking-wider uppercase text-[#111111] dark:text-[#F5F5F2] cursor-pointer ${className}`}
      title={`Current: ${theme.toUpperCase()} mode. Click to switch to ${isDark ? 'LIGHT' : 'DARK'} mode.`}
      aria-label={`Toggle theme, current is ${theme}`}
    >
      <span className="relative flex items-center justify-center w-3.5 h-3.5">
        {isDark ? (
          <Moon className="w-3.5 h-3.5 text-[#F5F5F2] transition-transform group-hover:-rotate-12" />
        ) : (
          <Sun className="w-3.5 h-3.5 text-[#111111] transition-transform group-hover:rotate-45" />
        )}
      </span>
      {showLabel && (
        <span className="font-mono text-[10px] font-medium tracking-widest">
          {isDark ? 'DARK' : 'LIGHT'}
        </span>
      )}
      <span
        className={`w-1.5 h-1.5 rounded-full transition-colors ${
          isDark ? 'bg-amber-400' : 'bg-emerald-600'
        }`}
      />
    </button>
  );
};
