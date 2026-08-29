'use client';

import Link from 'next/link';
import { useState } from 'react';
import { lessons } from '../../content/lessons';
import { learningTracks, type LearningTrackDefinition } from '../../content/tracks';
import { calculateMastery, calculateOverallMastery } from '../../engine/mastery/calculate-mastery';
import { useProgress } from '../../store/progress-context';
import { useLocale } from '../../store/locale-context';
import { localizeLesson } from '../../content/localize-lesson';
import { localizeTrack } from '../../content/localize-track';
import type { Locale } from '../../types/locale';

export function LearningPath() {
  const { progress, record } = useProgress();
  const { locale } = useLocale();
  const [selectedTrack, setSelectedTrack] = useState<string>('all');
  const overall = calculateOverallMastery(lessons, progress.lessons);
  const availableTracks = learningTracks.filter((track) => lessons.some((lesson) => lesson.track === track.id));
  const visibleTracks = selectedTrack === 'all' ? availableTracks : availableTracks.filter((track) => track.id === selectedTrack);
  return <div className="learning-path-page">
    <header className="path-page-header"><span className="breadcrumb">LEARN / INTERACTIVE ACADEMY</span><div><h1>{locale === 'zh-TW' ? '從任何單元開始，最後看懂整個系統。' : 'Choose any unit. Learn the whole system.'}</h1><span className="path-overall"><b>{overall}%</b> {locale === 'zh-TW' ? '整體熟練度' : 'overall mastery'}</span></div><p>{locale === 'zh-TW' ? `${lessons.length} 個互動單元，涵蓋 Kubernetes、CKA 維運、網路原理、故障排除與正式環境 DevOps。先修課只是建議，不會鎖住內容。` : `${lessons.length} interactive units across Kubernetes, networking, CKA operations, troubleshooting and production DevOps. Prerequisites are recommendations—not locks.`}</p></header>
    <FundamentalsPath progress={progress.lessons} locale={locale} onCompletionChange={(lessonId, completed) => record({ type: 'lesson_completion_set', lessonId, completed })} />
    <nav className="track-filter" aria-label="Filter learning tracks"><button className={selectedTrack === 'all' ? 'active' : ''} type="button" onClick={() => setSelectedTrack('all')}>{locale === 'zh-TW' ? '全部路線' : 'All tracks'} <span>{lessons.length}</span></button>{availableTracks.map((track) => <button className={selectedTrack === track.id ? 'active' : ''} type="button" key={track.id} onClick={() => setSelectedTrack(track.id)}>{localizeTrack(track, locale).shortTitle} <span>{lessons.filter((lesson) => lesson.track === track.id).length}</span></button>)}</nav>
    <div className="academy-tracks">{visibleTracks.map((track) => <TrackSection key={track.id} track={track} progress={progress.lessons} locale={locale} onCompletionChange={(lessonId, completed) => record({ type: 'lesson_completion_set', lessonId, completed })} />)}</div>
  </div>;
}

const fundamentalIds = ['container-pod-node', 'deployment-replicaset-pod', 'desired-state-reconciliation', 'service-discovery', 'scheduler', 'taint-toleration'];

function FundamentalsPath({ progress, locale, onCompletionChange }: { progress: ReturnType<typeof useProgress>['progress']['lessons']; locale: Locale; onCompletionChange: (lessonId: string, completed: boolean) => void }) {
  const units = fundamentalIds.map((id) => lessons.find((lesson) => lesson.id === id)).filter((lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson));
  return <section className="featured-path"><header><div><span>{locale === 'zh-TW' ? '從這裡開始 · 互動式核心基礎' : 'START HERE · INTERACTIVE FUNDAMENTALS'}</span><h2>{locale === 'zh-TW' ? '六個模擬，讓 Kubernetes 終於連起來。' : 'Six simulations that make Kubernetes click.'}</h2><p>{locale === 'zh-TW' ? '依序完成最容易建立心智模型，也可以直接開啟任何單元。' : 'Finish in order for the clearest mental model, or open any unit immediately.'}</p></div><strong>{locale === 'zh-TW' ? <>不要死背 Kubernetes。<br />親手看看它怎麼運作。</> : <>Don&apos;t memorize Kubernetes.<br />See how it works.</>}</strong></header><div className="featured-unit-flow">{units.map((lesson, index) => { const item = progress[lesson.id]; const displayLesson = localizeLesson(lesson, locale); const readingPercent = item?.readingPercent ?? 0; const completionLabel = item?.completed ? (locale === 'zh-TW' ? '取消完成' : 'Mark incomplete') : (locale === 'zh-TW' ? '勾選完成' : 'Mark complete'); return <div className="featured-unit-wrap" key={lesson.id}>{index > 0 && <i aria-hidden="true">→</i>}<div className={`featured-unit-card ${item?.completed ? 'completed' : item?.started ? 'started' : ''}`}><Link href={`/learn/${lesson.slug}`}><span>{String(index + 1).padStart(2, '0')}</span><strong>{displayLesson.shortTitle}</strong><small>{lesson.blocks?.find((block) => block.type === 'interactive' && 'interaction' in block)?.interaction.replaceAll('-', ' ')}</small><em>{item?.completed ? (locale === 'zh-TW' ? '✓ 已完成' : '✓ Complete') : readingPercent ? `${readingPercent}% ${locale === 'zh-TW' ? '閱讀' : 'read'}` : (locale === 'zh-TW' ? '開啟單元 →' : 'Open unit →')}</em></Link><button type="button" aria-pressed={Boolean(item?.completed)} onClick={() => onCompletionChange(lesson.id, !item?.completed)}>{completionLabel}</button></div></div>; })}</div></section>;
}

