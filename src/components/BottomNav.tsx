import { Compass, Map, Sparkles, User, Wine } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const items = [
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/plan', label: 'Plan', icon: Wine },
  { to: '/map', label: 'Map', icon: Map },
  { to: '/quests', label: 'Quests', icon: Sparkles },
  { to: '/profile', label: 'Profile', icon: User },
];

export function BottomNav() {
  return (
    <nav className="og-bottom-nav" aria-label="Primary mobile">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `og-bottom-nav__item${isActive ? ' is-active' : ''}`
          }
        >
          <Icon size={20} strokeWidth={1.75} aria-hidden />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
