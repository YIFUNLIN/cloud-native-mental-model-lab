'use client';

import { useState } from 'react';
import type { InteractionComponentProps } from './types';

type PuzzleNode = { id: string; cpu: number; ram: number; label: string };
const nodes: PuzzleNode[] = [{ id: 'a', label: 'Node A', cpu: 4, ram: 8 }, { id: 'b', label: 'Node B', cpu: 8, ram: 4 }, { id: 'c', label: 'Node C', cpu: 2, ram: 16 }];

export function SchedulerPuzzle({ onComplete }: InteractionComponentProps) {
  const [result, setResult] = useState<{ node: string; success: boolean; reasons: string[] } | null>(null);
  const [attempts, setAttempts] = useState(0);
  const request = { cpu: 4, ram: 6 };
  function evaluate(node: PuzzleNode) {
    const reasons = [node.cpu < request.cpu ? `CPU: needs ${request.cpu}, only ${node.cpu}` : '', node.ram < request.ram ? `RAM: needs ${request.ram} GB, only ${node.ram} GB` : ''].filter(Boolean);
    const success = reasons.length === 0;
    setResult({ node: node.id, success, reasons }); setAttempts((count) => count + 1);
    if (success) onComplete();
  }
  function drop(event: React.DragEvent, node: PuzzleNode) { event.preventDefault(); evaluate(node); }
  return <div className="guided-simulator scheduler-puzzle"><div className="sim-guide"><span>SCHEDULER PUZZLE</span><strong>Drag or place the Pod on a Node that satisfies every request.</strong><button type="button" onClick={() => { setResult(null); setAttempts(0); }}>Reset</button></div><div className="pod-request-card" draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', 'api-pod')}><span>DRAGGABLE POD</span><strong>api-7f4c</strong><div><small>CPU request</small><b>4</b><small>RAM request</small><b>6 GB</b></div><em>Drag me →</em></div><div className="puzzle-nodes">{nodes.map((node) => { const selected = result?.node === node.id; return <button className={`${selected ? result.success ? 'success' : 'failure' : ''}`} key={node.id} onClick={() => evaluate(node)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => drop(event, node)} type="button"><span>{node.label}</span><strong>{node.cpu} CPU</strong><strong>{node.ram} GB RAM</strong><i><b style={{ width: `${node.cpu / 8 * 100}%` }} /></i><small>Drop Pod here</small></button>; })}</div>{result ? <div className={`puzzle-feedback ${result.success ? 'success' : 'failure'}`}><span>{result.success ? '✓ SCHEDULED' : '× FILTERED OUT'}</span><strong>{result.success ? `Node ${result.node.toUpperCase()} satisfies both requests.` : `Node ${result.node.toUpperCase()} is infeasible.`}</strong>{result.reasons.map((reason) => <p key={reason}>{reason}</p>)}<small>{result.success ? 'Next: scheduler scores feasible Nodes, then binds the Pod.' : 'The scheduler does not trade excess CPU for missing RAM. Every hard request must fit.'}</small></div> : <div className="puzzle-feedback neutral"><span>FILTER → SCORE → BIND</span><strong>No Node evaluated yet.</strong><small>Current usage is not shown because this puzzle tests declared requests against allocatable capacity.</small></div>}<p className="attempt-counter">Attempts: {attempts}</p></div>;
}
