'use client';

import { useEffect, useRef, useState } from 'react';
import type { InteractionComponentProps } from './types';

const phases = [
  { id: 'stable', label: 'Stable', desired: 3, actual: 3, actor: 'All components', copy: 'Desired equals Actual.' },
  { id: 'drift', label: 'Drift', desired: 3, actual: 2, actor: 'User action', copy: 'One managed Pod was deleted.' },
  { id: 'detect', label: 'Detect', desired: 3, actual: 2, actor: 'ReplicaSet controller', copy: 'The control loop observes 2 ≠ 3.' },
  { id: 'act', label: 'Act', desired: 3, actual: 2, actor: 'ReplicaSet controller', copy: 'A replacement Pod object is created.' },
  { id: 'recover', label: 'Recover', desired: 3, actual: 3, actor: 'Scheduler + kubelet', copy: 'The replacement becomes Running.' },
] as const;

export function SelfHealingSimulator({ onComplete }: InteractionComponentProps) {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const phase = phases[phaseIndex];
  function run() { timers.current.forEach(clearTimeout); timers.current = []; setRunning(true); phases.slice(1).forEach((_, index) => timers.current.push(setTimeout(() => { const next = index + 1; setPhaseIndex(next); if (next === phases.length - 1) { setRunning(false); onComplete(); } }, 800 * (index + 1)))); }
  function reset() { timers.current.forEach(clearTimeout); timers.current = []; setPhaseIndex(0); setRunning(false); }
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const visualCount = phase.id === 'act' ? phase.actual + 1 : phase.actual;
  return <div className="guided-simulator healing-sim"><div className="sim-guide"><span>WHAT HAPPENS IF?</span><strong>Delete one managed Pod. Watch each actor, not just the final result.</strong><button type="button" onClick={reset}>Reset</button></div><div className="healing-loop"><div><span>DESIRED</span><b>{phase.desired}</b><small>stored intent</small></div><section><span>CONTROLLER LOOP</span><i className={running ? 'spinning' : ''}>↻</i><strong>{phase.actor}</strong></section><div><span>ACTUAL</span><b>{phase.actual}</b><small>ready Pods</small></div></div><div className="healing-phases">{phases.map((item, index) => <span className={index < phaseIndex ? 'done' : index === phaseIndex ? 'active' : ''} key={item.id}><i>{index < phaseIndex ? '✓' : index + 1}</i>{item.label}</span>)}</div><div className="healing-observation"><span>{phase.label.toUpperCase()}</span><strong>{phase.copy}</strong><p>Actor: {phase.actor}</p></div><div className="visual-pod-fleet">{Array.from({ length: visualCount }, (_, index) => { const creating = phase.id === 'act' && index === visualCount - 1; return <span className={`visual-pod ${creating ? 'creating' : 'running'}`} key={index}><i /><span>pod-{index + 1}</span><small>{creating ? 'creating · not ready' : 'running'}</small></span>; })}</div><button className="sim-primary-action danger" type="button" onClick={run} disabled={running}>Delete Pod 3 <span>×</span></button></div>;
}
