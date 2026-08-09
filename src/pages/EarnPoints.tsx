import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { POINTS } from '../data/mockData';

const ACTIVITIES = [
  {
    icon: '✓',
    title: 'Validate a restaurant',
    blurb: 'Confirm a listing is still accurate.',
    points: POINTS.validate,
    cta: 'Find venues',
    to: '/explore',
    color: '#d4f5e0',
  },
  {
    icon: '📍',
    title: 'Add a new restaurant',
    blurb: 'List a happy hour with menu details.',
    points: POINTS.addVenue,
    cta: 'Add happy hour',
    to: '/add',
    color: '#d6e8ff',
  },
  {
    icon: '📸',
    title: 'Add photos',
    blurb: 'Snap the menu, drinks, or vibe.',
    points: POINTS.addPhotos,
    cta: 'Contribute photos',
    to: '/add',
    color: '#ffe0e8',
  },
  {
    icon: '🎬',
    title: 'Add video',
    blurb: 'Short clips help others decide faster.',
    points: POINTS.addVideo,
    cta: 'Add with video',
    to: '/add',
    color: '#fff0d6',
  },
];

export function EarnPoints() {
  const navigate = useNavigate();
  const { points } = useApp();

  return (
    <div className="page stack">
      <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
        ← Back
      </button>
      <div className="row-between">
        <div>
          <h1 className="display h1">Earn Points</h1>
          <p style={{ fontWeight: 700, marginTop: 4 }}>Help make Happy Hour better.</p>
        </div>
        <span className="badge badge-points">{points} pts</span>
      </div>

      <div className="stack">
        {ACTIVITIES.map((a) => (
          <div key={a.title} className="card card--soft earn-card">
            <div className="earn-card__icon" style={{ background: a.color }}>
              {a.icon}
            </div>
            <div className="earn-card__body">
              <div className="row-between">
                <strong>{a.title}</strong>
                <span className="badge badge-points">+{a.points}</span>
              </div>
              <p className="muted" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                {a.blurb}
              </p>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                style={{ marginTop: 8 }}
                onClick={() => navigate(a.to)}
              >
                {a.cta}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
