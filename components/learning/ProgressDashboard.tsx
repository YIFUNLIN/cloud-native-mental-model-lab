'use client';

import Link from 'next/link';
import { lessons } from '../../content/lessons';
import { calculateMastery, calculateOverallMastery } from '../../engine/mastery/calculate-mastery';
import { recommendLesson, weakestLessons } from '../../engine/recommendations/recommend-lessons';
import { useProgress } from '../../store/progress-context';
import { useLocale } from '../../store/locale-context';
import { localizeLesson } from '../../content/localize-lesson';
import { devopsCapabilityAreas, readinessStages } from '../../content/readiness-roadmap';

const ckaDomains = [
  { name: 'Storage', weight: 10 },
  { name: 'Troubleshooting', weight: 30 },
  { name: 'Workloads & Scheduling', weight: 15 },
  { name: 'Cluster Architecture, Installation & Configuration', weight: 25 },
  { name: 'Services & Networking', weight: 20 },
];

const handsOnGaps = {
  'zh-TW': ['kubectl 速度與 JSONPath', 'RBAC 實作', 'kubeadm 與 HA control plane', 'etcd 備份／還原', 'Helm 與 Kustomize', 'NetworkPolicy 與 CoreDNS', 'cluster upgrade', 'CRI／CNI／CSI 故障排除'],
  en: ['kubectl speed and JSONPath', 'RBAC', 'kubeadm and HA control plane', 'etcd backup / restore', 'Helm and Kustomize', 'NetworkPolicy and CoreDNS', 'cluster upgrades', 'CRI / CNI / CSI troubleshooting'],
};

function domainScore(name: string, progress: ReturnType<typeof useProgress>['progress']) {
  const related = lessons.filter((lesson) => lesson.ckaDomains?.includes(name));
  if (!related.length) return 0;
  return Math.round(related.reduce((sum, lesson) => sum + calculateMastery(lesson, progress.lessons[lesson.id]), 0) / related.length);
}

