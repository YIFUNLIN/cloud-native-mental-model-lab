'use client';

import Link from 'next/link';
import { lessons } from '../../content/lessons';
import { calculateMastery, calculateOverallMastery } from '../../engine/mastery/calculate-mastery';
import { recommendLesson, weakestLessons } from '../../engine/recommendations/recommend-lessons';
import { useProgress } from '../../store/progress-context';

const ckaDomains = [
  { name: 'Storage', weight: 10 },
  { name: 'Troubleshooting', weight: 30 },
  { name: 'Workloads & Scheduling', weight: 15 },
  { name: 'Cluster Architecture, Installation & Configuration', weight: 25 },
  { name: 'Services & Networking', weight: 20 },
];

const handsOnGaps = ['kubectl speed and JSONPath', 'RBAC', 'kubeadm and HA control plane', 'etcd backup / restore', 'Helm and Kustomize', 'NetworkPolicy and CoreDNS', 'cluster upgrades', 'CRI / CNI / CSI troubleshooting'];

function domainScore(name: string, progress: ReturnType<typeof useProgress>['progress']) {
  const related = lessons.filter((lesson) => lesson.ckaDomains?.includes(name));
  if (!related.length) return 0;
  return Math.round(related.reduce((sum, lesson) => sum + calculateMastery(lesson, progress.lessons[lesson.id]), 0) / related.length);
}

export function ProgressDashboard() {
  const { progress, reset } = useProgress();
  const overall = calculateOverallMastery(lessons, progress.lessons);
  const completed = lessons.filter((lesson) => progress.lessons[lesson.id]?.completed).length;
  const recommendation = recommendLesson(lessons, progress.lessons);
  const weak = weakestLessons(lessons, progress.lessons, 3);
  const questionResults = Object.values(progress.lessons).flatMap((item) => Object.values(item.questionAnswers));
  const accuracy = questionResults.length ? Math.round((questionResults.filter(Boolean).length / questionResults.length) * 100) : 0;

  function resetProgress() {
    if (window.confirm('Reset all locally saved lesson progress on this browser?')) reset();
  }

  return <div className="progress-page">
    <header className="path-page-header"><span className="breadcrumb">PROGRESS / LOCAL LEARNER</span><div><h1>Turn weak signals into strong mental models.</h1><span className="path-overall"><b>{overall}%</b> mental model mastery</span></div><p>Scores measure this lab’s interaction loop. They are not a substitute for timed work on a real practice cluster.</p></header>

    <section className="progress-summary-grid">
      <div className="progress-summary-card featured"><span>PATH COMPLETION</span><strong>{completed}<small> / {lessons.length}</small></strong><p>interactive lessons complete</p></div>
      <div className="progress-summary-card"><span>QUESTION ACCURACY</span><strong>{accuracy}<small>%</small></strong><p>{questionResults.length} predictions and checks answered</p></div>
      <div className="progress-summary-card"><span>NEXT MOVE</span><strong className="next-move">{recommendation?.lesson.shortTitle ?? 'Start foundations'}</strong>{recommendation && <Link href={`/learn/${recommendation.lesson.slug}`}>{recommendation.reason === 'review' ? 'Review' : 'Continue'} →</Link>}</div>
    </section>

    <section className="progress-panel">
      <div className="progress-panel-heading"><div><span className="section-kicker">CONCEPT MASTERY</span><h2>Every relationship, visible.</h2></div><Link href="/concepts">Open concept map →</Link></div>
      <div className="mastery-table">{lessons.map((lesson) => { const score = calculateMastery(lesson, progress.lessons[lesson.id]); return <Link className="mastery-row" href={`/learn/${lesson.slug}`} key={lesson.id}><span>{String(lesson.order).padStart(2, '0')}</span><strong>{lesson.shortTitle}</strong><i><b style={{ width: `${score}%` }} /></i><small>{score}%</small></Link>; })}</div>
    </section>

    <section className="progress-two-column">
      <div className="progress-panel"><div className="progress-panel-heading"><div><span className="section-kicker">CKA DOMAIN FOUNDATION</span><h2>Weighted exam map</h2></div></div><p className="progress-note">These scores show mental-model coverage inside this app, not exam readiness.</p><div className="domain-list">{ckaDomains.map((domain) => { const score = domainScore(domain.name, progress); return <div key={domain.name}><span><strong>{domain.name}</strong><small>{domain.weight}% of CKA</small></span><i><b style={{ width: `${score}%` }} /></i><em>{score}%</em></div>; })}</div><a className="official-link" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noreferrer">Official CKA curriculum ↗</a></div>
      <div className="progress-panel readiness-panel"><div className="progress-panel-heading"><div><span className="section-kicker">HANDS-ON BRIDGE</span><h2>Still practise on a cluster</h2></div></div><p className="progress-note">To pass a performance-based exam and operate production systems, add timed, command-line practice for:</p><div className="gap-tags">{handsOnGaps.map((gap) => <span key={gap}>{gap}</span>)}</div>{weak.length > 0 && <div className="review-callout"><span>REVIEW FIRST</span><strong>{weak.map((item) => item.lesson.shortTitle).join(' · ')}</strong></div>}</div>
    </section>

    <section className="local-data-panel"><div><span>LOCAL DATA ONLY</span><p>Progress stays in this browser&apos;s localStorage. No account, server, database, or paid service is used.</p></div><button type="button" onClick={resetProgress}>Reset local progress</button></section>
  </div>;
}
