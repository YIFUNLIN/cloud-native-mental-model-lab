import type { ArchitectureNode, Lesson } from '../../types/lesson';
import type { Locale } from '../../types/locale';
import { beginnerGuides } from '../../content/beginner-guides';

export type TutorAction = 'simple' | 'why' | 'failure' | 'compare' | 'quiz' | 'hint';

export type TutorResponse = {
  eyebrow: string;
  title: string;
  body: string;
  prompt?: string;
};

function relationship(lesson: Lesson) {
  const first = lesson.edges[0];
  const source = lesson.nodes.find((node) => node.id === first?.source)?.type;
  const target = lesson.nodes.find((node) => node.id === first?.target)?.type;
  return source && target ? `${source} → ${target}` : lesson.shortTitle;
}

export function localTutorResponse(action: TutorAction, lesson: Lesson, mastery: number, selectedNode?: ArchitectureNode | null, locale: Locale = 'en'): TutorResponse {
  const prediction = lesson.questions.find((question) => question.kind === 'prediction')!;
  const focus = selectedNode ?? lesson.nodes[0];
  const other = lesson.nodes.find((node) => node.id !== focus.id && node.type !== focus.type) ?? lesson.nodes[1];
  const guide = beginnerGuides[lesson.id];

  if (locale === 'zh-TW' && guide) {
    if (action === 'simple') return { eyebrow: '白話解釋', title: guide.analogy, body: `${guide.problem} 最後只要記住：${guide.takeaway}` };
    if (action === 'why') return { eyebrow: '設計原因', title: 'Kubernetes 為什麼要把責任拆成多個物件？', body: guide.why, prompt: `如果 ${focus.type} 消失了，哪一個元件還保留足以恢復的狀態？` };
    if (action === 'failure') return { eyebrow: '故障情境', title: `假設 ${focus.label} 發生故障`, body: '先不要猜最終結果。請依序說出：哪個狀態改變、哪個元件會觀察到、哪一段流程會先停止。', prompt: guide.mistakes[0] };
    if (action === 'compare') return { eyebrow: '比較責任', title: `${focus.type} 與 ${other.type} 有什麼不同？`, body: `${focus.type} 的範圍是「${focus.scope}」；${other.type} 的範圍是「${other.scope}」。先判斷誰保存意圖、誰代表執行中的事實。`, prompt: '請用「誰管理誰、誰觀察誰、誰可以被替換」回答。' };
    if (action === 'quiz') return { eyebrow: '口頭推理題', title: guide.coreQuestion, body: '先不看下面答案，用自己的話描述至少四個步驟。', prompt: guide.journey[0] };
    return { eyebrow: '漸進提示', title: mastery < 50 ? '先找出真正的 owner。' : '先追原因，再說結果。', body: mastery < 50 ? `先看 ${focus.type}：它存在於「${focus.scope}」。它保存什麼狀態？又是誰會讀取這個狀態？` : `你目前有 ${mastery}% 熟練度。現在試著說出事件前狀態、觀察變化的元件，以及 reconciliation 後的狀態。`, prompt: guide.mistakes[0] };
  }

  if (action === 'simple') return {
    eyebrow: 'EXPLAIN SIMPLY',
    title: `Think in relationships: ${relationship(lesson)}`,
    body: `${lesson.coreQuestion} ${lesson.keyTakeaway} Click each component, then use the simulation to watch that relationship change.`,
  };
  if (action === 'why') return {
    eyebrow: 'DESIGN REASONING',
    title: `Why separate ${focus.type} from the rest?`,
    body: `${focus.description} The separation gives the system a clear responsibility boundary: one component can change or fail while another continues to represent its own state.`,
    prompt: `If ${focus.label} disappeared, which component would still hold the information needed to recover?`,
  };
  if (action === 'failure') return {
    eyebrow: 'FAILURE SCENARIO',
    title: prediction.question,
    body: 'Do not answer from memory. Identify what changed, what desired state remains, and which component observes the mismatch.',
    prompt: prediction.hint,
  };
  if (action === 'compare') return {
    eyebrow: 'COMPARE RESPONSIBILITIES',
    title: `${focus.type} vs ${other.type}`,
    body: `${focus.type}: ${focus.scope.toLowerCase()} — ${focus.description} ${other.type}: ${other.scope.toLowerCase()} — ${other.description}`,
    prompt: `Which one owns policy or desired state, and which one represents runtime or observed state?`,
  };
  if (action === 'quiz') return {
    eyebrow: 'QUIZ ME',
    title: prediction.question,
    body: 'Say your prediction out loud before opening the challenge below. Include the observer, state change, and final outcome.',
    prompt: prediction.hint,
  };
  return {
    eyebrow: 'PROGRESSIVE HINT',
    title: mastery < 50 ? 'Start by locating the owner.' : 'Trace cause before outcome.',
    body: mastery < 50
      ? `Focus on ${focus.type}. Its scope is “${focus.scope}”. Ask what state it owns and who reads that state.`
      : `You already have ${mastery}% mastery here. Now name the state before the event, the component that observes change, and the state after reconciliation.`,
    prompt: prediction.hint,
  };
}
