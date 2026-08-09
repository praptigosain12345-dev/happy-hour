import { useNavigate } from 'react-router-dom';
import type { Venue } from '../types';
import { Stars, ValidationBadge } from './ValidationBadge';

export function VenueCard({ venue }: { venue: Venue }) {
  const navigate = useNavigate();
  const deals = [...venue.drinkDeals.slice(0, 2), ...venue.foodDeals.slice(0, 1)]
    .slice(0, 2)
    .join(' · ');

  return (
    <button
      type="button"
      className="card card--soft venue-card"
      onClick={() => navigate(`/venue/${venue.id}`)}
    >
      <img className="venue-card__img" src={venue.photos[0]} alt="" />
      <div className="venue-card__body">
        <div className="row-between">
          <h3 className="display h3">{venue.name}</h3>
          <span className="muted" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
            {venue.distance}
          </span>
        </div>
        <p className="deal-line">
          {venue.category} · {venue.happyHourStart}–{venue.happyHourEnd}
        </p>
        <p className="deal-line">{deals}</p>
        <div className="venue-card__meta">
          <ValidationBadge status={venue.status} />
          <span className="badge badge-verified">
            ✓ {venue.validationCount} validations
          </span>
        </div>
        <div className="row-between" style={{ marginTop: 4 }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>
            <Stars rating={venue.rating} /> {venue.rating} · {venue.reviewCount}
          </span>
          <span
            className="btn btn-sm btn-primary"
            style={{ pointerEvents: 'none', minHeight: 32, padding: '0 12px' }}
          >
            View Details
          </span>
        </div>
      </div>
    </button>
  );
}
