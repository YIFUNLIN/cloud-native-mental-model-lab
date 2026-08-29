'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { LessonProgress, ProgressEvent, UserProgress } from '../types/progress';
import { localAnalytics } from '../lib/analytics';
import { LocalProgressRepository } from './local-progress-repository';
import { emptyProgress } from './progress-repository';

const repository = new LocalProgressRepository();

type ProgressContextValue = {
  progress: UserProgress;
  hydrated: boolean;
  record: (event: ProgressEvent) => void;
  reset: () => void;
  lessonProgress: (lessonId: string) => LessonProgress | undefined;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

function freshLessonProgress(lessonId: string): LessonProgress {
  return { lessonId, started: false, completed: false, readingPercent: 0, lastScrollY: 0, exploredNodeIds: [], simulationCompleted: false, questionAnswers: {}, lastVisitedAt: null };
}

export function applyProgressEvent(current: UserProgress, event: ProgressEvent, now = new Date().toISOString()): UserProgress {
  const existing = current.lessons[event.lessonId] ?? freshLessonProgress(event.lessonId);
  let next: LessonProgress = { ...existing, lastVisitedAt: now };

  if (event.type === 'lesson_started') next = { ...next, started: true };
  if (event.type === 'node_explored') next = { ...next, started: true, exploredNodeIds: [...new Set([...next.exploredNodeIds, event.nodeId])] };
  if (event.type === 'simulation_completed') next = { ...next, started: true, simulationCompleted: true };
  if (event.type === 'question_answered') next = { ...next, started: true, questionAnswers: { ...next.questionAnswers, [event.questionId]: event.correct } };
  if (event.type === 'lesson_completed') next = { ...next, started: true, completed: true };
  if (event.type === 'lesson_completion_set') next = { ...next, started: true, completed: event.completed };
  if (event.type === 'reading_progressed') {
    const readingPercent = Math.max(0, Math.min(100, Math.round(event.readingPercent)));
    next = {
      ...next,
      started: true,
      readingPercent: Math.max(next.readingPercent ?? 0, readingPercent),
      lastScrollY: Math.max(0, Math.round(event.lastScrollY)),
    };
  }

  return { ...current, lessons: { ...current.lessons, [event.lessonId]: next } };
}

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(emptyProgress);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => { setProgress(repository.getProgress()); setHydrated(true); }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const record = useCallback((event: ProgressEvent) => {
    setProgress((current) => {
      const next = applyProgressEvent(current, event);
      repository.saveProgress(next);
      const analyticsName = event.type === 'node_explored' ? 'concept_clicked' : event.type === 'lesson_completion_set' ? 'lesson_completion_changed' : event.type;
      localAnalytics.track(analyticsName, { lessonId: event.lessonId });
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    const next = emptyProgress();
    repository.saveProgress(next);
    setProgress(next);
    localAnalytics.track('progress_reset', {});
  }, []);

  const value = useMemo<ProgressContextValue>(() => ({ progress, hydrated, record, reset, lessonProgress: (lessonId) => progress.lessons[lessonId] }), [progress, hydrated, record, reset]);
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used inside ProgressProvider');
  return context;
}
