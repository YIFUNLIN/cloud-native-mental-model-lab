import { containerPodNodeLesson } from './container-pod-node';
import { deploymentReplicaSetPodLesson } from './deployment-replicaset-pod';
import { desiredStateLesson } from './desired-state-reconciliation';

export const lessons = [containerPodNodeLesson, deploymentReplicaSetPodLesson, desiredStateLesson];
export const lessonBySlug = Object.fromEntries(lessons.map((lesson) => [lesson.slug, lesson]));
