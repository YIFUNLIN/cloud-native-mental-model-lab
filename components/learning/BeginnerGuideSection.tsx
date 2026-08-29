'use client';

import type { Lesson } from '../../types/lesson';
import { beginnerGuides } from '../../content/beginner-guides';
import { useLocale } from '../../store/locale-context';

export function BeginnerGuideSection({ lesson }: { lesson: Lesson }) {
  const { locale, t } = useLocale();
  const zh = beginnerGuides[lesson.id];
  const detail = lesson.detail;
  const problem = locale === 'zh-TW' && zh ? zh.problem : detail?.overview[0] ?? lesson.coreQuestion;
  const analogy = locale === 'zh-TW' && zh ? zh.analogy : `Think of this as a division of responsibilities: each Kubernetes object has one job, passes state to the next actor, and exposes evidence when that hand-off fails.`;
  const journey = locale === 'zh-TW' && zh ? zh.journey : detail?.operationalFlow.map((step) => `${step.actor}: ${step.action}`) ?? lesson.objectives;
  const why = locale === 'zh-TW' && zh ? zh.why : detail?.overview[1] ?? lesson.keyTakeaway;
  const mistakes = locale === 'zh-TW' && zh ? zh.mistakes : (detail?.deepDives.map((item) => item.misconception).filter((item): item is string => Boolean(item)) ?? ['Do not memorize the final state without identifying the responsible actor.']);
  const terms = locale === 'zh-TW' && zh ? zh.terms : lesson.nodes.slice(0, 4).map((node) => [node.type, node.description] as [string, string]);
  return <section className="beginner-guide-section"><header><span>{t('beginnerGuide')}</span><h2>{t('beginnerTitle')}</h2><p>{t('beginnerIntro')}</p></header><div className="beginner-guide-grid"><article className="guide-problem"><span>01 · {t('problem')}</span><p>{problem}</p></article><article className="guide-analogy"><span>02 · {t('analogy')}</span><p>{analogy}</p></article><article className="guide-journey"><span>03 · {t('journey')}</span><ol>{journey.map((step) => <li key={step}>{step}</li>)}</ol></article><article className="guide-why"><span>04 · {t('why')}</span><p>{why}</p></article><article className="guide-mistakes"><span>05 · {t('mistakes')}</span><ul>{mistakes.map((mistake) => <li key={mistake}>{mistake}</li>)}</ul></article><article className="guide-terms"><span>06 · {t('vocabulary')}</span><dl>{terms.map(([term, meaning]) => <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}</dl></article></div></section>;
}
