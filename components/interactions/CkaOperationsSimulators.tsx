'use client';

import { useState } from 'react';
import type { InteractionComponentProps } from './types';

export function ResourceBudgetSimulator({ onComplete }: InteractionComponentProps) {
  const [request, setRequest] = useState(1500);
  const [limit, setLimit] = useState(2000);
  const scheduled = 3000 + request <= 4000;
  const changeRequest = () => { setRequest(1000); onComplete(); };
  return <div className="guided-simulator cka-sim resource-sim">
    <Guide label="SCHEDULER BUDGET" copy={scheduled ? 'Pod C now fits because total requests equal Node capacity.' : 'Make the Pending Pod fit. Which value does the scheduler reserve?'} />
    <div className="budget-node"><header><span>NODE / worker-a</span><strong>4 CPU allocatable</strong></header><div className="budget-meter"><i style={{ width: `${Math.min(100, (3000 + request) / 40)}%` }} /></div><small>Requested: {3000 + request}m / 4000m</small></div>
    <div className="budget-pods">{[1500, 1500].map((cpu, index) => <article key={index}><span>POD {String.fromCharCode(65 + index)}</span><strong>{cpu}m request</strong><small>Scheduled</small></article>)}<article className={scheduled ? 'success' : 'pending'}><span>POD C</span><strong>{request}m request · {limit}m limit</strong><small>{scheduled ? 'Scheduled' : 'Pending · Insufficient cpu'}</small></article></div>
    <div className="sim-choice-row"><button type="button" onClick={() => setLimit(8000)}>Raise limit to 8 CPU</button><button className={scheduled ? 'selected' : ''} type="button" onClick={changeRequest}>Lower request to 1000m</button></div>
    <Feedback tone={scheduled ? 'success' : 'info'} title={scheduled ? 'Scheduled' : limit === 8000 ? 'Still Pending' : 'Choose a change'} body={scheduled ? 'Scheduling uses requests. The limit affects runtime enforcement, not placement capacity.' : limit === 8000 ? 'A higher limit did not create schedulable capacity because requests still total 4500m.' : 'Try changing one value and observe the Node budget.'} />
  </div>;
}

export function AffinityPlacementSimulator({ onComplete }: InteractionComponentProps) {
  const [result, setResult] = useState<{ node: string; ok: boolean; why: string } | null>(null);
  const nodes = [
    { id: 'A', labels: 'disk=hdd · zone=east', existing: 'app=web', why: 'required disk=ssd does not match.' },
    { id: 'B', labels: 'disk=ssd · zone=east', existing: 'app=web', why: 'required label matches, but required Pod anti-affinity conflicts with app=web on this hostname.' },
    { id: 'C', labels: 'disk=ssd · zone=west', existing: 'none', why: 'both required rules pass.' },
  ];
  const choose = (node: typeof nodes[number]) => { const ok = node.id === 'C'; setResult({ node: node.id, ok, why: node.why }); if (ok) onComplete(); };
  return <div className="guided-simulator cka-sim affinity-sim"><Guide label="PLACEMENT PUZZLE" copy="Place the Pod where every required rule is true. Preferred rules would only affect scoring." />
    <div className="placement-pod"><span>PENDING POD</span><strong>disk In [ssd]</strong><small>required anti-affinity: app=web / topologyKey hostname</small></div>
    <div className="placement-nodes">{nodes.map((node) => <button className={result?.node === node.id ? result.ok ? 'success' : 'failure' : ''} type="button" key={node.id} onClick={() => choose(node)}><span>NODE {node.id}</span><strong>{node.labels}</strong><small>Existing web Pod: {node.existing}</small></button>)}</div>
    <Feedback tone={result ? result.ok ? 'success' : 'danger' : 'info'} title={result ? result.ok ? `Scheduled on Node ${result.node}` : `Node ${result.node} rejected` : 'Filter, then score'} body={result?.why ?? 'Required affinity and anti-affinity are hard filters. A Node must pass all of them before preferences are scored.'} />
  </div>;
}

