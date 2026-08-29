import type { InteractionId, Lesson, LessonBlock } from '../types/lesson';

const interactionByLesson: Record<string, InteractionId> = {
  'container-pod-node': 'pod-lifecycle',
  'deployment-replicaset-pod': 'deployment-scaling',
  'desired-state-reconciliation': 'self-healing',
  scheduler: 'scheduler-puzzle',
  'service-discovery': 'service-routing',
  'taint-toleration': 'taint-toleration',
  'rolling-update': 'rolling-update',
  'probe-behavior': 'probe-simulator',
  'label-selector-game': 'label-selector',
  'cicd-pipeline': 'cicd-pipeline',
  'load-balancer-design': 'load-balancer',
  'resource-requests-limits': 'resource-budget',
  'affinity-placement': 'affinity-placement',
  'network-policy': 'network-policy',
  'rbac-authorization': 'rbac-authorizer',
  'cluster-dns': 'cluster-dns',
  'jobs-cronjobs': 'job-controller',
  'control-plane-troubleshooting': 'control-plane-diagnosis',
  'etcd-backup-restore': 'etcd-recovery',
  'cluster-upgrade': 'cluster-upgrade',
  'network-request-journey': 'network-journey',
};

export function interactionForLesson(lessonId: string): InteractionId {
  return interactionByLesson[lessonId] ?? 'lesson-simulation';
}

export function createLessonBlocks(lesson: Lesson): LessonBlock[] {
  const prediction = lesson.questions.find((question) => question.kind === 'prediction');
  const knowledge = lesson.questions.filter((question) => question.kind === 'knowledge');
  const blocks: LessonBlock[] = [
    { id: `${lesson.id}-hook`, type: 'hook', eyebrow: 'START WITH THE PROBLEM', title: lesson.coreQuestion, body: lesson.objectives.join(' · ') },
    { id: `${lesson.id}-architecture`, type: 'architecture', title: 'Touch every part of the system', instruction: 'Select a component to inspect its responsibility, scope and relationship to the rest of the model.' },
    { id: `${lesson.id}-interaction`, type: 'interactive', title: 'Now change the system yourself', instruction: lesson.simulation.instruction, interaction: interactionForLesson(lesson.id) },
  ];
  if (prediction) blocks.push({ id: `${lesson.id}-prediction`, type: 'prediction', questionId: prediction.id });
  if (knowledge.length) blocks.push({ id: `${lesson.id}-knowledge`, type: 'knowledge', questionIds: knowledge.map((question) => question.id) });
  if (lesson.detail) blocks.push({ id: `${lesson.id}-detail`, type: 'detail' });
  blocks.push({ id: `${lesson.id}-tutor`, type: 'tutor' }, { id: `${lesson.id}-takeaway`, type: 'takeaway' });
  return blocks;
}
