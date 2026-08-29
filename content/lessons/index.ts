import { containerPodNodeLesson } from './container-pod-node';
import { configurationInjectionLesson } from './configuration-injection';
import { deploymentReplicaSetPodLesson } from './deployment-replicaset-pod';
import { desiredStateLesson } from './desired-state-reconciliation';
import { gitOpsArgoCdLesson } from './gitops-argocd';
import { ingressRoutingLesson } from './ingress-routing';
import { observabilitySignalsLesson } from './observability-signals';
import { persistentStorageLesson } from './persistent-storage';
import { schedulerLesson } from './scheduler';
import { serviceDiscoveryLesson } from './service-discovery';
import { trackForLesson } from '../tracks';
import { coreLessonDetails } from '../core-lesson-details';
import { createLessonBlocks } from '../lesson-blocks';
import { interactiveAcademyLessons } from './interactive-academy-lessons';
import { ckaOperationsLessons } from './cka-operations-lessons';
import { networkFoundationsLesson } from './network-foundations-lesson';

const coreLessons = [
  containerPodNodeLesson,
  deploymentReplicaSetPodLesson,
  desiredStateLesson,
  schedulerLesson,
  serviceDiscoveryLesson,
  ingressRoutingLesson,
  configurationInjectionLesson,
  persistentStorageLesson,
  gitOpsArgoCdLesson,
  observabilitySignalsLesson,
];

export const lessons = [...coreLessons, ...interactiveAcademyLessons, ...ckaOperationsLessons, networkFoundationsLesson].sort((a, b) => a.order - b.order).map((lesson) => {
  const enriched = { ...lesson, track: lesson.track ?? trackForLesson(lesson.id), detail: lesson.detail ?? coreLessonDetails[lesson.id] };
  return { ...enriched, blocks: lesson.blocks ?? createLessonBlocks(enriched) };
});
export const lessonBySlug = Object.fromEntries(lessons.map((lesson) => [lesson.slug, lesson]));
