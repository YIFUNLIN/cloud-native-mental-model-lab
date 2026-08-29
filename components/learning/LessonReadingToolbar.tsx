'use client';

import { useEffect, useRef } from 'react';
import { useLayoutPreferences } from '../../store/layout-preferences-context';
import { useLocale } from '../../store/locale-context';
import { useProgress } from '../../store/progress-context';

export function LessonReadingToolbar({ lessonId }: { lessonId: string }) {
  const { locale } = useLocale();
  const { hydrated, lessonProgress, record } = useProgress();
  const { lessonNavCollapsed, toggleLessonNav } = useLayoutPreferences();
  const progress = lessonProgress(lessonId);
  const visiblePercent = progress?.readingPercent ?? 0;
  const savedScrollY = progress?.lastScrollY ?? 0;
  const timerRef = useRef<number | null>(null);
  const trackingReadyRef = useRef(false);

  useEffect(() => {
    if (!hydrated) return;
    const enableTimer = window.setTimeout(() => { trackingReadyRef.current = true; }, 700);

    function storeReadingPosition() {
      if (!trackingReadyRef.current) return;
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const readingPercent = Math.max(0, Math.min(100, Math.round((window.scrollY / scrollable) * 100)));
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => record({ type: 'reading_progressed', lessonId, readingPercent, lastScrollY: window.scrollY }), 350);
    }

    window.addEventListener('scroll', storeReadingPosition, { passive: true });
    return () => {
      trackingReadyRef.current = false;
      window.clearTimeout(enableTimer);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      window.removeEventListener('scroll', storeReadingPosition);
    };
  }, [hydrated, lessonId, record]);

  const hasSavedPosition = savedScrollY > 120 || visiblePercent > 3;
  const readingLabel = locale === 'zh-TW' ? '閱讀進度' : 'READING PROGRESS';
  const navLabel = lessonNavCollapsed
    ? (locale === 'zh-TW' ? '顯示課程目錄' : 'Show course contents')
    : (locale === 'zh-TW' ? '隱藏課程目錄，放大內文' : 'Hide course contents and widen lesson');

  return <div className="lesson-reading-toolbar" aria-label={`${readingLabel} ${visiblePercent}%`}>
    <div className="reading-progress-copy"><span>{readingLabel}</span><strong>{visiblePercent}%</strong></div>
    <i className="reading-progress-track" aria-hidden="true"><b style={{ width: `${visiblePercent}%` }} /></i>
    <button type="button" disabled={!hasSavedPosition} onClick={() => window.scrollTo({ top: savedScrollY, behavior: 'smooth' })}>{locale === 'zh-TW' ? '回到上次位置' : 'Resume position'}</button>
    <button className="lesson-nav-visibility-button" type="button" aria-pressed={lessonNavCollapsed} onClick={toggleLessonNav}><span aria-hidden="true">{lessonNavCollapsed ? '☰' : '⇤'}</span>{navLabel}</button>
  </div>;
}
