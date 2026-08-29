import { createOperationalLesson } from './operational-lesson-factory';

export const networkFoundationsLesson = createOperationalLesson({
  id: 'network-request-journey', order: 26, title: 'DNS → TCP → TLS → HTTP → Pod', shortTitle: 'Network Journey', track: 'networking', difficulty: 'beginner', minutes: 28,
  coreQuestion: 'What actually happens between typing a URL and a Kubernetes Pod returning HTTP 200?',
  objectives: ['Separate name resolution, transport, encryption and application protocols', 'Trace ports and addresses through Kubernetes routing', 'Locate a failure at the earliest broken layer'],
  components: [
    { type: 'DNS', label: 'Name Resolution', scope: 'Client and resolver', description: 'Maps a hostname to an address. It does not establish a connection or know whether the application is healthy.', meta: 'name → IP' },
    { type: 'TCP/TLS', label: 'Secure Connection', scope: 'Transport and security', description: 'TCP creates a reliable byte stream to a port; TLS authenticates and encrypts that stream.', meta: 'IP:443' },
    { type: 'HTTP/Ingress', label: 'Layer 7 Routing', scope: 'Edge', description: 'HTTP Host and path provide application-level routing information to the Ingress Controller.', meta: 'Host + path' },
    { type: 'Service/Pod', label: 'Cluster Backend', scope: 'Kubernetes data plane', description: 'Service and EndpointSlice select a ready Pod address; the application must listen on the target port.', meta: 'ClusterIP → PodIP:port' },
  ],
  scenario: { instruction: 'Advance a request layer by layer, then inject DNS, TCP and empty-endpoint failures.', controlLabel: 'PACKET PATH', options: [
    { label: 'DNS record missing', result: 'Stops before TCP', explanation: 'Without a destination address the client cannot begin the connection.', tone: 'danger', facts: ['Name layer failed', 'No SYN sent'] },
    { label: 'Service has no endpoint', result: 'Front door works, backend fails', explanation: 'DNS, TCP, TLS and HTTP routing may all succeed before the empty backend set is discovered.', tone: 'warning', facts: ['Layered evidence', 'Endpoint readiness'] },
  ] },
  prediction: { question: 'DNS resolution succeeds, but TCP port 443 is blocked. Does the server receive an HTTP GET?', options: ['No, the transport connection never forms', 'Yes, DNS carries the HTTP request', 'Yes, Service retries it through UDP'], answer: 'No, the transport connection never forms', hint: 'HTTP needs a transport connection first.', explanation: 'DNS provided an address only. A failed TCP handshake means TLS and HTTP never begin.' },
  checks: [
    { question: 'Which HTTP information lets an Ingress Controller route multiple domains on one IP?', options: ['Host header and request path', 'TCP sequence number', 'Pod restartCount'], answer: 'Host header and request path', hint: 'This is application-layer routing.', explanation: 'Ingress commonly routes by the HTTP Host and path after the connection reaches the controller.' },
    { question: 'A Service resolves and Ingress matches, but EndpointSlice is empty. What is the most direct symptom?', options: ['The entrance has no ready Kubernetes backend', 'DNS must return NXDOMAIN', 'TLS certificate automatically expires'], answer: 'The entrance has no ready Kubernetes backend', hint: 'The failure is after name and route selection.', explanation: 'The stable Service can exist while selector/readiness produces no ready destinations.' },
  ],
  keyTakeaway: 'A web request crosses distinct layers: DNS finds an address, TCP connects to a port, TLS secures it, HTTP expresses intent, and Kubernetes selects a ready backend.',
  prerequisites: ['container-pod-node'], nextLessons: ['service-discovery', 'cluster-dns'], ckaDomains: ['Services & Networking'], jobSkills: ['Packet-path diagnosis', 'HTTP/TLS fundamentals', 'Kubernetes networking'],
  sources: [
    { label: 'IETF DNS concepts (RFC 1034)', url: 'https://www.rfc-editor.org/rfc/rfc1034' },
    { label: 'IETF TCP (RFC 9293)', url: 'https://www.rfc-editor.org/rfc/rfc9293' },
    { label: 'IETF HTTP semantics (RFC 9110)', url: 'https://www.rfc-editor.org/rfc/rfc9110' },
    { label: 'Kubernetes Service networking', url: 'https://kubernetes.io/docs/concepts/services-networking/service/' },
  ],
  detail: {
    overview: ['Networking becomes easier when you stop treating “the network” as one box. Each layer transforms or transports different information and exposes different failure evidence.', 'The fastest troubleshooting method is to test from the earliest dependency forward: name, address, route, port, TLS, HTTP route, Service endpoint, then application response.'],
    deepDives: [
      { title: 'Names are not connections', explanation: 'DNS answers a mapping question. A successful answer proves neither reachability nor application health.', points: ['Record the exact queried name and returned address', 'Test from the same namespace/network context as the failing client'], misconception: 'nslookup success does not mean curl must succeed.' },
      { title: 'IP locates a host; port locates a socket', explanation: 'TCP uses source/destination addresses and ports to identify a connection. A firewall, route or missing listener can stop the handshake.', points: ['Timeout and connection refused suggest different evidence', 'HTTP is not sent until a transport exists'] },
      { title: 'Kubernetes adds stable and dynamic hops', explanation: 'Ingress and Service provide stable routing intent while EndpointSlices track replaceable Pod addresses.', points: ['Follow targetPort to the application listener', 'Read readiness before blaming load balancing'] },
    ],
    operationalFlow: [
      { phase: 'Resolve', actor: 'Client resolver + DNS', action: 'Translate hostname to ingress address', evidence: 'DNS answer, TTL and queried name' },
      { phase: 'Connect', actor: 'Client TCP/TLS stack', action: 'Reach port 443 and establish an encrypted channel', evidence: 'Handshake timing, certificate and socket result' },
      { phase: 'Route', actor: 'Ingress Controller', action: 'Use HTTP Host/path to choose a Service', evidence: 'Controller route and access log' },
      { phase: 'Deliver', actor: 'Service data plane + application', action: 'Choose ready endpoint and deliver to targetPort', evidence: 'EndpointSlice, packet and application response' },
    ],
    commands: [
      { command: 'dig api.example.com', purpose: 'Ask only the name-to-address question.', observe: 'Answer address, response code, resolver and TTL.' },
      { command: 'curl -vk https://api.example.com/health', purpose: 'Expose TCP, TLS and HTTP phases in one client trace.', observe: 'Where output stops: connect, certificate, HTTP status or body.' },
      { command: 'kubectl get svc,endpointslice -n <namespace>', purpose: 'Compare stable Service intent with ready backend addresses.', observe: 'Port/targetPort and ready endpoint count.' },
    ],
    incident: { title: 'The hostname works, the API does not', symptom: 'dig returns the correct load balancer IP, but curl times out before showing certificate details.', evidence: ['DNS status NOERROR', 'TCP connect to 443 times out', 'No TLS handshake output'], options: ['The failure is at or before TCP reachability to port 443', 'The Pod JSON response is invalid', 'The EndpointSlice must have a wrong label'], answer: 'The failure is at or before TCP reachability to port 443', hint: 'What is the earliest phase that did not complete?', explanation: 'DNS completed, but TLS never started because TCP could not connect. Investigate route, firewall/security policy, load balancer listener and reachability before HTTP or Pod logic.' },
    practiceTasks: [
      { title: 'Narrate one request', task: 'Explain every address, port and protocol change from laptop to Pod.', successCriteria: ['DNS separated from connection', 'TCP/TLS/HTTP ordered', 'Ingress, Service and endpoint roles named'], solution: 'Draw client → DNS → load balancer:443 → Ingress → Service:port → PodIP:targetPort and label the evidence at each hop.' },
      { title: 'Diagnose three stop points', task: 'Compare NXDOMAIN, TCP timeout and Service with zero endpoints.', successCriteria: ['Earliest failed layer identified', 'One confirming test per failure', 'Unrelated layers not blamed'], solution: 'Use dig for names, a TCP/TLS-aware client for reachability, and Service/EndpointSlice inspection for Kubernetes backends.' },
    ],
  },
});

