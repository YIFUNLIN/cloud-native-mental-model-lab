'use client';

import { useEffect, useRef, useState } from 'react';
import type { InteractionComponentProps } from './types';

export function RollingUpdateSimulator({ onComplete }: InteractionComponentProps) {
  const [versions, setVersions] = useState(['v1', 'v1', 'v1']);
  const [maxSurge, setMaxSurge] = useState(1);
  const [maxUnavailable, setMaxUnavailable] = useState(0);
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  function deploy() {
    timers.current.forEach(clearTimeout); timers.current = []; setRunning(true); setStep(1); setVersions(maxSurge ? ['v1', 'v1', 'v1', 'v2-new'] : ['v1', 'v1', 'v2-new']);
    const snapshots = maxSurge ? [['v1', 'v1', 'v2', 'v2-new'], ['v1', 'v2', 'v2', 'v2-new'], ['v2', 'v2', 'v2']] : maxUnavailable ? [['v1', 'v1'], ['v1', 'v2'], ['v2', 'v2'], ['v2', 'v2', 'v2']] : [['v1', 'v1', 'v2-new'], ['v1', 'v2', 'v2-new'], ['v2', 'v2', 'v2']];
    snapshots.forEach((snapshot, index) => timers.current.push(setTimeout(() => { setVersions(snapshot); setStep(index + 2); if (index === snapshots.length - 1) { setRunning(false); onComplete(); } }, (index + 1) * 800)));
  }
  function reset() { timers.current.forEach(clearTimeout); timers.current = []; setVersions(['v1', 'v1', 'v1']); setRunning(false); setStep(0); }
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return <div className="guided-simulator rolling-sim"><div className="sim-guide"><span>ROLLING UPDATE LAB</span><strong>Change strategy values, deploy v2, and watch availability vs extra capacity.</strong><button type="button" onClick={reset}>Reset</button></div><div className="rollout-controls"><label>maxSurge <span><button type="button" onClick={() => setMaxSurge(0)} className={maxSurge === 0 ? 'active' : ''}>0</button><button type="button" onClick={() => setMaxSurge(1)} className={maxSurge === 1 ? 'active' : ''}>1</button></span></label><label>maxUnavailable <span><button type="button" onClick={() => setMaxUnavailable(0)} className={maxUnavailable === 0 ? 'active' : ''}>0</button><button type="button" onClick={() => setMaxUnavailable(1)} className={maxUnavailable === 1 ? 'active' : ''}>1</button></span></label></div><div className="rollout-versions"><div><span>FROM</span><strong>image:v1</strong></div><i>→</i><div><span>TO</span><strong>image:v2</strong></div></div><div className="visual-pod-fleet">{versions.map((version, index) => <span className={`visual-pod ${version.includes('new') ? 'creating' : 'running'} version-${version[1]}`} key={`${version}-${index}-${step}`}><i /><span>pod-{index + 1}</span><small>{version.replace('-new', ' · starting')}</small></span>)}</div><div className="rollout-stats"><span>Desired <b>3</b></span><span>Current <b>{versions.length}</b></span><span>Available <b>{versions.filter((version) => !version.includes('new')).length}</b></span></div><button className="sim-primary-action" type="button" onClick={deploy} disabled={running}>{running ? 'Rolling out…' : 'Deploy v2'} <span>→</span></button></div>;
}

