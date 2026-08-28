'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChoiceSimulation as ChoiceDefinition, Lesson, ReplicaSimulation as ReplicaDefinition, ReconciliationSimulation as ReconcileDefinition, SimulationVisualNode, TimelineSimulation as TimelineDefinition } from '../../types/lesson';
import { replicaSequence, type ReplicaState } from '../../engine/simulation/replica';
import { initialReconciliationState, reconciliationSequence, type ReconciliationState } from '../../engine/simulation/reconciliation';
import { localAnalytics } from '../../lib/analytics';

function HierarchySimulation({ lesson, explored, onComplete }: { lesson: Lesson; explored: string[]; onComplete: () => void }) {
  const targets = lesson.nodes.filter((node) => ['Node', 'Pod', 'Container'].includes(node.type));
  const done = targets.every((node) => explored.includes(node.id));
  useEffect(() => { if (done) onComplete(); }, [done, onComplete]);
  return <div className="scope-ladder">{targets.map((node, index) => <div className={explored.includes(node.id) ? 'seen' : ''} key={node.id}><span>{index + 1}</span><p><b>{node.type}</b><small>{node.scope}</small></p><i>{explored.includes(node.id) ? 'INSPECTED' : 'CLICK ABOVE'}</i></div>)}</div>;
}

function PodToken({ id, status = 'healthy' }: { id: string; status?: 'healthy' | 'failed' | 'creating' }) {
  return <span className={`pod-token ${status}`}><i /><b>{id}</b><small>{status === 'healthy' ? 'Running' : status === 'failed' ? 'Deleted' : 'Creating'}</small></span>;
}

function ReplicaSimulation({ definition, lessonId, onComplete }: { definition: ReplicaDefinition; lessonId: string; onComplete: () => void }) {
  const [state, setState] = useState<ReplicaState>({ desired: definition.initialReplicas, actual: definition.initialReplicas, phase: 'stable' });
  const [hasChanged, setHasChanged] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function scale(desired: number) {
    if (timer.current) clearTimeout(timer.current);
    localAnalytics.track('simulation_started', { lessonId, action: 'scale', desired });
    setHasChanged(desired !== state.actual);
    const sequence = replicaSequence(state.actual, desired);
    setState(sequence[0]);
    sequence.slice(1).forEach((step, index) => {
      timer.current = setTimeout(() => {
        setState(step);
        if (index === sequence.length - 2) { onComplete(); localAnalytics.track('simulation_completed', { lessonId }); }
      }, (index + 1) * 550);
    });
  }

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const pods = useMemo(() => Array.from({ length: state.actual }, (_, index) => `pod-${String.fromCharCode(65 + index)}`), [state.actual]);
  return <div className="replica-simulation">
    <div className="sim-control"><span>DESIRED REPLICAS</span><div>{definition.replicaOptions.map((count) => <button className={state.desired === count ? 'active' : ''} key={count} type="button" onClick={() => scale(count)}>{count}</button>)}</div><small>Change the declaration, then watch reality catch up.</small></div>
    <div className="state-comparison"><div><span>DESIRED</span><strong>{state.desired}</strong></div><div className={`reconcile-indicator ${state.phase}`}><i /><span>{state.phase === 'stable' ? hasChanged ? 'RECONCILED' : 'IN SYNC' : 'RECONCILING…'}</span></div><div><span>ACTUAL</span><strong>{state.actual}</strong></div></div>
    <div className="pod-fleet">{pods.map((pod) => <PodToken key={pod} id={pod} />)}{state.desired > state.actual && Array.from({ length: state.desired - state.actual }, (_, index) => <span className="pod-placeholder" key={index}>+</span>)}</div>
  </div>;
}

const phaseCopy: Record<ReconciliationState['phase'], { label: string; detail: string }> = {
  stable: { label: 'SYSTEM IN SYNC', detail: 'Desired 3 = Actual 3' },
  missing: { label: 'DRIFT INTRODUCED', detail: 'A managed Pod was deleted' },
  detected: { label: 'MISMATCH DETECTED', detail: 'Controller observes Actual 2 ≠ Desired 3' },
  creating: { label: 'CORRECTIVE ACTION', detail: 'ReplicaSet requests a replacement Pod' },
  reconciled: { label: 'RECONCILED', detail: 'Actual State is back at 3' },
};

