export type LessonProgress = {
  lessonId: string;
  started: boolean;
  completed: boolean;
  readingPercent?: number;
  lastScrollY?: number;
  exploredNodeIds: string[];
  simulationCompleted: boolean;
  questionAnswers: Record<string, boolean>;
  lastVisitedAt: string | null;
};

export type UserProgress = {
  version: 1;
  lessons: Record<string, LessonProgress>;
};

export type ProgressEvent =
  | { type: 'lesson_started'; lessonId: string }
  | { type: 'node_explored'; lessonId: string; nodeId: string }
  | { type: 'simulation_completed'; lessonId: string }
  | { type: 'question_answered'; lessonId: string; questionId: string; correct: boolean }
  | { type: 'lesson_completed'; lessonId: string }
  | { type: 'lesson_completion_set'; lessonId: string; completed: boolean }
  | { type: 'reading_progressed'; lessonId: string; readingPercent: number; lastScrollY: number };
