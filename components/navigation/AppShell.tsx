import Link from 'next/link';

export function AppShell({ children, active = 'learn' }: { children: React.ReactNode; active?: 'learn' | 'dashboard' }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="Mental Model Lab home"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span>MENTAL<br />MODEL LAB</span></Link>
        <nav className="main-nav" aria-label="Primary navigation">
          <Link className={`nav-item ${active === 'learn' || active === 'dashboard' ? 'active' : ''}`} href="/learn"><span className="nav-glyph">⌁</span>Learn</Link>
          <span className="nav-item nav-disabled" aria-disabled="true"><span className="nav-glyph">◇</span>Concept Map <small>Soon</small></span>
          <span className="nav-item nav-disabled" aria-disabled="true"><span className="nav-glyph">◫</span>Progress <small>Soon</small></span>
        </nav>
        <div className="sidebar-bottom"><div className="streak-card"><span className="streak-label">CURRENT PATH</span><strong>Kubernetes<br />Fundamentals</strong><span className="mini-progress"><i style={{ width: '33%' }} /></span><small>Phase 01 · 3 concepts</small></div><button className="settings-button" type="button" disabled><span>⚙</span>Settings</button></div>
      </aside>
      <main className="main-content inner-page">{children}</main>
    </div>
  );
}
