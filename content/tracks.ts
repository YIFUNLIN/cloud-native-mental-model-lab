import type { LessonTrack } from '../types/lesson';

export type LearningTrackDefinition = {
  id: LessonTrack;
  order: number;
  title: string;
  shortTitle: string;
  description: string;
  outcome: string;
};

export const learningTracks: LearningTrackDefinition[] = [
  { id: 'foundations', order: 1, title: 'Kubernetes Mental Model', shortTitle: 'Foundations', description: 'Build the object hierarchy and continuous reconciliation model that every other topic depends on.', outcome: 'Explain who owns state, who observes it, and why Kubernetes repairs drift.' },
  { id: 'workloads', order: 2, title: 'Workloads & Scheduling', shortTitle: 'Workloads', description: 'Operate Pods, controllers, rollout strategies, placement, probes, resources and autoscaling.', outcome: 'Design and troubleshoot reliable workload behavior under change and failure.' },
  { id: 'cluster', order: 3, title: 'Cluster Architecture & Security', shortTitle: 'Cluster', description: 'Understand API flow, etcd, control-plane components, kubeadm, certificates, identities and policy.', outcome: 'Reason about cluster bootstrap, access control and control-plane failure.' },
  { id: 'networking', order: 4, title: 'Networking & Service Discovery', shortTitle: 'Networking', description: 'Trace packets and names across Services, EndpointSlices, Ingress, Gateway API, DNS and NetworkPolicy.', outcome: 'Locate failures by walking the data path one layer at a time.' },
  { id: 'storage', order: 5, title: 'Storage & Stateful Systems', shortTitle: 'Storage', description: 'Connect Pods to claims, volumes, CSI provisioning, topology, expansion and recovery behavior.', outcome: 'Protect state while compute is rescheduled, upgraded or lost.' },
  { id: 'operations', order: 6, title: 'Operations & Troubleshooting', shortTitle: 'Operations', description: 'Practise upgrades, maintenance, backup, restore, debugging, packaging, extensions and observability.', outcome: 'Move from symptom to evidence, root cause and safe corrective action.' },
  { id: 'devops', order: 7, title: 'DevOps & System Design', shortTitle: 'DevOps Design', description: 'Connect CI/CD, GitOps, SLOs, scaling, security and disaster recovery into production architecture.', outcome: 'Make defensible production design decisions and explain their trade-offs.' },
];

export function trackForLesson(lessonId: string): LessonTrack {
  if (['container-pod-node', 'deployment-replicaset-pod', 'desired-state-reconciliation'].includes(lessonId)) return 'foundations';
  if (['scheduler', 'configuration-injection'].includes(lessonId)) return 'workloads';
  if (['service-discovery', 'ingress-routing'].includes(lessonId)) return 'networking';
  if (lessonId === 'persistent-storage') return 'storage';
  if (['gitops-argocd', 'observability-signals'].includes(lessonId)) return 'operations';
  return 'foundations';
}
