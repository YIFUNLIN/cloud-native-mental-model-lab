import type { Lesson, LessonCategory, LessonDetail, LessonTrack } from '../../types/lesson';

export type OperationalLessonConfig = {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  track: LessonTrack;
  difficulty?: 'beginner' | 'intermediate';
  minutes?: number;
  coreQuestion: string;
  objectives: [string, string, string];
  components: Array<{ type: string; label: string; scope: string; description: string; meta: string }>;
  scenario: {
    instruction: string;
    controlLabel: string;
    options: Array<{ label: string; result: string; explanation: string; tone: 'success' | 'warning' | 'danger' | 'info'; facts: string[] }>;
  };
  prediction: { question: string; options: [string, string, string]; answer: string; hint: string; explanation: string };
  checks: Array<{ question: string; options: [string, string, string]; answer: string; hint: string; explanation: string }>;
  keyTakeaway: string;
  prerequisites: string[];
  nextLessons: string[];
  ckaDomains: string[];
  jobSkills: string[];
  sources: Array<{ label: string; url: string }>;
  detail: LessonDetail;
};

function categoryFor(track: LessonTrack): LessonCategory {
  if (track === 'devops') return 'devops';
  if (track === 'operations') return 'observability';
  return 'kubernetes';
}

export function createOperationalLesson(config: OperationalLessonConfig): Lesson {
  const nodes = config.components.map((component, index) => ({
    id: `${config.id}-node-${index + 1}`,
    label: component.label,
    type: component.type,
    scope: component.scope,
    description: component.description,
    meta: component.meta,
    parentId: index === 0 ? undefined : `${config.id}-node-${index}`,
  }));
  const edges = nodes.slice(1).map((node, index) => ({ source: nodes[index].id, target: node.id, label: index === 0 ? 'drives' : 'leads to' }));

  return {
    id: config.id,
    slug: config.id,
    order: config.order,
    title: config.title,
    shortTitle: config.shortTitle,
    category: categoryFor(config.track),
    track: config.track,
    difficulty: config.difficulty ?? 'intermediate',
    estimatedMinutes: config.minutes ?? 18,
    coreQuestion: config.coreQuestion,
    objectives: config.objectives,
    nodes,
    edges,
    simulation: {
      type: 'choice-scenario',
      instruction: config.scenario.instruction,
      controlLabel: config.scenario.controlLabel,
      options: config.scenario.options.map((option, optionIndex) => ({
        id: `option-${optionIndex + 1}`,
        label: option.label,
        result: option.result,
        explanation: option.explanation,
        tone: option.tone,
        visualNodes: config.components.slice(0, 4).map((component, nodeIndex) => ({
          label: component.type,
          detail: nodeIndex === 0 ? option.label : nodeIndex === config.components.slice(0, 4).length - 1 ? option.result : component.meta,
          status: nodeIndex === 0 ? 'selected' as const : option.tone === 'danger' && nodeIndex === 2 ? 'failed' as const : option.tone === 'warning' && nodeIndex === 2 ? 'warning' as const : 'healthy' as const,
        })),
        facts: option.facts,
      })),
    },
    questions: [
      { id: `${config.id}-predict`, kind: 'prediction', ...config.prediction },
      ...config.checks.map((check, index) => ({ id: `${config.id}-check-${index + 1}`, kind: 'knowledge' as const, ...check })),
    ],
    keyTakeaway: config.keyTakeaway,
    prerequisites: config.prerequisites,
    nextLessons: config.nextLessons,
    accent: config.order % 3 === 0 ? 'lime' : config.order % 2 === 0 ? 'blue' : 'cyan',
    ckaDomains: config.ckaDomains,
    jobSkills: config.jobSkills,
    sources: config.sources,
    detail: config.detail,
  };
}
