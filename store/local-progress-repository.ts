import type { UserProgress } from '../types/progress';
import { emptyProgress, type ProgressRepository } from './progress-repository';

const STORAGE_KEY = 'mental-model-lab-progress-v1';

function normalizeProgress(progress: UserProgress): UserProgress {
  return {
    version: 1,
    lessons: Object.fromEntries(Object.entries(progress.lessons).map(([lessonId, lesson]) => [lessonId, {
      ...lesson,
      lessonId,
      readingPercent: Math.max(0, Math.min(100, lesson.readingPercent ?? 0)),
      lastScrollY: Math.max(0, lesson.lastScrollY ?? 0),
    }])),
  };
}

export class LocalProgressRepository implements ProgressRepository {
  getProgress(): UserProgress {
    if (typeof window === 'undefined') return emptyProgress();
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return emptyProgress();
      const progress = JSON.parse(saved) as UserProgress;
      return progress.version === 1 && progress.lessons ? normalizeProgress(progress) : emptyProgress();
    } catch {
      return emptyProgress();
    }
  }

  saveProgress(progress: UserProgress): void {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }
}
