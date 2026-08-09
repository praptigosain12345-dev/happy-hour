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
    <div className="page page--flush">
      <div className="explore-header">
        <div className="row-between">
          <div>
            <p className="eyebrow">Discover</p>
            <h1 className="display h2">
              Happy Hours in {selectedArea ?? 'the GTA'}
            </h1>
          </div>
          <button
            type="button"
            className="area-pill"
            onClick={() => navigate('/')}
            aria-label="Change area"
          >
            <span>{selectedArea ?? 'Area'}</span> ▾
          </button>
        </div>

        <div className="search-row">
          <div className="search-box">
            <Search size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search venues or deals"
              aria-label="Search"
            />
          </div>
          <div className="toggle-pair" role="group" aria-label="View mode">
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

        <div className="filter-chips">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={`chip${filter === f ? ' active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {(viewMode === 'map' || viewMode === 'list') && (
        <MapView
          venues={filtered}
          selectedId={selectedPin}
          onSelect={(id) => {
            setSelectedPin(id);
            if (viewMode === 'map') navigate(`/venue/${id}`);
          }}
        />
      )}

      <div className="venue-list">
        <p className="muted" style={{ fontWeight: 700, fontSize: '0.85rem' }}>
          {filtered.length} spot{filtered.length === 1 ? '' : 's'}
        </p>
        {filtered.length === 0 ? (
          <div className="empty card card--soft" style={{ padding: 28 }}>
            <p style={{ fontSize: '2rem' }}>🗺️</p>
            <p className="display h3" style={{ marginTop: 8 }}>
              No happy hours here yet
            </p>
            <p className="muted" style={{ marginTop: 6 }}>
              Be the first to add one in this area.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 16 }}
              onClick={() => navigate('/add')}
            >
              Add Happy Hour
            </button>
          </div>
        ) : (
          filtered.map((v) => <VenueCard key={v.id} venue={v} />)
        )}
      </div>
    </div>
  );
}
