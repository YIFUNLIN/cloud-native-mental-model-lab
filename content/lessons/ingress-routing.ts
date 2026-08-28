import type { Lesson } from '../../types/lesson';

export const ingressRoutingLesson: Lesson = {
  id: 'ingress-routing', slug: 'ingress-routing', order: 6,
  title: 'Ingress → Service → Pod', shortTitle: 'North-south routing',
  category: 'kubernetes', difficulty: 'intermediate', estimatedMinutes: 12,
  coreQuestion: 'What actually receives internet traffic: the Ingress rule or the Ingress controller?',
  objectives: ['Separate configuration from implementation', 'Trace HTTP paths to Services', 'Diagnose unmatched routes'],
  nodes: [
    { id: 'internet', label: 'client request', type: 'Internet', scope: 'Outside cluster', description: 'Sends HTTP or HTTPS traffic toward the cluster entry point.', meta: 'example.com/api' },
    { id: 'lb', label: 'external address', type: 'Load Balancer', scope: 'Edge entry', description: 'Provides a reachable address and forwards traffic to the controller implementation.', parentId: 'internet', meta: '203.0.113.10' },
    { id: 'controller', label: 'ingress-nginx', type: 'Ingress Controller', scope: 'Running implementation', description: 'Watches Ingress resources and configures a real proxy or load balancer to handle matching traffic.', parentId: 'lb', meta: 'Running Pods' },
    { id: 'resource', label: 'app-routes', type: 'Ingress Resource', scope: 'Routing rules', description: 'An API object containing desired HTTP host/path rules. By itself it does not proxy packets.', parentId: 'controller', meta: '/api · /web' },
    { id: 'api-service', label: 'api-service', type: 'Service', scope: 'Backend identity', description: 'Receives requests whose path matches /api and distributes them to API endpoints.', parentId: 'resource', meta: '/api' },
    { id: 'web-service', label: 'web-service', type: 'Service', scope: 'Backend identity', description: 'Receives requests whose path matches /web.', parentId: 'resource', meta: '/web' },
    { id: 'pods', label: 'ready backends', type: 'Pods', scope: 'Application workloads', description: 'The final application processes reached through their Services.', parentId: 'api-service', meta: 'api replicas' },
  ],
  edges: [{ source: 'internet', target: 'lb', label: 'connects' }, { source: 'lb', target: 'controller', label: 'forwards' }, { source: 'controller', target: 'resource', label: 'implements' }, { source: 'resource', target: 'api-service', label: 'routes' }, { source: 'resource', target: 'web-service', label: 'routes' }, { source: 'api-service', target: 'pods', label: 'targets' }],
  simulation: { type: 'choice-scenario', instruction: 'Send three request paths through the same controller and observe which rule matches.', controlLabel: 'REQUEST PATH', options: [
    { id: 'api', label: '/api/orders', result: '/api rule → api-service', explanation: 'The controller evaluates the Ingress rules and forwards the HTTP request to api-service, which then targets its Pods.', tone: 'success', visualNodes: [{ label: 'Ingress controller', detail: 'request accepted', status: 'selected' }, { label: '/api rule', detail: 'longest matching path', status: 'selected' }, { label: 'api-service', detail: 'backend selected', status: 'healthy' }, { label: 'web-service', detail: 'not selected', status: 'rejected' }], facts: ['Ingress handles HTTP(S) routing', 'Service still performs backend discovery'] },
    { id: 'web', label: '/web', result: '/web rule → web-service', explanation: 'The same entry point can route a different path to another Service without exposing each Pod directly.', tone: 'success', visualNodes: [{ label: 'Ingress controller', detail: 'request accepted', status: 'selected' }, { label: '/web rule', detail: 'path matched', status: 'selected' }, { label: 'web-service', detail: 'backend selected', status: 'healthy' }, { label: 'api-service', detail: 'not selected', status: 'rejected' }], facts: ['One external listener, multiple internal Services', 'Rules are desired configuration'] },
    { id: 'unknown', label: '/admin', result: 'No route matches', explanation: 'No configured path handles /admin. The controller returns its configured default behavior, commonly a 404, rather than guessing a Service.', tone: 'danger', visualNodes: [{ label: 'Ingress controller', detail: 'request received', status: 'warning' }, { label: 'Ingress rules', detail: 'no path match', status: 'failed' }, { label: 'Services', detail: 'not reached', status: 'rejected' }], facts: ['Controller is working', 'The routing rule set is incomplete'] },
  ] },
  questions: [
    { id: 'c06-predict', kind: 'prediction', question: 'You create an Ingress resource but no controller is installed. What should you expect?', options: ['The API object exists, but traffic is not implemented', 'Kubernetes automatically starts NGINX', 'The Service becomes a LoadBalancer'], answer: 'The API object exists, but traffic is not implemented', hint: 'Which part is configuration and which part runs the data plane?', explanation: 'The resource stores desired routing rules. A compatible controller implementation must watch and fulfill those rules.' },
    { id: 'c06-check-1', kind: 'knowledge', question: 'Which component actually processes traffic?', options: ['Ingress resource', 'Ingress controller', 'Pod label'], answer: 'Ingress controller', hint: 'One is an API object; the other is running software.', explanation: 'The controller configures and runs the implementation that receives and forwards traffic.' },
    { id: 'c06-check-2', kind: 'knowledge', question: 'After Ingress selects api-service, which layer tracks the actual API Pods?', options: ['EndpointSlices for the Service', 'The browser', 'The Ingress resource itself'], answer: 'EndpointSlices for the Service', hint: 'Reuse the Service discovery mental model.', explanation: 'Ingress routes to a Service. The Service and its EndpointSlices represent the current backend set.' },
  ],
  keyTakeaway: 'Ingress resources declare HTTP rules; an Ingress controller implements them and routes to Services, not directly by Pod name.',
  prerequisites: ['service-discovery'], nextLessons: ['configuration-injection'], accent: 'lime',
  ckaDomains: ['Services & Networking'], jobSkills: ['Edge routing', '404/503 diagnosis'],
  sources: [{ label: 'Kubernetes Ingress', url: 'https://kubernetes.io/docs/concepts/services-networking/ingress/' }],
};
