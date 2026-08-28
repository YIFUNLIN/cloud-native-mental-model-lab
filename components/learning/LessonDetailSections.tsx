'use client';

import { useState } from 'react';
import type { LessonDetail } from '../../types/lesson';

export function LessonDetailSections({ detail }: { detail: LessonDetail }) {
  const [deepDiveIndex, setDeepDiveIndex] = useState(0);
  const [incidentChoice, setIncidentChoice] = useState<string | null>(null);
  const [showIncidentHint, setShowIncidentHint] = useState(false);
  const selectedDive = detail.deepDives[deepDiveIndex];
  const incidentCorrect = incidentChoice === detail.incident.answer;

  return <>
    <section className="lesson-section detail-section">
      <div className="section-number">05</div><div className="lesson-section-heading"><span>DEEP DIVE</span><h2>Build the complete operational model.</h2><p>{detail.overview[0]}</p></div>
      <div className="deep-dive-workbench">
        <div className="overview-copy">{detail.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        <div className="deep-dive-tabs" role="tablist">{detail.deepDives.map((block, index) => <button aria-selected={index === deepDiveIndex} className={index === deepDiveIndex ? 'active' : ''} key={block.title} onClick={() => setDeepDiveIndex(index)} role="tab" type="button"><span>{String(index + 1).padStart(2, '0')}</span>{block.title}</button>)}</div>
        <article className="deep-dive-panel" role="tabpanel"><span>CONCEPT LAYER {String(deepDiveIndex + 1).padStart(2, '0')}</span><h3>{selectedDive.title}</h3><p>{selectedDive.explanation}</p><ul>{selectedDive.points.map((point) => <li key={point}>{point}</li>)}</ul>{selectedDive.misconception && <aside><strong>COMMON MISCONCEPTION</strong><p>{selectedDive.misconception}</p></aside>}</article>
        <div className="operational-flow"><div className="flow-heading"><span>CONTROL / DATA FLOW</span><strong>What happens, who does it, and what proves it</strong></div>{detail.operationalFlow.map((step, index) => <article key={`${step.phase}-${step.actor}`}><span>{String(index + 1).padStart(2, '0')}</span><div><small>{step.phase}</small><strong>{step.actor}</strong><p>{step.action}</p><em>Evidence: {step.evidence}</em></div></article>)}</div>
      </div>
    </section>

    <section className="lesson-section incident-section">
      <div className="section-number">06</div><div className="lesson-section-heading"><span>INCIDENT & CKA LAB</span><h2>Diagnose from evidence, then practise the operation.</h2><p>Use the symptom and evidence to choose a root cause before revealing the reasoning path.</p></div>
      <div className="incident-workbench">
        <article className="incident-card"><div className="incident-title"><span>LIVE INCIDENT</span><h3>{detail.incident.title}</h3><p>{detail.incident.symptom}</p></div><div className="evidence-list">{detail.incident.evidence.map((evidence) => <span key={evidence}><i />{evidence}</span>)}</div><div className="incident-options">{detail.incident.options.map((option, index) => { const chosen = incidentChoice === option; const state = incidentChoice ? option === detail.incident.answer ? 'correct' : chosen ? 'incorrect' : 'muted' : ''; return <button className={state} key={option} type="button" onClick={() => setIncidentChoice(option)}><span>{String.fromCharCode(65 + index)}</span>{option}</button>; })}</div>{!incidentChoice && <button className="incident-hint" type="button" onClick={() => setShowIncidentHint(true)}>Need one diagnostic hint?</button>}{showIncidentHint && !incidentChoice && <p className="incident-hint-copy">{detail.incident.hint}</p>}{incidentChoice && <div className={`incident-explanation ${incidentCorrect ? '' : 'incorrect'}`}><strong>{incidentCorrect ? 'ROOT CAUSE IDENTIFIED' : 'REBUILD THE CAUSAL CHAIN'}</strong><p>{detail.incident.explanation}</p></div>}</article>

        <div className="command-lab"><div className="command-lab-heading"><span>OBSERVE → DIAGNOSE → ACT</span><h3>Commands with a reason</h3><p>Do not memorize the command alone. Know what question it answers and what evidence to read.</p></div>{detail.commands.map((card, index) => <details key={card.command} open={index === 0}><summary><span>{String(index + 1).padStart(2, '0')}</span><code>{card.command}</code><i>+</i></summary><div><p>{card.purpose}</p><strong>READ THE OUTPUT</strong><small>{card.observe}</small></div></details>)}</div>

        <div className="practice-lab"><div className="practice-heading"><span>HANDS-ON TASKS</span><h3>Transfer the mental model to a cluster</h3></div>{detail.practiceTasks.map((task, index) => <details key={task.title}><summary><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{task.title}</strong><small>{task.task}</small></div><i>OPEN TASK</i></summary><div className="practice-body"><p>Success criteria</p><ul>{task.successCriteria.map((criterion) => <li key={criterion}>{criterion}</li>)}</ul><details><summary>Reveal one valid approach</summary><code>{task.solution}</code></details></div></details>)}</div>
      </div>
    </section>
  </>;
}
