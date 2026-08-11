import { ArrowLeft, Calendar, Camera, Pencil, ShieldCheck } from 'lucide-react';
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
  const [showReserve, setShowReserve] = useState(false);

  if (!venue) {
    return (
      <div className="og-venue">
        <div className="og-venue__inner">
          <p className="og-venue__lede">Venue not found.</p>
          <button
            type="button"
            className="og-access__primary"
            onClick={() => navigate('/explore')}
          >
            Back to Explore
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="og-venue">
      <div className="og-venue__hero">
        <button
          type="button"
          className="og-venue__back"
          onClick={() => navigate(-1)}
          aria-label="Back"
        >
          <ArrowLeft size={18} strokeWidth={1.75} />
        </button>
        <img src={venue.photos[0]} alt={venue.name} />
      </div>

      <div className="og-venue__inner">
        <div className="og-venue__grid">
          <div className="og-venue__main">
            <div className="og-venue__intro">
              <div className="og-venue__meta-row">
                <span className="og-venue__cat">{venue.category}</span>
                <ValidationBadge status={venue.status} />
              </div>
              <h1 className="og-venue__title">{venue.name}</h1>
              <p className="og-venue__address">{venue.address}</p>
              <p className="og-venue__rating">
                <Stars rating={venue.rating} /> {venue.rating} · {venue.reviewCount}{' '}
                reviews
              </p>
            </div>

            <section className="og-venue__block">
              <h2>Happy hour schedule</h2>
              <p>
                {venue.happyHourDays} · {venue.happyHourStart} – {venue.happyHourEnd}
              </p>
            </section>

            <section className="og-venue__block">
              <h2>Drink deals</h2>
              <ul>
                {venue.drinkDeals.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </section>

            <section className="og-venue__block">
              <h2>Food deals</h2>
              <ul>
                {venue.foodDeals.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </section>

            <section className="og-venue__photos">
              <h2>Photos</h2>
              <div className="og-venue__photo-strip">
                {venue.photos.map((p) => (
                  <img key={p} src={p} alt="" />
                ))}
              </div>
            </section>

            <section className="og-venue__reviews">
              <div className="og-venue__reviews-head">
                <h2>Reviews</h2>
                <button
                  type="button"
                  className="og-venue__text-btn"
                  onClick={() => setShowReview(true)}
                >
                  Write review
                </button>
              </div>
              <div className="og-venue__review-list">
                {venue.reviews.map((r) => (
                  <article key={r.id} className="og-venue__review">
                    <div className="og-venue__review-top">
                      <div>
                        <strong>{r.author}</strong>
                        <div>
                          <Stars rating={r.rating} />
                        </div>
                      </div>
                      <span>{r.date}</span>
                    </div>
                    <p>{r.text}</p>
                    {r.photos?.length ? (
                      <div className="og-venue__photo-strip">
                        {r.photos.map((p) => (
                          <img key={p} src={p} alt="" />
                        ))}
                      </div>
                    ) : null}
                    <button
                      type="button"
                      className="og-venue__text-btn"
                      onClick={() => markHelpful(venue.id, r.id)}
                    >
                      Helpful · {r.helpful}
                    </button>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <aside className="og-venue__side">
            <div className="og-venue__verify">
              <strong>
                <ShieldCheck size={18} strokeWidth={1.75} /> Community verified
              </strong>
              <p>{venue.validationCount} people validated this</p>
              <span>Last validated {venue.lastValidated}</span>
            </div>

            <div className="og-venue__actions">
              <button
                type="button"
                className="og-access__primary og-venue__reserve"
                onClick={() => setShowReserve(true)}
              >
                <Calendar size={18} strokeWidth={1.75} />
                Reserve a table
              </button>
              <button
                type="button"
                className="og-venue__secondary"
                onClick={() => navigate(`/venue/${venue.id}/validate`)}
              >
                Validate Happy Hour
              </button>
              <button
                type="button"
                className="og-venue__ghost"
                onClick={() => navigate(`/venue/${venue.id}/edit`)}
              >
                <Pencil size={15} strokeWidth={1.75} />
                Add / Edit Happy Hour
              </button>
            </div>
          </aside>
        </div>
      </div>

      {showReview && (
        <ReviewSheet venueId={venue.id} onClose={() => setShowReview(false)} />
      )}
      {showReserve && (
        <ReserveSheet
          venueName={venue.name}
          onClose={() => setShowReserve(false)}
        />
      )}
    </div>
  );
}

function ReserveSheet({
  venueName,
  onClose,
}: {
  venueName: string;
  onClose: () => void;
}) {
  const [party, setParty] = useState('2');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('6:00 PM');
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="sheet-overlay" onClick={onClose}>
        <div className="sheet og-sheet" onClick={(e) => e.stopPropagation()}>
          <div className="sheet-handle" />
          <p className="og-access__eyebrow">Reserved</p>
          <h2 className="og-access__title" style={{ fontSize: '2.4rem' }}>
            You’re on the list.
          </h2>
          <p className="og-access__lede">
            Simulated reservation at {venueName}
            {date ? ` for ${date}` : ''}
            {time ? ` · ${time}` : ''} · party of {party}.
          </p>
          <button type="button" className="og-access__primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet og-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <p className="og-access__eyebrow">Reservation</p>
        <h2 className="og-access__title" style={{ fontSize: '2.4rem' }}>
          Reserve at {venueName}
        </h2>
        <p className="og-access__lede">
          Hold a table for happy hour. This is a simulated booking for the MVP.
        </p>
        <div className="og-venue__form">
          <label>
            Party size
            <select value={party} onChange={(e) => setParty(e.target.value)}>
              {['1', '2', '3', '4', '5', '6', '7', '8'].map((n) => (
                <option key={n} value={n}>
                  {n} {n === '1' ? 'guest' : 'guests'}
                </option>
              ))}
            </select>
          </label>
          <label>
            Date
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <label>
            Time
            <select value={time} onChange={(e) => setTime(e.target.value)}>
              {[
                '4:00 PM',
                '4:30 PM',
                '5:00 PM',
                '5:30 PM',
                '6:00 PM',
                '6:30 PM',
                '7:00 PM',
              ].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="og-access__primary"
            onClick={() => setDone(true)}
          >
            Confirm reservation
          </button>
          <button type="button" className="og-access__ghost" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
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
      <div className="sheet og-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <p className="og-access__eyebrow">Review</p>
        <h2 className="og-access__title" style={{ fontSize: '2.4rem' }}>
          Write a review
        </h2>
        <div className="og-venue__form">
          <div>
            <span className="og-venue__label">Rating</span>
            <div className="star-picker" style={{ marginTop: 8 }}>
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
          <label>
            Your review
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="How was the happy hour?"
            />
          </label>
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
          <button type="button" className="og-access__primary" onClick={submit}>
            Submit review
          </button>
        </div>
      </div>
    </div>
  );
}
