import type { UserProgress } from '../types/progress';

export interface ProgressRepository {
  getProgress(): UserProgress;
  saveProgress(progress: UserProgress): void;
}

export const emptyProgress = (): UserProgress => ({ version: 1, lessons: {} });
