import { NavLink, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, LogOut, Sparkles, X } from 'lucide-react';
import { NAVIGATION_GROUPS } from '../../app/navigation';
import { APP_NAME } from '../../config/constants';
import { useAuth } from '../../app/providers';

export function Sidebar({ open, collapsed, onToggleCollapsed, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      {open && (
        <button className="drawer-backdrop" aria-label="Close navigation" onClick={onClose} />
      )}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''} ${collapsed ? 'sidebar-is-collapsed' : ''}`}>
        <div className="brand">
          <span className="brand-mark">
            <Sparkles size={18} />
          </span>
          <span className="brand-name">{APP_NAME}</span>
          <span className="brand-dot">.</span>
          <button
            className="icon-button sidebar-collapse"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={onToggleCollapsed}
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
          <button className="icon-button sidebar-close" aria-label="Close menu" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <button className="workspace-switch">
          <span className="workspace-avatar">V</span>
          <span>
            <b>My workspace</b>
            <small>Personal assistant</small>
          </span>
        </button>
        <nav aria-label="Workspace navigation">
          {NAVIGATION_GROUPS.map((group) => (
            <section className="nav-group" key={group.label}>
              <h2>{group.label}</h2>
              {group.items.map(({ label, path, icon: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  title={label}
                  onClick={onClose}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={17} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </section>
          ))}
        </nav>
        <div className="sidebar-footer">
          <span className="profile-avatar">{user?.name?.slice(0, 1)?.toUpperCase() || 'U'}</span>
          <span>
            <b>{user?.name || 'My workspace'}</b>
            <small>Personal workspace</small>
          </span>
          <button
            className="icon-button sidebar-logout"
            title="Sign out"
            aria-label="Sign out"
            onClick={async () => {
              try {
                await logout();
                navigate('/login', { replace: true });
              } finally {
                onClose();
              }
            }}
          >
            <LogOut size={15} />
          </button>
        </div>
      </aside>
    </>
  );
}
