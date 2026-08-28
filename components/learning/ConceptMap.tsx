'use client';

import Link from 'next/link';
import { lessons } from '../../content/lessons';
import { calculateMastery } from '../../engine/mastery/calculate-mastery';
import { useProgress } from '../../store/progress-context';

const groups = [
  { label: 'Foundation', ids: ['container-pod-node', 'deployment-replicaset-pod', 'desired-state-reconciliation', 'scheduler'] },
  { label: 'Traffic', ids: ['service-discovery', 'ingress-routing'] },
  { label: 'Runtime data', ids: ['configuration-injection', 'persistent-storage'] },
  { label: 'Operations', ids: ['gitops-argocd', 'observability-signals'] },
];

export function ConceptMap() {
  const { progress } = useProgress();
  return <div className="concept-page">
    <header className="path-page-header"><span className="breadcrumb">CONCEPT MAP / SYSTEM RELATIONSHIPS</span><div><h1>See where every idea connects.</h1></div><p>This is a knowledge graph, not a menu. Follow the arrows to see which mental model supports the next one.</p></header>
    <div className="concept-legend"><span><i className="mastered" /> completed</span><span><i className="active" /> in progress</span><span><i /> not started</span></div>
    <section className="concept-map" aria-label="Cloud native concept dependency map">
      {groups.map((group, groupIndex) => <div className="concept-group" key={group.label}>
        <div className="concept-group-heading"><span>{String(groupIndex + 1).padStart(2, '0')}</span><h2>{group.label}</h2></div>
        <div className="concept-group-nodes">{group.ids.map((id, index) => {
          const lesson = lessons.find((item) => item.id === id)!;
          const item = progress.lessons[id];
          const mastery = calculateMastery(lesson, item);
          return <div className="concept-node-wrap" key={id}>{index > 0 && <span className="concept-arrow" aria-hidden="true">→</span>}<Link className={`concept-map-node ${item?.completed ? 'mastered' : item?.started ? 'active' : ''}`} href={`/learn/${lesson.slug}`}><span>{lesson.category.toUpperCase()} · {String(lesson.order).padStart(2, '0')}</span><strong>{lesson.shortTitle}</strong><small>{mastery}% mastery</small><i><b style={{ width: `${mastery}%` }} /></i></Link></div>;
        })}</div>
        {groupIndex < groups.length - 1 && <div className="concept-down-arrow" aria-hidden="true"><span>↓</span><small>prerequisite flow</small></div>}
      </div>)}
    </section>
  </div>;
}
