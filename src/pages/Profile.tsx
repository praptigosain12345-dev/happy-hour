import { Gift, MapPin, Plus, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export function Profile() {
  const navigate = useNavigate();
  const {
    points,
    contributions,
    selectedArea,
    resetOnboarding,
    hasGtaAccess,
    savedNights,
  } = useApp();

  return (
    <div className="page stack">
      <div>
        <p className="eyebrow">Profile</p>
        <h1 className="display h1">Your contributions</h1>
      </div>

      <div className="points-hero">
        <p className="eyebrow" style={{ color: 'var(--ink)' }}>
          Points balance
        </p>
        <p className="num">{points}</p>
        <p style={{ fontWeight: 800, marginTop: 4 }}>points</p>
        <div className="cta-stack" style={{ marginTop: 16 }}>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/rewards')}>
            <Gift size={16} /> View rewards
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/earn')}>
            <Sparkles size={16} /> Earn points
          </button>
        </div>
      </div>

      <div>
        <h2 className="display h3" style={{ marginBottom: 8 }}>
          Saved nights
        </h2>
        <div className="card card--soft" style={{ padding: '4px 14px' }}>
          {savedNights.length === 0 ? (
            <p className="empty">
              No saved nights yet.{' '}
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                style={{ marginTop: 8 }}
                onClick={() => navigate('/plan')}
              >
                Plan my night ✨
              </button>
            </p>
          ) : (
            savedNights.map((n) => (
              <div key={n.id} className="saved-night">
                <div>
                  <h3>
                    {n.areaLabel} · {n.stopCount} stops
                  </h3>
                  <p>
                    {n.startLabel}–{n.endLabel} · ${n.estimatedSpend} estimated
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => navigate(`/plan?night=${n.id}&start=1`)}
                >
                  Start Route
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card card--soft" style={{ padding: 14 }}>
        <div className="row-between">
          <div>
            <p className="muted" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
              Current area
            </p>
            <p style={{ fontWeight: 800 }}>{selectedArea ?? 'Not set'}</p>
            {hasGtaAccess && selectedArea === 'Whole GTA' && (
              <p className="muted" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                GTA pass active · 7 days
              </p>
            )}
          </div>
          <button type="button" className="btn btn-sm btn-secondary" onClick={resetOnboarding}>
            <MapPin size={14} /> Change
          </button>
        </div>
      </div>

      <button
        type="button"
        className="btn btn-sun"
        onClick={() => navigate('/add')}
      >
        <Plus size={16} /> Add a happy hour
      </button>

      <div>
        <h2 className="display h3" style={{ marginBottom: 8 }}>
          Contribution history
        </h2>
        <div className="card card--soft" style={{ padding: '4px 14px' }}>
          {contributions.length === 0 ? (
            <p className="empty">No contributions yet.</p>
          ) : (
            contributions.map((c) => (
              <div key={c.id} className="contrib-item">
                <div>
                  <p style={{ fontWeight: 800 }}>{c.label}</p>
                  <p className="muted" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                    {c.date} · {c.type}
                  </p>
                </div>
                <span className="badge badge-points">+{c.points}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
