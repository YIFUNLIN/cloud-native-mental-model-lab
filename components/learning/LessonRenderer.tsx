'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ArchitectureNode } from '../../types/lesson';
import type { Lesson } from '../../types/lesson';
import { calculateMastery } from '../../engine/mastery/calculate-mastery';
import { useProgress } from '../../store/progress-context';
import { AcademyLessonNav } from './AcademyLessonNav';
import { LessonProgress } from './LessonProgress';
import { LessonBlockRenderer } from './LessonBlockRenderer';
import { BeginnerGuideSection } from './BeginnerGuideSection';
import { useLocale } from '../../store/locale-context';
import { localizeLesson } from '../../content/localize-lesson';
import { useLayoutPreferences } from '../../store/layout-preferences-context';
import { LessonReadingToolbar } from './LessonReadingToolbar';

export function LessonRenderer({ lesson, totalLessons }: { lesson: Lesson; totalLessons: number }) {
  const { locale, t } = useLocale();
  const displayLesson = useMemo(() => localizeLesson(lesson, locale), [lesson, locale]);
  const { lessonProgress, record, hydrated } = useProgress();
  const { lessonNavCollapsed } = useLayoutPreferences();
  const progress = lessonProgress(lesson.id);
  const [selectedNode, setSelectedNode] = useState<ArchitectureNode | null>(null);
  const mastery = calculateMastery(lesson, progress);

  useEffect(() => { if (hydrated) record({ type: 'lesson_started', lessonId: lesson.id }); }, [hydrated, lesson.id, record]);

  function selectNode(node: ArchitectureNode) {
    setSelectedNode(node);
    record({ type: 'node_explored', lessonId: lesson.id, nodeId: node.id });
  }

  const completeSimulation = useCallback(() => record({ type: 'simulation_completed', lessonId: lesson.id }), [lesson.id, record]);
  const answerQuestion = useCallback((questionId: string, correct: boolean) => record({ type: 'question_answered', lessonId: lesson.id, questionId, correct }), [lesson.id, record]);
  const allAnswered = lesson.questions.every((question) => progress?.questionAnswers[question.id] !== undefined);
  const canComplete = Boolean(progress?.simulationCompleted && allAnswered);
  const explored = progress?.exploredNodeIds ?? [];
  const objectiveState = useMemo(() => [explored.length > 0, Boolean(progress?.simulationCompleted), allAnswered], [explored.length, progress?.simulationCompleted, allAnswered]);

  return (
    <div className={`lesson-academy-layout ${lessonNavCollapsed ? 'lesson-nav-hidden' : ''}`}><AcademyLessonNav currentLessonId={lesson.id} /><div className="lesson-page">
      <LessonReadingToolbar lessonId={lesson.id} />
      <header className="lesson-header">
        <div className="lesson-header-row"><span className="back-link">{t('interactiveUnit')}</span><LessonProgress current={lesson.order} total={totalLessons} mastery={mastery} /></div>
        <span className="lesson-label">{t('concept')} {String(lesson.order).padStart(2, '0')} · {lesson.difficulty.toUpperCase()} · {lesson.estimatedMinutes} MIN</span>
        <h1>{displayLesson.title.split(' → ').map((part, index) => <span key={part}>{index > 0 && <b>→</b>}{part}</span>)}</h1>
        <p className="lesson-core-question">{displayLesson.coreQuestion}</p>
        <div className="objective-track">{displayLesson.objectives.map((objective, index) => <div className={objectiveState[index] ? 'done' : ''} key={objective}><span>{objectiveState[index] ? '✓' : index + 1}</span>{objective}</div>)}</div>
      </header>

      <BeginnerGuideSection lesson={lesson} />

      {(lesson.blocks ?? []).map((block) => <LessonBlockRenderer block={block} lesson={displayLesson} progress={progress} selectedNode={selectedNode} explored={explored} mastery={mastery} canComplete={canComplete} onSelectNode={selectNode} onSimulationComplete={completeSimulation} onAnswer={answerQuestion} onLessonComplete={() => record({ type: 'lesson_completed', lessonId: lesson.id })} key={block.id} />)}
    </div></div>
  );
}
