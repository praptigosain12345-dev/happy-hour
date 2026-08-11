import { useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { GTAArea } from '../types';

export function Paywall() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { unlockAccess, setArea, selectedArea, hasActiveAccess } = useApp();
  const [paying, setPaying] = useState(false);
  const [success, setSuccess] = useState(false);

  const pendingArea = (params.get('area') as GTAArea | null) || selectedArea;

  const continueTo = useMemo(() => {
    if (pendingArea && pendingArea !== 'Whole GTA') return '/explore';
    if (pendingArea === 'Whole GTA') return '/explore';
    return '/explore';
  }, [pendingArea]);

  const pay = () => {
    setPaying(true);
    window.setTimeout(() => {
      flushSync(() => {
        unlockAccess(24);
        if (pendingArea) setArea(pendingArea);
        else setArea('Whole GTA');
      });
      setPaying(false);
      setSuccess(true);
    }, 800);
  };

  if (hasActiveAccess && !success) {
    return (
      <div className="og-access">
        <div className="og-access__shell">
          <p className="og-access__eyebrow">You're in</p>
          <h1 className="og-access__title">Access is already active.</h1>
          <p className="og-access__lede">
            Keep browsing happy hours across the GTA — your day pass is still live.
          </p>
          <div className="og-access__actions">
            <button
              type="button"
              className="og-access__primary"
              onClick={() => {
                if (!selectedArea) setArea(pendingArea ?? 'Toronto');
                navigate('/explore');
              }}
            >
              Continue searching
            </button>
            <Link to="/" className="og-access__ghost">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="og-access">
        <div className="og-access__shell og-access__shell--success">
          <p className="og-access__eyebrow">Welcome in</p>
          <h1 className="og-access__title">Twenty-four hours, all yours.</h1>
          <p className="og-access__lede">
            Search happy hours across the platform until this time tomorrow.
            No rush — take the evening slowly.
          </p>
          <div className="og-access__actions">
            <button
              type="button"
              className="og-access__primary"
              onClick={() => navigate(continueTo)}
            >
              Start searching
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="og-access">
      <header className="og-access__nav">
        <Link to="/">← Outgoing</Link>
      </header>

      <div className="og-access__layout">
        <div className="og-access__visual" aria-hidden>
          <img
            src="/images/supper-club.png"
            alt=""
            width={669}
            height={944}
          />
        </div>

        <div className="og-access__shell">
          <p className="og-access__eyebrow">Pay per use</p>
          <h1 className="og-access__title">
            A gentle unlock for tonight’s search.
          </h1>
          <p className="og-access__lede">
            Looking for happy hour? Pay once to search the platform — then keep
            full access for the next 24 hours. No subscription. No pressure.
          </p>

          <div className="og-access__price">
            <span className="og-access__amount">$3</span>
            <span className="og-access__term">24-hour access</span>
          </div>

          <ul className="og-access__perks">
            <li>Search happy hours across the GTA</li>
            <li>Browse maps, quests, and venue details</li>
            <li>Access stays open for a full day</li>
          </ul>

          <div className="og-access__actions">
            <button
              type="button"
              className="og-access__primary"
              onClick={pay}
              disabled={paying}
            >
              {paying ? 'Unlocking…' : 'Continue for $3'}
            </button>
            <button
              type="button"
              className="og-access__ghost"
              onClick={() => navigate('/')}
            >
              Not right now
            </button>
          </div>

          <p className="og-access__fine">
            Simulated payment for this MVP — you won’t be charged.
          </p>
        </div>
      </div>
    </div>
  );
}
