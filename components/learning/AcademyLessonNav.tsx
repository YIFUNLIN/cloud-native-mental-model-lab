'use client';

import Link from 'next/link';
import { lessons } from '../../content/lessons';
import { learningTracks } from '../../content/tracks';
import { calculateMastery } from '../../engine/mastery/calculate-mastery';
import { useProgress } from '../../store/progress-context';
import { useLocale } from '../../store/locale-context';
import { localizeLesson } from '../../content/localize-lesson';
import { localizeTrack } from '../../content/localize-track';

export function AcademyLessonNav({ currentLessonId }: { currentLessonId: string }) {
  const { progress } = useProgress();
  const { locale } = useLocale();
  return <aside className="lesson-academy-nav">
    <div className="academy-nav-heading"><Link href="/learn">← {locale === 'zh-TW' ? '所有學習路線' : 'All learning tracks'}</Link><strong>{locale === 'zh-TW' ? '課程目錄' : 'COURSE CONTENTS'}</strong><small>{locale === 'zh-TW' ? '每個單元都可直接開啟；可依順序學，也可自由探索。' : 'Every unit is open. Follow the order or explore freely.'}</small></div>
    <div className="academy-nav-tracks">{learningTracks.map((track) => {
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
          return <Link className={`${lesson.id === currentLessonId ? 'current' : ''} ${item?.completed ? 'completed' : ''}`} href={`/learn/${lesson.slug}`} key={lesson.id}><span>{item?.completed ? '✓' : String(lesson.order).padStart(2, '0')}</span><p>{displayLesson.shortTitle}<small>{mastery}% {locale === 'zh-TW' ? '熟練度' : 'mastery'}</small></p></Link>;
        })}</div>
      </details>;
    })}</div>
  </aside>;
}
