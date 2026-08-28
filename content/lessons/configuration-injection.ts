import type { Lesson } from '../../types/lesson';

export const configurationInjectionLesson: Lesson = {
  id: 'configuration-injection', slug: 'configuration-injection', order: 7,
  title: 'ConfigMap / Secret → Pod', shortTitle: 'Runtime configuration',
  category: 'kubernetes', difficulty: 'intermediate', estimatedMinutes: 12,
  coreQuestion: 'When configuration changes, what does a running container actually see?',
  objectives: ['Compare environment and volume injection', 'Understand update behavior', 'Treat Secrets as sensitive delivery, not magic encryption'],
  nodes: [
    { id: 'configmap', label: 'app-config', type: 'ConfigMap', scope: 'Non-sensitive configuration', description: 'Stores configuration data separately from the container image.', meta: 'LOG_LEVEL=info' },
    { id: 'env', label: 'LOG_LEVEL', type: 'Environment Variable', scope: 'Process startup', description: 'Environment values are provided when the container starts. A running process does not automatically receive a changed value.', parentId: 'configmap', meta: 'info' },
    { id: 'file', label: '/etc/app/config', type: 'Mounted File', scope: 'Projected volume', description: 'A ConfigMap volume is eventually updated by the kubelet, although the application must reread the file. subPath mounts do not receive automated updates.', parentId: 'configmap', meta: 'projected' },
    { id: 'secret', label: 'db-credentials', type: 'Secret', scope: 'Sensitive configuration', description: 'Delivers sensitive data through environment variables or volumes. Access control and encryption-at-rest settings still matter.', meta: 'username · password' },
    { id: 'pod', label: 'api-7f4c', type: 'Pod', scope: 'Consumer', description: 'References the ConfigMap and Secret. The delivery method determines runtime update behavior.', parentId: 'secret', meta: 'Running' },
  ],
  edges: [{ source: 'configmap', target: 'env', label: 'injects' }, { source: 'configmap', target: 'file', label: 'mounts' }, { source: 'secret', target: 'pod', label: 'provides' }],
  simulation: { type: 'choice-scenario', instruction: 'Change LOG_LEVEL from info to debug, then inspect what each delivery method sees.', controlLabel: 'RUNNING CONTAINER READS VIA', options: [
    { id: 'env', label: 'Environment variable', result: 'The running process still sees info', explanation: 'The environment was created when the container started. Restart or replace the Pod to inject the new ConfigMap value.', tone: 'warning', visualNodes: [{ label: 'ConfigMap', detail: 'LOG_LEVEL=debug', status: 'selected' }, { label: 'Container env', detail: 'LOG_LEVEL=info', status: 'warning' }, { label: 'Pod', detail: 'restart required for env refresh', status: 'pending' }], facts: ['Config object changed', 'Process environment did not mutate'] },
    { id: 'volume', label: 'Mounted volume file', result: 'The projected file updates eventually', explanation: 'The kubelet periodically refreshes projected ConfigMap volumes. The application still needs to reread the file to use the new value.', tone: 'success', visualNodes: [{ label: 'ConfigMap', detail: 'LOG_LEVEL=debug', status: 'selected' }, { label: 'Mounted file', detail: 'eventually: debug', status: 'healthy' }, { label: 'Application', detail: 'must reread file', status: 'warning' }], facts: ['Update is not instantaneous', 'Application reload behavior is separate'] },
    { id: 'subpath', label: 'subPath mount', result: 'The mounted file remains stale', explanation: 'A container using a ConfigMap through subPath does not receive automated ConfigMap updates for that mount.', tone: 'danger', visualNodes: [{ label: 'ConfigMap', detail: 'LOG_LEVEL=debug', status: 'selected' }, { label: 'subPath file', detail: 'LOG_LEVEL=info', status: 'failed' }, { label: 'Pod', detail: 'replacement needed', status: 'pending' }], facts: ['subPath is an important exception', 'Avoid assuming every volume refreshes'] },
  ] },
  questions: [
    { id: 'c07-predict', kind: 'prediction', question: 'A ConfigMap-backed environment variable changes while the Pod is Running. Does the process automatically see it?', options: ['Always', 'No; the container must be restarted or replaced', 'Only when the Service reloads'], answer: 'No; the container must be restarted or replaced', hint: 'When was the process environment constructed?', explanation: 'Environment variables are injected at container startup. Changing the referenced ConfigMap does not mutate an existing process environment.' },
    { id: 'c07-check-1', kind: 'knowledge', question: 'A normal ConfigMap volume update means the application…', options: ['Must still reread or reload the file', 'Always restarts automatically', 'Receives a new image'], answer: 'Must still reread or reload the file', hint: 'File delivery and application behavior are separate layers.', explanation: 'The kubelet can update the projected file, but Kubernetes cannot guarantee that the application rereads it.' },
    { id: 'c07-check-2', kind: 'knowledge', question: 'Why is base64 in a Secret not sufficient security by itself?', options: ['Base64 is encoding, not encryption', 'Base64 disables RBAC', 'Secrets cannot use volumes'], answer: 'Base64 is encoding, not encryption', hint: 'Can anyone decode base64 without a key?', explanation: 'Secret handling also depends on RBAC, transport security, node access, and encryption-at-rest configuration.' },
  ],
  keyTakeaway: 'Configuration delivery method controls runtime behavior: env values need replacement, projected files may update, and the app must reload them.',
  prerequisites: ['ingress-routing'], nextLessons: ['persistent-storage'], accent: 'cyan',
  ckaDomains: ['Workloads & Scheduling'], jobSkills: ['Configuration rollout', 'Secret hygiene'],
  sources: [{ label: 'Updating ConfigMaps', url: 'https://kubernetes.io/docs/tutorials/configuration/updating-configuration-via-a-configmap/' }, { label: 'Secrets', url: 'https://kubernetes.io/docs/concepts/configuration/secret/' }],
};
