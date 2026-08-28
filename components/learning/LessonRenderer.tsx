'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ArchitectureNode } from '../../types/lesson';
import type { Lesson } from '../../types/lesson';
import { calculateMastery } from '../../engine/mastery/calculate-mastery';
import { useProgress } from '../../store/progress-context';
import { ArchitectureGraph } from '../architecture/ArchitectureGraph';
import { LessonProgress } from './LessonProgress';
import { LocalTutor } from './LocalTutor';
import { PredictionQuestion } from './PredictionQuestion';
import { StateSimulation } from './StateSimulation';

export function LessonRenderer({ lesson, totalLessons }: { lesson: Lesson; totalLessons: number }) {
  const { lessonProgress, record } = useProgress();
  const progress = lessonProgress(lesson.id);
  const [selectedNode, setSelectedNode] = useState<ArchitectureNode | null>(null);
  const mastery = calculateMastery(lesson, progress);

  useEffect(() => { record({ type: 'lesson_started', lessonId: lesson.id }); }, [lesson.id, record]);

  function selectNode(node: ArchitectureNode) {
    setSelectedNode(node);
    record({ type: 'node_explored', lessonId: lesson.id, nodeId: node.id });
  }

  const completeSimulation = useCallback(() => record({ type: 'simulation_completed', lessonId: lesson.id }), [lesson.id, record]);
  const answerQuestion = useCallback((questionId: string, correct: boolean) => record({ type: 'question_answered', lessonId: lesson.id, questionId, correct }), [lesson.id, record]);
  const allAnswered = lesson.questions.every((question) => progress?.questionAnswers[question.id] !== undefined);
  const canComplete = Boolean(progress?.simulationCompleted && allAnswered);
  const prediction = lesson.questions.find((question) => question.kind === 'prediction')!;
  const knowledge = lesson.questions.filter((question) => question.kind === 'knowledge');
  const nextSlug = lesson.nextLessons[0];
  const explored = progress?.exploredNodeIds ?? [];
  const objectiveState = useMemo(() => [explored.length > 0, Boolean(progress?.simulationCompleted), allAnswered], [explored.length, progress?.simulationCompleted, allAnswered]);

  return (
    <div className="lesson-page">
      <header className="lesson-header">
        <div className="lesson-header-row"><Link href="/learn" className="back-link">← Learning path</Link><LessonProgress current={lesson.order} total={totalLessons} mastery={mastery} /></div>
        <span className="lesson-label">CONCEPT {String(lesson.order).padStart(2, '0')} · {lesson.difficulty.toUpperCase()} · {lesson.estimatedMinutes} MIN</span>
        <h1>{lesson.title.split(' → ').map((part, index) => <span key={part}>{index > 0 && <b>→</b>}{part}</span>)}</h1>
        <p className="lesson-core-question">{lesson.coreQuestion}</p>
        <div className="objective-track">{lesson.objectives.map((objective, index) => <div className={objectiveState[index] ? 'done' : ''} key={objective}><span>{objectiveState[index] ? '✓' : index + 1}</span>{objective}</div>)}</div>
      </header>

      <section className="lesson-section mental-model-section">
        <div className="section-number">01</div><div className="lesson-section-heading"><span>MENTAL MODEL</span><h2>Click the system. Build the relationship.</h2><p>Start with the structure. Select any component to inspect what it owns, where it lives, and what changes when it fails.</p></div>
        <div className="graph-workbench">
          <div className="workbench-top"><span>ARCHITECTURE / {lesson.shortTitle.toUpperCase()}</span><span className="live-mark">INTERACTIVE</span></div>
          <ArchitectureGraph nodes={lesson.nodes} edges={lesson.edges} selectedId={selectedNode?.id ?? null} onSelect={selectNode} />
          <aside className={`component-inspector ${selectedNode ? 'visible' : ''}`} aria-live="polite">
            {selectedNode ? <><span>{selectedNode.scope}</span><h3>{selectedNode.type} · {selectedNode.label}</h3><p>{selectedNode.description}</p><small>Selected component</small></> : <><span>EXPLORE</span><h3>Select a component</h3><p>The diagram will explain only the part you choose, so the relationship stays visible.</p><small>{explored.length} / {lesson.nodes.length} inspected</small></>}
          </aside>
        </div>
      </section>

      <section className="lesson-section simulation-section">
        <div className="section-number">02</div><div className="lesson-section-heading"><span>SIMULATION</span><h2>Change the state. Observe the system.</h2><p>{lesson.simulation.instruction}</p></div>
        <div className="simulation-workbench"><div className="workbench-top"><span>STATE LAB / {lesson.simulation.type.replaceAll('-', ' ').toUpperCase()}</span><span className={progress?.simulationCompleted ? 'complete-mark' : 'live-mark'}>{progress?.simulationCompleted ? 'COMPLETED' : 'READY'}</span></div><StateSimulation lesson={lesson} explored={explored} onComplete={completeSimulation} /></div>
      </section>

      <section className="lesson-section challenge-section">
        <div className="section-number">03</div><div className="lesson-section-heading"><span>WHAT HAPPENS IF?</span><h2>Commit to a prediction.</h2><p>Your first answer reveals the mental model you are currently using. The explanation appears only after you choose.</p></div>
        <PredictionQuestion question={prediction} lessonId={lesson.id} onAnswer={answerQuestion} />
      </section>

      <section className="lesson-section knowledge-section">
        <div className="section-number">04</div><div className="lesson-section-heading"><span>KNOWLEDGE CHECK</span><h2>Test the relationship, not the vocabulary.</h2><p>Two short checks make sure the architecture holds in a slightly different situation.</p></div>
        <div className="knowledge-grid">{knowledge.map((question) => <PredictionQuestion compact key={question.id} question={question} lessonId={lesson.id} onAnswer={answerQuestion} />)}</div>
      </section>

      <section className="lesson-section tutor-section">
        <div className="section-number">05</div><div className="lesson-section-heading"><span>MENTAL MODEL COACH</span><h2>Ask from the current system context.</h2><p>This deterministic local coach uses the lesson, selected component, and mastery score. It teaches without sending data to an AI API.</p></div>
        <LocalTutor lesson={lesson} mastery={mastery} selectedNode={selectedNode} />
      </section>

      <section className="takeaway-section">
        <span>KEY MENTAL MODEL</span><blockquote>{lesson.keyTakeaway}</blockquote>
        {lesson.sources?.length ? <div className="lesson-sources"><span>OFFICIAL SOURCES</span>{lesson.sources.map((source) => <a href={source.url} key={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>)}</div> : null}
        <div className="lesson-finish">
          <div><span>{canComplete ? 'MODEL READY' : 'COMPLETE THE LOOP'}</span><p>{canComplete ? 'You explored, changed, predicted, and checked the system.' : 'Finish the simulation and answer all three questions.'}</p></div>
          {progress?.completed && nextSlug ? <Link className="primary-button" href={`/learn/${nextSlug}`}>Next concept <span>→</span></Link> : progress?.completed ? <Link className="primary-button" href="/">Back to dashboard <span>→</span></Link> : <button className="primary-button" type="button" disabled={!canComplete} onClick={() => record({ type: 'lesson_completed', lessonId: lesson.id })}>Complete lesson <span>✓</span></button>}
        </div>
      </section>
    </div>
  );
}
