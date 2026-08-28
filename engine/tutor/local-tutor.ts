import type { ArchitectureNode, Lesson } from '../../types/lesson';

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

export function localTutorResponse(action: TutorAction, lesson: Lesson, mastery: number, selectedNode?: ArchitectureNode | null): TutorResponse {
  const prediction = lesson.questions.find((question) => question.kind === 'prediction')!;
  const focus = selectedNode ?? lesson.nodes[0];
  const other = lesson.nodes.find((node) => node.id !== focus.id && node.type !== focus.type) ?? lesson.nodes[1];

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
