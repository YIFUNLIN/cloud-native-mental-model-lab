'use client';

import Link from 'next/link';
import { useLocale } from '../../store/locale-context';
import { LocaleToggle } from './LocaleToggle';

export function AppShell({ children, active = 'learn' }: { children: React.ReactNode; active?: 'learn' | 'dashboard' | 'concepts' | 'progress' }) {
  const { t } = useLocale();
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="Mental Model Lab home"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span>MENTAL<br />MODEL LAB</span></Link>
        <nav className="main-nav" aria-label="Primary navigation">
          <Link className={`nav-item ${active === 'learn' || active === 'dashboard' ? 'active' : ''}`} href="/learn"><span className="nav-glyph">⌁</span>{t('learn')}</Link>
          <Link className={`nav-item ${active === 'concepts' ? 'active' : ''}`} href="/concepts"><span className="nav-glyph">◇</span>{t('concepts')}</Link>
          <Link className={`nav-item ${active === 'progress' ? 'active' : ''}`} href="/progress"><span className="nav-glyph">◫</span>{t('progress')}</Link>
        </nav>
        <div className="sidebar-bottom"><LocaleToggle /><div className="streak-card"><span className="streak-label">INTERACTIVE ACADEMY</span><strong>Cloud Native<br />Learning Tracks</strong><span className="mini-progress"><i style={{ width: '8%' }} /></span><small>26 {t('units')} · 7 {t('tracks')}</small></div></div>
      </aside>
      <main className="main-content inner-page">{children}</main>
    </div>
  );
}