export function ProbeSimulator({ onComplete }: InteractionComponentProps) {
  const [readyB, setReadyB] = useState(true);
  const [aliveB, setAliveB] = useState(true);
  const [restartCount, setRestartCount] = useState(0);
  const [requestTarget, setRequestTarget] = useState('—');
  const [seenReadiness, setSeenReadiness] = useState(false);
  const [seenLiveness, setSeenLiveness] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function toggleReadiness() { setReadyB((value) => !value); setSeenReadiness(true); setRequestTarget('—'); }
  function breakLiveness() { setAliveB(false); setSeenLiveness(true); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => { setRestartCount((count) => count + 1); setAliveB(true); setReadyB(false); timer.current = setTimeout(() => setReadyB(true), 850); }, 750); }
  function send() { const endpoints = readyB ? ['pod-a', 'pod-b', 'pod-c'] : ['pod-a', 'pod-c']; setRequestTarget(endpoints[(restartCount + (readyB ? 1 : 0)) % endpoints.length]); }
  useEffect(() => { if (seenReadiness && seenLiveness) onComplete(); }, [seenReadiness, seenLiveness, onComplete]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return <div className="guided-simulator probe-sim"><div className="sim-guide"><span>PROBE LAB</span><strong>{!seenReadiness ? 'Break readiness on Pod B and send traffic.' : !seenLiveness ? 'Now fail liveness and watch restartCount.' : 'You separated traffic eligibility from process recovery.'}</strong><button type="button" onClick={() => { setReadyB(true); setAliveB(true); setRestartCount(0); setSeenReadiness(false); setSeenLiveness(false); setRequestTarget('—'); }}>Reset</button></div><div className="probe-service"><span>SERVICE / READY ENDPOINTS</span><strong>pod-a · {readyB ? 'pod-b · ' : ''}pod-c</strong><button type="button" onClick={send}>Send request → {requestTarget}</button></div><div className="probe-pods">{['a', 'b', 'c'].map((id) => { const isB = id === 'b'; const ready = !isB || readyB; const alive = !isB || aliveB; return <article className={!alive ? 'dead' : !ready ? 'not-ready' : ''} key={id}><span>POD {id.toUpperCase()}</span><strong>{alive ? 'Process running' : 'Liveness failed'}</strong><small>Ready: {ready ? 'True' : 'False'} · restarts: {isB ? restartCount : 0}</small>{isB && <div><button type="button" onClick={toggleReadiness}>{readyB ? 'Break readiness' : 'Restore readiness'}</button><button type="button" onClick={breakLiveness} disabled={!aliveB}>Fail liveness</button></div>}</article>; })}</div><div className="probe-explanation"><span><b>Readiness</b> removes an endpoint; it does not restart the container.</span><span><b>Liveness</b> tells kubelet the container needs restart; it is not a traffic rule.</span></div></div>;
}

export function LabelSelectorSimulator({ onComplete }: InteractionComponentProps) {
  const [selector, setSelector] = useState('none');
  const pods = [{ id: 'web-a', label: 'frontend', color: 'blue' }, { id: 'web-b', label: 'frontend', color: 'blue' }, { id: 'api-a', label: 'backend', color: 'red' }, { id: 'api-b', label: 'backend', color: 'red' }, { id: 'db-0', label: 'database', color: 'green' }];
  const matches = pods.filter((pod) => pod.label === selector);
  function choose(value: string) { setSelector(value); if (value === 'frontend') onComplete(); }
  return <div className="guided-simulator selector-game"><div className="sim-guide"><span>LABEL / SELECTOR GAME</span><strong>Configure the Service so only frontend Pods receive traffic.</strong><button type="button" onClick={() => setSelector('none')}>Reset</button></div><div className="selector-editor"><span>service.spec.selector.app =</span>{['frontend', 'backend', 'database', 'front-end'].map((value) => <button className={selector === value ? 'active' : ''} key={value} type="button" onClick={() => choose(value)}>{value}</button>)}</div><div className="selector-stage"><div className="selector-service"><span>SERVICE</span><strong>web</strong><small>{selector === 'none' ? 'Choose selector' : `app=${selector}`}</small></div><div className="selector-lines">{pods.map((pod) => <i className={pod.label === selector ? 'matched' : ''} key={pod.id} />)}</div><div className="selector-pods">{pods.map((pod) => <article className={`${pod.color} ${pod.label === selector ? 'matched' : ''}`} key={pod.id}><i /><strong>{pod.id}</strong><small>app={pod.label}</small></article>)}</div></div><div className={`selector-result ${matches.length ? selector === 'frontend' ? 'success' : 'warning' : selector === 'none' ? '' : 'failure'}`}><span>ENDPOINTSLICE</span><strong>{matches.length ? `${matches.length} endpoints: ${matches.map((pod) => pod.id).join(', ')}` : selector === 'none' ? 'Waiting for selector' : 'No endpoints found'}</strong><p>{selector === 'frontend' ? 'Correct: exact label matches connect the Service to both frontend Pods.' : selector === 'front-end' ? 'Labels are exact strings; similar meaning does not count as a match.' : matches.length ? 'Valid selector, wrong application tier for this goal.' : 'Choose a selector and observe the graph update.'}</p></div></div>;
}

