'use client';

import { useState } from 'react';
import type { Question } from '../../types/lesson';
import { localAnalytics } from '../../lib/analytics';
import { useLocale } from '../../store/locale-context';

export function PredictionQuestion({ question, lessonId, onAnswer, compact = false }: { question: Question; lessonId: string; onAnswer: (questionId: string, correct: boolean) => void; compact?: boolean }) {
  const { locale } = useLocale();
  const [selected, setSelected] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const correct = selected === question.answer;

  function choose(option: string) {
    setSelected(option);
    onAnswer(question.id, option === question.answer);
  }

  return (
    <article className={`prediction-card ${compact ? 'compact' : ''}`}>
      <div className="question-topline"><span>{locale === 'zh-TW' ? (question.kind === 'prediction' ? '先預測再揭曉 · 題目保留英文術語' : '觀念檢查 · 題目保留英文術語') : (question.kind === 'prediction' ? 'PREDICT BEFORE REVEAL' : 'KNOWLEDGE CHECK')}</span>{!selected && <button type="button" onClick={() => { setShowHint(true); localAnalytics.track('hint_requested', { lessonId, questionId: question.id }); }}>{locale === 'zh-TW' ? '需要提示？' : 'Need a hint?'}</button>}</div>
      <h3>{question.question}</h3>
      {showHint && !selected && <p className="hint-copy"><b>{locale === 'zh-TW' ? '提示' : 'Hint'}</b> {question.hint}</p>}
      <div className="question-options">
        {question.options.map((option, index) => {
          const state = selected ? option === question.answer ? 'correct' : option === selected ? 'incorrect' : 'muted' : '';
          return <button className={state} type="button" key={option} onClick={() => choose(option)}><span>{String.fromCharCode(65 + index)}</span>{option}<i>{state === 'correct' ? '✓' : state === 'incorrect' ? '×' : '→'}</i></button>;
        })}
      </div>
      {selected && <div className={`answer-explanation ${correct ? 'is-correct' : 'is-incorrect'}`} role="status"><span>{locale === 'zh-TW' ? (correct ? '你的推理成立' : '需要修正心智模型') : (correct ? 'YOUR MODEL HOLDS' : 'UPDATE THE MODEL')}</span><p>{question.explanation}</p>{!correct && <button type="button" onClick={() => { setSelected(null); setShowHint(true); }}>{locale === 'zh-TW' ? '帶著提示再試一次' : 'Try again with a hint'}</button>}</div>}
    </article>
  );
}
