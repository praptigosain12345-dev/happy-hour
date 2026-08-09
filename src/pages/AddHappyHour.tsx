import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { POINTS } from '../data/mockData';
import type { GTAArea, VenueCategory } from '../types';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Daily'];
const CATEGORIES: VenueCategory[] = [
  'Bar',
  'Restaurant',
  'Pub',
  'Wine Bar',
  'Cocktail Bar',
  'Cafe',
  'Pizza',
  'Brewery',
];

export function AddHappyHour() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { venues, selectedArea, addVenue, updateVenue, addPoints } = useApp();
  const editing = id ? venues.find((v) => v.id === id) : undefined;

  const [name, setName] = useState(editing?.name ?? '');
  const [address, setAddress] = useState(editing?.address ?? '');
  const [category, setCategory] = useState<VenueCategory>(editing?.category ?? 'Bar');
  const [days, setDays] = useState(editing?.happyHourDays ?? 'Mon–Fri');
  const [start, setStart] = useState(editing?.happyHourStart ?? '4:00 PM');
  const [end, setEnd] = useState(editing?.happyHourEnd ?? '6:00 PM');
  const [food, setFood] = useState(editing?.foodDeals.join(', ') ?? '');
  const [drinks, setDrinks] = useState(editing?.drinkDeals.join(', ') ?? '');
  const [menuUrl, setMenuUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState(false);
  const [video, setVideo] = useState(false);
  const [done, setDone] = useState(false);
  const [earned, setEarned] = useState(0);

  const toggleDay = (d: string) => {
    if (d === 'Daily') {
      setDays('Daily');
      return;
    }
    const parts = days === 'Daily' ? [] : days.split(/[–,]/).map((s) => s.trim()).filter(Boolean);
    const next = parts.includes(d) ? parts.filter((p) => p !== d) : [...parts, d];
    setDays(next.length ? next.join('–') : 'Mon–Fri');
  };

  const submit = () => {
    if (!name.trim() || !address.trim()) return;

    if (editing) {
      updateVenue(editing.id, {
        name: name.trim(),
        address: address.trim(),
        category,
        happyHourDays: days,
        happyHourStart: start,
        happyHourEnd: end,
        foodDeals: food.split(',').map((s) => s.trim()).filter(Boolean),
        drinkDeals: drinks.split(',').map((s) => s.trim()).filter(Boolean),
        status: 'unverified',
      });
      let pts = 2;
      if (photos) {
        addPoints(POINTS.addPhotos, `Added photos to ${name}`, 'photos');
        pts += POINTS.addPhotos;
      }
      if (video) {
        addPoints(POINTS.addVideo, `Added video to ${name}`, 'video');
        pts += POINTS.addVideo;
      }
      if (!photos && !video) {
        addPoints(2, `Updated ${name}`, 'edit');
      }
      setEarned(pts === 2 && (photos || video) ? pts : photos || video ? pts : 2);
      setDone(true);
      return;
    }

    const area = (selectedArea && selectedArea !== 'Whole GTA'
      ? selectedArea
      : 'Toronto') as GTAArea;

    addVenue({
      name: name.trim(),
      category,
      address: address.trim(),
      area,
      lat: 43.65 + Math.random() * 0.08,
      lng: -79.45 + Math.random() * 0.1,
      happyHourDays: days,
      happyHourStart: start,
      happyHourEnd: end,
      foodDeals: food.split(',').map((s) => s.trim()).filter(Boolean).length
        ? food.split(',').map((s) => s.trim()).filter(Boolean)
        : ['See menu'],
      drinkDeals: drinks.split(',').map((s) => s.trim()).filter(Boolean).length
        ? drinks.split(',').map((s) => s.trim()).filter(Boolean)
        : ['See menu'],
      photos: photos
        ? ['https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&q=80']
        : [],
    });

    let total = POINTS.addVenue + (photos ? POINTS.addPhotos : 0);
    if (video) {
      addPoints(POINTS.addVideo, `Added video for ${name}`, 'video');
      total += POINTS.addVideo;
    }
    setEarned(total);
    setDone(true);
  };

  if (done) {
    return (
      <div className="page">
        <div className="success-burst">
          <div className="emoji-ring">🤝</div>
          <h1 className="display h1">Thanks for helping build Happy Hour.</h1>
          <div className="points-pop" style={{ margin: '20px auto' }}>
            +{earned} points
          </div>
          <p className="muted" style={{ fontWeight: 600, maxWidth: 320, margin: '0 auto' }}>
            Contributors earn points for site access. Gift card rewards are{' '}
            <strong>Coming Soon</strong> — no cash payouts in this MVP.
          </p>
          <div className="cta-stack" style={{ marginTop: 24 }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/explore')}>
              Back to Explore
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/earn')}>
              See how to earn more
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page stack">
      <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
        ← Back
      </button>
      <div>
        <p className="eyebrow">{editing ? 'Update' : 'Contribute'}</p>
        <h1 className="display h1">
          {editing ? 'Add/Edit Happy Hour' : 'Add a happy hour'}
        </h1>
        <p className="muted" style={{ marginTop: 6, fontWeight: 600 }}>
          Share a spot that isn't listed — earn contribution points.
        </p>
      </div>

      <div className="form-stack">
        <div className="field">
          <label htmlFor="name">Restaurant/bar name</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="address">Address</label>
          <input id="address" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as VenueCategory)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Happy hour days</label>
          <div className="day-chips">
            {DAYS.map((d) => (
              <button
                key={d}
                type="button"
                className={`chip${days.includes(d) || (d === 'Daily' && days === 'Daily') ? ' active' : ''}`}
                onClick={() => toggleDay(d)}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        <div className="time-row">
          <div className="field">
            <label htmlFor="start">Start time</label>
            <input id="start" value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="end">End time</label>
            <input id="end" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="food">Food deals</label>
          <input
            id="food"
            value={food}
            onChange={(e) => setFood(e.target.value)}
            placeholder="Comma-separated"
          />
        </div>
        <div className="field">
          <label htmlFor="drinks">Drink deals</label>
          <input
            id="drinks"
            value={drinks}
            onChange={(e) => setDrinks(e.target.value)}
            placeholder="Comma-separated"
          />
        </div>
        <div className="field">
          <label htmlFor="menu">Menu URL</label>
          <input
            id="menu"
            value={menuUrl}
            onChange={(e) => setMenuUrl(e.target.value)}
            placeholder="https://"
          />
        </div>
        <button
          type="button"
          className={`upload-fake${photos ? ' filled' : ''}`}
          onClick={() => setPhotos((v) => !v)}
        >
          {photos ? `Photos attached · +${POINTS.addPhotos} pts` : `Add photos · +${POINTS.addPhotos} pts`}
        </button>
        <button
          type="button"
          className={`upload-fake${video ? ' filled' : ''}`}
          onClick={() => setVideo((v) => !v)}
        >
          {video ? `Video attached · +${POINTS.addVideo} pts` : `Add video · +${POINTS.addVideo} pts`}
        </button>
        <div className="field">
          <label htmlFor="notes">Additional notes</label>
          <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <button type="button" className="btn btn-primary" onClick={submit}>
          Submit Happy Hour
        </button>
      </div>
    </div>
  );
}
