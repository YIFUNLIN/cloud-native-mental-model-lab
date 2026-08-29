'use client';

import Link from 'next/link';
import { lessons } from '../../content/lessons';
import { calculateOverallMastery } from '../../engine/mastery/calculate-mastery';
import { useLayoutPreferences } from '../../store/layout-preferences-context';
import { useLocale } from '../../store/locale-context';
import { useProgress } from '../../store/progress-context';
import { LocaleToggle } from './LocaleToggle';

type ActivePage = 'learn' | 'dashboard' | 'concepts' | 'progress';

export function SidebarNavigation({ active }: { active: ActivePage }) {
  const { t, locale } = useLocale();
  const { progress } = useProgress();
  const { sidebarCollapsed, toggleSidebar } = useLayoutPreferences();
  const overall = calculateOverallMastery(lessons, progress.lessons);
  const completed = lessons.filter((lesson) => progress.lessons[lesson.id]?.completed).length;
  const hideLabel = locale === 'zh-TW' ? '隱藏主選單，放大內容' : 'Hide main menu and widen content';
  const showLabel = locale === 'zh-TW' ? '顯示主選單' : 'Show main menu';

  return <>
    <aside className="sidebar" id="primary-sidebar">
      <button className="sidebar-collapse-button" type="button" onClick={toggleSidebar} aria-controls="primary-sidebar" aria-expanded="true" aria-label={hideLabel} title={hideLabel}><span aria-hidden="true">‹</span></button>
      <Link className="brand" href="/" aria-label="Mental Model Lab home"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span>MENTAL<br />MODEL LAB</span></Link>
      <nav className="main-nav" aria-label="Primary navigation">
        <Link className={`nav-item ${active === 'learn' || active === 'dashboard' ? 'active' : ''}`} href={active === 'dashboard' ? '/' : '/learn'}><span className="nav-glyph">⌁</span>{t('learn')}</Link>
        <Link className={`nav-item ${active === 'concepts' ? 'active' : ''}`} href="/concepts"><span className="nav-glyph">◇</span>{t('concepts')}</Link>
        <Link className={`nav-item ${active === 'progress' ? 'active' : ''}`} href="/progress"><span className="nav-glyph">◫</span>{t('progress')}</Link>
      </nav>
      <div className="sidebar-bottom"><LocaleToggle /><div className="streak-card"><span className="streak-label">INTERACTIVE ACADEMY</span><strong>Cloud Native<br />Learning Tracks</strong><span className="mini-progress"><i style={{ width: `${overall}%` }} /></span><small>{completed} / {lessons.length} {t('units')}</small></div></div>
    </aside>
    {sidebarCollapsed && <button className="sidebar-reopen-button" type="button" onClick={toggleSidebar} aria-controls="primary-sidebar" aria-expanded="false" aria-label={showLabel} title={showLabel}><span aria-hidden="true">☰</span><strong>{locale === 'zh-TW' ? '選單' : 'Menu'}</strong></button>}
  </>;
}
