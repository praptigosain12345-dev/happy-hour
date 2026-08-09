import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const items = [
  { to: '/explore', label: 'Explore' },
  { to: '/map', label: 'Map' },
  { to: '/quests', label: 'Quests' },
  { to: '/profile', label: 'Profile' },
];

export function SiteHeader() {
  const { points, selectedArea } = useApp();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to={selectedArea ? '/explore' : '/'} className="site-logo" onClick={() => setOpen(false)}>
          <span className="site-logo__mark" aria-hidden>
            🍸
          </span>
          <span className="site-logo__text">
            <strong>Happy Hour</strong>
            <span>GTA deals, by the community</span>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Main">
          {items.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `site-nav__link${isActive ? ' active' : ''}`}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="site-header__actions">
          <Link to="/earn" className="badge badge-points site-points">
            {points} pts
          </Link>
          <Link to="/add" className="btn btn-sm btn-primary site-cta">
            Add a spot
          </Link>
          <button
            type="button"
            className="icon-btn site-menu-btn"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="site-nav-mobile" aria-label="Mobile">
          {items.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `site-nav-mobile__link${isActive ? ' active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {label}
            </NavLink>
          ))}
          <Link to="/add" className="site-nav-mobile__link" onClick={() => setOpen(false)}>
            Add a spot
          </Link>
          <Link to="/earn" className="site-nav-mobile__link" onClick={() => setOpen(false)}>
            Earn points ({points})
          </Link>
        </nav>
      )}
    </header>
  );
}
