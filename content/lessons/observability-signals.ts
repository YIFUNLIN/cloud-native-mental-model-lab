import type { Lesson } from '../../types/lesson';

export const observabilitySignalsLesson: Lesson = {
  id: 'observability-signals', slug: 'observability-signals', order: 10,
  title: 'Application → Logs · Metrics · Traces', shortTitle: 'Observability signals',
  category: 'observability', difficulty: 'intermediate', estimatedMinutes: 13,
  coreQuestion: 'Latency is rising—what can each telemetry signal prove, and what can it not?',
  objectives: ['Map questions to the right telemetry signal', 'Correlate signals during an incident', 'Follow latency across service boundaries'],
  nodes: [
    { id: 'request', label: 'checkout request', type: 'Request', scope: 'User interaction', description: 'A single transaction crosses several components. Correlation context lets its telemetry be connected.', meta: 'trace_id: 7bc1' },
    { id: 'app', label: 'checkout-api', type: 'Application', scope: 'Signal source', description: 'Emits structured events, measurements, and spans while processing traffic.', parentId: 'request', meta: 'p95: 1.8 s' },
    { id: 'logs', label: 'Logs', type: 'Event records', scope: 'What happened', description: 'Discrete timestamped records can carry error messages, state, and contextual fields such as a trace ID.', parentId: 'app', meta: 'payment timeout' },
    { id: 'metrics', label: 'Metrics', type: 'Aggregated measurements', scope: 'How much / how long', description: 'Numeric time-series reveal trends, rates, saturation, and latency distributions across many requests.', parentId: 'app', meta: 'p95 latency ↑' },
    { id: 'traces', label: 'Traces', type: 'Request path', scope: 'Where time went', description: 'Spans reconstruct one request across service boundaries and show the duration and relationships of its operations.', parentId: 'app', meta: 'payment span: 1.6 s' },
    { id: 'backend', label: 'payment-api', type: 'Downstream service', scope: 'Dependency', description: 'A trace connects the slow checkout request to this dependency; logs can then explain the concrete failure.', parentId: 'traces', meta: 'deadline exceeded' },
  ],
  edges: [{ source: 'request', target: 'app', label: 'enters' }, { source: 'app', target: 'logs', label: 'emits' }, { source: 'app', target: 'metrics', label: 'records' }, { source: 'app', target: 'traces', label: 'creates spans' }, { source: 'traces', target: 'backend', label: 'follows call' }, { source: 'backend', target: 'logs', label: 'explains error' }],
  simulation: { type: 'choice-scenario', instruction: 'API latency suddenly increases. Choose the first question you need answered and observe which signal leads the investigation.', controlLabel: 'INCIDENT QUESTION', options: [
    { id: 'trend', label: 'When and how much?', result: 'Start with metrics', explanation: 'Latency percentiles and request/error rates show scope, timing, and whether the symptom is broad or isolated.', tone: 'info', visualNodes: [{ label: 'Metrics', detail: 'p95 240ms → 1.8s', status: 'selected' }, { label: 'Logs', detail: 'many individual events', status: 'healthy' }, { label: 'Traces', detail: 'sample request paths', status: 'healthy' }], facts: ['Metrics reveal the trend at 14:32', 'They do not alone identify the exact downstream operation'] },
    { id: 'path', label: 'Where is time spent?', result: 'Follow a distributed trace', explanation: 'A trace breaks one request into spans and attributes 1.6 seconds to the payment-api call.', tone: 'success', visualNodes: [{ label: 'checkout-api', detail: '120 ms', status: 'healthy' }, { label: 'payment-api', detail: '1.6 s', status: 'selected' }, { label: 'database', detail: '42 ms', status: 'healthy' }], facts: ['Trace ID: 7bc1', 'The slow dependency is localized before reading every log'] },
    { id: 'cause', label: 'What exactly failed?', result: 'Inspect correlated logs', explanation: 'Structured logs carrying the same trace ID reveal a deadline-exceeded error and the relevant runtime context.', tone: 'danger', visualNodes: [{ label: 'Trace 7bc1', detail: 'payment span selected', status: 'selected' }, { label: 'payment log', detail: 'deadline exceeded', status: 'failed' }, { label: 'retry policy', detail: '3 attempts', status: 'warning' }], facts: ['Logs provide detailed event context', 'Correlation avoids searching unrelated requests'] },
  ] },
  questions: [
    { id: 'c10-predict', kind: 'prediction', question: 'You know p95 latency rose, but need to find which service consumed the time for one request. Use:', options: ['A distributed trace', 'Only a deployment replica count', 'A Secret value'], answer: 'A distributed trace', hint: 'Which signal represents a request as connected spans?', explanation: 'A trace follows one request across services and shows duration per span, localizing the slow operation.' },
    { id: 'c10-check-1', kind: 'knowledge', question: 'Which signal best shows an error-rate trend across all requests?', options: ['Metrics', 'One uncorrelated log line', 'A Service selector'], answer: 'Metrics', hint: 'Think aggregation over time.', explanation: 'Metrics aggregate numeric measurements and make rates, percentiles, and trends efficient to query and alert on.' },
    { id: 'c10-check-2', kind: 'knowledge', question: 'Why attach trace IDs to structured logs?', options: ['To correlate event detail with a request path', 'To schedule Pods on Nodes', 'To encrypt Secrets automatically'], answer: 'To correlate event detail with a request path', hint: 'The three signals become more useful when they connect.', explanation: 'A trace ID links logs to the relevant request and spans, reducing the search space during an incident.' },
  ],
  keyTakeaway: 'Metrics show the shape of a problem, traces show where one request spent time, and correlated logs explain the detailed event—strong diagnosis combines them.',
  prerequisites: ['gitops-argocd'], nextLessons: [], accent: 'cyan',
  ckaDomains: ['Troubleshooting'], jobSkills: ['Incident triage', 'Telemetry correlation', 'Latency diagnosis'],
  sources: [{ label: 'OpenTelemetry signals', url: 'https://opentelemetry.io/docs/concepts/signals/' }, { label: 'Observability primer', url: 'https://opentelemetry.io/docs/concepts/observability-primer/' }],
};
