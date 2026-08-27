export type LessonProgress = {
  lessonId: string;
  started: boolean;
  completed: boolean;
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
  | { type: 'lesson_completed'; lessonId: string };
