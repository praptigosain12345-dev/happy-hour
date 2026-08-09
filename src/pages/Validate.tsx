import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { POINTS } from '../data/mockData';

type Step = 'ask' | 'yes' | 'no' | 'flagged';

export function Validate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { venues, validateVenue, validatedVenueIds, updateVenue } = useApp();
  const venue = venues.find((v) => v.id === id);
  const already = venue ? validatedVenueIds.includes(venue.id) : false;
  const [step, setStep] = useState<Step>('ask');
  const [notes, setNotes] = useState('');
  const [newDrink, setNewDrink] = useState('');
  const [newFood, setNewFood] = useState('');

  if (!venue) {
    return (
      <div className="page">
        <p>Venue not found.</p>
      </div>
    );
  }

  if (already && step === 'ask') {
    return (
      <div className="page">
        <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <div className="success-burst">
          <div className="emoji-ring">✓</div>
          <h1 className="display h2">Already validated</h1>
          <p className="muted" style={{ marginTop: 8, fontWeight: 600 }}>
            You've already validated {venue.name}. Thanks for helping the community!
          </p>
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: 24 }}
            onClick={() => navigate(`/venue/${venue.id}`)}
          >
            Back to venue
          </button>
        </div>
      </div>
    );
  }

  if (step === 'yes') {
    return (
      <div className="page">
        <div className="success-burst">
          <div className="emoji-ring">✨</div>
          <h1 className="display h1">Thanks! You earned {POINTS.validate} points.</h1>
          <div className="points-pop" style={{ margin: '20px auto' }}>
            +{POINTS.validate} points
          </div>
          <p className="muted" style={{ fontWeight: 600 }}>
            Your validation helps keep {venue.name} accurate for everyone.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: 24 }}
            onClick={() => navigate(`/venue/${venue.id}`)}
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  if (step === 'flagged') {
    return (
      <div className="page">
        <div className="success-burst">
          <div className="emoji-ring">🚩</div>
          <h1 className="display h2">Listing flagged</h1>
          <p className="muted" style={{ marginTop: 8, fontWeight: 600 }}>
            Thanks for the update. We marked this listing as needing a refresh.
            You earned +1 point for flagging.
          </p>
          <div className="points-pop" style={{ margin: '20px auto' }}>
            +1 point
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: 16 }}
            onClick={() => navigate(`/venue/${venue.id}`)}
          >
            Back to venue
          </button>
        </div>
      </div>
    );
  }

  if (step === 'no') {
    return (
      <div className="page stack">
        <button type="button" className="btn btn-ghost" onClick={() => setStep('ask')}>
          ← Back
        </button>
        <h1 className="display h2">What changed?</h1>
        <p className="muted" style={{ fontWeight: 600 }}>
          Optionally submit updated info. We'll flag the listing either way.
        </p>
        <div className="field">
          <label htmlFor="drink-update">Updated drink deals</label>
          <input
            id="drink-update"
            value={newDrink}
            onChange={(e) => setNewDrink(e.target.value)}
            placeholder="e.g. $7 cocktails"
          />
        </div>
        <div className="field">
          <label htmlFor="food-update">Updated food deals</label>
          <input
            id="food-update"
            value={newFood}
            onChange={(e) => setNewFood(e.target.value)}
            placeholder="e.g. $9 wings"
          />
        </div>
        <div className="field">
          <label htmlFor="notes">Additional notes</label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Hours changed, moved, closed, etc."
          />
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            const updates: Parameters<typeof updateVenue>[1] = {
              status: 'unverified',
            };
            if (newDrink.trim()) updates.drinkDeals = [newDrink.trim(), ...venue.drinkDeals];
            if (newFood.trim()) updates.foodDeals = [newFood.trim(), ...venue.foodDeals];
            updateVenue(venue.id, updates);
            validateVenue(venue.id, false);
            setStep('flagged');
          }}
        >
          Flag & submit update
        </button>
      </div>
    );
  }

  return (
    <div className="page stack">
      <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
        ← Back
      </button>
      <p className="eyebrow">{venue.name}</p>
      <h1 className="display h1">Is this happy hour information still accurate?</h1>
      <div className="card card--soft" style={{ padding: 14 }}>
        <p style={{ fontWeight: 800 }}>
          {venue.happyHourDays} · {venue.happyHourStart} – {venue.happyHourEnd}
        </p>
        <p className="deal-line" style={{ marginTop: 6 }}>
          {venue.drinkDeals.join(' · ')}
        </p>
        <p className="deal-line">{venue.foodDeals.join(' · ')}</p>
      </div>
      <div className="option-row">
        <button
          type="button"
          className="option-btn option-btn--yes"
          onClick={() => {
            validateVenue(venue.id, true);
            setStep('yes');
          }}
        >
          Yes, it's correct
        </button>
        <button
          type="button"
          className="option-btn option-btn--no"
          onClick={() => setStep('no')}
        >
          No, something has changed
        </button>
      </div>
    </div>
  );
}
