import Link from 'next/link';

export function AppShell({ children, active = 'learn' }: { children: React.ReactNode; active?: 'learn' | 'dashboard' | 'concepts' | 'progress' }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="Mental Model Lab home"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span>MENTAL<br />MODEL LAB</span></Link>
        <nav className="main-nav" aria-label="Primary navigation">
          <Link className={`nav-item ${active === 'learn' || active === 'dashboard' ? 'active' : ''}`} href="/learn"><span className="nav-glyph">⌁</span>Learn</Link>
          <Link className={`nav-item ${active === 'concepts' ? 'active' : ''}`} href="/concepts"><span className="nav-glyph">◇</span>Concept Map</Link>
          <Link className={`nav-item ${active === 'progress' ? 'active' : ''}`} href="/progress"><span className="nav-glyph">◫</span>Progress</Link>
        </nav>
        <div className="sidebar-bottom"><div className="streak-card"><span className="streak-label">INTERACTIVE ACADEMY</span><strong>Cloud Native<br />Learning Tracks</strong><span className="mini-progress"><i style={{ width: '8%' }} /></span><small>25 open units · 7 active tracks</small></div><button className="settings-button" type="button" disabled><span>⚙</span>Settings</button></div>
      </aside>
      <main className="main-content inner-page">{children}</main>
    </div>
  );
}
