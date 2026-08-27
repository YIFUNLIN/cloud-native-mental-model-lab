import type { Lesson } from '../../types/lesson';
import type { LessonProgress } from '../../types/progress';

export function calculateMastery(lesson: Lesson, progress?: LessonProgress): number {
  if (!progress) return 0;
  const knowledge = lesson.questions.filter((question) => question.kind === 'knowledge');
  const reasoning = lesson.questions.filter((question) => question.kind === 'prediction');
  const knowledgeCorrect = knowledge.filter((question) => progress.questionAnswers[question.id]).length;
  const reasoningCorrect = reasoning.filter((question) => progress.questionAnswers[question.id]).length;
  const quizPoints = knowledge.length ? (knowledgeCorrect / knowledge.length) * 30 : 0;
  const reasoningPoints = reasoning.length ? (reasoningCorrect / reasoning.length) * 20 : 0;

  return Math.round(
    (progress.completed ? 30 : 0) +
    (progress.simulationCompleted ? 20 : 0) +
    quizPoints +
    reasoningPoints,
  );
}

export function calculateOverallMastery(lessons: Lesson[], progress: Record<string, LessonProgress>): number {
  if (!lessons.length) return 0;
  const total = lessons.reduce((sum, lesson) => sum + calculateMastery(lesson, progress[lesson.id]), 0);
  return Math.round(total / lessons.length);
}
