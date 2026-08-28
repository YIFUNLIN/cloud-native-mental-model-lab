'use client';

import { useMemo, useState } from 'react';
import type { ArchitectureNode, Lesson } from '../../types/lesson';
import { localAnalytics } from '../../lib/analytics';
import { localTutorResponse, type TutorAction } from '../../engine/tutor/local-tutor';

const actions: { id: TutorAction; label: string }[] = [
  { id: 'simple', label: 'Explain simply' },
  { id: 'why', label: 'Why this design?' },
  { id: 'failure', label: 'Failure scenario' },
  { id: 'compare', label: 'Compare' },
  { id: 'quiz', label: 'Quiz me' },
  { id: 'hint', label: 'Give a hint' },
];

export function LocalTutor({ lesson, mastery, selectedNode }: { lesson: Lesson; mastery: number; selectedNode: ArchitectureNode | null }) {
  const [action, setAction] = useState<TutorAction>('simple');
  const response = useMemo(() => localTutorResponse(action, lesson, mastery, selectedNode), [action, lesson, mastery, selectedNode]);

  function choose(next: TutorAction) {
    setAction(next);
    localAnalytics.track(next === 'hint' ? 'hint_requested' : 'tutor_action', { lessonId: lesson.id, action: next });
  }

  return <div className="local-tutor">
    <div className="tutor-toolbar">
      <div><span>LOCAL MENTAL MODEL COACH</span><small>No API · no account · lesson-aware</small></div>
      <span className="tutor-context">CONTEXT: {selectedNode ? selectedNode.type.toUpperCase() : lesson.shortTitle.toUpperCase()}</span>
    </div>
    <div className="tutor-actions">{actions.map((item) => <button className={action === item.id ? 'active' : ''} key={item.id} type="button" onClick={() => choose(item.id)}>{item.label}</button>)}</div>
    <div className="tutor-response" aria-live="polite"><span>{response.eyebrow}</span><h3>{response.title}</h3><p>{response.body}</p>{response.prompt && <blockquote>{response.prompt}</blockquote>}</div>
  </div>;
}
