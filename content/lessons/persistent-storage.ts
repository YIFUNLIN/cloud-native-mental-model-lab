import type { Lesson } from '../../types/lesson';

export const persistentStorageLesson: Lesson = {
  id: 'persistent-storage', slug: 'persistent-storage', order: 8,
  title: 'Pod → PVC → PV → Storage', shortTitle: 'Persistent storage',
  category: 'kubernetes', difficulty: 'intermediate', estimatedMinutes: 12,
  coreQuestion: 'If a Pod disappears, why can its data survive?',
  objectives: ['Separate compute lifetime from storage lifetime', 'Trace claims to volumes', 'Understand dynamic provisioning and reclaim policy'],
  nodes: [
    { id: 'pod', label: 'postgres-0', type: 'Pod', scope: 'Compute consumer', description: 'Mounts a claim. The Pod can be replaced independently from the persistent storage objects.', meta: 'Running' },
    { id: 'pvc', label: 'data-postgres-0', type: 'PVC', scope: 'Storage request', description: 'Requests capacity, access mode, and optionally a StorageClass. The workload references this claim.', parentId: 'pod', meta: '10Gi · RWO' },
    { id: 'pv', label: 'pvc-8a12', type: 'PV', scope: 'Cluster storage resource', description: 'Represents provisioned storage with a lifecycle independent of an individual Pod.', parentId: 'pvc', meta: 'Bound' },
    { id: 'disk', label: 'volume-4471', type: 'Storage', scope: 'Infrastructure asset', description: 'The actual disk, filesystem, or network storage provided by a CSI driver or other volume plugin.', parentId: 'pv', meta: 'data: orders.db' },
    { id: 'class', label: 'fast-ssd', type: 'StorageClass', scope: 'Provisioning policy', description: 'Describes how storage should be dynamically provisioned, including provisioner and reclaim policy.', meta: 'reclaim: Retain' },
  ],
  edges: [{ source: 'pod', target: 'pvc', label: 'mounts' }, { source: 'pvc', target: 'pv', label: 'binds' }, { source: 'pv', target: 'disk', label: 'represents' }, { source: 'class', target: 'pv', label: 'provisions' }],
  simulation: { type: 'timeline-scenario', instruction: 'Delete the Pod and watch a replacement reconnect through the same claim.', actionLabel: 'Delete postgres-0', frames: [
    { label: 'Pod is serving data', description: 'Compute and storage are connected through the claim.', metric: 'orders.db = 128 MB', visualNodes: [{ label: 'postgres-0', detail: 'Running', status: 'healthy' }, { label: 'PVC', detail: 'Bound to pvc-8a12', status: 'healthy' }, { label: 'Storage', detail: 'orders.db present', status: 'healthy' }] },
    { label: 'Pod is deleted', description: 'The workload process disappears, but the PVC, PV, and backing storage remain.', metric: 'Pod: 0 · Data: intact', visualNodes: [{ label: 'postgres-0', detail: 'Deleted', status: 'failed' }, { label: 'PVC', detail: 'Still Bound', status: 'healthy' }, { label: 'Storage', detail: 'orders.db present', status: 'healthy' }] },
    { label: 'Controller creates replacement', description: 'A new Pod object references the same claim.', metric: 'postgres-1: Pending', visualNodes: [{ label: 'postgres-1', detail: 'Creating', status: 'pending' }, { label: 'PVC', detail: 'Claim available', status: 'selected' }, { label: 'PV', detail: 'Same volume', status: 'healthy' }] },
    { label: 'Volume reattached', description: 'The replacement mounts the claim and reads the existing data.', metric: 'orders.db = 128 MB', visualNodes: [{ label: 'postgres-1', detail: 'Running', status: 'healthy' }, { label: 'PVC → PV', detail: 'Bound', status: 'healthy' }, { label: 'Storage', detail: 'Original data mounted', status: 'selected' }] },
  ] },
  questions: [
    { id: 'c08-predict', kind: 'prediction', question: 'A Pod using a normal persistent PVC is deleted and replaced. Is its data necessarily deleted?', options: ['Yes, Pod and data have one lifecycle', 'No, the PV lifecycle is independent of that Pod', 'Only Services preserve data'], answer: 'No, the PV lifecycle is independent of that Pod', hint: 'Which resource represents storage independently of compute?', explanation: 'Deleting the Pod does not by itself delete its PVC or bound PV. A replacement can mount the same claim, subject to access mode and topology constraints.' },
    { id: 'c08-check-1', kind: 'knowledge', question: 'What does a PVC represent?', options: ['A request for storage', 'The physical Node disk always', 'A Pod restart policy'], answer: 'A request for storage', hint: 'Pods request compute; claims request storage.', explanation: 'A PVC requests storage characteristics. It binds to a matching PV, which represents provisioned storage.' },
    { id: 'c08-check-2', kind: 'knowledge', question: 'What primarily decides what happens after a PVC releases its PV?', options: ['PV reclaim policy', 'Ingress path', 'Pod hostname'], answer: 'PV reclaim policy', hint: 'Retain and Delete are policies at the storage layer.', explanation: 'The reclaim policy controls whether the released storage asset is retained for manual handling or deleted by the provisioner.' },
  ],
  keyTakeaway: 'Pods consume storage through claims; PVs and backing storage have lifecycles independent of an individual Pod.',
  prerequisites: ['configuration-injection'], nextLessons: ['gitops-argocd'], accent: 'blue',
  ckaDomains: ['Storage'], jobSkills: ['Stateful workload recovery', 'PVC/PV diagnosis'],
  sources: [{ label: 'Persistent Volumes', url: 'https://kubernetes.io/docs/concepts/storage/persistent-volumes/' }, { label: 'Storage Classes', url: 'https://kubernetes.io/docs/concepts/storage/storage-classes/' }],
};
