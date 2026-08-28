import type { Lesson } from '../../types/lesson';

export const deploymentReplicaSetPodLesson: Lesson = {
  id: 'deployment-replicaset-pod', slug: 'deployment-replicaset-pod', order: 2,
  title: 'Deployment → ReplicaSet → Pod', shortTitle: 'Workload ownership',
  category: 'kubernetes', difficulty: 'beginner', estimatedMinutes: 10,
  coreQuestion: 'Who is actually responsible for keeping the right number of Pods?',
  objectives: ['Trace ownership from Deployment to Pods', 'See desired replicas become actual Pods', 'Understand why Deployments create ReplicaSets'],
  nodes: [
    { id: 'deployment', label: 'web', type: 'Deployment', scope: 'Rollout intent', description: 'Declares the desired application rollout and replica count. It owns and manages ReplicaSets.', meta: 'replicas: 3' },
    { id: 'replicaset', label: 'web-7d9f', type: 'ReplicaSet', scope: 'Replica control', description: 'Maintains the selected number of matching Pods for one version of the Pod template.', parentId: 'deployment', meta: '3 desired' },
    { id: 'pod-a', label: 'web-a', type: 'Pod', scope: 'Workload instance', description: 'One interchangeable application instance created from the ReplicaSet template.', parentId: 'replicaset', meta: 'Running' },
    { id: 'pod-b', label: 'web-b', type: 'Pod', scope: 'Workload instance', description: 'Another equivalent Pod managed by the same ReplicaSet.', parentId: 'replicaset', meta: 'Running' },
    { id: 'pod-c', label: 'web-c', type: 'Pod', scope: 'Workload instance', description: 'A third equivalent Pod. The group, not this individual name, satisfies desired scale.', parentId: 'replicaset', meta: 'Running' },
  ],
  edges: [
    { source: 'deployment', target: 'replicaset', label: 'owns' },
    { source: 'replicaset', target: 'pod-a', label: 'maintains' },
    { source: 'replicaset', target: 'pod-b', label: 'maintains' },
    { source: 'replicaset', target: 'pod-c', label: 'maintains' },
  ],
  simulation: { type: 'replica-scale', instruction: 'Change the desired replica count. Observe Actual State move toward it one Pod at a time.', initialReplicas: 3, replicaOptions: [2, 3, 5] },
  questions: [
    { id: 'c02-predict', kind: 'prediction', question: 'Desired replicas changes from 3 to 5. What should happen next?', options: ['The existing three Pods grow larger', 'The ReplicaSet creates two more Pods', 'The Node count becomes five'], answer: 'The ReplicaSet creates two more Pods', hint: 'Replica count describes instances, not the size of an instance.', explanation: 'The Deployment updates the desired rollout, and its ReplicaSet works to make five matching Pods exist. Two new Pod instances are created.' },
    { id: 'c02-check-1', kind: 'knowledge', question: 'In the usual Deployment flow, who directly maintains the Pod count?', options: ['Deployment', 'ReplicaSet', 'Container runtime'], answer: 'ReplicaSet', hint: 'Follow the middle layer of the ownership chain.', explanation: 'The Deployment manages ReplicaSets; a ReplicaSet maintains the selected number of matching Pods.' },
    { id: 'c02-check-2', kind: 'knowledge', question: 'Why does a Deployment keep ReplicaSets?', options: ['To represent rollout revisions', 'To allocate Node CPU', 'To expose Pods to clients'], answer: 'To represent rollout revisions', hint: 'Think about how a changed Pod template can be rolled out and rolled back.', explanation: 'Each Deployment revision is represented by a ReplicaSet, which lets the Deployment orchestrate rolling updates and retain rollout history.' },
  ],
  keyTakeaway: 'A Deployment manages rollout intent; its ReplicaSet maintains the matching Pods.',
  prerequisites: ['container-pod-node'], nextLessons: ['desired-state-reconciliation'], accent: 'blue',
  ckaDomains: ['Workloads & Scheduling'], jobSkills: ['Rollout diagnosis', 'Workload ownership'],
  sources: [{ label: 'Deployments', url: 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/' }, { label: 'ReplicaSets', url: 'https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/' }],
};
