'use client';

import { useState } from 'react';
import type { InteractionComponentProps } from './types';

export function TaintTolerationSimulator({ onComplete }: InteractionComponentProps) {
  const [hasToleration, setHasToleration] = useState(false);
  const [result, setResult] = useState<'normal' | 'rejected' | 'gpu' | null>(null);
  const [failedFirst, setFailedFirst] = useState(false);
  function place(target: 'normal' | 'gpu') {
    if (target === 'normal') { setResult('normal'); return; }
    if (!hasToleration) { setResult('rejected'); setFailedFirst(true); return; }
    setResult('gpu'); if (failedFirst) onComplete();
  }
  function drop(event: React.DragEvent, target: 'normal' | 'gpu') { event.preventDefault(); place(target); }
  function reset() { setHasToleration(false); setResult(null); setFailedFirst(false); }
  return <div className="guided-simulator taint-sim"><div className="sim-guide"><span>GUIDED CHALLENGE</span><strong>{!failedFirst ? 'Try the GPU Node without a toleration.' : !hasToleration ? 'Add the matching toleration, then try again.' : result !== 'gpu' ? 'Place the Pod on the GPU Node again.' : 'Toleration permits scheduling; it does not force placement.'}</strong><button type="button" onClick={reset}>Reset</button></div><div className="toleration-editor"><div><span>POD / ml-worker</span><strong>tolerations</strong></div><button className={hasToleration ? 'active' : ''} type="button" onClick={() => { setHasToleration((value) => !value); setResult(null); }}><i />{hasToleration ? 'gpu=true:NoSchedule' : 'No toleration'}<span>{hasToleration ? 'Remove' : 'Add matching toleration'}</span></button></div><div className="taint-stage"><div className="taint-pod" draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', 'ml-worker')}><span>POD</span><strong>ml-worker</strong><small>{hasToleration ? 'tolerates gpu=true' : 'no tolerations'}</small></div><div className="taint-nodes"><button className={result === 'normal' ? 'selected' : ''} type="button" onClick={() => place('normal')} onDragOver={(event) => event.preventDefault()} onDrop={(event) => drop(event, 'normal')}><span>NODE A</span><strong>general-worker</strong><small>No taints</small></button><button className={result === 'rejected' ? 'rejected' : result === 'gpu' ? 'selected' : ''} type="button" onClick={() => place('gpu')} onDragOver={(event) => event.preventDefault()} onDrop={(event) => drop(event, 'gpu')}><span>NODE B · GPU</span><strong>gpu-worker</strong><small>☠ gpu=true:NoSchedule</small></button></div></div>{result && <div className={`taint-feedback ${result}`}><span>{result === 'rejected' ? '× SCHEDULING FAILED' : '✓ SCHEDULING ALLOWED'}</span><strong>{result === 'rejected' ? 'Pod has no matching toleration.' : result === 'gpu' ? 'The NoSchedule taint is tolerated.' : 'An untainted Node is feasible.'}</strong><p>{result === 'rejected' ? 'The taint repels Pods that do not tolerate gpu=true:NoSchedule.' : result === 'gpu' ? 'This only removes the taint barrier. Affinity or resource needs may still influence final placement.' : 'Tolerations are unnecessary on Nodes without that taint.'}</p></div>}</div>;
}