export function NetworkPolicySimulator({ onComplete }: InteractionComponentProps) {
  const [deny, setDeny] = useState(false);
  const [allowFrontend, setAllowFrontend] = useState(false);
  const complete = () => { setAllowFrontend(true); if (deny) onComplete(); };
  return <div className="guided-simulator cka-sim policy-sim"><Guide label="ZERO-TRUST TRAFFIC" copy={!deny ? 'Start by applying ingress default-deny to the API Pods.' : !allowFrontend ? 'Now add one explicit allow path from frontend on TCP 8080.' : 'Only the intended source and port can enter.'} />
    <div className="policy-map"><Traffic source="frontend" target="api:8080" allowed={!deny || allowFrontend} /><Traffic source="batch" target="api:8080" allowed={!deny} /><Traffic source="frontend" target="api:9090" allowed={!deny} /></div>
    <div className="sim-choice-row"><button className={deny ? 'selected' : ''} type="button" onClick={() => setDeny(true)}>Apply default deny</button><button className={allowFrontend ? 'selected' : ''} type="button" disabled={!deny} onClick={complete}>Allow frontend → api:8080</button><button type="button" onClick={() => { setDeny(false); setAllowFrontend(false); }}>Reset</button></div>
    <Feedback tone={allowFrontend ? 'success' : deny ? 'warning' : 'info'} title={allowFrontend ? 'Least-privilege path restored' : deny ? 'All selected ingress is denied' : 'No selecting policy: traffic allowed'} body="NetworkPolicy is additive. A default-deny selects Pods, then allow policies add permitted peers and ports; they do not run in top-to-bottom firewall order." />
  </div>;
}

export function RbacAuthorizerSimulator({ onComplete }: InteractionComponentProps) {
  const [seen, setSeen] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  const checks = [
    { subject: 'dev-sa', verb: 'get', resource: 'pods', namespace: 'shop', allowed: true, why: 'Role pod-reader grants get/list/watch on Pods in shop.' },
    { subject: 'dev-sa', verb: 'delete', resource: 'secrets', namespace: 'shop', allowed: false, why: 'No bound Role grants delete on Secrets. Default deny applies.' },
    { subject: 'ops-sa', verb: 'get', resource: 'nodes', namespace: 'cluster scope', allowed: true, why: 'ClusterRole node-reader is bound to ops-sa.' },
  ];
  const run = (index: number) => { setActive(index); const key = String(index); const next = seen.includes(key) ? seen : [...seen, key]; setSeen(next); if (next.length === checks.length) onComplete(); };
  const check = checks[active];
  return <div className="guided-simulator cka-sim rbac-sim"><Guide label="AUTHORIZATION LAB" copy="Ask exact subject + verb + resource + scope questions. Authentication alone never grants an action." />
    <div className="rbac-request"><span>Subject <b>{check.subject}</b></span><span>Verb <b>{check.verb}</b></span><span>Resource <b>{check.resource}</b></span><span>Scope <b>{check.namespace}</b></span><strong className={check.allowed ? 'allowed' : 'denied'}>{check.allowed ? 'ALLOW' : 'DENY'}</strong></div>
    <div className="sim-choice-row">{checks.map((item, index) => <button className={active === index ? 'selected' : ''} type="button" key={`${item.subject}-${item.verb}`} onClick={() => run(index)}>{item.subject}: {item.verb} {item.resource}</button>)}</div>
    <Feedback tone={check.allowed ? 'success' : 'danger'} title={check.allowed ? 'Authorization allowed' : 'Authorization denied'} body={check.why} />
  </div>;
}

export function ClusterDnsSimulator({ onComplete }: InteractionComponentProps) {
  const [query, setQuery] = useState('api');
  const [pods, setPods] = useState(true);
  const resolves = query !== 'api';
  const test = () => { if (resolves && !pods) onComplete(); };
  return <div className="guided-simulator cka-sim dns-sim"><Guide label="DNS VS ENDPOINTS" copy={!resolves ? 'The client is in namespace frontend; api is in backend. Try a namespace-qualified name.' : pods ? 'Name resolution works. Remove all backend Pods and query again.' : 'DNS still resolves the Service, but the connection has no ready endpoint.'} />
    <div className="dns-terminal"><span>frontend/client $ nslookup</span><strong>{query}</strong><code>{resolves ? 'Name: api.backend.svc.cluster.local\nAddress: 10.96.18.40' : '** server can’t find api.frontend.svc.cluster.local: NXDOMAIN'}</code><small>HTTP: {resolves && pods ? '200 via EndpointSlice' : resolves ? 'timeout / no ready endpoints' : 'not attempted'}</small></div>
    <div className="sim-choice-row">{['api', 'api.backend', 'api.backend.svc.cluster.local'].map((name) => <button className={query === name ? 'selected' : ''} type="button" key={name} onClick={() => setQuery(name)}>{name}</button>)}<button type="button" disabled={!resolves} onClick={() => setPods(false)}>Delete API Pods</button><button type="button" onClick={test}>Query & connect</button></div>
    <Feedback tone={!resolves ? 'danger' : pods ? 'success' : 'warning'} title={!resolves ? 'NXDOMAIN in current namespace' : 'Service name resolves'} body={!resolves ? 'A short Service name is expanded with the client Pod namespace.' : pods ? 'CoreDNS returned the stable Service ClusterIP; EndpointSlice supplied ready destinations.' : 'Service DNS existence and backend readiness are separate layers. Inspect EndpointSlices next.'} />
  </div>;
}

