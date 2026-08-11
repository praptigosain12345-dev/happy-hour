import { Menu, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const items = [
  { to: '/explore', label: 'Explore' },
  { to: '/plan', label: 'Plan' },
  { to: '/map', label: 'Map' },
  { to: '/quests', label: 'Quests' },
  { to: '/profile', label: 'Profile' },
];

export function SiteHeader() {
  const { points, selectedArea, accessExpiresAt, hasActiveAccess } = useApp();
  const [open, setOpen] = useState(false);

  const accessLabel = useMemo(() => {
    if (!hasActiveAccess || !accessExpiresAt) return null;
    const ms = Date.parse(accessExpiresAt) - Date.now();
    if (ms <= 0) return null;
    const hours = Math.max(1, Math.ceil(ms / (60 * 60 * 1000)));
    return `${hours}h left`;
  }, [accessExpiresAt, hasActiveAccess]);

  return (
    <header className="og-app-header">
      <div className="og-app-header__inner">
        <Link
          to="/"
          className="og-app-header__brand"
          onClick={() => setOpen(false)}
        >
          Outgoing
        </Link>

        <nav className="og-app-header__nav" aria-label="Main">
          {items.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `og-app-header__link${isActive ? ' active' : ''}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="og-app-header__actions">
          {accessLabel && (
            <span className="og-app-header__pass">{accessLabel}</span>
          )}
          <Link to="/earn" className="og-app-header__pts">
            {points} pts
          </Link>
          <Link to="/add" className="og-app-header__cta">
            Add a spot
          </Link>
          {selectedArea && (
            <Link to="/#areas" className="og-app-header__area">
              {selectedArea}
            </Link>
          )}
          <button
            type="button"
            className="og-app-header__menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="og-app-header__drawer" aria-label="More">
          <Link
            to="/earn"
            className="og-app-header__drawer-link"
            onClick={() => setOpen(false)}
          >
            Earn points
          </Link>
          <Link
            to="/rewards"
            className="og-app-header__drawer-link"
            onClick={() => setOpen(false)}
          >
            Rewards
          </Link>
          <Link
            to="/add"
            className="og-app-header__drawer-link"
            onClick={() => setOpen(false)}
          >
            Add a spot
          </Link>
          {selectedArea && (
            <Link
              to="/#areas"
              className="og-app-header__drawer-link"
              onClick={() => setOpen(false)}
            >
              Change area · {selectedArea}
            </Link>
          )}
          <div className="og-app-header__drawer-divider" />
          {items.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `og-app-header__drawer-link og-app-header__drawer-link--desk${
                  isActive ? ' active' : ''
                }`
              }
              onClick={() => setOpen(false)}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
