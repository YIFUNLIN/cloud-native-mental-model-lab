import { describe, expect, it } from 'vitest';
import { lessons } from '../content/lessons';
import { calculateMastery } from '../engine/mastery/calculate-mastery';
import { applyProgressEvent } from '../store/progress-context';
import { emptyProgress } from '../store/progress-repository';
import { LocalProgressRepository } from '../store/local-progress-repository';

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

  it('keeps the furthest reading percentage while saving the latest scroll position', () => {
    let progress = applyProgressEvent(emptyProgress(), { type: 'reading_progressed', lessonId: 'container-pod-node', readingPercent: 43.4, lastScrollY: 840 }, 'first');
    progress = applyProgressEvent(progress, { type: 'reading_progressed', lessonId: 'container-pod-node', readingPercent: 18, lastScrollY: 220 }, 'second');
    expect(progress.lessons['container-pod-node'].readingPercent).toBe(43);
    expect(progress.lessons['container-pod-node'].lastScrollY).toBe(220);
  });

  it('lets a learner manually mark a unit complete and undo the mark without deleting work', () => {
    let progress = applyProgressEvent(emptyProgress(), { type: 'node_explored', lessonId: 'container-pod-node', nodeId: 'pod-web' }, 'first');
    progress = applyProgressEvent(progress, { type: 'lesson_completion_set', lessonId: 'container-pod-node', completed: true }, 'second');
    progress = applyProgressEvent(progress, { type: 'lesson_completion_set', lessonId: 'container-pod-node', completed: false }, 'third');
    expect(progress.lessons['container-pod-node'].completed).toBe(false);
    expect(progress.lessons['container-pod-node'].exploredNodeIds).toEqual(['pod-web']);
  });

  it('upgrades older local progress with reading defaults instead of discarding it', () => {
    window.localStorage.setItem('mental-model-lab-progress-v1', JSON.stringify({ version: 1, lessons: { old: { lessonId: 'old', started: true, completed: true, exploredNodeIds: ['pod'], simulationCompleted: true, questionAnswers: {}, lastVisitedAt: 'then' } } }));
    const saved = new LocalProgressRepository().getProgress();
    expect(saved.lessons.old.completed).toBe(true);
    expect(saved.lessons.old.readingPercent).toBe(0);
    expect(saved.lessons.old.lastScrollY).toBe(0);
  });
});

describe('lesson definitions', () => {
  it('ships an expanded academy with block-driven interactive lessons', () => {
    expect(lessons.length).toBeGreaterThanOrEqual(26);
    for (const lesson of lessons) {
      expect(lesson.nodes.length).toBeGreaterThan(2);
      expect(lesson.questions.filter((question) => question.kind === 'prediction')).toHaveLength(1);
      expect(lesson.questions.filter((question) => question.kind === 'knowledge').length).toBeGreaterThanOrEqual(2);
      expect(lesson.simulation.type).toBeTruthy();
      expect(lesson.sources?.length).toBeGreaterThan(0);
      if (lesson.track !== 'devops') expect(lesson.ckaDomains?.length).toBeGreaterThan(0);
      expect(lesson.keyTakeaway.length).toBeLessThan(220);
      expect(lesson.blocks?.some((block) => block.type === 'interactive')).toBe(true);
      expect(lesson.blocks?.some((block) => block.type === 'prediction')).toBe(true);
      expect(lesson.detail?.deepDives.length).toBeGreaterThanOrEqual(3);
      expect(lesson.detail?.commands.length).toBeGreaterThanOrEqual(3);
      expect(lesson.detail?.practiceTasks.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('keeps every recommended prerequisite and next lesson valid without requiring a linear lock', () => {
    const ids = new Set(lessons.map((lesson) => lesson.id));
    for (const lesson of lessons) {
      expect(lesson.prerequisites.every((id) => ids.has(id))).toBe(true);
      expect(lesson.nextLessons.every((id) => ids.has(id))).toBe(true);
    }
    expect(new Set(lessons.map((lesson) => lesson.track)).size).toBeGreaterThan(3);
  });
});
