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

export const lessons = [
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
export const lessonBySlug = Object.fromEntries(lessons.map((lesson) => [lesson.slug, lesson]));
