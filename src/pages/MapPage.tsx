import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapView } from '../components/MapView';
import { ValidationBadge } from '../components/ValidationBadge';
import { filterVenuesByArea, useApp } from '../context/AppContext';

export function MapPage() {
  const navigate = useNavigate();
  const { venues, selectedArea } = useApp();
  const list = useMemo(
    () => filterVenuesByArea(venues, selectedArea),
    [venues, selectedArea]
  );
  const [selectedId, setSelectedId] = useState<string | null>(list[0]?.id ?? null);
  const selected = list.find((v) => v.id === selectedId) ?? list[0];

  return (
    <div className="page page--flush">
      <div className="explore-header">
        <div className="row-between">
          <div>
            <p className="eyebrow">Map</p>
            <h1 className="display h2">Nearby happy hours</h1>
          </div>
          <button type="button" className="area-pill" onClick={() => navigate('/')}>
            <span>{selectedArea ?? 'Area'}</span> ▾
          </button>
        </div>
      </div>

      <MapView
        venues={list}
        selectedId={selected?.id}
        onSelect={setSelectedId}
        tall
      />

      {selected && (
        <div className="venue-list" style={{ marginTop: 16 }}>
          <button
            type="button"
            className="card card--soft"
            style={{ padding: 14, textAlign: 'left', width: '100%' }}
            onClick={() => navigate(`/venue/${selected.id}`)}
          >
            <div className="row-between">
              <h3 className="display h3">{selected.name}</h3>
              <span className="muted" style={{ fontWeight: 700 }}>
                {selected.distance}
              </span>
            </div>
            <p className="deal-line" style={{ marginTop: 4 }}>
              {selected.category} · {selected.happyHourStart}–{selected.happyHourEnd}
            </p>
            <p className="deal-line">
              {selected.drinkDeals[0]} · {selected.foodDeals[0]}
            </p>
            <div className="venue-card__meta">
              <ValidationBadge status={selected.status} />
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
