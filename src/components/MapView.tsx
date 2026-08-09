import { useMemo } from 'react';
import type { Venue } from '../types';

/** Normalize GTA lat/lng into percentage positions on a stylized map. */
function toPos(lat: number, lng: number) {
  const minLat = 43.3;
  const maxLat = 43.95;
  const minLng = -79.85;
  const maxLng = -78.9;
  const x = ((lng - minLng) / (maxLng - minLng)) * 100;
  const y = ((maxLat - lat) / (maxLat - minLat)) * 100;
  return {
    left: `${Math.min(92, Math.max(8, x))}%`,
    top: `${Math.min(88, Math.max(10, y))}%`,
  };
}

interface MapViewProps {
  venues: Venue[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  tall?: boolean;
}

export function MapView({ venues, selectedId, onSelect, tall }: MapViewProps) {
  const pins = useMemo(() => {
    const used = new Map<string, number>();
    return venues.map((v) => {
      const key = `${v.lat.toFixed(3)},${v.lng.toFixed(3)}`;
      const n = used.get(key) ?? 0;
      used.set(key, n + 1);
      const base = toPos(v.lat, v.lng);
      const jitterX = (n % 3) * 4;
      const jitterY = Math.floor(n / 3) * 5;
      return {
        venue: v,
        style: {
          left: `calc(${base.left} + ${jitterX}px)`,
          top: `calc(${base.top} + ${jitterY}px)`,
        },
      };
    });
  }, [venues]);

  return (
    <div className={`map-stage${tall ? ' map-full' : ''}`} role="img" aria-label="Map of happy hour venues">
      <div className="map-stage__grid" />
      <span className="map-label" style={{ top: '18%', left: '42%' }}>
        Toronto
      </span>
      <span className="map-label" style={{ top: '12%', left: '55%' }}>
        North York
      </span>
      <span className="map-label" style={{ top: '28%', left: '72%' }}>
        Scarborough
      </span>
      <span className="map-label" style={{ top: '38%', left: '18%' }}>
        Mississauga
      </span>
      <span className="map-label" style={{ top: '55%', left: '28%' }}>
        Oakville
      </span>
      <span className="map-label" style={{ top: '8%', left: '22%' }}>
        Vaughan
      </span>
      {pins.map(({ venue, style }) => (
        <button
          key={venue.id}
          type="button"
          className={`map-pin${selectedId === venue.id ? ' selected' : ''}`}
          style={style}
          title={venue.name}
          onClick={() => onSelect?.(venue.id)}
          aria-label={venue.name}
        >
          <span>
            {venue.category === 'Pizza'
              ? '🍕'
              : venue.category.includes('Wine')
                ? '🍷'
                : venue.category === 'Brewery'
                  ? '🍺'
                  : '🍸'}
          </span>
        </button>
      ))}
    </div>
  );
}
