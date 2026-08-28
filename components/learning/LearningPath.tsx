'use client';

import Link from 'next/link';
import { lessons } from '../../content/lessons';
import { calculateMastery, calculateOverallMastery } from '../../engine/mastery/calculate-mastery';
import { useProgress } from '../../store/progress-context';

export function LearningPath() {
  const { progress } = useProgress();
  const overall = calculateOverallMastery(lessons, progress.lessons);
  return <div className="learning-path-page">
    <header className="path-page-header"><span className="breadcrumb">LEARN / CLOUD NATIVE FOUNDATIONS</span><div><h1>Follow the system, layer by layer.</h1><span className="path-overall"><b>{overall}%</b> overall mastery</span></div><p>Ten interactive concepts. One connected mental model from container runtime through traffic, storage, GitOps, and incident diagnosis.</p></header>
    <section className="path-map">
      <div className="path-map-head"><span>CORE PATH · 10 CONCEPTS</span><strong>INTERACT → PREDICT → OBSERVE → UNDERSTAND</strong></div>
      {lessons.map((lesson, index) => {
        const item = progress.lessons[lesson.id];
        const mastery = calculateMastery(lesson, item);
        const prerequisiteComplete = lesson.prerequisites.every((id) => progress.lessons[id]?.completed);
        const available = index === 0 || prerequisiteComplete || item?.started;
        return <article className={`lesson-path-card ${item?.completed ? 'completed' : item?.started ? 'current' : available ? 'available' : 'locked'}`} key={lesson.id}>
          <div className="path-rail"><span>{item?.completed ? '✓' : String(lesson.order).padStart(2, '0')}</span>{index < lessons.length - 1 && <i />}</div>
          <div className="path-card-main"><span>{lesson.shortTitle.toUpperCase()}</span><h2>{lesson.title}</h2><p>{lesson.coreQuestion}</p><div className="path-card-tags"><span>{lesson.estimatedMinutes} MIN</span><span>1 SIMULATION</span><span>3 QUESTIONS</span></div></div>
          <div className="path-card-score"><div><b>{mastery}</b>%<small>MASTERY</small></div>{available ? <Link href={`/learn/${lesson.slug}`}>{item?.completed ? 'Review model' : item?.started ? 'Continue' : 'Start lesson'} <span>→</span></Link> : <span className="locked-label">PREREQUISITE<br />REQUIRED</span>}</div>
        </article>;
      })}
    </section>
  </div>;
}
