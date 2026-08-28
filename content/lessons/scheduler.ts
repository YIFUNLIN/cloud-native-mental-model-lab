import type { Lesson } from '../../types/lesson';

export const schedulerLesson: Lesson = {
  id: 'scheduler', slug: 'scheduler', order: 4,
  title: 'Pending Pod → Scheduler → Node', shortTitle: 'Scheduling decisions',
  category: 'kubernetes', difficulty: 'beginner', estimatedMinutes: 10,
  coreQuestion: 'How does Kubernetes decide which Node should run a new Pod?',
  objectives: ['Separate scheduling from container startup', 'See filtering before scoring', 'Reason from requests and available capacity'],
  nodes: [
    { id: 'pending-pod', label: 'api-7f4c', type: 'Pending Pod', scope: 'Unbound workload', description: 'A newly created Pod with no Node assigned yet. Its containers cannot start until scheduling completes.', meta: 'request: 500m CPU' },
    { id: 'scheduler', label: 'kube-scheduler', type: 'Scheduler', scope: 'Control plane', description: 'Watches unscheduled Pods, filters infeasible Nodes, scores the feasible set, then records a binding.', parentId: 'pending-pod', meta: 'Filter → Score → Bind' },
    { id: 'node-a', label: 'worker-a', type: 'Node', scope: 'Candidate', description: 'Only 100m CPU remains allocatable for requested workloads, so a 500m request does not fit.', parentId: 'scheduler', meta: '100m available' },
    { id: 'node-b', label: 'worker-b', type: 'Node', scope: 'Candidate', description: 'Has enough requested capacity. If it passes all other constraints, it remains feasible for scoring.', parentId: 'scheduler', meta: '2000m available' },
  ],
  edges: [{ source: 'pending-pod', target: 'scheduler', label: 'awaits' }, { source: 'scheduler', target: 'node-a', label: 'evaluates' }, { source: 'scheduler', target: 'node-b', label: 'evaluates' }],
  simulation: { type: 'choice-scenario', instruction: 'The Pod requests 500m CPU. Pick a candidate and observe the scheduler’s filtering result.', controlLabel: 'BIND POD TO', options: [
    { id: 'node-a', label: 'worker-a · 100m', result: 'worker-a is filtered out', explanation: 'The Pod requests 500m but the Node has only 100m available for requests. Actual CPU usage being low would not make this request fit.', tone: 'danger', visualNodes: [{ label: 'api-7f4c', detail: '500m requested', status: 'pending' }, { label: 'worker-a', detail: 'Insufficient requested capacity', status: 'rejected' }, { label: 'worker-b', detail: 'Feasible candidate', status: 'healthy' }], facts: ['NodeResourcesFit: insufficient CPU', 'Pod remains Pending until a feasible binding exists'] },
    { id: 'node-b', label: 'worker-b · 2000m', result: 'worker-b survives filtering', explanation: 'The Node has enough capacity for the 500m request. The scheduler can score it against other feasible Nodes and bind the Pod.', tone: 'success', visualNodes: [{ label: 'api-7f4c', detail: 'Bound to worker-b', status: 'selected' }, { label: 'worker-a', detail: 'Filtered out', status: 'rejected' }, { label: 'worker-b', detail: '1500m remains', status: 'healthy' }], facts: ['Filter → Score → Bind', 'The kubelet starts containers after binding'] },
  ] },
  questions: [
    { id: 'c04-predict', kind: 'prediction', question: 'No Node satisfies a required nodeSelector. What happens to the Pod?', options: ['It runs on any Node anyway', 'It stays Pending', 'The scheduler creates a Node'], answer: 'It stays Pending', hint: 'A required constraint cannot be ignored during filtering.', explanation: 'With no feasible Node, the Pod remains unscheduled and Pending. The scheduler does not create Nodes; a separate autoscaling system may do that if configured.' },
    { id: 'c04-check-1', kind: 'knowledge', question: 'Which order best matches default scheduling?', options: ['Score → Filter → Start', 'Filter → Score → Bind', 'Bind → Filter → Restart'], answer: 'Filter → Score → Bind', hint: 'First remove impossible Nodes, then rank what remains.', explanation: 'The scheduler filters infeasible Nodes, scores feasible Nodes, then records the selected Node in a binding.' },
    { id: 'c04-check-2', kind: 'knowledge', question: 'Scheduling capacity is primarily checked against…', options: ['Resource requests', 'Current dashboard usage only', 'Container image size'], answer: 'Resource requests', hint: 'Think about the capacity Kubernetes reserves for a workload.', explanation: 'The scheduler uses declared requests when checking whether workloads fit, protecting the Node even when current usage happens to be low.' },
  ],
  keyTakeaway: 'The scheduler filters impossible Nodes, scores feasible Nodes, and binds the Pod; the kubelet runs it afterward.',
  prerequisites: ['desired-state-reconciliation'], nextLessons: ['service-discovery'], accent: 'cyan',
  ckaDomains: ['Workloads & Scheduling', 'Troubleshooting'], jobSkills: ['Pending Pod diagnosis', 'Capacity planning'],
  sources: [{ label: 'Kubernetes Scheduler', url: 'https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/' }, { label: 'Resource management', url: 'https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/' }],
};
