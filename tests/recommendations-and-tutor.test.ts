import { describe, expect, it } from 'vitest';
import { lessons } from '../content/lessons';
import { recommendLesson, weakestLessons } from '../engine/recommendations/recommend-lessons';
import { localTutorResponse } from '../engine/tutor/local-tutor';
import type { LessonProgress } from '../types/progress';

function item(lessonId: string, completed: boolean, correct = false): LessonProgress {
  const lesson = lessons.find((candidate) => candidate.id === lessonId)!;
  return { lessonId, started: true, completed, exploredNodeIds: [], simulationCompleted: completed, questionAnswers: Object.fromEntries(lesson.questions.map((question) => [question.id, correct])), lastVisitedAt: null };
}

describe('lesson recommendations', () => {
  it('continues an unfinished lesson before unlocking the next one', () => {
    const progress = { [lessons[0].id]: item(lessons[0].id, true, true), [lessons[1].id]: item(lessons[1].id, false) };
    expect(recommendLesson(lessons, progress)?.lesson.id).toBe(lessons[1].id);
    expect(recommendLesson(lessons, progress)?.reason).toBe('continue');
  });

  it('sorts started lessons by weakest mastery', () => {
    const progress = { [lessons[0].id]: item(lessons[0].id, true, true), [lessons[1].id]: item(lessons[1].id, false) };
    expect(weakestLessons(lessons, progress)[0].lesson.id).toBe(lessons[1].id);
  });
});

describe('local tutor', () => {
  it('uses the current selected component in a design explanation', () => {
    const lesson = lessons[4];
    const selected = lesson.nodes.find((node) => node.type === 'EndpointSlice')!;
    const response = localTutorResponse('why', lesson, 52, selected);
    expect(response.title).toContain('EndpointSlice');
    expect(response.body).toContain(selected.description);
  });

  it('gives a progressive hint without exposing the configured answer', () => {
    const lesson = lessons[3];
    const response = localTutorResponse('hint', lesson, 20);
    expect(response.body).not.toContain(lesson.questions[0].answer);
    expect(response.prompt).toBe(lesson.questions[0].hint);
  });
});
