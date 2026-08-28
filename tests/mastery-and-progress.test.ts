import { describe, expect, it } from 'vitest';
import { lessons } from '../content/lessons';
import { calculateMastery } from '../engine/mastery/calculate-mastery';
import { applyProgressEvent } from '../store/progress-context';
import { emptyProgress } from '../store/progress-repository';

describe('mastery model', () => {
  it('uses the PRD 30/20/30/20 weighting', () => {
    const lesson = lessons[0];
    const questionAnswers = Object.fromEntries(lesson.questions.map((question) => [question.id, true]));
    expect(calculateMastery(lesson, { lessonId: lesson.id, started: true, completed: true, exploredNodeIds: [], simulationCompleted: true, questionAnswers, lastVisitedAt: null })).toBe(100);
  });
  it('does not award answer points for incorrect reasoning', () => {
    const lesson = lessons[0];
    expect(calculateMastery(lesson, { lessonId: lesson.id, started: true, completed: false, exploredNodeIds: [], simulationCompleted: true, questionAnswers: { 'c01-predict': false }, lastVisitedAt: null })).toBe(20);
  });
});

describe('progress events', () => {
  it('preserves prior state while recording unique explored nodes', () => {
    let progress = applyProgressEvent(emptyProgress(), { type: 'lesson_started', lessonId: 'container-pod-node' }, 'now');
    progress = applyProgressEvent(progress, { type: 'node_explored', lessonId: 'container-pod-node', nodeId: 'pod-web' }, 'later');
    progress = applyProgressEvent(progress, { type: 'node_explored', lessonId: 'container-pod-node', nodeId: 'pod-web' }, 'latest');
    expect(progress.lessons['container-pod-node'].started).toBe(true);
    expect(progress.lessons['container-pod-node'].exploredNodeIds).toEqual(['pod-web']);
    expect(progress.lessons['container-pod-node'].lastVisitedAt).toBe('latest');
  });
});

describe('lesson definitions', () => {
  it('ships the ten PRD lessons with reusable interaction data', () => {
    expect(lessons).toHaveLength(10);
    for (const lesson of lessons) {
      expect(lesson.nodes.length).toBeGreaterThan(2);
      expect(lesson.questions.filter((question) => question.kind === 'prediction')).toHaveLength(1);
      expect(lesson.questions.filter((question) => question.kind === 'knowledge').length).toBeGreaterThanOrEqual(2);
      expect(lesson.simulation.type).toBeTruthy();
      expect(lesson.sources?.length).toBeGreaterThan(0);
      expect(lesson.ckaDomains?.length).toBeGreaterThan(0);
      expect(lesson.keyTakeaway.length).toBeLessThan(220);
    }
  });

  it('forms one valid prerequisite and next-lesson chain', () => {
    const ids = new Set(lessons.map((lesson) => lesson.id));
    for (const lesson of lessons) {
      expect(lesson.prerequisites.every((id) => ids.has(id))).toBe(true);
      expect(lesson.nextLessons.every((id) => ids.has(id))).toBe(true);
    }
    expect(lessons.slice(1).every((lesson, index) => lesson.prerequisites.includes(lessons[index].id))).toBe(true);
  });
});
