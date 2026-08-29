'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

type LayoutPreferences = {
  sidebarCollapsed: boolean;
  lessonNavCollapsed: boolean;
};

type LayoutPreferencesContextValue = LayoutPreferences & {
  toggleSidebar: () => void;
  toggleLessonNav: () => void;
};

const STORAGE_KEY = 'mental-model-lab-layout-v1';
const defaults: LayoutPreferences = { sidebarCollapsed: false, lessonNavCollapsed: false };
const LayoutPreferencesContext = createContext<LayoutPreferencesContextValue | null>(null);

export function LayoutPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<LayoutPreferences>(defaults);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (!saved) return;
        const parsed = JSON.parse(saved) as Partial<LayoutPreferences>;
        setPreferences({ sidebarCollapsed: Boolean(parsed.sidebarCollapsed), lessonNavCollapsed: Boolean(parsed.lessonNavCollapsed) });
      } catch {
        setPreferences(defaults);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const update = useCallback((key: keyof LayoutPreferences) => {
    setPreferences((current) => {
      const next = { ...current, [key]: !current[key] };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo<LayoutPreferencesContextValue>(() => ({
    ...preferences,
    toggleSidebar: () => update('sidebarCollapsed'),
    toggleLessonNav: () => update('lessonNavCollapsed'),
  }), [preferences, update]);

  return <LayoutPreferencesContext.Provider value={value}>{children}</LayoutPreferencesContext.Provider>;
}

export function useLayoutPreferences() {
  const context = useContext(LayoutPreferencesContext);
  if (!context) throw new Error('useLayoutPreferences must be used inside LayoutPreferencesProvider');
  return context;
}