function ReconciliationSimulation({ definition, lessonId, onComplete }: { definition: ReconcileDefinition; lessonId: string; onComplete: () => void }) {
  const sequence = useMemo(() => reconciliationSequence(definition.desiredReplicas), [definition.desiredReplicas]);
  const [state, setState] = useState(() => initialReconciliationState(definition.desiredReplicas));
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  function run() {
    timers.current.forEach(clearTimeout); timers.current = [];
    localAnalytics.track('simulation_started', { lessonId, action: 'delete_pod' });
    sequence.slice(1).forEach((step, index) => timers.current.push(setTimeout(() => {
      setState(step);
      if (step.phase === 'reconciled') { onComplete(); localAnalytics.track('simulation_completed', { lessonId }); }
    }, (index + 1) * 850)));
  }

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return <div className="reconciliation-simulation">
    <div className="state-comparison reconcile-states"><div><span>DESIRED</span><strong>{state.desired}</strong></div><div className="control-loop"><span>CONTROLLER LOOP</span><i>↻</i></div><div><span>ACTUAL</span><strong>{state.actual}</strong></div></div>
    <div className="phase-banner"><span>{phaseCopy[state.phase].label}</span><p>{phaseCopy[state.phase].detail}</p></div>
    <div className="pod-fleet large">{state.pods.map((pod) => <PodToken key={pod.id} id={pod.id} status={pod.status} />)}</div>
    <button className="danger-trigger" type="button" onClick={run} disabled={state.phase !== 'stable' && state.phase !== 'reconciled'}><span>×</span> Delete one managed Pod</button>
  </div>;
}

function SimulationNodeGrid({ nodes }: { nodes: SimulationVisualNode[] }) {
  return <div className="scenario-node-grid">{nodes.map((node) => <div className={`scenario-node ${node.status}`} key={`${node.label}-${node.detail}`}><i /><span><b>{node.label}</b><small>{node.detail}</small></span><em>{node.status}</em></div>)}</div>;
}

function ChoiceScenario({ definition, lessonId, onComplete }: { definition: ChoiceDefinition; lessonId: string; onComplete: () => void }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = definition.options.find((option) => option.id === selectedId);

  function choose(optionId: string) {
    setSelectedId(optionId);
    localAnalytics.track('simulation_started', { lessonId, action: optionId });
    onComplete();
    localAnalytics.track('simulation_completed', { lessonId, outcome: optionId });
  }

  return <div className="choice-simulation">
    <div className="scenario-controls"><span>{definition.controlLabel}</span><div>{definition.options.map((option) => <button className={selectedId === option.id ? 'active' : ''} type="button" key={option.id} onClick={() => choose(option.id)}>{option.label}</button>)}</div></div>
    {selected ? <div className="scenario-outcome"><div className={`scenario-result ${selected.tone}`}><span>OBSERVED STATE</span><h3>{selected.result}</h3><p>{selected.explanation}</p></div><SimulationNodeGrid nodes={selected.visualNodes} /><div className="scenario-facts">{selected.facts.map((fact) => <span key={fact}>{fact}</span>)}</div></div> : <div className="scenario-empty"><i>?</i><div><b>Commit to one system change</b><p>The architecture will update immediately. Compare the resulting nodes and state facts.</p></div></div>}
  </div>;
}

function TimelineScenario({ definition, lessonId, onComplete }: { definition: TimelineDefinition; lessonId: string; onComplete: () => void }) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const frame = definition.frames[frameIndex];

  function run() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setFrameIndex(0);
    setRunning(true);
    localAnalytics.track('simulation_started', { lessonId, action: definition.actionLabel });
    definition.frames.slice(1).forEach((_, index) => timers.current.push(setTimeout(() => {
      const nextIndex = index + 1;
      setFrameIndex(nextIndex);
      if (nextIndex === definition.frames.length - 1) {
        setRunning(false);
        onComplete();
        localAnalytics.track('simulation_completed', { lessonId });
      }
    }, (index + 1) * 850)));
  }

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return <div className="timeline-simulation">
    <div className="timeline-stage-bar">{definition.frames.map((item, index) => <span className={index < frameIndex ? 'done' : index === frameIndex ? 'active' : ''} key={item.label}><i>{index < frameIndex ? '✓' : index + 1}</i>{item.label}</span>)}</div>
    <div className="timeline-current"><div><span>CURRENT STATE</span><h3>{frame.label}</h3><p>{frame.description}</p></div><strong>{frame.metric}</strong></div>
    <SimulationNodeGrid nodes={frame.visualNodes} />
    <button className="scenario-action" type="button" onClick={run} disabled={running}>{running ? 'Observing control loop…' : definition.actionLabel}<span>→</span></button>
  </div>;
}

export function StateSimulation({ lesson, explored, onComplete }: { lesson: Lesson; explored: string[]; onComplete: () => void }) {
  const definition = lesson.simulation;
  if (definition.type === 'hierarchy-explore') return <HierarchySimulation lesson={lesson} explored={explored} onComplete={onComplete} />;
  if (definition.type === 'replica-scale') return <ReplicaSimulation definition={definition} lessonId={lesson.id} onComplete={onComplete} />;
  if (definition.type === 'reconciliation') return <ReconciliationSimulation definition={definition} lessonId={lesson.id} onComplete={onComplete} />;
  if (definition.type === 'choice-scenario') return <ChoiceScenario definition={definition} lessonId={lesson.id} onComplete={onComplete} />;
  return <TimelineScenario definition={definition} lessonId={lesson.id} onComplete={onComplete} />;
}
