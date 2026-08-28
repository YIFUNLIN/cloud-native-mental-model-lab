import type { Lesson } from '../../types/lesson';
import type { LessonProgress } from '../../types/progress';
import { calculateMastery } from '../mastery/calculate-mastery';

export type LessonRecommendation = {
  lesson: Lesson;
  mastery: number;
  reason: 'continue' | 'next' | 'review';
};

export function recommendLesson(lessons: Lesson[], progress: Record<string, LessonProgress>): LessonRecommendation | null {
  const inProgress = lessons.find((lesson) => progress[lesson.id]?.started && !progress[lesson.id]?.completed);
  if (inProgress) return { lesson: inProgress, mastery: calculateMastery(inProgress, progress[inProgress.id]), reason: 'continue' };

  const next = lessons.find((lesson) => {
    if (progress[lesson.id]?.completed) return false;
    return lesson.prerequisites.every((id) => progress[id]?.completed);
  });
  if (next) return { lesson: next, mastery: calculateMastery(next, progress[next.id]), reason: 'next' };

  const review = lessons
    .filter((lesson) => progress[lesson.id]?.started)
    .map((lesson) => ({ lesson, mastery: calculateMastery(lesson, progress[lesson.id]), reason: 'review' as const }))
    .sort((a, b) => a.mastery - b.mastery)[0];
  return review ?? null;
}

export function weakestLessons(lessons: Lesson[], progress: Record<string, LessonProgress>, limit = 3): LessonRecommendation[] {
  return lessons
    .filter((lesson) => progress[lesson.id]?.started)
    .map((lesson) => ({ lesson, mastery: calculateMastery(lesson, progress[lesson.id]), reason: 'review' as const }))
    .sort((a, b) => a.mastery - b.mastery || a.lesson.order - b.lesson.order)
    .slice(0, limit);
}
