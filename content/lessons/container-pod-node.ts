import type { Lesson } from '../../types/lesson';

export const containerPodNodeLesson: Lesson = {
  id: 'container-pod-node', slug: 'container-pod-node', order: 1,
  title: 'Container → Pod → Node', shortTitle: 'Runtime hierarchy',
  category: 'kubernetes', difficulty: 'beginner', estimatedMinutes: 8,
  coreQuestion: 'Where does your application actually run?',
  objectives: ['See the runtime hierarchy from Node to Container', 'Distinguish machine, scheduling, and process scope', 'Predict what a container failure affects'],
  nodes: [
    { id: 'cluster', label: 'demo-cluster', type: 'Cluster', scope: 'Cluster scope', description: 'The whole Kubernetes environment: its control plane plus one or more worker Nodes.' },
    { id: 'node-a', label: 'worker-01', type: 'Node', scope: 'Machine scope', description: 'A physical or virtual worker machine. Kubernetes places Pods onto Nodes.', parentId: 'cluster', meta: '4 CPU · 8 GiB' },
    { id: 'pod-web', label: 'web-7d9f', type: 'Pod', scope: 'Scheduling scope', description: 'The smallest deployable Kubernetes object. Every container in this Pod is co-located and co-scheduled.', parentId: 'node-a', meta: 'Running' },
    { id: 'container-nginx', label: 'nginx', type: 'Container', scope: 'Process scope', description: 'The packaged application process. It runs inside a Pod, not directly as a Kubernetes workload.', parentId: 'pod-web', meta: 'Ready' },
  ],
  edges: [
    { source: 'cluster', target: 'node-a', label: 'contains' },
    { source: 'node-a', target: 'pod-web', label: 'hosts' },
    { source: 'pod-web', target: 'container-nginx', label: 'runs' },
  ],
  simulation: { type: 'hierarchy-explore', instruction: 'Inspect Node, Pod, and Container. Watch how the scope narrows at every layer.' },
  questions: [
    { id: 'c01-predict', kind: 'prediction', question: 'The nginx container crashes. Does worker-01 disappear?', options: ['Yes — the Node belongs to the container', 'No — the failure is inside the Pod', 'Only if the image is deleted'], answer: 'No — the failure is inside the Pod', hint: 'Which object is the machine, and which is only a process on that machine?', explanation: 'The Node is the worker machine, so it remains. The kubelet may restart the failed container according to the Pod restart policy; a container failure does not delete the Node.' },
    { id: 'c01-check-1', kind: 'knowledge', question: 'Which object is Kubernetes’ smallest deployable compute unit?', options: ['Container', 'Pod', 'Node'], answer: 'Pod', hint: 'Kubernetes schedules this object as a unit.', explanation: 'Kubernetes schedules Pods. A Pod contains one or more containers that are co-located and co-scheduled.' },
    { id: 'c01-check-2', kind: 'knowledge', question: 'Two containers in the same Pod are scheduled…', options: ['Onto the same Node', 'Onto different Nodes for safety', 'Directly onto the control plane'], answer: 'Onto the same Node', hint: 'A Pod is one scheduling unit.', explanation: 'Containers in one Pod are co-located on the same Node and share the Pod’s runtime context.' },
  ],
  keyTakeaway: 'Kubernetes schedules Pods onto Nodes; containers run together inside those Pods.',
  prerequisites: [], nextLessons: ['deployment-replicaset-pod'], accent: 'cyan',
  ckaDomains: ['Workloads & Scheduling', 'Cluster Architecture, Installation & Configuration'], jobSkills: ['Runtime hierarchy', 'Container failure triage'],
  sources: [{ label: 'Pods', url: 'https://kubernetes.io/docs/concepts/workloads/pods/' }, { label: 'Nodes', url: 'https://kubernetes.io/docs/concepts/architecture/nodes/' }],
};
