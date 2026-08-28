'use client';

import Link from 'next/link';
import type { ArchitectureNode, Lesson, LessonBlock } from '../../types/lesson';
import type { LessonProgress as ProgressState } from '../../types/progress';
import { ArchitectureGraph } from '../architecture/ArchitectureGraph';
import { InteractiveBlock } from './InteractiveBlock';
import { LessonDetailSections } from './LessonDetailSections';
import { LocalTutor } from './LocalTutor';
import { PredictionQuestion } from './PredictionQuestion';

type Props = {
  block: LessonBlock;
  lesson: Lesson;
  progress?: ProgressState;
  selectedNode: ArchitectureNode | null;
  explored: string[];
  mastery: number;
  canComplete: boolean;
  onSelectNode: (node: ArchitectureNode) => void;
  onSimulationComplete: () => void;
  onAnswer: (questionId: string, correct: boolean) => void;
  onLessonComplete: () => void;
};

export function LessonBlockRenderer({ block, lesson, progress, selectedNode, explored, mastery, canComplete, onSelectNode, onSimulationComplete, onAnswer, onLessonComplete }: Props) {
  if (block.type === 'hook') return <section className="lesson-hook-block"><div><span>{block.eyebrow}</span><h2>{block.title}</h2><p>{block.body}</p></div><aside><span>LEARNING LOOP</span><strong>Interact → Predict → Observe → Understand</strong><small>No cluster required. Every state change is simulated locally.</small></aside></section>;

  if (block.type === 'architecture') return <section className="lesson-section mental-model-section"><div className="section-number">01</div><div className="lesson-section-heading"><span>VISUAL MODEL</span><h2>{block.title}</h2><p>{block.instruction}</p></div><div className="graph-workbench"><div className="workbench-top"><span>ARCHITECTURE / {lesson.shortTitle.toUpperCase()}</span><span className="live-mark">INTERACTIVE</span></div><ArchitectureGraph nodes={lesson.nodes} edges={lesson.edges} selectedId={selectedNode?.id ?? null} onSelect={onSelectNode} /><aside className={`component-inspector ${selectedNode ? 'visible' : ''}`} aria-live="polite">{selectedNode ? <><span>{selectedNode.scope}</span><h3>{selectedNode.type} · {selectedNode.label}</h3><p>{selectedNode.description}</p><small>Selected component</small></> : <><span>EXPLORE</span><h3>Select a component</h3><p>The model explains only the component you choose so its relationship remains visible.</p><small>{explored.length} / {lesson.nodes.length} inspected</small></>}</aside></div></section>;

  if (block.type === 'interactive') return <section className="lesson-section simulation-section"><div className="section-number">02</div><div className="lesson-section-heading"><span>NOW YOU TRY</span><h2>{block.title}</h2><p>{block.instruction}</p></div><div className="simulation-workbench"><div className="workbench-top"><span>GUIDED SIMULATION</span><span className={progress?.simulationCompleted ? 'complete-mark' : 'live-mark'}>{progress?.simulationCompleted ? 'COMPLETED' : 'READY'}</span></div><InteractiveBlock interaction={block.interaction} lesson={lesson} onComplete={onSimulationComplete} /></div></section>;

  if (block.type === 'prediction') {
    const question = lesson.questions.find((candidate) => candidate.id === block.questionId);
    if (!question) return null;
    return <section className="lesson-section challenge-section"><div className="section-number">03</div><div className="lesson-section-heading"><span>PREDICT BEFORE REVEAL</span><h2>Commit to what happens next.</h2><p>The explanation appears only after you choose, so your current mental model becomes visible.</p></div><PredictionQuestion question={question} lessonId={lesson.id} onAnswer={onAnswer} /></section>;
  }

  if (block.type === 'knowledge') {
    const questions = block.questionIds.map((id) => lesson.questions.find((question) => question.id === id)).filter((question): question is NonNullable<typeof question> => Boolean(question));
    return <section className="lesson-section knowledge-section"><div className="section-number">04</div><div className="lesson-section-heading"><span>TRANSFER CHECK</span><h2>Use the model in a new situation.</h2><p>These checks test relationships and failure behavior, not vocabulary.</p></div><div className="knowledge-grid">{questions.map((question) => <PredictionQuestion compact key={question.id} question={question} lessonId={lesson.id} onAnswer={onAnswer} />)}</div></section>;
  }

  if (block.type === 'detail') return lesson.detail ? <LessonDetailSections detail={lesson.detail} /> : null;
  if (block.type === 'tutor') return <section className="lesson-section tutor-section"><div className="section-number">{lesson.detail ? '07' : '05'}</div><div className="lesson-section-heading"><span>MENTAL MODEL COACH</span><h2>Ask from the current system context.</h2><p>The local coach uses this lesson, selected component and mastery score without sending data to an external AI API.</p></div><LocalTutor lesson={lesson} mastery={mastery} selectedNode={selectedNode} /></section>;

  const nextSlug = lesson.nextLessons[0];
  return <section className="takeaway-section"><span>KEY MENTAL MODEL</span><blockquote>{lesson.keyTakeaway}</blockquote>{lesson.sources?.length ? <div className="lesson-sources"><span>OFFICIAL SOURCES</span>{lesson.sources.map((source) => <a href={source.url} key={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>)}</div> : null}<div className="lesson-finish"><div><span>{canComplete ? 'MODEL READY' : 'COMPLETE THE LOOP'}</span><p>{canComplete ? 'You manipulated, predicted, observed and checked the system.' : 'Finish the guided simulation and answer all questions.'}</p></div>{progress?.completed && nextSlug ? <Link className="primary-button" href={`/learn/${nextSlug}`}>Next unit <span>→</span></Link> : progress?.completed ? <Link className="primary-button" href="/learn">Choose another unit <span>→</span></Link> : <button className="primary-button" type="button" disabled={!canComplete} onClick={onLessonComplete}>Complete lesson <span>✓</span></button>}</div></section>;
}
