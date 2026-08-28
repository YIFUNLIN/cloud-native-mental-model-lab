import type { Lesson } from '../../types/lesson';

export const desiredStateLesson: Lesson = {
  id: 'desired-state-reconciliation', slug: 'desired-state-reconciliation', order: 3,
  title: 'Desired State & Reconciliation', shortTitle: 'Continuous control loop',
  category: 'kubernetes', difficulty: 'beginner', estimatedMinutes: 10,
  coreQuestion: 'Why does a deleted Pod come back?',
  objectives: ['Separate desired state from actual state', 'Observe a controller detect and correct drift', 'Understand reconciliation as a continuous loop'],
  nodes: [
    { id: 'desired', label: 'replicas: 3', type: 'Desired State', scope: 'Declared intent', description: 'The state stored through the Kubernetes API: three matching Pod replicas should exist.', meta: '3 wanted' },
    { id: 'controller', label: 'ReplicaSet controller', type: 'Controller', scope: 'Control loop', description: 'Continuously watches relevant state and requests changes that move Actual closer to Desired.', meta: 'Watching' },
    { id: 'actual', label: 'running Pods', type: 'Actual State', scope: 'Observed reality', description: 'What currently exists. Failures and deletions can make this temporarily differ from Desired.', meta: '3 running' },
  ],
  edges: [
    { source: 'desired', target: 'controller', label: 'compare' },
    { source: 'actual', target: 'controller', label: 'observe' },
    { source: 'controller', target: 'actual', label: 'correct' },
  ],
  simulation: { type: 'reconciliation', instruction: 'Delete a managed Pod. Predict first, then watch the control loop restore the declared replica count.', desiredReplicas: 3 },
  questions: [
    { id: 'c03-predict', kind: 'prediction', question: 'You delete one of three ReplicaSet-managed Pods. Desired remains 3. What happens?', options: ['Actual stays at 2 until another apply', 'The controller requests a replacement Pod', 'Desired automatically changes to 2'], answer: 'The controller requests a replacement Pod', hint: 'Which value is the declared intent: Desired or Actual?', explanation: 'Deleting a managed Pod makes Actual equal 2 while Desired remains 3. The ReplicaSet controller notices the mismatch and requests a replacement, bringing Actual back toward 3.' },
    { id: 'c03-check-1', kind: 'knowledge', question: 'What best describes a Kubernetes controller?', options: ['A one-time command runner', 'A continuous control loop', 'A container image registry'], answer: 'A continuous control loop', hint: 'It keeps watching even after the first change succeeds.', explanation: 'Controllers continuously watch cluster state and make or request changes when actual state drifts from desired state.' },
    { id: 'c03-check-2', kind: 'knowledge', question: 'If you delete a standalone Pod with no owning controller, will this ReplicaSet loop replace it?', options: ['Always', 'No — no ReplicaSet owns that desired state', 'Only after five minutes'], answer: 'No — no ReplicaSet owns that desired state', hint: 'Reconciliation needs a controller and declared intent.', explanation: 'Kubernetes does not recreate every deleted Pod automatically. A controller such as a ReplicaSet must own the desired state that calls for a replacement.' },
  ],
  keyTakeaway: 'Kubernetes continuously moves Actual State toward Desired State; it is a control loop, not a one-time command.',
  prerequisites: ['deployment-replicaset-pod'], nextLessons: ['scheduler'], accent: 'lime',
  ckaDomains: ['Workloads & Scheduling', 'Troubleshooting', 'Cluster Architecture, Installation & Configuration'], jobSkills: ['Control-loop reasoning', 'Drift diagnosis'],
  sources: [{ label: 'Kubernetes controllers', url: 'https://kubernetes.io/docs/concepts/architecture/controller/' }],
};
