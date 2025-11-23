// contexts/ThemeContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDark(true);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    if (isDark) {
      root.style.setProperty('--bg-primary', '#1f2937');       // dark slate
      root.style.setProperty('--bg-secondary', '#111827');     // deeper background
      root.style.setProperty('--bg-tertiary', '#1e293b');      // widget background
      root.style.setProperty('--text-primary', '#f9fafb');     // near-white
      root.style.setProperty('--text-secondary', '#9ca3af');   // muted gray
      root.style.setProperty('--text-tertiary', '#6b7280');    // even softer
      root.style.setProperty('--border-color', '#374151');     // subtle border
      root.style.setProperty('--gray-50', '#1e293b');          // input background
      root.style.setProperty('--gray-100', '#374151');         // hover background
      root.style.setProperty('--gray-200', '#4b5563');         // border
      root.style.setProperty('--gray-300', '#6b7280');         // input border
      root.style.setProperty('--gray-400', '#9ca3af');         // icon color
      root.style.setProperty('--gray-600', '#d1d5db');         // icon default
      root.style.setProperty('--gray-700', '#f3f4f6');         // icon hover
      root.style.setProperty('--primary-100', '#1e40af');      // avatar background
      root.style.setProperty('--primary-500', '#3b82f6');      // focus border
      root.style.setProperty('--primary-600', '#60a5fa');      // avatar text
      root.style.setProperty('--shadow-lg', '0 10px 15px -3px rgba(0,0,0,0.3)'); // widget shadow
      localStorage.setItem('theme', 'dark');
    } else {
      root.style.setProperty('--bg-primary', '#ffffff');
      root.style.setProperty('--bg-secondary', '#f8fafc');
      root.style.setProperty('--bg-tertiary', '#f1f5f9');
      root.style.setProperty('--text-primary', '#1a1a1a');
      root.style.setProperty('--text-secondary', '#64748b');
      root.style.setProperty('--text-tertiary', '#94a3b8');
      root.style.setProperty('--border-color', '#e2e8f0');
      root.style.setProperty('--gray-50', '#f9fafb');
      root.style.setProperty('--gray-100', '#f1f5f9');
      root.style.setProperty('--gray-200', '#e2e8f0');
      root.style.setProperty('--gray-300', '#cbd5e1');
      root.style.setProperty('--gray-400', '#94a3b8');
      root.style.setProperty('--gray-600', '#475569');
      root.style.setProperty('--gray-700', '#334155');
      root.style.setProperty('--primary-100', '#dbeafe');
      root.style.setProperty('--primary-500', '#3b82f6');
      root.style.setProperty('--primary-600', '#2563eb');
      root.style.setProperty('--shadow-lg', '0 10px 15px -3px rgba(0,0,0,0.1)');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
