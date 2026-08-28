'use client';

import Link from 'next/link';
import { lessons } from '../../content/lessons';
import { learningTracks } from '../../content/tracks';
import { calculateMastery } from '../../engine/mastery/calculate-mastery';
import { useProgress } from '../../store/progress-context';

export function AcademyLessonNav({ currentLessonId }: { currentLessonId: string }) {
  const { progress } = useProgress();
  return <aside className="lesson-academy-nav">
    <div className="academy-nav-heading"><Link href="/learn">← All learning tracks</Link><strong>COURSE CONTENTS</strong><small>Every unit is open. Follow the order or explore freely.</small></div>
    <div className="academy-nav-tracks">{learningTracks.map((track) => {
      const trackLessons = lessons.filter((lesson) => lesson.track === track.id);
      if (!trackLessons.length) return null;
      const isCurrentTrack = trackLessons.some((lesson) => lesson.id === currentLessonId);
      return <details key={track.id} open={isCurrentTrack || undefined}>
        <summary><span>{String(track.order).padStart(2, '0')}</span><strong>{track.shortTitle}</strong><small>{trackLessons.length}</small></summary>
        <div>{trackLessons.map((lesson) => {
          const item = progress.lessons[lesson.id];
          const mastery = calculateMastery(lesson, item);
          return <Link className={`${lesson.id === currentLessonId ? 'current' : ''} ${item?.completed ? 'completed' : ''}`} href={`/learn/${lesson.slug}`} key={lesson.id}><span>{item?.completed ? '✓' : String(lesson.order).padStart(2, '0')}</span><p>{lesson.shortTitle}<small>{mastery}% mastery</small></p></Link>;
        })}</div>
      </details>;
    })}</div>
  </aside>;
}
