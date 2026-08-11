import { useMemo } from 'react';
import type { Venue } from '../types';

function localPos(venues: Venue[], v: Venue) {
  const lats = venues.map((x) => x.lat);
  const lngs = venues.map((x) => x.lng);
  const minLat = Math.min(...lats) - 0.002;
  const maxLat = Math.max(...lats) + 0.002;
  const minLng = Math.min(...lngs) - 0.003;
  const maxLng = Math.max(...lngs) + 0.003;
  const x = ((v.lng - minLng) / (maxLng - minLng)) * 100;
  const y = ((maxLat - v.lat) / (maxLat - minLat)) * 100;
  return {
    left: `${Math.min(92, Math.max(8, x))}%`,
    top: `${Math.min(88, Math.max(12, y))}%`,
  };
}

interface RouteMapProps {
  venues: Venue[];
  activeIndex?: number;
}

export function RouteMap({ venues, activeIndex = -1 }: RouteMapProps) {
  const pins = useMemo(
    () => venues.map((v, i) => ({ v, i, style: localPos(venues, v) })),
    [venues]
  );

  const path = pins
    .map((p) => {
      const x = parseFloat(String(p.style.left));
      const y = parseFloat(String(p.style.top));
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="plan-map" aria-label="Route map">
      <div className="plan-map__grid" />
      {pins.length > 1 && (
        <svg className="plan-map__path" viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline
            points={path}
            fill="none"
            stroke="var(--og-green, #34570a)"
            strokeWidth="1.2"
            strokeDasharray="2 1.5"
            strokeLinecap="round"
          />
        </svg>
      )}
      {pins.map(({ v, i, style }) => (
        <button
          key={v.id}
          type="button"
          className={`plan-map__pin${activeIndex === i ? ' is-active' : ''}`}
          style={style}
          title={v.name}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}
