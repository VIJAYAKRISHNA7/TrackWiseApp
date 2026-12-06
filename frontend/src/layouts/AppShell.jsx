import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Menu, Search, Sparkles, X } from 'lucide-react';
import { Sidebar } from '../components/layout/Sidebar';
import { MobileNavigation } from '../components/layout/MobileNavigation';
import { NAVIGATION_GROUPS } from '../app/navigation';
import { ROUTES } from '../config/constants';

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const current = NAVIGATION_GROUPS.flatMap((group) => group.items).find(
    (item) => item.path === location.pathname,
  );
  const mobilePrimary = [ROUTES.dashboard, ROUTES.calendar, ROUTES.assistant, ROUTES.todos];
  return (
    <div className={`app-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar
        open={sidebarOpen}
        collapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed((value) => !value)}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="app-main">
        <header className="topbar">
          <button
            className="icon-button menu-trigger"
            aria-label="Open navigation"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            Workspace <span>/</span> <b>{current?.label || 'Dashboard'}</b>
          </div>
          <div className="topbar-tools">
            <label className="global-search">
              <Search size={16} />
              <input
                placeholder="Search your workspace"
                aria-label="Search your workspace"
                onKeyDown={(event) => {
                  if (event.key === 'Enter') navigate(ROUTES.todos);
                }}
              />
              <kbd>⌘ K</kbd>
            </label>
            <button
              className="icon-button notification-trigger"
              aria-label="Notifications"
              onClick={() => navigate(ROUTES.notifications)}
            >
              <Bell size={18} />
              <i />
            </button>
          </div>
        </header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
      <MobileNavigation onMore={() => setMoreOpen(true)} />
      {moreOpen && (
        <div className="more-sheet-backdrop" onClick={() => setMoreOpen(false)}>
          <section className="more-sheet" onClick={(event) => event.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="sheet-heading">
              <div>
                <span className="eyebrow">YOUR WORKSPACE</span>
                <h2>More</h2>
              </div>
              <button
                className="icon-button"
                aria-label="Close more menu"
                onClick={() => setMoreOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            {NAVIGATION_GROUPS.map((group) => {
              const items = group.items.filter((item) => !mobilePrimary.includes(item.path));
              return items.length ? (
                <div className="sheet-group" key={group.label}>
                  <h3>{group.label}</h3>
                  <div>
                    {items.map(({ label, path, icon: Icon }) => (
                      <NavLink key={path} to={path} onClick={() => setMoreOpen(false)}>
                        <Icon size={18} />
                        {label}
                      </NavLink>
                    ))}
                  </div>
                </div>
              ) : null;
            })}
          </section>
        </div>
      )}
    </div>
  );
}
