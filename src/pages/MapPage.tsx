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
    <div className="og-app page--flush">
      <div className="og-app__header">
        <div className="og-app__title-row">
          <div>
            <p className="og-app__eyebrow">Map</p>
            <h1 className="og-app__title">Nearby happy hours</h1>
          </div>
          <button
            type="button"
            className="og-app__area"
            onClick={() => navigate('/#areas')}
          >
            {selectedArea ?? 'Area'}
          </button>
        </div>
      </div>

      <div className="og-app__map">
        <MapView
          venues={list}
          selectedId={selected?.id}
          onSelect={setSelectedId}
          tall
        />
      </div>

      {selected && (
        <div className="og-app__list">
          <button
            type="button"
            className="card card--soft"
            style={{ padding: 20, textAlign: 'left', width: '100%' }}
            onClick={() => navigate(`/venue/${selected.id}`)}
          >
            <div className="row-between">
              <h3 className="display h3">{selected.name}</h3>
              <span className="muted" style={{ fontWeight: 500 }}>
                {selected.distance}
              </span>
            </div>
            <p className="deal-line" style={{ marginTop: 8 }}>
              {selected.category} · {selected.happyHourStart}–{selected.happyHourEnd}
            </p>
            <p className="deal-line">
              {selected.drinkDeals[0]} · {selected.foodDeals[0]}
            </p>
            <div className="venue-card__meta" style={{ marginTop: 10 }}>
              <ValidationBadge status={selected.status} />
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
