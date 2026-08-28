import type { Lesson } from '../../types/lesson';

export const serviceDiscoveryLesson: Lesson = {
  id: 'service-discovery', slug: 'service-discovery', order: 5,
  title: 'Service → EndpointSlice → Pod', shortTitle: 'Service discovery',
  category: 'kubernetes', difficulty: 'beginner', estimatedMinutes: 12,
  coreQuestion: 'How does a stable Service keep finding short-lived Pods?',
  objectives: ['Connect selectors to Pod labels', 'See EndpointSlices track backends', 'Diagnose a Service with no endpoints'],
  nodes: [
    { id: 'client', label: 'frontend', type: 'Client', scope: 'Caller', description: 'Calls a stable Service address instead of tracking individual Pod IPs.', meta: 'GET /' },
    { id: 'service', label: 'web', type: 'Service', scope: 'Stable network identity', description: 'Defines a logical set of backends and a stable way for clients to reach them.', parentId: 'client', meta: 'selector: app=web' },
    { id: 'slice', label: 'web-k9x2', type: 'EndpointSlice', scope: 'Backend inventory', description: 'Represents the current network endpoints backing this Service. Kubernetes updates it as matching Pods change.', parentId: 'service', meta: '2 ready endpoints' },
    { id: 'web-a', label: '10.2.0.11', type: 'Pod', scope: 'Backend', description: 'Matches app=web and is ready, so its address is an endpoint.', parentId: 'slice', meta: 'app=web' },
    { id: 'web-b', label: '10.2.0.12', type: 'Pod', scope: 'Backend', description: 'Also matches app=web. The client does not need to know this Pod name.', parentId: 'slice', meta: 'app=web' },
    { id: 'api-a', label: '10.2.0.21', type: 'Pod', scope: 'Non-matching workload', description: 'Has app=api, so it is not selected by the web Service.', parentId: 'slice', meta: 'app=api' },
  ],
  edges: [{ source: 'client', target: 'service', label: 'calls' }, { source: 'service', target: 'slice', label: 'discovers via' }, { source: 'slice', target: 'web-a', label: 'lists' }, { source: 'slice', target: 'web-b', label: 'lists' }, { source: 'slice', target: 'api-a', label: 'compares' }],
  simulation: { type: 'choice-scenario', instruction: 'Change the Service selector. Watch the EndpointSlice backend set change immediately.', controlLabel: 'SERVICE SELECTOR', options: [
    { id: 'web', label: 'app=web', result: 'Two web endpoints discovered', explanation: 'Both ready Pods carrying app=web match the selector and appear in the Service’s EndpointSlice.', tone: 'success', visualNodes: [{ label: 'Service web', detail: 'selector app=web', status: 'selected' }, { label: 'web-a', detail: 'endpoint 10.2.0.11', status: 'healthy' }, { label: 'web-b', detail: 'endpoint 10.2.0.12', status: 'healthy' }, { label: 'api-a', detail: 'label does not match', status: 'rejected' }], facts: ['EndpointSlice: 2 ready endpoints', 'Traffic has two eligible backends'] },
    { id: 'api', label: 'app=api', result: 'The backend set switches to api-a', explanation: 'Selectors do not understand application intent. They match labels exactly, so the same Service now targets the API Pod.', tone: 'warning', visualNodes: [{ label: 'Service web', detail: 'selector app=api', status: 'warning' }, { label: 'web-a', detail: 'no longer selected', status: 'rejected' }, { label: 'web-b', detail: 'no longer selected', status: 'rejected' }, { label: 'api-a', detail: 'endpoint 10.2.0.21', status: 'selected' }], facts: ['EndpointSlice: 1 ready endpoint', 'A syntactically valid selector can still be operationally wrong'] },
    { id: 'typo', label: 'app=weeb', result: 'No endpoints', explanation: 'No Pod carries this exact label. The Service still exists, but there is no backend address to receive traffic.', tone: 'danger', visualNodes: [{ label: 'Service web', detail: 'selector app=weeb', status: 'failed' }, { label: 'EndpointSlice', detail: '0 ready endpoints', status: 'failed' }, { label: 'All Pods', detail: 'no label match', status: 'rejected' }], facts: ['Service object: healthy', 'Data path: broken because endpoints are empty'] },
  ] },
  questions: [
    { id: 'c05-predict', kind: 'prediction', question: 'One ready web Pod crashes while another remains healthy. What should clients see?', options: ['The Service name disappears', 'EndpointSlice drops the failed backend and traffic uses the remaining one', 'All Pods are renamed'], answer: 'EndpointSlice drops the failed backend and traffic uses the remaining one', hint: 'The stable identity and backend inventory are separate objects.', explanation: 'The Service remains stable. Kubernetes updates its EndpointSlices as ready matching backends change, so traffic can continue to eligible endpoints.' },
    { id: 'c05-check-1', kind: 'knowledge', question: 'A Service usually selects Pods by…', options: ['Pod names', 'Labels', 'Container image digests'], answer: 'Labels', hint: 'The relationship is declarative and many-to-many.', explanation: 'A Service selector matches Pod labels. Pod names are not the discovery relationship.' },
    { id: 'c05-check-2', kind: 'knowledge', question: 'Service exists, Pods are Running, but EndpointSlice has zero endpoints. Check first:', options: ['Selector and labels', 'Deployment revision history', 'Node hostname length'], answer: 'Selector and labels', hint: 'Why would Running Pods not enter the backend inventory?', explanation: 'A selector/label mismatch is a common root cause of a healthy-looking Service with no backends.' },
  ],
  keyTakeaway: 'A Service is stable because EndpointSlices continuously track ready backends selected by labels, not Pod names.',
  prerequisites: ['scheduler'], nextLessons: ['ingress-routing'], accent: 'blue',
  ckaDomains: ['Services & Networking', 'Troubleshooting'], jobSkills: ['No-endpoints diagnosis', 'Service discovery'],
  sources: [{ label: 'Kubernetes Service', url: 'https://kubernetes.io/docs/concepts/services-networking/service/' }],
};
