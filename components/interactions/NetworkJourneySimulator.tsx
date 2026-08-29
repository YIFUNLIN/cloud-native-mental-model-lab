'use client';

import { useState } from 'react';
import type { InteractionComponentProps } from './types';
import { useLocale } from '../../store/locale-context';

const layers = [
  { id: 'dns', name: 'DNS', fact: 'api.example.com → 203.0.113.10', zh: '先把人類使用的網域名稱解析成入口 IP。DNS 只回答位址，不會傳送 HTTP 內容。' },
  { id: 'tcp', name: 'TCP', fact: 'SYN → SYN/ACK → ACK', zh: 'Client 與入口先建立可靠的雙向連線。Port 443 用來找到主機上的正確服務。' },
  { id: 'tls', name: 'TLS', fact: 'certificate + keys → encrypted channel', zh: '雙方協商加密並驗證憑證中的主機名稱，之後 HTTP 才在加密通道內傳輸。' },
  { id: 'http', name: 'HTTP', fact: 'GET /api · Host: api.example.com', zh: 'HTTP 帶著方法、路徑、Host 與 headers，讓 L7 入口能理解請求要去哪裡。' },
  { id: 'ingress', name: 'Ingress Controller', fact: 'host/path → api-service:8080', zh: 'Controller 讀取路由規則，依 Host 與 Path 選擇 Kubernetes Service。' },
  { id: 'service', name: 'Service / EndpointSlice', fact: '10.96.0.20 → 10.244.2.7:8080', zh: 'Service 是穩定入口；EndpointSlice 提供當下 ready 的 Pod IP 與 Port。' },
  { id: 'pod', name: 'Pod Application', fact: 'socket :8080 → HTTP 200', zh: '封包抵達 Pod network namespace，最後要有程式真的在 targetPort 監聽並回應。' },
] as const;

export function NetworkJourneySimulator({ onComplete }: InteractionComponentProps) {
  const { locale } = useLocale();
  const [step, setStep] = useState(0);
  const [failure, setFailure] = useState<'none' | 'dns' | 'tcp' | 'endpoint'>('none');
  const current = layers[step];
  const next = () => { if (failure !== 'none') return; const value = Math.min(layers.length - 1, step + 1); setStep(value); if (value === layers.length - 1) onComplete(); };
  const reset = () => { setStep(0); setFailure('none'); };
  const failureText = failure === 'dns' ? (locale === 'zh-TW' ? 'DNS 失敗：還沒有目的 IP，因此 TCP 根本不會開始。' : 'DNS failed: there is no destination IP, so TCP cannot start.') : failure === 'tcp' ? (locale === 'zh-TW' ? 'TCP 失敗：可能是路由、防火牆、Security Group 或沒有程式 listen；HTTP 尚未送出。' : 'TCP failed: inspect routing, firewall and listening socket before HTTP.') : (locale === 'zh-TW' ? 'Endpoint 失敗：DNS、TCP、TLS 與 Ingress 都可能正常，但 Service 沒有 ready Pod 可轉送。' : 'Endpoint failed: the front door works, but Service has no ready backend.');
  return <div className="guided-simulator network-journey-sim"><div className="sim-guide"><span>{locale === 'zh-TW' ? '封包旅程' : 'REQUEST JOURNEY'}</span><strong>{locale === 'zh-TW' ? '一次只前進一層。每一步都問：這一層知道什麼？它不知道什麼？' : 'Advance one layer at a time. Ask what this layer knows—and what it cannot know.'}<br /></strong><button type="button" onClick={reset}>{locale === 'zh-TW' ? '重新開始' : 'Reset'}</button></div><div className="network-layer-track">{layers.map((layer, index) => <button className={index < step ? 'done' : index === step ? failure === layer.id || (failure === 'endpoint' && layer.id === 'service') ? 'failed' : 'active' : ''} type="button" key={layer.id} onClick={() => setStep(index)}><span>{String(index + 1).padStart(2, '0')}</span><strong>{layer.name}</strong><small>{layer.fact}</small></button>)}</div><article className="network-layer-explanation"><span>LAYER {step + 1} / {layers.length}</span><h3>{current.name}</h3><p>{locale === 'zh-TW' ? current.zh : current.fact}</p><code>{current.fact}</code></article><div className="network-failure-controls"><span>{locale === 'zh-TW' ? '注入故障，觀察旅程停在哪裡：' : 'Inject a failure and locate the stopping layer:'}</span><button type="button" onClick={() => { setFailure('dns'); setStep(0); }}>Break DNS</button><button type="button" onClick={() => { setFailure('tcp'); setStep(1); }}>Block TCP/443</button><button type="button" onClick={() => { setFailure('endpoint'); setStep(5); }}>Remove Endpoints</button></div>{failure !== 'none' ? <div className="network-failure-result"><strong>{locale === 'zh-TW' ? '因果鏈停住了' : 'CAUSAL CHAIN STOPPED'}</strong><p>{failureText}</p><button type="button" onClick={reset}>{locale === 'zh-TW' ? '修復並重跑' : 'Repair and retry'}</button></div> : <button className="sim-primary-action" type="button" disabled={step === layers.length - 1} onClick={next}>{step === layers.length - 1 ? (locale === 'zh-TW' ? 'Request 完成：HTTP 200' : 'Request complete: HTTP 200') : (locale === 'zh-TW' ? '前進到下一層' : 'Advance one layer')} <span>→</span></button>}</div>;
}

