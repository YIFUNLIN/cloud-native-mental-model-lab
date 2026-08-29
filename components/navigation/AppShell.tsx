'use client';

import { useLayoutPreferences } from '../../store/layout-preferences-context';
import { SidebarNavigation } from './SidebarNavigation';

export function AppShell({ children, active = 'learn' }: { children: React.ReactNode; active?: 'learn' | 'dashboard' | 'concepts' | 'progress' }) {
  const { sidebarCollapsed } = useLayoutPreferences();
  return (
    <div className={`app-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <SidebarNavigation active={active} />
      <main className="main-content inner-page">{children}</main>
    </div>
  );
}