function TrackSection({ track, progress, locale, onCompletionChange }: { track: LearningTrackDefinition; progress: ReturnType<typeof useProgress>['progress']['lessons']; locale: Locale; onCompletionChange: (lessonId: string, completed: boolean) => void }) {
  const displayTrack = localizeTrack(track, locale);
  const trackLessons = lessons.filter((lesson) => lesson.track === track.id);
  if (!trackLessons.length) return null;
  const complete = trackLessons.filter((lesson) => progress[lesson.id]?.completed).length;
  return <section className="academy-track">
    <header className="academy-track-header"><div><span>{locale === 'zh-TW' ? '路線' : 'TRACK'} {String(track.order).padStart(2, '0')} · {complete}/{trackLessons.length} {locale === 'zh-TW' ? '已完成' : 'COMPLETE'}</span><h2>{displayTrack.title}</h2><p>{displayTrack.description}</p></div><aside><span>{locale === 'zh-TW' ? '學完你能做到' : 'OUTCOME'}</span><p>{displayTrack.outcome}</p></aside></header>
    <div className="academy-unit-grid">{trackLessons.map((lesson) => {
      const item = progress[lesson.id];
      const displayLesson = localizeLesson(lesson, locale);
      const mastery = calculateMastery(lesson, item);
      const readingPercent = item?.readingPercent ?? 0;
      const prerequisiteNames = lesson.prerequisites.map((id) => lessons.find((candidate) => candidate.id === id)?.shortTitle).filter(Boolean);
      const completionLabel = item?.completed ? (locale === 'zh-TW' ? '取消完成標記' : 'Mark incomplete') : (locale === 'zh-TW' ? '手動勾選已完成' : 'Mark complete manually');
      return <article className={`academy-unit-card ${item?.completed ? 'completed' : item?.started ? 'started' : ''}`} key={lesson.id}>
        <Link className="academy-unit-link" href={`/learn/${lesson.slug}`}>
          <div className="academy-unit-top"><span>{locale === 'zh-TW' ? '單元' : 'UNIT'} {String(lesson.order).padStart(2, '0')}</span><strong>{item?.completed ? (locale === 'zh-TW' ? '✓ 已完成' : '✓ COMPLETED') : item?.started ? (locale === 'zh-TW' ? '繼續學習' : 'CONTINUE') : (locale === 'zh-TW' ? '可直接開啟' : 'OPEN')}</strong></div>
          <h3>{displayLesson.title}</h3><p>{displayLesson.coreQuestion}</p>
          <div className="academy-unit-meta"><span>{lesson.estimatedMinutes} min</span><span>{locale === 'zh-TW' ? '互動模擬' : 'interactive lab'}</span><span>{lesson.difficulty}</span></div>
          {prerequisiteNames.length > 0 && <small>{locale === 'zh-TW' ? '建議先學：' : 'Recommended first: '}{prerequisiteNames.join(', ')}</small>}
          <div className="academy-unit-progress"><i><b style={{ width: `${readingPercent}%` }} /></i><span>{locale === 'zh-TW' ? '閱讀' : 'Read'} {readingPercent}% · {locale === 'zh-TW' ? '熟練' : 'Mastery'} {mastery}%</span></div>
        </Link>
        <button className={`academy-unit-completion ${item?.completed ? 'checked' : ''}`} type="button" aria-pressed={Boolean(item?.completed)} onClick={() => onCompletionChange(lesson.id, !item?.completed)}><span aria-hidden="true">{item?.completed ? '✓' : ''}</span>{completionLabel}</button>
      </article>;
    })}</div>
  </section>;
}
