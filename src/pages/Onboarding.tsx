import { ArrowRight } from 'lucide-react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { GTA_AREAS } from '../data/mockData';
import type { GTAArea } from '../types';

export function Onboarding() {
  const navigate = useNavigate();
  const { setArea } = useApp();

  const pick = (area: GTAArea) => {
    if (area === 'Whole GTA') {
      navigate('/paywall');
      return;
    }
    flushSync(() => setArea(area));
    navigate('/explore');
  };

  const specific = GTA_AREAS.filter((a) => a !== 'Whole GTA');

  return (
    <div className="onboarding page--no-nav">
      <div className="brand-mark">
        <div className="brand-blob" aria-hidden>
          🍸
        </div>
        <div>
          <p className="eyebrow">Happy Hour</p>
          <p className="muted" style={{ fontWeight: 700, fontSize: '0.9rem' }}>
            A community website for GTA happy hour deals
          </p>
        </div>
      </div>

      <div>
        <h1 className="display h1">Where are you looking for happy hour?</h1>
        <p className="muted" style={{ marginTop: 8, fontWeight: 600 }}>
          Pick a neighbourhood to start browsing local deals.
        </p>
      </div>

      <div className="area-grid">
        <button
          type="button"
          className="area-card area-card--wide"
          onClick={() => pick('Whole GTA')}
        >
          <span>Whole GTA</span>
          <ArrowRight size={18} />
        </button>
        {specific.map((area) => (
          <button
            key={area}
            type="button"
            className="area-card"
            onClick={() => pick(area)}
          >
            {area}
          </button>
        ))}
      </div>
    </div>
  );
}
