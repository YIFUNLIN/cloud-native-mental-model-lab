'use client';

import Link from 'next/link';
import { lessons } from '../../content/lessons';
import { learningTracks } from '../../content/tracks';
import { calculateMastery } from '../../engine/mastery/calculate-mastery';
import { useProgress } from '../../store/progress-context';
import { useLocale } from '../../store/locale-context';
import { localizeLesson } from '../../content/localize-lesson';
import { localizeTrack } from '../../content/localize-track';
import { useState } from 'react';

export function AcademyLessonNav({ currentLessonId }: { currentLessonId: string }) {
  const { progress, record } = useProgress();
  const { locale } = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);
  return <aside className="lesson-academy-nav">
    <div className="academy-nav-heading"><Link href="/learn">← {locale === 'zh-TW' ? '所有學習路線' : 'All learning tracks'}</Link><div className="academy-nav-title-row"><strong>{locale === 'zh-TW' ? '課程目錄' : 'COURSE CONTENTS'}</strong><button className="academy-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="academy-lesson-menu" onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? (locale === 'zh-TW' ? '收合' : 'Close') : (locale === 'zh-TW' ? '切換單元' : 'Switch unit')} <span aria-hidden="true">{menuOpen ? '↑' : '↓'}</span></button></div><small>{locale === 'zh-TW' ? '每個單元都可直接開啟；可依順序學，也可自由探索。' : 'Every unit is open. Follow the order or explore freely.'}</small></div>
    <div className={`academy-nav-tracks ${menuOpen ? '' : 'nav-collapsed'}`} id="academy-lesson-menu">{learningTracks.map((track) => {
      const displayTrack = localizeTrack(track, locale);
      const trackLessons = lessons.filter((lesson) => lesson.track === track.id);
      if (!trackLessons.length) return null;
      const isCurrentTrack = trackLessons.some((lesson) => lesson.id === currentLessonId);
      return <details key={track.id} open={isCurrentTrack || undefined}>
        <summary><span>{String(track.order).padStart(2, '0')}</span><strong>{displayTrack.shortTitle}</strong><small>{trackLessons.length}</small></summary>
        <div>{trackLessons.map((lesson) => {
          const displayLesson = localizeLesson(lesson, locale);
          const item = progress.lessons[lesson.id];
          const mastery = calculateMastery(lesson, item);
          const readingPercent = item?.readingPercent ?? 0;
          const completionLabel = item?.completed
            ? (locale === 'zh-TW' ? `取消「${displayLesson.shortTitle}」的完成標記` : `Mark ${displayLesson.shortTitle} incomplete`)
            : (locale === 'zh-TW' ? `標記「${displayLesson.shortTitle}」為已完成` : `Mark ${displayLesson.shortTitle} complete`);
          return <div className="academy-nav-unit" key={lesson.id}><Link className={`${lesson.id === currentLessonId ? 'current' : ''} ${item?.completed ? 'completed' : ''}`} href={`/learn/${lesson.slug}`} onClick={() => setMenuOpen(false)}><span>{item?.completed ? '✓' : String(lesson.order).padStart(2, '0')}</span><p>{displayLesson.shortTitle}<small>{readingPercent}% {locale === 'zh-TW' ? '閱讀' : 'read'} · {mastery}% {locale === 'zh-TW' ? '熟練度' : 'mastery'}</small></p></Link><button className={`manual-completion-toggle ${item?.completed ? 'checked' : ''}`} type="button" aria-label={completionLabel} aria-pressed={Boolean(item?.completed)} title={completionLabel} onClick={() => record({ type: 'lesson_completion_set', lessonId: lesson.id, completed: !item?.completed })}><span aria-hidden="true">{item?.completed ? '✓' : ''}</span></button></div>;
        })}</div>
      </details>;
    })}</div>
  </aside>;
}
