'use client';

import { useMemo, useState } from 'react';
import { beginnerGuides } from '../../content/beginner-guides';
import { exampleForNode, guideForLesson } from '../../content/manifest-guides';
import type { ArchitectureNode, Lesson } from '../../types/lesson';
import { localAnalytics } from '../../lib/analytics';
import { localTutorResponse, type TutorAction } from '../../engine/tutor/local-tutor';
import { useLocale } from '../../store/locale-context';

type ActionCopy = {
  id: TutorAction;
  zh: { label: string; description: string };
  en: { label: string; description: string };
};

const actions: ActionCopy[] = [
  { id: 'simple', zh: { label: '白話解釋', description: '用生活比喻重講目前觀念' }, en: { label: 'Explain simply', description: 'Restate the concept with an everyday analogy' } },
  { id: 'why', zh: { label: '為什麼這樣設計？', description: '說明責任分工與設計取捨' }, en: { label: 'Why this design?', description: 'Explain responsibility boundaries and trade-offs' } },
  { id: 'failure', zh: { label: '故障情境', description: '從原因、證據一路推到影響' }, en: { label: 'Failure scenario', description: 'Trace cause, evidence, and impact' } },
  { id: 'compare', zh: { label: '比較差異', description: '比較兩個元件各自負責什麼' }, en: { label: 'Compare', description: 'Contrast the responsibilities of two components' } },
  { id: 'quiz', zh: { label: '考我一題', description: '先預測，不會立刻顯示答案' }, en: { label: 'Quiz me', description: 'Make a prediction before seeing an answer' } },
  { id: 'hint', zh: { label: '給我提示', description: '只給下一個推理步驟' }, en: { label: 'Give a hint', description: 'Reveal only the next reasoning step' } },
];

