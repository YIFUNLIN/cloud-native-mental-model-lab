'use client';

import { useState } from 'react';
import { exampleForNode, guideForLesson } from '../../content/manifest-guides';
import { useLocale } from '../../store/locale-context';
import type { ArchitectureNode, Lesson } from '../../types/lesson';
import type { CodeAnnotation } from '../../types/manifest-guide';

export function annotationLineRange(code: string, annotation: CodeAnnotation): [number, number] {
  const lines = code.split('\n');
  const start = lines.findIndex((line) => line.includes(annotation.start));
  if (start < 0) return [-1, -1];
  if (!annotation.end) return [start, start];
  const relativeEnd = lines.slice(start).findIndex((line) => line.includes(annotation.end!));
  return [start, relativeEnd < 0 ? start : start + relativeEnd];
}

export function ArchitectureCodePanel({ lesson, selectedNode }: { lesson: Lesson; selectedNode: ArchitectureNode | null }) {
  const { locale } = useLocale();
  const guide = guideForLesson(lesson.id);
  const contextKey = `${lesson.id}:${selectedNode?.id ?? 'default'}`;
  const matchedExample = exampleForNode(guide, selectedNode?.id, selectedNode?.type);
  const [selection, setSelection] = useState<{ contextKey: string; exampleId: string }>({ contextKey: '', exampleId: '' });
  const [annotationSelection, setAnnotationSelection] = useState<{ exampleId: string; index: number }>({ exampleId: '', index: 0 });
  const [copied, setCopied] = useState(false);
  const activeExample = selection.contextKey === contextKey
    ? guide?.examples.find((example) => example.id === selection.exampleId) ?? matchedExample
    : matchedExample;
  const activeAnnotationIndex = annotationSelection.exampleId === activeExample?.id ? annotationSelection.index : 0;
  const activeAnnotation = activeExample?.annotations[activeAnnotationIndex];
  const activeRange = activeExample && activeAnnotation ? annotationLineRange(activeExample.code, activeAnnotation) : [-1, -1] as [number, number];

  if (!guide || !activeExample) return null;
  const localized = <T extends { zh: string; en: string }>(value: T) => locale === 'zh-TW' ? value.zh : value.en;
  const modeLabel = activeExample.mode === 'apply'
    ? (locale === 'zh-TW' ? '你要維護' : 'AUTHOR THIS')
    : activeExample.mode === 'observe'
      ? (locale === 'zh-TW' ? '控制器產物' : 'CONTROLLER OUTPUT')
      : (locale === 'zh-TW' ? '參考設定' : 'REFERENCE');

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(activeExample?.code ?? '');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return <aside className="architecture-code-panel" aria-live="polite">
    <header className="code-panel-context"><span>{locale === 'zh-TW' ? '真實場景與程式碼' : 'REAL SCENARIO & CODE'}</span><p>{localized(guide.scenario)}</p>{selectedNode && <strong>{locale === 'zh-TW' ? '目前選取：' : 'Selected: '}{selectedNode.type} · {selectedNode.label}</strong>}</header>
    <nav className="code-example-tabs" aria-label={locale === 'zh-TW' ? '程式碼範例' : 'Code examples'}>{guide.examples.map((example) => <button className={example.id === activeExample.id ? 'active' : ''} type="button" key={example.id} onClick={() => { setSelection({ contextKey, exampleId: example.id }); setAnnotationSelection({ exampleId: example.id, index: 0 }); }}>{example.kind}<small>{example.mode === 'apply' ? (locale === 'zh-TW' ? '撰寫' : 'author') : (locale === 'zh-TW' ? '觀察' : 'inspect')}</small></button>)}</nav>
    <div className="code-panel-swap" key={`${selectedNode?.id ?? 'default'}-${activeExample.id}`}>
      <div className="code-example-heading"><div><span className={`code-mode mode-${activeExample.mode}`}>{modeLabel}</span><h3>{localized(activeExample.title)}</h3></div><button type="button" onClick={copyCode}>{copied ? (locale === 'zh-TW' ? '已複製 ✓' : 'Copied ✓') : (locale === 'zh-TW' ? '複製程式碼' : 'Copy code')}</button></div>
      <p className="code-example-summary">{localized(activeExample.summary)}</p>
      <div className="manifest-code" role="region" aria-label={`${activeExample.kind} ${activeExample.language}`} tabIndex={0}>{activeExample.code.split('\n').map((line, index) => <div className={index >= activeRange[0] && index <= activeRange[1] ? 'highlighted' : ''} key={`${index}-${line}`}><span>{String(index + 1).padStart(2, '0')}</span><code>{line || ' '}</code></div>)}</div>
      <div className="manifest-command"><span>{activeExample.mode === 'apply' ? (locale === 'zh-TW' ? '套用' : 'APPLY') : (locale === 'zh-TW' ? '觀察' : 'INSPECT')}</span><code>{activeExample.command}</code></div>
      <section className="yaml-annotations"><header><span>{locale === 'zh-TW' ? '逐段導讀' : 'GUIDED WALKTHROUGH'}</span><strong>{activeExample.annotations.length} {locale === 'zh-TW' ? '個重要區塊' : 'key blocks'}</strong></header><div>{activeExample.annotations.map((item, index) => <button className={index === activeAnnotationIndex ? 'active' : ''} type="button" key={`${item.start}-${index}`} onClick={() => setAnnotationSelection({ exampleId: activeExample.id, index })}><span>{String(index + 1).padStart(2, '0')}</span><strong>{localized(item.label)}</strong><p>{localized(item.explanation)}</p></button>)}</div></section>
      {activeExample.sourceUrl && <a className="manifest-source" href={activeExample.sourceUrl} target="_blank" rel="noreferrer">{locale === 'zh-TW' ? '對照官方文件' : 'Open official reference'} ↗</a>}
    </div>
  </aside>;
}
