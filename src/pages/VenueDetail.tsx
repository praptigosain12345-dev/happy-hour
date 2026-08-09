import { ArrowLeft, Camera, Pencil, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Stars, ValidationBadge } from '../components/ValidationBadge';
import { useApp } from '../context/AppContext';

export function VenueDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { venues, markHelpful } = useApp();
  const venue = venues.find((v) => v.id === id);
  const [showReview, setShowReview] = useState(false);

  if (!venue) {
    return (
      <div className="page">
        <p>Venue not found.</p>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/explore')}>
          Back to Explore
        </button>
      </div>
    );
  }

  return (
    <div className="page page--flush">
      <div className="hero-photo">
        <button
          type="button"
          className="icon-btn hero-photo__back"
          onClick={() => navigate(-1)}
          aria-label="Back"
        >
          <ArrowLeft size={18} />
        </button>
        <img src={venue.photos[0]} alt={venue.name} />
      </div>

      <div className="venue-detail-body">
        <div className="venue-detail-body__main stack" style={{ gap: 16 }}>
          <div>
            <div className="row-between" style={{ alignItems: 'flex-start' }}>
              <div>
                <span className="badge badge-cat">{venue.category}</span>
                <h1 className="display h1" style={{ marginTop: 8 }}>
                  {venue.name}
                </h1>
              </div>
              <ValidationBadge status={venue.status} />
            </div>
            <p className="muted" style={{ marginTop: 6, fontWeight: 600 }}>
              {venue.address}
            </p>
            <p style={{ marginTop: 6, fontWeight: 700 }}>
              <Stars rating={venue.rating} /> {venue.rating} · {venue.reviewCount} reviews
            </p>
          </div>

          <div className="deal-block">
            <h4>Happy hour schedule</h4>
            <p style={{ fontWeight: 700 }}>
              {venue.happyHourDays} · {venue.happyHourStart} – {venue.happyHourEnd}
            </p>
          </div>

          <div className="deal-block">
            <h4>Drink deals</h4>
            <ul>
              {venue.drinkDeals.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>

          <div className="deal-block">
            <h4>Food deals</h4>
            <ul>
              {venue.foodDeals.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="display h3" style={{ marginBottom: 10 }}>
              Photos
            </h3>
            <div className="photo-strip">
              {venue.photos.map((p) => (
                <img key={p} src={p} alt="" />
              ))}
            </div>
          </div>

          <div>
            <div className="row-between" style={{ marginBottom: 10 }}>
              <h3 className="display h3">Reviews</h3>
              <button
                type="button"
                className="btn btn-sm btn-sun"
                onClick={() => setShowReview(true)}
              >
                Write review
              </button>
            </div>
            <div className="stack">
              {venue.reviews.map((r) => (
                <div key={r.id} className="card card--soft review-card">
                  <div className="review-card__top">
                    <div>
                      <strong>{r.author}</strong>
                      <div>
                        <Stars rating={r.rating} />
                      </div>
                    </div>
                    <span className="muted" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                      {r.date}
                    </span>
                  </div>
                  <p style={{ fontWeight: 600 }}>{r.text}</p>
                  {r.photos?.length ? (
                    <div className="photo-strip">
                      {r.photos.map((p) => (
                        <img key={p} src={p} alt="" />
                      ))}
                    </div>
                  ) : null}
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    style={{ width: 'fit-content', paddingLeft: 0 }}
                    onClick={() => markHelpful(venue.id, r.id)}
                  >
                    Helpful · {r.helpful}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="venue-detail-body__side">
          <div className="card card--soft" style={{ padding: 14, background: 'var(--grass-soft)' }}>
            <div className="row-between">
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={18} /> Community verified
              </strong>
            </div>
            <p style={{ marginTop: 6, fontWeight: 700 }}>
              {venue.validationCount} people validated this
            </p>
            <p className="muted" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
              Last validated {venue.lastValidated}
            </p>
          </div>
          <div className="cta-stack">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate(`/venue/${venue.id}/validate`)}
            >
              Validate Happy Hour
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(`/venue/${venue.id}/edit`)}
            >
              <Pencil size={16} /> Add/Edit Happy Hour
            </button>
          </div>
        </aside>
      </div>

      {showReview && (
        <ReviewSheet
          venueId={venue.id}
          onClose={() => setShowReview(false)}
        />
      )}
    </div>
  );
}

function ReviewSheet({
  venueId,
  onClose,
}: {
  venueId: string;
  onClose: () => void;
}) {
  const { addReview } = useApp();
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [withPhoto, setWithPhoto] = useState(false);
  const [withVideo, setWithVideo] = useState(false);

  const submit = () => {
    addReview(venueId, {
      author: 'You',
      rating,
      text: text.trim() || 'Great happy hour!',
      photos: withPhoto
        ? ['https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=600&q=80']
        : undefined,
    });
    onClose();
  };

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <h2 className="display h2">Write a review</h2>
        <div className="form-stack" style={{ marginTop: 16 }}>
          <div>
            <label style={{ fontWeight: 700 }}>Rating</label>
            <div className="star-picker" style={{ marginTop: 6 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={n <= rating ? 'on' : ''}
                  onClick={() => setRating(n)}
                >
                  ★
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label htmlFor="review-text">Your review</label>
            <textarea
              id="review-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="How was the happy hour?"
            />
          </div>
          <button
            type="button"
            className={`upload-fake${withPhoto ? ' filled' : ''}`}
            onClick={() => setWithPhoto((v) => !v)}
          >
            <Camera size={18} style={{ display: 'inline', verticalAlign: 'middle' }} />{' '}
            {withPhoto ? 'Photo attached' : 'Add optional photos'}
          </button>
          <button
            type="button"
            className={`upload-fake${withVideo ? ' filled' : ''}`}
            onClick={() => setWithVideo((v) => !v)}
          >
            {withVideo ? 'Video attached' : 'Add optional video'}
          </button>
          <button type="button" className="btn btn-primary" onClick={submit}>
            Submit review
          </button>
        </div>
      </div>
    </div>
  );
}
