'use client';

import { useState } from 'react';
import type { Question } from '../../types/lesson';
import { localAnalytics } from '../../lib/analytics';

export function PredictionQuestion({ question, lessonId, onAnswer, compact = false }: { question: Question; lessonId: string; onAnswer: (questionId: string, correct: boolean) => void; compact?: boolean }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const correct = selected === question.answer;

  function choose(option: string) {
    setSelected(option);
    onAnswer(question.id, option === question.answer);
  }

  return (
    <article className={`prediction-card ${compact ? 'compact' : ''}`}>
      <div className="question-topline"><span>{question.kind === 'prediction' ? 'PREDICT BEFORE REVEAL' : 'KNOWLEDGE CHECK'}</span>{!selected && <button type="button" onClick={() => { setShowHint(true); localAnalytics.track('hint_requested', { lessonId, questionId: question.id }); }}>Need a hint?</button>}</div>
      <h3>{question.question}</h3>
      {showHint && !selected && <p className="hint-copy"><b>Hint</b> {question.hint}</p>}
      <div className="question-options">
        {question.options.map((option, index) => {
          const state = selected ? option === question.answer ? 'correct' : option === selected ? 'incorrect' : 'muted' : '';
          return <button className={state} type="button" key={option} onClick={() => choose(option)}><span>{String.fromCharCode(65 + index)}</span>{option}<i>{state === 'correct' ? '✓' : state === 'incorrect' ? '×' : '→'}</i></button>;
        })}
      </div>
      {selected && <div className={`answer-explanation ${correct ? 'is-correct' : 'is-incorrect'}`} role="status"><span>{correct ? 'YOUR MODEL HOLDS' : 'UPDATE THE MODEL'}</span><p>{question.explanation}</p>{!correct && <button type="button" onClick={() => { setSelected(null); setShowHint(true); }}>Try again with a hint</button>}</div>}
    </article>
  );
}
