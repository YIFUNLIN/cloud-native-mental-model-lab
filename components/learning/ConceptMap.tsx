'use client';

import Link from 'next/link';
import { lessons } from '../../content/lessons';
import { learningTracks } from '../../content/tracks';
import { calculateMastery } from '../../engine/mastery/calculate-mastery';
import { useProgress } from '../../store/progress-context';
import { useLocale } from '../../store/locale-context';
import { localizeLesson } from '../../content/localize-lesson';
import { localizeTrack } from '../../content/localize-track';

export function ConceptMap() {
  const { progress } = useProgress();
  const { locale } = useLocale();
  const groups = learningTracks.map((track) => ({ label: localizeTrack(track, locale).title, ids: lessons.filter((lesson) => lesson.track === track.id).map((lesson) => lesson.id) })).filter((group) => group.ids.length);
  return <div className="concept-page">
    <header className="path-page-header"><span className="breadcrumb">CONCEPT MAP / SYSTEM RELATIONSHIPS</span><div><h1>{locale === 'zh-TW' ? '看見每個觀念如何互相連接。' : 'See where every idea connects.'}</h1></div><p>{locale === 'zh-TW' ? '這不是單純目錄，而是一張知識關係圖。沿著箭頭看哪個心智模型支撐下一個觀念。' : 'This is a knowledge graph, not a menu. Follow the arrows to see which mental model supports the next one.'}</p></header>
    <div className="concept-legend"><span><i className="mastered" /> {locale === 'zh-TW' ? '已完成' : 'completed'}</span><span><i className="active" /> {locale === 'zh-TW' ? '學習中' : 'in progress'}</span><span><i /> {locale === 'zh-TW' ? '尚未開始' : 'not started'}</span></div>
    <section className="concept-map" aria-label="Cloud native concept dependency map">
      {groups.map((group, groupIndex) => <div className="concept-group" key={group.label}>
        <div className="concept-group-heading"><span>{String(groupIndex + 1).padStart(2, '0')}</span><h2>{group.label}</h2></div>
        <div className="concept-group-nodes">{group.ids.map((id, index) => {
          const lesson = lessons.find((item) => item.id === id)!;
          const displayLesson = localizeLesson(lesson, locale);
          const item = progress.lessons[id];
          const mastery = calculateMastery(lesson, item);
          return <div className="concept-node-wrap" key={id}>{index > 0 && <span className="concept-arrow" aria-hidden="true">→</span>}<Link className={`concept-map-node ${item?.completed ? 'mastered' : item?.started ? 'active' : ''}`} href={`/learn/${lesson.slug}`}><span>{lesson.category.toUpperCase()} · {String(lesson.order).padStart(2, '0')}</span><strong>{displayLesson.shortTitle}</strong><small>{mastery}% {locale === 'zh-TW' ? '熟練度' : 'mastery'}</small><i><b style={{ width: `${mastery}%` }} /></i></Link></div>;
        })}</div>
        {groupIndex < groups.length - 1 && <div className="concept-down-arrow" aria-hidden="true"><span>↓</span><small>{locale === 'zh-TW' ? '先修關係' : 'prerequisite flow'}</small></div>}
      </div>)}
    </section>
  </div>;
}
