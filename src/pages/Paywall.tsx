import { useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export function Paywall() {
  const navigate = useNavigate();
  const { unlockGtaAccess } = useApp();
  const [paying, setPaying] = useState(false);
  const [success, setSuccess] = useState(false);

  const pay = () => {
    setPaying(true);
    window.setTimeout(() => {
      flushSync(() => unlockGtaAccess());
      setPaying(false);
      setSuccess(true);
    }, 900);
  };

  if (success) {
    return (
      <div className="page page--no-nav">
        <div className="success-burst">
          <div className="emoji-ring">🎉</div>
          <h1 className="display h1">You're in!</h1>
          <p className="muted" style={{ marginTop: 10, fontWeight: 600 }}>
            Full GTA access unlocked for 7 days. Go find something delicious.
          </p>
          <div style={{ marginTop: 28 }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/explore')}
            >
              Explore the GTA
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page page--no-nav stack" style={{ gap: 20 }}>
      <button type="button" className="btn btn-ghost" onClick={() => navigate('/')}>
        ← Back
      </button>

      <div className="paywall-hero">
        <p className="eyebrow" style={{ color: 'var(--sun)' }}>
          Whole GTA
        </p>
        <h1 className="display h1" style={{ marginTop: 8 }}>
          Happy hour, everywhere in the GTA.
        </h1>
      </div>

      <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>
        Get access to happy hours across the entire GTA for one week.
      </p>

      <div className="price-tag">
        <span className="big">$5</span>
        <span>/ 7 days</span>
      </div>

      <div className="cta-stack">
        <button
          type="button"
          className="btn btn-primary"
          onClick={pay}
          disabled={paying}
        >
          {paying ? 'Processing…' : 'Get 1 Week for $5'}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate('/')}
        >
          Choose a specific area
        </button>
      </div>

      <p className="muted" style={{ fontSize: '0.85rem', textAlign: 'center' }}>
        Simulated payment for this MVP — no real charge.
      </p>
    </div>
  );
}
