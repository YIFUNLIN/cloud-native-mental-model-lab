'use client';

import Link from 'next/link';
import { useState } from 'react';
import { lessons } from '../../content/lessons';
import { learningTracks, type LearningTrackDefinition } from '../../content/tracks';
import { calculateMastery, calculateOverallMastery } from '../../engine/mastery/calculate-mastery';
import { useProgress } from '../../store/progress-context';

export function LearningPath() {
  const { progress } = useProgress();
  const [selectedTrack, setSelectedTrack] = useState<string>('all');
  const overall = calculateOverallMastery(lessons, progress.lessons);
  const availableTracks = learningTracks.filter((track) => lessons.some((lesson) => lesson.track === track.id));
  const visibleTracks = selectedTrack === 'all' ? availableTracks : availableTracks.filter((track) => track.id === selectedTrack);
  return <div className="learning-path-page">
    <header className="path-page-header"><span className="breadcrumb">LEARN / INTERACTIVE ACADEMY</span><div><h1>Choose any unit. Learn the whole system.</h1><span className="path-overall"><b>{overall}%</b> overall mastery</span></div><p>{lessons.length} interactive units across Kubernetes, CKA operations, troubleshooting and production DevOps. Prerequisites are recommendations—not locks.</p></header>
    <FundamentalsPath progress={progress.lessons} />
    <nav className="track-filter" aria-label="Filter learning tracks"><button className={selectedTrack === 'all' ? 'active' : ''} type="button" onClick={() => setSelectedTrack('all')}>All tracks <span>{lessons.length}</span></button>{availableTracks.map((track) => <button className={selectedTrack === track.id ? 'active' : ''} type="button" key={track.id} onClick={() => setSelectedTrack(track.id)}>{track.shortTitle} <span>{lessons.filter((lesson) => lesson.track === track.id).length}</span></button>)}</nav>
    <div className="academy-tracks">{visibleTracks.map((track) => <TrackSection key={track.id} track={track} progress={progress.lessons} />)}</div>
  </div>;
}

const fundamentalIds = ['container-pod-node', 'deployment-replicaset-pod', 'desired-state-reconciliation', 'service-discovery', 'scheduler', 'taint-toleration'];

function FundamentalsPath({ progress }: { progress: ReturnType<typeof useProgress>['progress']['lessons'] }) {
  const units = fundamentalIds.map((id) => lessons.find((lesson) => lesson.id === id)).filter((lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson));
  return <section className="featured-path"><header><div><span>START HERE · INTERACTIVE FUNDAMENTALS</span><h2>Six simulations that make Kubernetes click.</h2><p>Finish in order for the clearest mental model, or open any unit immediately.</p></div><strong>Don&apos;t memorize Kubernetes.<br />See how it works.</strong></header><div className="featured-unit-flow">{units.map((lesson, index) => { const item = progress[lesson.id]; return <div className="featured-unit-wrap" key={lesson.id}>{index > 0 && <i aria-hidden="true">→</i>}<Link className={`${item?.completed ? 'completed' : item?.started ? 'started' : ''}`} href={`/learn/${lesson.slug}`}><span>{String(index + 1).padStart(2, '0')}</span><strong>{lesson.shortTitle}</strong><small>{lesson.blocks?.find((block) => block.type === 'interactive' && 'interaction' in block)?.interaction.replaceAll('-', ' ')}</small><em>{item?.completed ? '✓ Complete' : 'Open unit →'}</em></Link></div>; })}</div></section>;
}

function TrackSection({ track, progress }: { track: LearningTrackDefinition; progress: ReturnType<typeof useProgress>['progress']['lessons'] }) {
  const trackLessons = lessons.filter((lesson) => lesson.track === track.id);
  if (!trackLessons.length) return null;
  const complete = trackLessons.filter((lesson) => progress[lesson.id]?.completed).length;
  return <section className="academy-track">
    <header className="academy-track-header"><div><span>TRACK {String(track.order).padStart(2, '0')} · {complete}/{trackLessons.length} COMPLETE</span><h2>{track.title}</h2><p>{track.description}</p></div><aside><span>OUTCOME</span><p>{track.outcome}</p></aside></header>
    <div className="academy-unit-grid">{trackLessons.map((lesson) => {
      const item = progress[lesson.id];
      const mastery = calculateMastery(lesson, item);
      const prerequisiteNames = lesson.prerequisites.map((id) => lessons.find((candidate) => candidate.id === id)?.shortTitle).filter(Boolean);
      return <Link className={`academy-unit-card ${item?.completed ? 'completed' : item?.started ? 'started' : ''}`} href={`/learn/${lesson.slug}`} key={lesson.id}>
        <div className="academy-unit-top"><span>UNIT {String(lesson.order).padStart(2, '0')}</span><strong>{item?.completed ? '✓ COMPLETED' : item?.started ? 'CONTINUE' : 'OPEN'}</strong></div>
        <h3>{lesson.title}</h3><p>{lesson.coreQuestion}</p>
        <div className="academy-unit-meta"><span>{lesson.estimatedMinutes} min</span><span>interactive lab</span><span>{lesson.difficulty}</span></div>
        {prerequisiteNames.length > 0 && <small>Recommended first: {prerequisiteNames.join(', ')}</small>}
        <div className="academy-unit-progress"><i><b style={{ width: `${mastery}%` }} /></i><span>{mastery}%</span></div>
      </Link>;
    })}</div>
  </section>;
}
