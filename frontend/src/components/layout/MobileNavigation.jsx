import { NavLink, useNavigate } from 'react-router-dom';
import { MOBILE_NAVIGATION } from '../../app/navigation';

export function MobileNavigation({ onMore }) {
  const navigate = useNavigate();
  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      {MOBILE_NAVIGATION.map(({ label, path, icon: Icon, prominent, opensMenu }) =>
        opensMenu ? (
          <button key={label} className="mobile-nav-item" onClick={onMore}>
            <Icon size={19} />
            <span>{label}</span>
          </button>
        ) : (
          <NavLink
            key={label}
            to={path}
            onClick={() => navigate(path)}
            className={({ isActive }) =>
              `mobile-nav-item ${isActive ? 'active' : ''} ${prominent ? 'mobile-nav-assistant' : ''}`
            }
          >
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ),
      )}
    </nav>
  );
}
