'use client';

import Link from 'next/link';
import { useState } from 'react';
import { lessons } from '../content/lessons';
import { calculateMastery, calculateOverallMastery } from '../engine/mastery/calculate-mastery';
import { useProgress } from '../store/progress-context';
import { LocaleToggle } from '../components/navigation/LocaleToggle';

export default function DashboardPreview() {
  const { progress } = useProgress();
  const [selected, setSelected] = useState<string | null>(null);
  const continueLesson = lessons.find((lesson) => !progress.lessons[lesson.id]?.completed) ?? lessons.at(-1)!;
  const previewNodes = continueLesson.nodes.filter((node) => node.type !== 'Cluster').slice(0, 3);
  const activeNode = previewNodes.find((node) => node.id === selected) ?? previewNodes[0];
  const overall = calculateOverallMastery(lessons, progress.lessons);
  const completedCount = lessons.filter((lesson) => progress.lessons[lesson.id]?.completed).length;
  const answeredCount = Object.values(progress.lessons).reduce((sum, item) => sum + Object.keys(item.questionAnswers).length, 0);
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="Mental Model Lab home">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>MENTAL<br />MODEL LAB</span>
        </Link>
        <nav className="main-nav" aria-label="Primary navigation">
          <Link className="nav-item active" href="/"><span className="nav-glyph">⌁</span>Learn</Link>
          <Link className="nav-item" href="/concepts"><span className="nav-glyph">◇</span>Concept Map</Link>
          <Link className="nav-item" href="/progress"><span className="nav-glyph">◫</span>Progress</Link>
        </nav>
        <div className="sidebar-bottom">
          <LocaleToggle />
          <div className="streak-card">
            <span className="streak-label">INTERACTIVE ACADEMY</span><strong>Cloud Native<br />Learning Tracks</strong>
            <span className="mini-progress"><i style={{ width: `${overall}%` }} /></span><small>{completedCount} of {lessons.length} concepts complete</small>
          </div>
          <button className="settings-button" type="button" disabled><span>⚙</span>Settings</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div><span className="breadcrumb">LEARN / DASHBOARD</span><h1>Build the model. <em>Not the muscle memory.</em></h1></div>
          <div className="profile-dot" aria-label="Local learner profile">YF</div>
        </header>

        <section className="continue-card" aria-labelledby="continue-heading">
          <div className="continue-copy">
            <span className="section-kicker"><i /> CONTINUE LEARNING</span>
            <p className="lesson-index">LESSON {String(continueLesson.order).padStart(2, '0')} <span>/ {String(lessons.length).padStart(2, '0')}</span></p>
            <h2 id="continue-heading">{continueLesson.title.split(' → ').map((part, index) => <span key={part}>{index > 0 && <b> → </b>}{part}</span>)}</h2>
            <p className="core-question">{continueLesson.coreQuestion}</p>
            <div className="continue-meta"><span>{continueLesson.difficulty.toUpperCase()}</span><span>{continueLesson.estimatedMinutes} MIN</span><span>INTERACTIVE</span></div>
            <Link className="primary-button" href={`/learn/${continueLesson.slug}`}>{progress.lessons[continueLesson.id]?.started ? 'Continue exploring' : 'Start exploring'} <span>→</span></Link>
          </div>

          <div className="model-preview">
            <div className="preview-header"><span>LIVE MENTAL MODEL</span><span className="status-dot">READY</span></div>
            <div className="architecture-stage">
              {previewNodes.map((node, index) => <span className="preview-node-group" key={node.id}>{index > 0 && <span className="edge-line" aria-hidden="true"><i /></span>}<button className={`arch-node pod-box ${activeNode.id === node.id ? 'selected' : ''}`} onClick={() => setSelected(node.id)} type="button"><span className="node-type">{node.type.toUpperCase()}</span><strong>{node.label}</strong><small>{node.meta}</small></button></span>)}
            </div>
            <div className="node-inspector" aria-live="polite"><span>{activeNode.scope}</span><p>{activeNode.description}</p><small>Click any component to inspect its role.</small></div>
          </div>
        </section>

        <section className="dashboard-grid" id="path">
          <div className="panel learning-path-panel">
            <div className="panel-heading"><div><span className="section-kicker">YOUR LEARNING PATH</span><h3>Interactive Cloud Native Academy</h3></div><Link href="/learn">View all open units →</Link></div>
            <div className="path-list">
              {lessons.map((lesson) => { const item = progress.lessons[lesson.id]; const mastery = calculateMastery(lesson, item); return <Link className={`path-row ${lesson.id === continueLesson.id ? 'current' : ''}`} href={`/learn/${lesson.slug}`} key={lesson.id}><span className="path-number">{String(lesson.order).padStart(2, '0')}</span><span className="path-line"><i /></span><div><strong>{lesson.title}</strong><small>{lesson.shortTitle}</small></div><span className="path-status">{item?.completed ? 'DONE' : mastery ? `${mastery}%` : lesson.id === continueLesson.id ? 'READY' : 'OPEN'}</span></Link>; })}
            </div>
          </div>
          <aside className="panel focus-panel">
            <span className="section-kicker">TODAY&apos;S FOCUS</span>
            <div className="progress-ring" style={{ '--progress': `${overall * 3.6}deg` } as React.CSSProperties}><span><b>{overall}</b>%<small>OVERALL</small></span></div>
            <p>{overall ? 'Your progress is saved on this device. Keep strengthening the lowest-scoring relationship.' : 'Complete your first simulation to begin mapping your Kubernetes knowledge.'}</p>
            <div className="focus-stat"><span>Lessons completed</span><strong>{completedCount} / {lessons.length}</strong></div><div className="focus-stat"><span>Questions answered</span><strong>{answeredCount}</strong></div>
          </aside>
        </section>
        <section className="panel weak-panel"><div><span className="section-kicker">NEEDS REVIEW</span><h3>Weak concepts</h3><p>Low mastery is a signal, not a grade. Revisit the interaction that produced it.</p></div><div className="weak-list">{lessons.filter((lesson) => progress.lessons[lesson.id]?.started).sort((a, b) => calculateMastery(a, progress.lessons[a.id]) - calculateMastery(b, progress.lessons[b.id])).slice(0, 3).map((lesson) => { const score = calculateMastery(lesson, progress.lessons[lesson.id]); return <Link href={`/learn/${lesson.slug}`} key={lesson.id}><span>{lesson.shortTitle}</span><strong>{score}%</strong><i><b style={{ width: `${score}%` }} /></i></Link>; })}{!Object.keys(progress.lessons).length && <Link href="/learn/container-pod-node"><span>Start the first concept</span><strong>→</strong><i><b style={{ width: '4%' }} /></i></Link>}</div></section>
      </main>
    </div>
  );
}
