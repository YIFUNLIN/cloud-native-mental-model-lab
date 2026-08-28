'use client';

import { useEffect, useRef, useState } from 'react';
import type { InteractionComponentProps } from './types';

type SimPod = { id: number; state: 'running' | 'deleting' | 'creating' };

export function DeploymentScalingSimulator({ onComplete }: InteractionComponentProps) {
  const [desired, setDesired] = useState(1);
  const [pods, setPods] = useState<SimPod[]>([{ id: 1, state: 'running' }]);
  const [message, setMessage] = useState('Change replicas from 1 to 3.');
  const [scaled, setScaled] = useState(false);
  const [healed, setHealed] = useState(false);
  const nextId = useRef(2);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  function clearTimers() { timers.current.forEach(clearTimeout); timers.current = []; }
  function changeDesired(next: number) {
    clearTimers();
    setDesired(next);
    setMessage(`Deployment stores desired replicas = ${next}. ReplicaSet is reconciling…`);
    const current = pods.filter((pod) => pod.state !== 'deleting').length;
    if (next > current) {
      const additions = Array.from({ length: next - current }, () => ({ id: nextId.current++, state: 'creating' as const }));
      setPods((items) => [...items.filter((pod) => pod.state !== 'deleting'), ...additions]);
      additions.forEach((pod, index) => timers.current.push(setTimeout(() => setPods((items) => items.map((item) => item.id === pod.id ? { ...item, state: 'running' } : item)), 500 + index * 350)));
    } else if (next < current) {
      const removeIds = pods.filter((pod) => pod.state === 'running').slice(next).map((pod) => pod.id);
      setPods((items) => items.map((pod) => removeIds.includes(pod.id) ? { ...pod, state: 'deleting' } : pod));
      timers.current.push(setTimeout(() => setPods((items) => items.filter((pod) => !removeIds.includes(pod.id))), 650));
    }
    if (next === 3) setScaled(true);
  }
  function deleteOne() {
    const victim = pods.find((pod) => pod.state === 'running');
    if (!victim) return;
    setMessage(`Pod web-${victim.id} deleted. Actual is below Desired.`);
    setPods((items) => items.map((pod) => pod.id === victim.id ? { ...pod, state: 'deleting' } : pod));
    timers.current.push(setTimeout(() => {
      const replacement = { id: nextId.current++, state: 'creating' as const };
      setMessage('ReplicaSet detected the mismatch and created a replacement.');
      setPods((items) => [...items.filter((pod) => pod.id !== victim.id), replacement]);
      timers.current.push(setTimeout(() => { setPods((items) => items.map((pod) => pod.id === replacement.id ? { ...pod, state: 'running' } : pod)); setMessage('Desired and Actual match again.'); setHealed(true); }, 700));
    }, 600));
  }
  function reset() { clearTimers(); nextId.current = 2; setDesired(1); setPods([{ id: 1, state: 'running' }]); setMessage('Change replicas from 1 to 3.'); setScaled(false); setHealed(false); }
  useEffect(() => { if (scaled && healed) onComplete(); }, [scaled, healed, onComplete]);
  useEffect(() => clearTimers, []);
  const actual = pods.filter((pod) => pod.state !== 'deleting').length;
  return <div className="guided-simulator deployment-sim">
    <div className="sim-guide"><span>GUIDED CHALLENGE</span><strong>{!scaled ? 'Set desired replicas to 3.' : !healed ? 'Delete one running Pod and observe self-healing.' : 'You completed scale and repair.'}</strong><button type="button" onClick={reset}>Reset</button></div>
    <div className="deployment-control"><div><span>DEPLOYMENT / web</span><strong>Desired replicas</strong></div><div className="replica-stepper"><button type="button" onClick={() => changeDesired(Math.max(1, desired - 1))}>−</button><b>{desired}</b><button type="button" onClick={() => changeDesired(Math.min(5, desired + 1))}>+</button></div></div>
    <div className="deployment-state-line"><span>Desired <b>{desired}</b></span><i className={desired === actual ? 'synced' : ''}>↻</i><span>Actual <b>{actual}</b></span><em>{desired === actual ? 'IN SYNC' : 'RECONCILING'}</em></div>
    <div className="visual-pod-fleet">{pods.map((pod) => <button aria-label={`Pod web-${pod.id}, ${pod.state}`} className={`visual-pod ${pod.state}`} key={pod.id} type="button" onClick={() => pod.state === 'running' && deleteOne()}><i /><span>web-{pod.id}</span><small>{pod.state}</small></button>)}</div>
    <p className="sim-message">{message}</p><button className="sim-primary-action" type="button" onClick={deleteOne} disabled={!scaled || actual === 0 || pods.some((pod) => pod.state !== 'running')}>Delete one Pod <span>×</span></button>
  </div>;
}