export function ProgressDashboard() {
  const { progress, reset } = useProgress();
  const { locale } = useLocale();
  const overall = calculateOverallMastery(lessons, progress.lessons);
  const completed = lessons.filter((lesson) => progress.lessons[lesson.id]?.completed).length;
  const recommendation = recommendLesson(lessons, progress.lessons);
  const weak = weakestLessons(lessons, progress.lessons, 3);
  const questionResults = Object.values(progress.lessons).flatMap((item) => Object.values(item.questionAnswers));
  const accuracy = questionResults.length ? Math.round((questionResults.filter(Boolean).length / questionResults.length) * 100) : 0;

  function resetProgress() {
    if (window.confirm(locale === 'zh-TW' ? '確定要清除這個瀏覽器中所有學習進度嗎？' : 'Reset all locally saved lesson progress on this browser?')) reset();
  }

  return <div className="progress-page">
    <header className="path-page-header"><span className="breadcrumb">PROGRESS / LOCAL LEARNER</span><div><h1>{locale === 'zh-TW' ? '把不熟的地方，變成可以清楚解釋的心智模型。' : 'Turn weak signals into strong mental models.'}</h1><span className="path-overall"><b>{overall}%</b> {locale === 'zh-TW' ? '心智模型熟練度' : 'mental model mastery'}</span></div><p>{locale === 'zh-TW' ? '分數反映這個平台內的互動學習，不等於真實 CKA 考試準備度；仍需搭配計時 Cluster 操作。' : 'Scores measure this lab’s interaction loop. They are not a substitute for timed work on a real practice cluster.'}</p></header>

    <section className="progress-summary-grid">
      <div className="progress-summary-card featured"><span>{locale === 'zh-TW' ? '課程完成度' : 'PATH COMPLETION'}</span><strong>{completed}<small> / {lessons.length}</small></strong><p>{locale === 'zh-TW' ? '個互動單元已完成' : 'interactive lessons complete'}</p></div>
      <div className="progress-summary-card"><span>{locale === 'zh-TW' ? '答題正確率' : 'QUESTION ACCURACY'}</span><strong>{accuracy}<small>%</small></strong><p>{questionResults.length} {locale === 'zh-TW' ? '題已回答' : 'predictions and checks answered'}</p></div>
      <div className="progress-summary-card"><span>{locale === 'zh-TW' ? '下一步' : 'NEXT MOVE'}</span><strong className="next-move">{recommendation ? localizeLesson(recommendation.lesson, locale).shortTitle : (locale === 'zh-TW' ? '從核心基礎開始' : 'Start foundations')}</strong>{recommendation && <Link href={`/learn/${recommendation.lesson.slug}`}>{locale === 'zh-TW' ? (recommendation.reason === 'review' ? '複習' : '繼續') : (recommendation.reason === 'review' ? 'Review' : 'Continue')} →</Link>}</div>
    </section>

    <section className="progress-panel">
      <div className="progress-panel-heading"><div><span className="section-kicker">CONCEPT MASTERY</span><h2>{locale === 'zh-TW' ? '每一段系統關係都看得見。' : 'Every relationship, visible.'}</h2></div><Link href="/concepts">{locale === 'zh-TW' ? '開啟觀念地圖' : 'Open concept map'} →</Link></div>
      <div className="mastery-table">{lessons.map((lesson) => { const score = calculateMastery(lesson, progress.lessons[lesson.id]); return <Link className="mastery-row" href={`/learn/${lesson.slug}`} key={lesson.id}><span>{String(lesson.order).padStart(2, '0')}</span><strong>{localizeLesson(lesson, locale).shortTitle}</strong><i><b style={{ width: `${score}%` }} /></i><small>{score}%</small></Link>; })}</div>
    </section>

    <section className="progress-two-column">
      <div className="progress-panel"><div className="progress-panel-heading"><div><span className="section-kicker">CKA DOMAIN FOUNDATION</span><h2>{locale === 'zh-TW' ? '依考試比重查看觀念基礎' : 'Weighted exam map'}</h2></div></div><p className="progress-note">{locale === 'zh-TW' ? '這裡只計算平台內的心智模型涵蓋度，不代表命令列考試準備度。' : 'These scores show mental-model coverage inside this app, not exam readiness.'}</p><div className="domain-list">{ckaDomains.map((domain) => { const score = domainScore(domain.name, progress); return <div key={domain.name}><span><strong>{domain.name}</strong><small>{domain.weight}% {locale === 'zh-TW' ? '考試比重' : 'of CKA'}</small></span><i><b style={{ width: `${score}%` }} /></i><em>{score}%</em></div>; })}</div><a className="official-link" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noreferrer">{locale === 'zh-TW' ? '官方 CKA 能力範圍' : 'Official CKA curriculum'} ↗</a></div>
      <div className="progress-panel readiness-panel"><div className="progress-panel-heading"><div><span className="section-kicker">HANDS-ON BRIDGE</span><h2>{locale === 'zh-TW' ? '仍需在真實練習 Cluster 操作' : 'Still practise on a cluster'}</h2></div></div><p className="progress-note">{locale === 'zh-TW' ? 'CKA 是實作考試。理解概念之後，還要用計時命令列練習下列能力：' : 'To pass a performance-based exam and operate production systems, add timed command-line practice for:'}</p><div className="gap-tags">{handsOnGaps[locale].map((gap) => <span key={gap}>{gap}</span>)}</div>{weak.length > 0 && <div className="review-callout"><span>{locale === 'zh-TW' ? '優先複習' : 'REVIEW FIRST'}</span><strong>{weak.map((item) => localizeLesson(item.lesson, locale).shortTitle).join(' · ')}</strong></div>}</div>
    </section>

    <section className="progress-panel readiness-roadmap">
      <div className="progress-panel-heading"><div><span className="section-kicker">READINESS ROADMAP</span><h2>{locale === 'zh-TW' ? '從「看懂」走到「考得過、做得動」。' : 'Move from understanding to exam and production readiness.'}</h2></div></div>
      <p className="progress-note">{locale === 'zh-TW' ? '四層必須分開驗證。課程分數 100% 只代表第一層，不會假裝等於 CKA 或正式環境能力。' : 'Validate all four layers separately. A 100% course score proves Layer 1 only; it never pretends to equal CKA or production readiness.'}</p>
      <div className="readiness-stage-grid">{readinessStages.map((stage, index) => <article className={`readiness-stage ${stage.status}`} key={stage.id}><div><span>{String(index + 1).padStart(2, '0')}</span><em>{stage.status === 'available' ? (locale === 'zh-TW' ? '平台已有' : 'AVAILABLE') : stage.status === 'bridge' ? (locale === 'zh-TW' ? '下一階段' : 'NEXT BUILD') : (locale === 'zh-TW' ? '職涯能力' : 'CAREER')}</em></div><h3>{stage.title[locale]}</h3><p>{stage.purpose[locale]}</p><ul>{stage.items[locale].map((item) => <li key={item}>{item}</li>)}</ul><strong>{stage.evidence[locale]}</strong></article>)}</div>
    </section>

    <section className="progress-panel devops-capability-panel">
      <div className="progress-panel-heading"><div><span className="section-kicker">DEVOPS JOB CAPABILITY</span><h2>{locale === 'zh-TW' ? 'CKA 之外，還要補成能工作的工程能力。' : 'Build job-ready engineering beyond CKA.'}</h2></div></div>
      <p className="progress-note">{locale === 'zh-TW' ? '台積電公開 DevOps Engineer 資訊特別提到程式語言、CI/CD toolchain、artifact、技術評估與團隊合作；下表把目前內容與下一步分開。' : 'TSMC’s public DevOps Engineer profile highlights programming, CI/CD toolchains, artifacts, technology evaluation, and teamwork. This matrix separates current coverage from the next build.'}</p>
      <div className="capability-matrix"><div className="capability-head"><span>{locale === 'zh-TW' ? '能力面向' : 'Capability'}</span><span>{locale === 'zh-TW' ? '目前平台' : 'Today'}</span><span>{locale === 'zh-TW' ? '還要補強' : 'Next'}</span></div>{devopsCapabilityAreas.map((area) => <article key={area.name}><strong>{area.name}</strong><p>{area.current[locale]}</p><p>{area.next[locale]}</p></article>)}</div>
      <a className="official-link" href="https://www.tsmc.com/static/english/careers/campus_recruitment_2025/index.html" target="_blank" rel="noreferrer">{locale === 'zh-TW' ? '台積電公開 DevOps Engineer 職務資訊' : 'TSMC public DevOps Engineer profile'} ↗</a>
    </section>

    <section className="local-data-panel"><div><span>{locale === 'zh-TW' ? '只存在本機' : 'LOCAL DATA ONLY'}</span><p>{locale === 'zh-TW' ? '進度只保存在這個瀏覽器的 localStorage；沒有帳號、伺服器、資料庫或付費服務。' : 'Progress stays in this browser\'s localStorage. No account, server, database, or paid service is used.'}</p></div><button type="button" onClick={resetProgress}>{locale === 'zh-TW' ? '清除本機進度' : 'Reset local progress'}</button></section>
  </div>;
}