const pipelineStages = ['Build image', 'Unit tests', 'E2E tests', 'Push registry', 'Deploy'];
export function CICDPipelineSimulator({ onComplete }: InteractionComponentProps) {
  const [fixed, setFixed] = useState(false);
  const [states, setStates] = useState<string[]>(pipelineStages.map(() => 'idle'));
  const [running, setRunning] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  function run() { timers.current.forEach(clearTimeout); timers.current = []; setStates(pipelineStages.map(() => 'idle')); setRunning(true); pipelineStages.forEach((_, index) => timers.current.push(setTimeout(() => { setStates((current) => current.map((state, stateIndex) => stateIndex < index ? state : stateIndex === index ? (!fixed && index === 2 ? 'failed' : 'passed') : state)); if (!fixed && index === 2) { setRunning(false); timers.current.slice(index + 1).forEach(clearTimeout); } else if (index === pipelineStages.length - 1) { setRunning(false); onComplete(); } }, (index + 1) * 650))); }
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return <div className="guided-simulator pipeline-sim"><div className="sim-guide"><span>CI/CD INCIDENT</span><strong>{!states.includes('failed') && !fixed ? 'Push code and watch the quality gates.' : states.includes('failed') ? 'Find the failed gate, fix the test, then rerun.' : states.at(-1) !== 'passed' ? 'Tests are fixed. Rerun the pipeline.' : 'Production updated only after every required gate passed.'}</strong><button type="button" onClick={() => { setFixed(false); setStates(pipelineStages.map(() => 'idle')); setRunning(false); }}>Reset</button></div><div className="pipeline-flow"><article><span>DEVELOPER</span><strong>git push</strong><small>commit 8f31ac</small></article>{pipelineStages.map((stage, index) => <span className="pipeline-stage-wrap" key={stage}><i>→</i><article className={states[index]}><span>STAGE {index + 1}</span><strong>{stage}</strong><small>{states[index] === 'idle' ? 'waiting' : states[index]}</small></article></span>)}</div>{states.includes('failed') && <div className="pipeline-failure"><span>E2E FAILURE</span><strong>Expected checkout 200, received 500</strong><button type="button" onClick={() => { setFixed(true); setStates(pipelineStages.map(() => 'idle')); }}>Fix test/application</button></div>}<button className="sim-primary-action" type="button" onClick={run} disabled={running}>{running ? 'Pipeline running…' : 'Push Code'} <span>→</span></button></div>;
}

export function LoadBalancerSimulator({ onComplete }: InteractionComponentProps) {
  const [users, setUsers] = useState(20);
  const [servers, setServers] = useState(1);
  const [request, setRequest] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const overloaded = users / servers > 60;
  function addUsers() { setUsers((count) => Math.min(200, count + 20)); }
  function addServer() { setServers((count) => Math.min(4, count + 1)); }
  function send() { const next = request + 1; setRequest(next); const nextTarget = (next - 1) % servers; setTarget(nextTarget); if (servers > 1 && users >= 80) onComplete(); }
  return <div className="guided-simulator load-balancer-sim"><div className="sim-guide"><span>SYSTEM DESIGN PLAYGROUND</span><strong>{users < 80 ? 'Add users until one server overloads.' : servers === 1 ? 'Scale horizontally by adding servers.' : request === 0 ? 'Send requests and observe round robin.' : 'Traffic is distributed; now reason about state and failure.'}</strong><button type="button" onClick={() => { setUsers(20); setServers(1); setRequest(0); setTarget(null); }}>Reset</button></div><div className="load-controls"><button type="button" onClick={addUsers}>+ 20 users</button><span>Concurrent users <b>{users}</b></span><button type="button" onClick={addServer}>+ Add server</button></div><div className="load-stage"><div className="user-cloud"><span>USERS</span><strong>{users}</strong><small>incoming requests</small></div><i>→</i><div className="lb-node"><span>LOAD BALANCER</span><strong>Round Robin</strong><small>request #{request || '—'}</small><button type="button" onClick={send}>Send request</button></div><i>→</i><div className="server-fleet">{Array.from({ length: servers }, (_, index) => <article className={`${users / servers > 60 ? 'overloaded' : ''} ${target === index ? 'target' : ''}`} key={index}><span>SERVER {String.fromCharCode(65 + index)}</span><strong>{Math.round(users / servers)}% load</strong><i><b style={{ width: `${Math.min(100, users / servers)}%` }} /></i><small>{target === index ? `request #${request} received` : 'ready'}</small></article>)}</div></div><div className={`load-feedback ${overloaded ? 'failure' : servers > 1 ? 'success' : ''}`}><span>{overloaded ? '🔥 CAPACITY EXCEEDED' : servers > 1 ? '✓ HORIZONTAL CAPACITY' : 'SYSTEM HEALTHY'}</span><strong>{overloaded ? 'One server is a bottleneck and a single failure domain.' : servers > 1 ? `${servers} servers share load, but state and health checks still matter.` : 'Add load to discover the first design constraint.'}</strong></div></div>;
}