export function JobControllerSimulator({ onComplete }: InteractionComponentProps) {
  const [tick, setTick] = useState(0);
  const [policy, setPolicy] = useState<'Forbid' | 'Allow'>('Forbid');
  const [observedForbid, setObservedForbid] = useState(false);
  const advance = () => { const next = tick + 1; setTick(next); if (policy === 'Forbid' && next === 2) setObservedForbid(true); if (policy === 'Allow' && observedForbid) onComplete(); };
  const running = policy === 'Allow' && tick >= 3 ? 2 : tick === 0 ? 0 : 1;
  return <div className="guided-simulator cka-sim job-sim"><Guide label="BATCH CONTROLLERS" copy="Advance schedule ticks. Observe CronJob create Jobs, and each Job own retrying Pods." />
    <div className="job-flow"><article><span>CRONJOB</span><strong>report every tick</strong><small>concurrencyPolicy: {policy}</small></article><i>→</i><article><span>JOBS CREATED</span><strong>{tick}</strong><small>{observedForbid ? 'one schedule skipped while active' : 'waiting for overlap'}</small></article><i>→</i><article><span>RUNNING PODS</span><strong>{running}</strong><small>owned by Job, not CronJob</small></article></div>
    <div className="sim-choice-row"><button type="button" onClick={advance}>Advance schedule +1</button><button className={policy === 'Forbid' ? 'selected' : ''} type="button" onClick={() => setPolicy('Forbid')}>Forbid overlap</button><button className={policy === 'Allow' ? 'selected' : ''} type="button" onClick={() => setPolicy('Allow')}>Allow overlap</button><button type="button" onClick={() => { setTick(0); setPolicy('Forbid'); setObservedForbid(false); }}>Reset</button></div>
    <Feedback tone={observedForbid ? policy === 'Allow' ? 'success' : 'warning' : 'info'} title={observedForbid ? policy === 'Allow' ? 'Concurrent Jobs permitted' : 'Overlapping schedule skipped' : 'No overlap observed yet'} body="CronJob schedules Jobs. Job completion and retries belong to the Job controller; concurrencyPolicy decides what happens when the next schedule arrives early." />
  </div>;
}

export function ControlPlaneDiagnosisSimulator({ onComplete }: InteractionComponentProps) {
  const [seen, setSeen] = useState<string[]>([]);
  const [failure, setFailure] = useState<'none' | 'api' | 'etcd' | 'kubelet'>('none');
  const select = (value: typeof failure) => { setFailure(value); if (value !== 'none') { const next = seen.includes(value) ? seen : [...seen, value]; setSeen(next); if (next.length === 3) onComplete(); } };
  const copy = failure === 'api' ? ['Existing Service traffic can continue', 'kubectl and new desired state fail'] : failure === 'etcd' ? ['Running containers may continue', 'API writes and durable cluster state fail'] : failure === 'kubelet' ? ['Node becomes NotReady', 'Control plane cannot manage Pods on that Node'] : ['Management and workload paths healthy', 'Choose a failure boundary'];
  return <div className="guided-simulator cka-sim control-plane-sim"><Guide label="FAILURE BOUNDARIES" copy="Break one component at a time. Separate the management path from the existing workload data path." />
    <div className="plane-map"><article className={failure === 'api' ? 'failed' : ''}><span>API SERVER</span><strong>management entry</strong></article><article className={failure === 'etcd' ? 'failed' : ''}><span>ETCD</span><strong>cluster state</strong></article><article className={failure === 'kubelet' ? 'failed' : ''}><span>KUBELET</span><strong>node agent</strong></article><article><span>APP TRAFFIC</span><strong>{failure === 'none' ? 'healthy' : 'existing path may continue'}</strong></article></div>
    <div className="sim-choice-row"><button type="button" onClick={() => select('api')}>Stop API server</button><button type="button" onClick={() => select('etcd')}>Stop etcd</button><button type="button" onClick={() => select('kubelet')}>Stop kubelet</button><button type="button" onClick={() => select('none')}>Restore all</button></div>
    <Feedback tone={failure === 'none' ? 'info' : 'warning'} title={copy[0]} body={`${copy[1]}. Evidence collected: ${seen.length}/3 failure boundaries.`} />
  </div>;
}

