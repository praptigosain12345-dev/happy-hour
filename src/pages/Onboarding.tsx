import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { LiquidWordmark } from '../components/LiquidWordmark';
import { useApp } from '../context/AppContext';
import { GTA_AREAS } from '../data/mockData';
import { useMessageParallax } from '../hooks/useMessageParallax';
import type { GTAArea } from '../types';

export function Onboarding() {
  const navigate = useNavigate();
  const { setArea, hasActiveAccess } = useApp();
  const { sectionRef, copyRef, titleRef } = useMessageParallax();

  const goBrowse = () => {
    if (!hasActiveAccess) {
      navigate('/access');
      return;
    }
    document.getElementById('areas')?.scrollIntoView({ behavior: 'smooth' });
  };

  const pick = (area: GTAArea) => {
    if (!hasActiveAccess) {
      flushSync(() => setArea(area));
      navigate(`/access?area=${encodeURIComponent(area)}`);
      return;
    }
    flushSync(() => setArea(area));
    navigate('/explore');
  };

  const specific = GTA_AREAS.filter((a) => a !== 'Whole GTA');

  return (
    <div className="og-landing page--no-nav">
      <header className="og-nav">
        <a className="og-nav__brand" href="/">
          Outgoing
        </a>
        <nav className="og-nav__left" aria-label="Primary">
          <a href="#how">How it works</a>
          <a href="#message">Partnerships</a>
          <a className="og-nav__contact-inline" href="#contact">
            Contact
          </a>
        </nav>
        <a className="og-nav__right" href="#contact">
          Contact
        </a>
      </header>

      <section className="og-hero" aria-label="Outgoing">
        <div className="og-hero__copy">
          <h1 className="og-hero__title">Your going out sorted</h1>
          <button type="button" className="og-hero__cta" onClick={goBrowse}>
            Browse spots
          </button>
        </div>

        <div className="og-hero__art">
          <img
            src="/images/supper-club.png"
            alt="Illustrated supper club — friends gathered around a long table"
            width={669}
            height={944}
          />
        </div>
      </section>

      <section className="og-message" id="how" ref={sectionRef}>
        <div className="og-message__inner" id="message" ref={copyRef}>
          <p>
            Toronto’s nightlife has historically been shaped by a fragmented
            ecosystem of restaurants, bars, neighbourhoods, independent venues,
            and informal communities. But as the city becomes more expensive and
            culturally diverse, how people discover and participate in the city’s
            social life is changing. “Outgoing” sits within this shift by making
            local, time-sensitive cultural experiences easier to discover.
          </p>
          <p>
            Instead of culture being documented exclusively by institutions,
            publications, or commercial platforms, we want real people themselves
            participate in defining what is worth discovering. The resulting
            dataset becomes a form of community-generated cultural
            infrastructure: constantly changing, locally informed, and reflective
            of how Torontonians actually experience the city.
          </p>
        </div>
        <h2 className="og-message__title" ref={titleRef}>
          A message to fellow Torontoians
        </h2>
      </section>

      <section className="og-areas" id="areas">
        <div className="og-areas__intro">
          <p className="og-areas__eyebrow">Start browsing</p>
          <h2 className="og-areas__title">Where are you looking?</h2>
          <p className="og-areas__lede">
            Choose a neighbourhood — a quiet day pass unlocks search for 24 hours.
          </p>
        </div>

        <div className="og-areas__grid">
          <button
            type="button"
            className="og-area og-area--wide"
            onClick={() => pick('Whole GTA')}
          >
            <span>
              <strong>Whole GTA</strong>
              <em>Included with 24-hour access</em>
            </span>
          </button>
          {specific.map((area) => (
            <button
              key={area}
              type="button"
              className="og-area"
              onClick={() => pick(area)}
            >
              {area}
            </button>
          ))}
        </div>
      </section>

      <footer className="og-footer" id="contact">
        <div className="og-footer__links">
          <a href="mailto:hello@outgoing.to">Contact</a>
          <p>Made with love in Toronto.</p>
          <a href="#message">Partnership</a>
        </div>
        <LiquidWordmark />
      </footer>
    </div>
  );
}
