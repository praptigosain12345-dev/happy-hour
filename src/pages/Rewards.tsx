import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export function Rewards() {
  const navigate = useNavigate();
  const { points } = useApp();
  const canUnlock = points >= 40;

  return (
    <div className="page stack">
      <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="points-hero">
        <p className="eyebrow" style={{ color: 'var(--ink)' }}>
          Your balance
        </p>
        <p className="num">{points}</p>
        <p style={{ fontWeight: 800 }}>points</p>
      </div>

      <div className="card card--soft" style={{ padding: 18 }}>
        <h2 className="display h3">Free Happy Hour Access</h2>
        <p style={{ marginTop: 8, fontWeight: 600 }}>
          Use your points toward another day of access — unlock searching
          without paying again.
        </p>
        <p className="muted" style={{ marginTop: 8, fontSize: '0.88rem', fontWeight: 700 }}>
          {canUnlock ? 'You have enough points (40+).' : `Need ${40 - points} more points (40 required).`}
        </p>
        <button
          type="button"
          className="btn btn-primary"
          style={{ marginTop: 14 }}
          disabled={!canUnlock}
          onClick={() => navigate('/paywall')}
        >
          {canUnlock ? 'Redeem for GTA access' : 'Keep earning'}
        </button>
      </div>

      <div className="card card--soft coming-soon" style={{ padding: 18 }}>
        <div className="row-between">
          <h2 className="display h3">Gift Cards</h2>
          <span className="coming-soon-tag">Coming Soon</span>
        </div>
        <p style={{ marginTop: 8, fontWeight: 600 }}>
          Redeem points for local restaurant gift cards. Not available in this MVP —
          no gift-card fulfillment yet.
        </p>
      </div>

      <p className="muted" style={{ fontSize: '0.85rem', textAlign: 'center', fontWeight: 600 }}>
        Points support site access only for now. Monetary payouts are not part of
        this MVP.
      </p>
    </div>
  );
}
