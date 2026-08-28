'use client';

import { useEffect, useRef, useState } from 'react';
import type { InteractionComponentProps } from './types';

type PodState = 'absent' | 'running' | 'crashed' | 'restarting';

export function PodLifecycleSimulator({ onComplete }: InteractionComponentProps) {
  const [state, setState] = useState<PodState>('absent');
  const [restartCount, setRestartCount] = useState(0);
  const [completedActions, setCompletedActions] = useState<string[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function remember(action: string) {
    setCompletedActions((current) => current.includes(action) ? current : [...current, action]);
  }

  function createPod() { setState('running'); remember('create'); }
  function crash() {
    setState('crashed');
    remember('crash');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { setState('restarting'); timer.current = setTimeout(() => { setRestartCount((count) => count + 1); setState('running'); remember('restart'); }, 700); }, 650);
  }
  function deletePod() { if (timer.current) clearTimeout(timer.current); setState('absent'); remember('delete'); }
  function reset() { if (timer.current) clearTimeout(timer.current); setState('absent'); setRestartCount(0); setCompletedActions([]); }

  useEffect(() => { if (completedActions.includes('create') && completedActions.includes('crash') && completedActions.includes('restart')) onComplete(); }, [completedActions, onComplete]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const step = state === 'absent' ? 'Create the Pod first.' : state === 'running' && restartCount === 0 ? 'Crash the container. Watch which boundary survives.' : state === 'crashed' || state === 'restarting' ? 'The Pod still exists while kubelet applies RestartPolicy.' : 'Now compare container restart with deleting the whole Pod.';
  return <div className="guided-simulator pod-lifecycle-sim">
    <div className="sim-guide"><span>YOUR NEXT MOVE</span><strong>{step}</strong><button type="button" onClick={reset}>Reset</button></div>
    <div className="runtime-stage">
      <section className="runtime-node"><header><span>NODE</span><strong>worker-01</strong><small>Ready · kubelet running</small></header>{state === 'absent' ? <div className="empty-runtime"><i>+</i><p>No Pod exists on this Node</p></div> : <div className={`runtime-pod ${state}`}><header><span>POD</span><strong>web-7d9f</strong><small>IP 10.2.0.11 · restartPolicy Always</small></header><div className="runtime-container"><i /><div><span>CONTAINER</span><strong>nginx</strong><small>{state === 'running' ? 'Running' : state === 'crashed' ? 'Terminated · exit 1' : 'Waiting · restarting'}</small></div></div></div>}</section>
      <aside className="state-console"><span>LIVE OBJECT STATE</span><div><small>Node</small><strong className="ok">Exists · Ready</strong></div><div><small>Pod</small><strong>{state === 'absent' ? 'Does not exist' : 'Exists'}</strong></div><div><small>Container</small><strong className={state === 'crashed' ? 'bad' : ''}>{state === 'absent' ? '—' : state}</strong></div><div><small>restartCount</small><strong aria-label="Container restart count">{restartCount}</strong></div></aside>
    </div>
    <div className="sim-action-row"><button aria-label="Create Pod" type="button" onClick={createPod} disabled={state !== 'absent'}><span>01</span>Create Pod</button><button aria-label="Crash container" type="button" onClick={crash} disabled={state !== 'running'}><span>02</span>Crash container</button><button aria-label="Delete Pod" type="button" onClick={deletePod} disabled={state === 'absent'}><span>03</span>Delete Pod</button></div>
    <div className="instant-feedback"><span>{state === 'crashed' || state === 'restarting' ? 'OBSERVE' : 'MENTAL MODEL'}</span><p>{state === 'crashed' || state === 'restarting' ? 'The container failed. The Pod and Node did not disappear.' : 'Container state, Pod lifecycle and Node health are three separate scopes.'}</p></div>
  </div>;
}
