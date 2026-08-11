import { List, Map as MapIcon, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapView } from '../components/MapView';
import { VenueCard } from '../components/VenueCard';
import { filterVenuesByArea, useApp } from '../context/AppContext';
import type { VenueCategory } from '../types';

const FILTERS: Array<'All' | VenueCategory> = [
  'All',
  'Bar',
  'Restaurant',
  'Pizza',
  'Wine Bar',
  'Brewery',
  'Cocktail Bar',
  'Pub',
  'Cafe',
];

export function Explore() {
  const navigate = useNavigate();
  const { venues, selectedArea, viewMode, setViewMode } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [selectedPin, setSelectedPin] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = filterVenuesByArea(venues, selectedArea);
    if (filter !== 'All') list = list.filter((v) => v.category === filter);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (v) =>
          v.name.toLowerCase().includes(q) ||
          v.address.toLowerCase().includes(q) ||
          v.foodDeals.some((d) => d.toLowerCase().includes(q)) ||
          v.drinkDeals.some((d) => d.toLowerCase().includes(q))
      );
    }
    return list;
  }, [venues, selectedArea, filter, query]);

  return (
    <div className="og-app page--flush">
      <div className="og-app__header">
        <div className="og-app__title-row">
          <div>
            <p className="og-app__eyebrow">Discover</p>
            <h1 className="og-app__title">
              Happy hours in {selectedArea ?? 'the GTA'}
            </h1>
          </div>
          <button
            type="button"
            className="og-app__area"
            onClick={() => navigate('/#areas')}
            aria-label="Change area"
          >
            {selectedArea ?? 'Area'}
          </button>
        </div>

        <button
          type="button"
          className="plan-entry"
          onClick={() => navigate('/plan')}
        >
          <div>
            <p className="plan-entry__title">Plan my night ✨</p>
            <p className="plan-entry__sub">
              Tell us what you&apos;re in the mood for. We&apos;ll build the route.
            </p>
          </div>
          <span className="plan-entry__arrow" aria-hidden>
            →
          </span>
        </button>

        <div className="og-app__tools">
          <div className="og-app__search">
            <Search size={18} strokeWidth={1.75} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search venues or deals"
              aria-label="Search"
            />
          </div>
          <div className="og-app__toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => setViewMode('list')}
              aria-label="List view"
            >
              <List size={16} />
            </button>
            <button
              type="button"
              className={viewMode === 'map' ? 'active' : ''}
              onClick={() => setViewMode('map')}
              aria-label="Map view"
            >
              <MapIcon size={16} />
            </button>
          </div>
        </div>

        <div className="og-app__chips">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={`og-app__chip${filter === f ? ' active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {(viewMode === 'map' || viewMode === 'list') && (
        <div className="og-app__map">
          <MapView
            venues={filtered}
            selectedId={selectedPin}
            onSelect={(id) => {
              setSelectedPin(id);
              if (viewMode === 'map') navigate(`/venue/${id}`);
            }}
          />
        </div>
      )}

      <div className="og-app__list">
        <p className="og-app__count">
          {filtered.length} spot{filtered.length === 1 ? '' : 's'}
        </p>
        {filtered.length === 0 ? (
          <div className="og-app__empty">
            <h2>No happy hours here yet</h2>
            <p>Be the first to add one in this area.</p>
            <button
              type="button"
              className="og-access__primary"
              onClick={() => navigate('/add')}
            >
              Add Happy Hour
            </button>
          </div>
        ) : (
          <div className="og-app__grid">
            {filtered.map((v) => (
              <VenueCard key={v.id} venue={v} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
