'use client';

import { useState } from 'react';
import { beginnerGuides } from '../../content/beginner-guides';
import type { Lesson, LessonDetail } from '../../types/lesson';
import { useLocale } from '../../store/locale-context';

export function LessonDetailSections({ detail, lesson }: { detail: LessonDetail; lesson: Lesson }) {
  const { locale } = useLocale();
  const [deepDiveIndex, setDeepDiveIndex] = useState(0);
  const [incidentChoice, setIncidentChoice] = useState<string | null>(null);
  const [showIncidentHint, setShowIncidentHint] = useState(false);
  const selectedDive = detail.deepDives[deepDiveIndex];
  const incidentCorrect = incidentChoice === detail.incident.answer;
  const beginnerGuide = beginnerGuides[lesson.id];
  const selectedTerm = beginnerGuide?.terms[deepDiveIndex % beginnerGuide.terms.length];

  return <>
    <section className="lesson-section detail-section">
      <div className="section-number">05</div><div className="lesson-section-heading"><span>{locale === 'zh-TW' ? '進階深入理解 / DEEP DIVE' : 'DEEP DIVE / 進階深入理解'}</span><h2>{locale === 'zh-TW' ? '把「我看懂了」轉成「我能用工程術語解釋與除錯」。' : 'Move from “I can picture it” to “I can explain and troubleshoot it.”'}</h2><p>{locale === 'zh-TW' ? '這一區不是要你直接硬讀英文。請按「白話心智模型 → 中英術語 → 控制或資料流 → 可驗證證據」的順序閱讀，最後再用 YAML 與 kubectl 把觀念落地。' : 'Read this section in order: plain mental model → bilingual terminology → control or data flow → observable evidence. Then connect the concept to YAML and kubectl.'}</p></div>
      <div className="deep-dive-workbench">
        <section className="terminology-bridge-guide">
          <header><span>{locale === 'zh-TW' ? '這一區怎麼讀？' : 'HOW TO READ THIS SECTION'}</span><strong>{locale === 'zh-TW' ? '先懂因果，再記名詞；最後找得到系統證據。' : 'Understand causality first, name it second, then prove it with evidence.'}</strong></header>
          <div>
            <article><span>01</span><strong>{locale === 'zh-TW' ? '白話模型' : 'Plain model'}</strong><small>Plain mental model</small><p>{locale === 'zh-TW' ? (beginnerGuide?.analogy ?? lesson.keyTakeaway) : 'Use the visual interaction above to explain the relationship without relying on commands.'}</p></article>
            <article><span>02</span><strong>{locale === 'zh-TW' ? '正式術語' : 'Engineering term'}</strong><small>{selectedTerm?.[0] ?? selectedDive.title}</small><p>{locale === 'zh-TW' ? (selectedTerm?.[1] ?? '對照 Kubernetes 官方名稱。') : 'Keep the official English term so documentation, logs, and exam tasks remain recognizable.'}</p></article>
            <article><span>03</span><strong>{locale === 'zh-TW' ? '追蹤系統流程' : 'Trace the system flow'}</strong><small>Actor → action → state</small><p>{locale === 'zh-TW' ? '說出是誰觀察狀態、誰採取動作，不要只說「Kubernetes 幫我做」。' : 'Name the observer, the action, and the state transition instead of saying only “Kubernetes does it.”'}</p></article>
            <article><span>04</span><strong>{locale === 'zh-TW' ? '找可驗證的證據' : 'Find observable evidence'}</strong><small>YAML · status · events · logs</small><p>{locale === 'zh-TW' ? '回到上方右側 YAML，再用下方指令確認 spec、status、Events 或 logs。' : 'Return to the YAML panel, then verify spec, status, Events, or logs with the commands below.'}</p></article>
          </div>
        </section>
        {beginnerGuide?.terms.length ? <section className="bilingual-glossary"><header><span>{locale === 'zh-TW' ? '本單元中英術語卡' : 'BILINGUAL TERM CARDS'}</span><strong>{locale === 'zh-TW' ? '英文是官方關鍵字，繁中是理解用語。' : 'Official English keywords with plain Traditional Chinese meanings.'}</strong></header><div>{beginnerGuide.terms.map(([term, meaning]) => <article key={term}><code>{term}</code><p>{meaning}</p></article>)}</div></section> : null}
        <div className="overview-copy"><span>{locale === 'zh-TW' ? '中文觀念摘要 / CHINESE CONCEPT SUMMARY' : 'ENGINEERING OVERVIEW'}</span>{locale === 'zh-TW' && beginnerGuide ? <><p>{beginnerGuide.problem}</p><p>{beginnerGuide.why}</p><p><strong>核心結論：</strong>{beginnerGuide.takeaway}</p></> : detail.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        <div className="deep-dive-tabs" role="tablist">{detail.deepDives.map((block, index) => <button aria-selected={index === deepDiveIndex} className={index === deepDiveIndex ? 'active' : ''} key={block.title} onClick={() => setDeepDiveIndex(index)} role="tab" type="button"><span>{String(index + 1).padStart(2, '0')}</span>{block.title}</button>)}</div>
        <article className="deep-dive-panel" role="tabpanel"><span>{locale === 'zh-TW' ? '工程觀念層' : 'CONCEPT LAYER'} {String(deepDiveIndex + 1).padStart(2, '0')}</span><h3>{selectedDive.title}</h3>{locale === 'zh-TW' && selectedTerm ? <div className="selected-term-translation"><strong>{selectedTerm[0]}</strong><p>{selectedTerm[1]}</p></div> : null}<p>{selectedDive.explanation}</p><ul>{selectedDive.points.map((point) => <li key={point}>{point}</li>)}</ul>{selectedDive.misconception && <aside><strong>{locale === 'zh-TW' ? '常見誤解 / COMMON MISCONCEPTION' : 'COMMON MISCONCEPTION'}</strong><p>{selectedDive.misconception}</p></aside>}</article>
        <div className="operational-flow"><div className="flow-heading"><span>{locale === 'zh-TW' ? '控制流程 / 資料流程' : 'CONTROL / DATA FLOW'}</span><strong>{locale === 'zh-TW' ? '誰做什麼？哪一份證據能證明？' : 'What happens, who does it, and what proves it'}</strong></div>{detail.operationalFlow.map((step, index) => <article key={`${step.phase}-${step.actor}`}><span>{String(index + 1).padStart(2, '0')}</span><div><small>{step.phase}</small><strong>{step.actor}</strong><p>{step.action}</p><em>{locale === 'zh-TW' ? '證據' : 'Evidence'}: {step.evidence}</em></div></article>)}</div>
      </div>
    </section>

    <section className="lesson-section incident-section">
      <div className="section-number">06</div><div className="lesson-section-heading"><span>{locale === 'zh-TW' ? '故障情境與 CKA 練習' : 'INCIDENT & CKA LAB'}</span><h2>{locale === 'zh-TW' ? '先讀證據找根因，再練習真正的操作。' : 'Diagnose from evidence, then practise the operation.'}</h2><p>{locale === 'zh-TW' ? '請先用症狀與證據建立因果鏈，選擇後才會顯示完整推理。' : 'Use the symptom and evidence to choose a root cause before revealing the reasoning path.'}</p></div>
      <div className="incident-workbench">
        <article className="incident-card"><div className="incident-title"><span>{locale === 'zh-TW' ? '真實故障題 / LIVE INCIDENT' : 'LIVE INCIDENT'}</span><h3>{detail.incident.title}</h3><p>{detail.incident.symptom}</p>{locale === 'zh-TW' && beginnerGuide ? <small>先用中文想：哪個狀態先改變？哪一個元件應該會看到？再對照下方英文證據。</small> : null}</div><div className="evidence-list">{detail.incident.evidence.map((evidence) => <span key={evidence}><i />{evidence}</span>)}</div><div className="incident-options">{detail.incident.options.map((option, index) => { const chosen = incidentChoice === option; const state = incidentChoice ? option === detail.incident.answer ? 'correct' : chosen ? 'incorrect' : 'muted' : ''; return <button className={state} key={option} type="button" onClick={() => setIncidentChoice(option)}><span>{String.fromCharCode(65 + index)}</span>{option}</button>; })}</div>{!incidentChoice && <button className="incident-hint" type="button" onClick={() => setShowIncidentHint(true)}>{locale === 'zh-TW' ? '需要一個診斷提示？' : 'Need one diagnostic hint?'}</button>}{showIncidentHint && !incidentChoice && <p className="incident-hint-copy">{detail.incident.hint}</p>}{incidentChoice && <div className={`incident-explanation ${incidentCorrect ? '' : 'incorrect'}`}><strong>{incidentCorrect ? (locale === 'zh-TW' ? '已找到根因 / ROOT CAUSE IDENTIFIED' : 'ROOT CAUSE IDENTIFIED') : (locale === 'zh-TW' ? '請重新連接因果鏈 / REBUILD THE CAUSAL CHAIN' : 'REBUILD THE CAUSAL CHAIN')}</strong><p>{detail.incident.explanation}</p></div>}</article>

        <div className="command-lab"><div className="command-lab-heading"><span>{locale === 'zh-TW' ? '觀察 → 診斷 → 行動' : 'OBSERVE → DIAGNOSE → ACT'}</span><h3>{locale === 'zh-TW' ? '每個指令都要知道「為什麼」' : 'Commands with a reason'}</h3><p>{locale === 'zh-TW' ? '不要只背命令。先說出它要回答哪個問題，以及輸出裡哪一行才是證據。' : 'Do not memorize the command alone. Know what question it answers and what evidence to read.'}</p></div>{detail.commands.map((card, index) => <details key={card.command} open={index === 0}><summary><span>{String(index + 1).padStart(2, '0')}</span><code>{card.command}</code><i>+</i></summary><div><p>{card.purpose}</p><strong>{locale === 'zh-TW' ? '輸出要看什麼' : 'READ THE OUTPUT'}</strong><small>{card.observe}</small></div></details>)}</div>

        <div className="practice-lab"><div className="practice-heading"><span>{locale === 'zh-TW' ? '實作任務 / HANDS-ON TASKS' : 'HANDS-ON TASKS'}</span><h3>{locale === 'zh-TW' ? '把心智模型轉移到練習 Cluster' : 'Transfer the mental model to a cluster'}</h3></div>{detail.practiceTasks.map((task, index) => <details key={task.title}><summary><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{task.title}</strong><small>{task.task}</small></div><i>{locale === 'zh-TW' ? '展開任務' : 'OPEN TASK'}</i></summary><div className="practice-body"><p>{locale === 'zh-TW' ? '成功條件 / Success criteria' : 'Success criteria'}</p><ul>{task.successCriteria.map((criterion) => <li key={criterion}>{criterion}</li>)}</ul><details><summary>{locale === 'zh-TW' ? '顯示一種可行作法' : 'Reveal one valid approach'}</summary><code>{task.solution}</code></details></div></details>)}</div>
      </div>
    </section>
  </>;
}