export function LocalTutor({ lesson, mastery, selectedNode }: { lesson: Lesson; mastery: number; selectedNode: ArchitectureNode | null }) {
  const { locale } = useLocale();
  const [action, setAction] = useState<TutorAction>('simple');
  const response = useMemo(() => localTutorResponse(action, lesson, mastery, selectedNode, locale), [action, lesson, mastery, selectedNode, locale]);
  const beginnerGuide = beginnerGuides[lesson.id];
  const manifestGuide = guideForLesson(lesson.id);
  const manifestExample = exampleForNode(manifestGuide, selectedNode?.id, selectedNode?.type);
  const selectedType = selectedNode?.type ?? lesson.nodes[0]?.type ?? lesson.shortTitle;
  const formalTerm = beginnerGuide?.terms.find(([term]) => term.toLowerCase().includes(selectedType.toLowerCase()) || selectedType.toLowerCase().includes(term.toLowerCase()))
    ?? beginnerGuide?.terms[0];

  function choose(next: TutorAction) {
    setAction(next);
    localAnalytics.track(next === 'hint' ? 'hint_requested' : 'tutor_action', { lessonId: lesson.id, action: next });
  }

  return <div className="local-tutor">
    <div className="tutor-toolbar">
      <div><span>{locale === 'zh-TW' ? '本機心智模型教練' : 'LOCAL MENTAL MODEL COACH'}</span><small>{locale === 'zh-TW' ? '預先撰寫的引導內容 · 不是外部 AI 聊天室' : 'Curated guidance · not an external AI chat service'}</small></div>
      <span className="tutor-local-badge">{locale === 'zh-TW' ? '只在瀏覽器內運作' : 'BROWSER-ONLY'}</span>
    </div>

    <section className="tutor-introduction">
      <div>
        <span>{locale === 'zh-TW' ? '這是什麼？' : 'WHAT IS THIS?'}</span>
        <h3>{locale === 'zh-TW' ? '這是會跟著你當前學習狀態改變的「引導卡」。' : 'A guidance card that follows your current learning state.'}</h3>
        <p>{locale === 'zh-TW'
          ? '它會讀取你正在看的單元、圖上選取的元件，以及本單元的活動完成度，然後從網站內建的教學內容挑選提示。它不會自由生成答案，也不會把你的問題或進度傳給 OpenAI、Gemini 或其他 API。'
          : 'It reads the current lesson, selected diagram component, and this lesson\'s activity completion score, then selects guidance already bundled with the site. It does not freely generate answers or send your question or progress to OpenAI, Gemini, or another API.'}</p>
      </div>
      <div className="tutor-context-grid">
        <article><span>{locale === 'zh-TW' ? '目前單元' : 'CURRENT LESSON'}</span><strong>{lesson.shortTitle}</strong><small>{locale === 'zh-TW' ? '決定教練可以使用哪些觀念。' : 'Limits guidance to this lesson.'}</small></article>
        <article><span>{locale === 'zh-TW' ? '目前元件' : 'SELECTED COMPONENT'}</span><strong>{selectedNode ? `${selectedNode.type} · ${selectedNode.label}` : (locale === 'zh-TW' ? '尚未選取' : 'Nothing selected')}</strong><small>{selectedNode ? selectedNode.scope : (locale === 'zh-TW' ? '點擊上方架構圖後，這裡會跟著切換。' : 'Select a diagram node to focus the coach.')}</small></article>
        <article><span>{locale === 'zh-TW' ? '本單元活動完成度' : 'LESSON ACTIVITY SCORE'}</span><strong>{mastery}%</strong><small>{locale === 'zh-TW' ? '只計算本單元的探索、模擬與答題；不是 CKA 通過率。' : 'Based on exploration, simulation, and answers here; not a CKA pass probability.'}</small></article>
      </div>
    </section>

    <div className="tutor-action-heading"><span>{locale === 'zh-TW' ? '你想從哪個角度重新理解？' : 'CHOOSE HOW TO REFRAME THE CONCEPT'}</span><small>{locale === 'zh-TW' ? '點一張卡，下方引導會立即更換。' : 'Choose a card; the guidance below changes immediately.'}</small></div>
    <div className="tutor-actions">{actions.map((item) => {
      const copy = locale === 'zh-TW' ? item.zh : item.en;
      return <button className={action === item.id ? 'active' : ''} key={item.id} type="button" onClick={() => choose(item.id)}><strong>{copy.label}</strong><small>{copy.description}</small></button>;
    })}</div>

    <div className="tutor-response" aria-live="polite"><span>{response.eyebrow}</span><h3>{response.title}</h3><p>{response.body}</p>{response.prompt && <blockquote><strong>{locale === 'zh-TW' ? '接著自己想：' : 'NOW REASON:'}</strong>{response.prompt}</blockquote>}</div>

    <section className="tutor-term-bridge">
      <header><span>{locale === 'zh-TW' ? '從白話到工程現場' : 'FROM PLAIN LANGUAGE TO ENGINEERING'}</span><h3>{locale === 'zh-TW' ? '不只聽懂比喻，還要知道在 YAML 與官方文件裡叫什麼。' : 'Connect the analogy to the term, manifest, and evidence.'}</h3></header>
      <div>
        <article><span>01</span><small>{locale === 'zh-TW' ? '白話模型 / Plain model' : 'PLAIN MODEL'}</small><strong>{locale === 'zh-TW' ? (beginnerGuide?.analogy ?? lesson.keyTakeaway) : lesson.keyTakeaway}</strong></article>
        <i aria-hidden="true">→</i>
        <article><span>02</span><small>{locale === 'zh-TW' ? '正式術語 / Engineering term' : 'ENGINEERING TERM'}</small><strong>{formalTerm?.[0] ?? selectedType}</strong><p>{locale === 'zh-TW' ? (formalTerm?.[1] ?? selectedNode?.description) : (selectedNode?.description ?? lesson.nodes[0]?.description)}</p></article>
        <i aria-hidden="true">→</i>
        <article><span>03</span><small>{locale === 'zh-TW' ? '設定與證據 / Config & evidence' : 'CONFIG & EVIDENCE'}</small><strong>{manifestExample ? `${manifestExample.kind} · ${manifestExample.command}` : selectedType}</strong><p>{locale === 'zh-TW' ? '回到上方點這個元件，對照右側程式碼、spec/status 與 kubectl 輸出。' : 'Select this component above, then compare its code, spec/status, and kubectl output.'}</p></article>
      </div>
    </section>
  </div>;
}
