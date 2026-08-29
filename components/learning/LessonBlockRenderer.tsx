'use client';

import Link from 'next/link';
import type { ArchitectureNode, Lesson, LessonBlock } from '../../types/lesson';
import type { LessonProgress as ProgressState } from '../../types/progress';
import { ArchitectureGraph } from '../architecture/ArchitectureGraph';
import { InteractiveBlock } from './InteractiveBlock';
import { LessonDetailSections } from './LessonDetailSections';
import { LocalTutor } from './LocalTutor';
import { PredictionQuestion } from './PredictionQuestion';
import { useLocale } from '../../store/locale-context';
import { ArchitectureCodePanel } from './ArchitectureCodePanel';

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
  const { locale, t } = useLocale();
  if (block.type === 'hook') return <section className="lesson-hook-block"><div><span>{locale === 'zh-TW' ? '從真實問題開始' : block.eyebrow}</span><h2>{lesson.coreQuestion}</h2><p>{lesson.objectives.join(' · ')}</p></div><aside><span>{locale === 'zh-TW' ? '學習循環' : 'LEARNING LOOP'}</span><strong>{locale === 'zh-TW' ? '操作 → 預測 → 觀察 → 理解' : 'Interact → Predict → Observe → Understand'}</strong><small>{locale === 'zh-TW' ? '不需要建立 Cluster；所有狀態變化都在瀏覽器本機模擬。' : 'No cluster required. Every state change is simulated locally.'}</small></aside></section>;

  if (block.type === 'architecture') return <section className="lesson-section mental-model-section"><div className="section-number">01</div><div className="lesson-section-heading"><span>{t('visualModel')}</span><h2>{t('touchSystem')}</h2><p>{locale === 'zh-TW' ? '點擊圖上的元件。左側先看它在系統中的位置；右側會立即切換到對應的真實 YAML、指令與逐段說明。' : 'Select a component to connect its system role with the real manifest, command, and guided explanation.'}</p></div><div className="graph-workbench"><div className="workbench-top"><span>ARCHITECTURE + MANIFEST / {lesson.shortTitle.toUpperCase()}</span><span className="live-mark">INTERACTIVE</span></div><div className="graph-learning-stage"><div className="graph-visual-column"><ArchitectureGraph nodes={lesson.nodes} edges={lesson.edges} selectedId={selectedNode?.id ?? null} onSelect={onSelectNode} /><aside className={`component-inspector ${selectedNode ? 'visible' : ''}`} aria-live="polite">{selectedNode ? <><span>{selectedNode.scope}</span><h3>{selectedNode.type} · {selectedNode.label}</h3><p>{selectedNode.description}</p><small>{locale === 'zh-TW' ? '右側程式碼已切換到這個元件；英文名稱保留以便對照官方文件。' : 'The code panel now follows this component.'}</small></> : <><span>{locale === 'zh-TW' ? '探索' : 'EXPLORE'}</span><h3>{locale === 'zh-TW' ? '請選擇一個元件' : 'Select a component'}</h3><p>{locale === 'zh-TW' ? '先點 Deployment、ReplicaSet 或 Pod，觀察同一套 desired state 如何變成不同層級的資源。' : 'Select a node to connect the mental model with its manifest representation.'}</p><small>{explored.length} / {lesson.nodes.length} {locale === 'zh-TW' ? '個已查看' : 'inspected'}</small></>}</aside></div><ArchitectureCodePanel lesson={lesson} selectedNode={selectedNode} /></div></div></section>;

  if (block.type === 'interactive') return <section className="lesson-section simulation-section"><div className="section-number">02</div><div className="lesson-section-heading"><span>{t('nowTry')}</span><h2>{t('changeSystem')}</h2><p>{locale === 'zh-TW' ? '不要急著找答案。先改一個值或觸發一次故障，再比較畫面中的 Desired、Actual、Ready、Endpoint 等狀態。' : block.instruction}</p></div><div className="simulation-workbench"><div className="workbench-top"><span>{locale === 'zh-TW' ? '引導式模擬' : 'GUIDED SIMULATION'}</span><span className={progress?.simulationCompleted ? 'complete-mark' : 'live-mark'}>{progress?.simulationCompleted ? (locale === 'zh-TW' ? '已完成' : 'COMPLETED') : (locale === 'zh-TW' ? '可以開始' : 'READY')}</span></div><InteractiveBlock interaction={block.interaction} lesson={lesson} onComplete={onSimulationComplete} /></div></section>;

  if (block.type === 'prediction') {
    const question = lesson.questions.find((candidate) => candidate.id === block.questionId);
    if (!question) return null;
    return <section className="lesson-section challenge-section"><div className="section-number">03</div><div className="lesson-section-heading"><span>{t('prediction')}</span><h2>{t('commit')}</h2><p>{locale === 'zh-TW' ? '先做選擇才會顯示解釋。答錯不是扣分，而是讓你看見目前推理少了哪一層。題目保留常見英文術語，方便銜接 CKA 與官方文件。' : 'The explanation appears only after you choose, so your current mental model becomes visible.'}</p></div><PredictionQuestion question={question} lessonId={lesson.id} onAnswer={onAnswer} /></section>;
  }

  if (block.type === 'knowledge') {
    const questions = block.questionIds.map((id) => lesson.questions.find((question) => question.id === id)).filter((question): question is NonNullable<typeof question> => Boolean(question));
    return <section className="lesson-section knowledge-section"><div className="section-number">04</div><div className="lesson-section-heading"><span>{t('transfer')}</span><h2>{t('newSituation')}</h2><p>{locale === 'zh-TW' ? '這裡測的是系統關係、因果與故障行為，不是名詞記憶。' : 'These checks test relationships and failure behavior, not vocabulary.'}</p></div><div className="knowledge-grid">{questions.map((question) => <PredictionQuestion compact key={question.id} question={question} lessonId={lesson.id} onAnswer={onAnswer} />)}</div></section>;
  }

  if (block.type === 'detail') return lesson.detail ? <LessonDetailSections detail={lesson.detail} lesson={lesson} /> : null;
  if (block.type === 'tutor') return <section className="lesson-section tutor-section"><div className="section-number">{lesson.detail ? '07' : '05'}</div><div className="lesson-section-heading"><span>{t('tutor')}</span><h2>{locale === 'zh-TW' ? '用目前的單元與元件，換一個角度重新理解。' : 'Reframe this lesson using the component you selected.'}</h2><p>{locale === 'zh-TW' ? '這不是可以自由輸入問題的 AI 聊天室，而是「本機引導卡」。它根據目前單元、你在架構圖選的元件、以及本單元活動完成度，從預先撰寫的內容中提供解釋。全程不傳送外部 API、不需帳號、不產生費用。' : 'This is not a free-form AI chat box. It is a local guidance card that uses the current lesson, selected diagram component, and lesson activity score to choose prewritten explanations. It sends nothing to an external API, requires no account, and creates no usage cost.'}</p></div><LocalTutor lesson={lesson} mastery={mastery} selectedNode={selectedNode} /></section>;

  const nextSlug = lesson.nextLessons[0];
  return <section className="takeaway-section"><span>{t('keyModel')}</span><blockquote>{lesson.keyTakeaway}</blockquote>{lesson.sources?.length ? <div className="lesson-sources"><span>{locale === 'zh-TW' ? '官方參考資料' : 'OFFICIAL SOURCES'}</span>{lesson.sources.map((source) => <a href={source.url} key={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>)}</div> : null}<div className="lesson-finish"><div><span>{canComplete ? t('modelReady') : t('completeLoop')}</span><p>{canComplete ? (locale === 'zh-TW' ? '你已完成操作、預測、觀察與知識檢查。' : 'You manipulated, predicted, observed and checked the system.') : (locale === 'zh-TW' ? '請先完成引導模擬並回答所有問題。' : 'Finish the guided simulation and answer all questions.')}</p></div>{progress?.completed && nextSlug ? <Link className="primary-button" href={`/learn/${nextSlug}`}>{t('nextUnit')} <span>→</span></Link> : progress?.completed ? <Link className="primary-button" href="/learn">{t('chooseUnit')} <span>→</span></Link> : <button className="primary-button" type="button" disabled={!canComplete} onClick={onLessonComplete}>{t('completeLesson')} <span>✓</span></button>}</div></section>;
}