const recoverySteps = [
  ['Verify snapshot', 'etcdutl snapshot status backup.db'],
  ['Stop API writes', 'isolate the control-plane recovery window'],
  ['Restore new data dir', 'etcdutl snapshot restore --data-dir /var/lib/etcd-restored'],
  ['Point etcd manifest', 'update hostPath to the restored directory'],
  ['Validate cluster state', 'start components and inspect nodes/workloads'],
] as const;

export function EtcdRecoverySimulator({ onComplete }: InteractionComponentProps) {
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const choose = (index: number) => { if (index !== step) { setError(`Unsafe order: complete “${recoverySteps[step][0]}” first.`); return; } const next = step + 1; setStep(next); setError(''); if (next === recoverySteps.length) onComplete(); };
  return <div className="guided-simulator cka-sim recovery-sim"><Guide label="DISASTER RECOVERY RUNBOOK" copy="Execute recovery in order. A snapshot file is useful only after integrity, restore target and component configuration are verified." />
    <div className="recovery-timeline">{recoverySteps.map(([title, command], index) => <button className={index < step ? 'done' : index === step ? 'current' : ''} type="button" key={title} onClick={() => choose(index)}><span>{index < step ? '✓' : index + 1}</span><strong>{title}</strong><small>{command}</small></button>)}</div>
    <Feedback tone={error ? 'danger' : step === recoverySteps.length ? 'success' : 'info'} title={error ? 'Order blocked' : step === recoverySteps.length ? 'Recovery validated' : `Next: ${recoverySteps[step]?.[0] ?? 'complete'}`} body={error || (step === recoverySteps.length ? 'The restored state is serving and critical objects were checked.' : recoverySteps[step][1])} />
  </div>;
}

const upgradeSteps = [
  ['Preflight', 'Read release notes, version skew and deprecated APIs'],
  ['Control plane', 'Upgrade kubeadm plan/apply and control-plane components'],
  ['Drain worker', 'Evict movable workloads before node maintenance'],
  ['Node binaries', 'Upgrade kubelet/kubectl, then restart kubelet'],
  ['Uncordon & verify', 'Return scheduling and validate workloads'],
] as const;

export function ClusterUpgradeSimulator({ onComplete }: InteractionComponentProps) {
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const choose = (index: number) => { if (index !== step) { setError(`Do not jump to ${upgradeSteps[index][0]}; ${upgradeSteps[step][0]} is still required.`); return; } const next = step + 1; setStep(next); setError(''); if (next === upgradeSteps.length) onComplete(); };
  return <div className="guided-simulator cka-sim upgrade-sim"><Guide label="SAFE UPGRADE PLANNER" copy="Build an ordered maintenance plan that preserves supportable version skew and workload availability." />
    <div className="version-strip"><span>CONTROL PLANE <b>{step >= 2 ? 'v1.31' : 'v1.30'}</b></span><i>↔</i><span>WORKER <b>{step >= 4 ? 'v1.31' : 'v1.30'}</b></span><em>{step === 3 ? 'SchedulingDisabled' : 'Ready'}</em></div>
    <div className="upgrade-grid">{upgradeSteps.map(([title, detail], index) => <button className={index < step ? 'done' : index === step ? 'current' : ''} type="button" key={title} onClick={() => choose(index)}><span>STEP {index + 1}</span><strong>{title}</strong><small>{detail}</small></button>)}</div>
    <Feedback tone={error ? 'danger' : step === upgradeSteps.length ? 'success' : 'info'} title={error ? 'Unsafe sequence' : step === upgradeSteps.length ? 'Upgrade verified' : `Plan step ${step + 1}`} body={error || (step === upgradeSteps.length ? 'Control plane and worker are upgraded; scheduling and workload checks pass.' : upgradeSteps[step][1])} />
  </div>;
}

function Guide({ label, copy }: { label: string; copy: string }) {
  return <div className="sim-guide"><span>{label}</span><strong>{copy}</strong></div>;
}

function Feedback({ tone, title, body }: { tone: 'success' | 'danger' | 'warning' | 'info'; title: string; body: string }) {
  return <div className={`cka-feedback ${tone}`} aria-live="polite"><span>{tone.toUpperCase()}</span><strong>{title}</strong><p>{body}</p></div>;
}

function Traffic({ source, target, allowed }: { source: string; target: string; allowed: boolean }) {
  return <article className={allowed ? 'allowed' : 'blocked'}><span>{source}</span><i>{allowed ? '→' : '×'}</i><strong>{target}</strong><small>{allowed ? 'ALLOWED' : 'BLOCKED'}</small></article>;
}
