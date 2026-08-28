'use client';

import { useEffect, useRef, useState } from 'react';
import type { InteractionComponentProps } from './types';

type Backend = { id: string; ip: string; ready: boolean; deleted: boolean };
const initialBackends: Backend[] = [{ id: 'pod-a', ip: '10.2.0.11', ready: true, deleted: false }, { id: 'pod-b', ip: '10.2.0.12', ready: true, deleted: false }, { id: 'pod-c', ip: '10.2.0.13', ready: true, deleted: false }];

export function ServiceRoutingSimulator({ onComplete }: InteractionComponentProps) {
  const [backends, setBackends] = useState(initialBackends);
  const [request, setRequest] = useState(0);
  const [target, setTarget] = useState<string | null>(null);
  const [moving, setMoving] = useState(false);
  const [deletedThenSent, setDeletedThenSent] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const eligible = backends.filter((backend) => backend.ready && !backend.deleted);
  function send() {
    if (!eligible.length || moving) return;
    const nextRequest = request + 1;
    const nextTarget = eligible[(nextRequest - 1) % eligible.length];
    setRequest(nextRequest); setTarget(nextTarget.id); setMoving(true);
    if (backends.some((backend) => backend.deleted)) setDeletedThenSent(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMoving(false), 900);
  }
  function toggleBackend(id: string) { setBackends((items) => items.map((item) => item.id === id ? { ...item, deleted: !item.deleted } : item)); setTarget(null); }
  function reset() { if (timer.current) clearTimeout(timer.current); setBackends(initialBackends); setRequest(0); setTarget(null); setMoving(false); setDeletedThenSent(false); }
  useEffect(() => { if (deletedThenSent) onComplete(); }, [deletedThenSent, onComplete]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return <div className="guided-simulator service-routing-sim"><div className="sim-guide"><span>GUIDED CHALLENGE</span><strong>{request === 0 ? 'Send three requests and watch backend selection.' : !backends.some((backend) => backend.deleted) ? 'Delete Pod B, then send another request.' : !deletedThenSent ? 'Send again. Does the stable Service disappear?' : 'The request skipped the deleted endpoint.'}</strong><button type="button" onClick={reset}>Reset</button></div><div className="routing-stage"><div className="routing-client"><i className={moving ? 'pulse' : ''} /><strong>Client</strong><small>request #{request || '—'}</small></div><div className="routing-line"><span className={moving ? 'request-dot moving' : 'request-dot'}>●</span><i /></div><div className="routing-service"><span>SERVICE</span><strong>web.default.svc</strong><small>10.96.0.20 · stable</small><em>{eligible.length} ready endpoints</em></div><div className="routing-fanout">{backends.map((backend) => <button className={`${backend.deleted ? 'deleted' : ''} ${target === backend.id ? 'target' : ''}`} key={backend.id} type="button" onClick={() => toggleBackend(backend.id)}><i /><strong>{backend.id}</strong><small>{backend.deleted ? 'Deleted · no endpoint' : backend.ip}</small><span>{backend.deleted ? 'Restore' : 'Delete'}</span></button>)}</div></div><div className="endpoint-console"><span>ENDPOINTSLICE / web</span>{eligible.length ? eligible.map((backend) => <code key={backend.id}>{backend.ip}:8080 · ready</code>) : <strong>NO READY ENDPOINTS</strong>}</div><button className="sim-primary-action" type="button" onClick={send} disabled={!eligible.length || moving}>Send Request <span>→</span></button>{target && <p className="sim-message">Request #{request} → Service → {target}. The client never used that Pod IP directly.</p>}</div>;
}
