import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { PlannerItinerary, PlannerPrefs, Venue } from '../types';
import {
  applySwap,
  defaultPrefs,
  extractPrefsFromText,
  formatHour,
  generateRoute,
  missingFields,
  minutesUntilHhEnd,
  mutateRoute,
  parseHourLabel,
  swapStop,
  venueById,
} from '../planner/engine';
import { RouteMap } from '../planner/RouteMap';
import { QUEEN_WEST_VENUES } from '../planner/queenWest';

type ChatRole = 'bot' | 'user';

interface ChatMsg {
  id: string;
  role: ChatRole;
  text: string;
  chips?: { label: string; value: string }[];
  kind?: 'text' | 'fallback';
}

type Mode = 'chat' | 'route' | 'nav';

const OPENING_CHIPS = [
  { label: '🍸 Bar hop', value: 'Plan me a casual bar hop tonight around Queen West' },
  { label: '🍺 Cheap drinks', value: 'I want cheap drinks tonight on Queen West' },
  { label: '🍟 Drinks + snacks', value: 'I want cheap drinks and good snacks' },
  { label: '❤️ Date night', value: 'Find me a casual first date route' },
  { label: '🎵 Music + drinks', value: 'I want somewhere with music and drinks' },
  { label: '🌙 Late night', value: 'Build me a late night route starting at 8' },
];

const TIME_CHIPS = [
  { label: '4 PM', value: 'time:16' },
  { label: '5 PM', value: 'time:17' },
  { label: '6 PM', value: 'time:18' },
  { label: '7 PM', value: 'time:19' },
  { label: 'Other', value: 'time:ask' },
];

const DUR_CHIPS = [
  { label: '2 hours', value: 'dur:2' },
  { label: '3 hours', value: 'dur:3' },
  { label: '4+ hours', value: 'dur:4' },
];

const BUDGET_CHIPS = [
  { label: '<$30', value: 'budget:30' },
  { label: '$30–50', value: 'budget:50' },
  { label: '$50–75', value: 'budget:75' },
  { label: 'No limit', value: 'budget:200' },
];

const VIBE_CHIPS = [
  { label: 'Cheap', value: 'vibe:cheap' },
  { label: 'Cocktails', value: 'vibe:cocktails' },
  { label: 'Food', value: 'vibe:food' },
  { label: 'Atmosphere', value: 'vibe:atmosphere' },
  { label: 'Something new', value: 'vibe:new' },
];

const WALK_CHIPS = [
  { label: 'Keep it tight', value: 'walk:tight' },
  { label: 'A little walking', value: 'walk:some' },
  { label: 'Walking is part of the fun', value: 'walk:lots' },
];

const EDIT_ACTIONS = [
  { label: 'Swap a Stop', action: 'swap' as const },
  { label: 'Add a Stop', action: 'add' as const },
  { label: 'Shorten Route', action: 'shorten' as const },
  { label: 'Make it Cheaper', action: 'cheaper' as const },
  { label: 'More Cocktails', action: 'cocktails' as const },
  { label: 'More Food', action: 'food' as const },
  { label: 'Surprise Me', action: 'surprise' as const },
];

const LIVE_CHIPS = [
  { label: "I'm staying another hour", value: 'live:stay' },
  { label: 'Find somewhere closer', value: 'live:closer' },
  { label: "I'm ready for food", value: 'live:food' },
  { label: 'Skip the next bar', value: 'live:skip' },
  { label: 'Find something cheaper nearby', value: 'live:cheaper' },
];

function uid() {
  return `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function dealIcons(v: Venue): string[] {
  const out: string[] = [];
  v.drinkDeals.slice(0, 2).forEach((d) => {
    if (/beer/i.test(d)) out.push(`🍺 ${d}`);
    else if (/wine/i.test(d)) out.push(`🍷 ${d}`);
    else out.push(`🍸 ${d}`);
  });
  v.foodDeals.slice(0, 1).forEach((d) => {
    if (/pizza/i.test(d)) out.push(`🍕 ${d}`);
    else out.push(`🍟 ${d}`);
  });
  return out.slice(0, 3);
}

export function Planner() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { saveNight, savedNights, visitedVenueIds, markVisited } = useApp();
  const feedRef = useRef<HTMLDivElement>(null);

  const [prefs, setPrefs] = useState<PlannerPrefs>(() => defaultPrefs());
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'open',
      role: 'bot',
      text: 'What kind of night are we planning?',
      chips: OPENING_CHIPS,
    },
  ]);
  const [input, setInput] = useState('');
  const [itinerary, setItinerary] = useState<PlannerItinerary | null>(null);
  const [mode, setMode] = useState<Mode>('chat');
  const [swapIndex, setSwapIndex] = useState<number | null>(null);
  const [alts, setAlts] = useState<Venue[]>([]);
  const [navIndex, setNavIndex] = useState(0);
  const [savedFlash, setSavedFlash] = useState(false);
  const [pendingSwap, setPendingSwap] = useState<{
    index: number;
    venue: Venue;
    save: number;
    walkCut: number;
  } | null>(null);

  const routeVenues = useMemo(() => {
    if (!itinerary) return [];
    return itinerary.stops
      .map((s) => venueById(s.venueId))
      .filter(Boolean) as Venue[];
  }, [itinerary]);

  useEffect(() => {
    feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, itinerary, mode]);

  useEffect(() => {
    const nightId = params.get('night');
    if (!nightId) return;
    const night = savedNights.find((n) => n.id === nightId);
    if (night) {
      setItinerary(night.itinerary);
      const startNow = params.get('start') === '1';
      setMode(startNow ? 'nav' : 'route');
      setNavIndex(0);
      setMessages([
        {
          id: uid(),
          role: 'bot',
          text: startNow
            ? "You're on stop 1. Take it easy — and plan a safe way home."
            : 'Pulled up your saved night. Ready when you are.',
        },
      ]);
    }
  }, [params, savedNights]);

  function pushBot(text: string, chips?: ChatMsg['chips'], kind?: ChatMsg['kind']) {
    setMessages((m) => [...m, { id: uid(), role: 'bot', text, chips, kind }]);
  }

  function pushUser(text: string) {
    setMessages((m) => [...m, { id: uid(), role: 'user', text }]);
  }

  function tryBuild(nextPrefs: PlannerPrefs, intro?: string) {
    const miss = missingFields(nextPrefs);
    if (miss.length) {
      askFollowUp(miss[0]);
      return;
    }
    const result = generateRoute(nextPrefs, { visitedIds: visitedVenueIds });
    if (!result.ok) {
      pushBot(result.message, [
        { label: 'Increase budget', value: 'fix:budget' },
        { label: 'Expand area', value: 'fix:area' },
        { label: 'Show 2 stops', value: 'fix:2' },
      ], 'fallback');
      return;
    }
    setItinerary(result.itinerary);
    setMode('route');
    setSwapIndex(null);
    setAlts([]);
    pushBot(
      intro ??
        (nextPrefs.walking === 'tight'
          ? "Easy. I'd keep this pretty tight so you aren't spending the night walking."
          : "You want a solid Queen West loop. I've got a pretty solid route.")
    );
  }

  function askFollowUp(field: ReturnType<typeof missingFields>[number]) {
    if (field === 'time') {
      pushBot('What time are you heading out?', TIME_CHIPS);
    } else if (field === 'duration') {
      pushBot('How long are you out for?', DUR_CHIPS);
    } else if (field === 'budget') {
      pushBot("What's your budget?", BUDGET_CHIPS);
    } else if (field === 'vibe') {
      pushBot('What are we optimizing for?', VIBE_CHIPS);
    } else {
      pushBot('How much walking?', WALK_CHIPS);
    }
  }

  function handleChip(value: string, label: string) {
    pushUser(label);

    if (value.startsWith('time:')) {
      const raw = value.slice(5);
      if (raw === 'ask') {
        pushBot('Drop a time like “5:30 PM” in the chat.');
        return;
      }
      const next = { ...prefs, startHour: Number(raw) };
      setPrefs(next);
      tryBuild(next);
      return;
    }
    if (value.startsWith('dur:')) {
      const next = { ...prefs, durationHours: Number(value.slice(4)) };
      setPrefs(next);
      tryBuild(next);
      return;
    }
    if (value.startsWith('budget:')) {
      const next = { ...prefs, budgetMax: Number(value.slice(7)) };
      setPrefs(next);
      tryBuild(next);
      return;
    }
    if (value.startsWith('vibe:')) {
      const next = {
        ...prefs,
        vibe: value.slice(5) as PlannerPrefs['vibe'],
      };
      setPrefs(next);
      tryBuild(next);
      return;
    }
    if (value.startsWith('walk:')) {
      const next = {
        ...prefs,
        walking: value.slice(5) as PlannerPrefs['walking'],
      };
      setPrefs(next);
      tryBuild(next);
      return;
    }
    if (value.startsWith('fix:')) {
      const kind = value.slice(5);
      let next = { ...prefs };
      if (kind === 'budget') next.budgetMax = (prefs.budgetMax ?? 40) + 25;
      if (kind === 'area') next.walking = 'lots';
      if (kind === '2') next.stopCount = 2;
      setPrefs(next);
      tryBuild(next, 'Cool — loosening things up.');
      return;
    }
    if (value.startsWith('live:')) {
      handleLive(value.slice(5));
      return;
    }
    if (value === 'swap:confirm' && pendingSwap) {
      if (!itinerary) return;
      const updated = applySwap(
        itinerary,
        pendingSwap.index,
        pendingSwap.venue,
        prefs
      );
      setItinerary(updated);
      setPendingSwap(null);
      pushBot('Done — route updated.');
      return;
    }
    if (value === 'update:confirm' && itinerary) {
      pushBot('Route refreshed.');
      return;
    }

    // opening / freeform chip text
    const next = extractPrefsFromText(value, prefs);
    setPrefs(next);
    tryBuild(next);
  }

  function handleLive(kind: string) {
    if (!itinerary) return;
    if (kind === 'stay') {
      pushBot("All good — linger. I'll push the later stops back an hour when you're ready to move.");
      const shifted: PlannerItinerary = {
        ...itinerary,
        stops: itinerary.stops.map((s, i) => {
          if (i < navIndex) return s;
          const a = parseHourLabel(s.arriveLabel) + 1;
          const l = parseHourLabel(s.leaveLabel) + 1;
          return { ...s, arriveLabel: formatHour(a), leaveLabel: formatHour(l) };
        }),
        endLabel: formatHour(parseHourLabel(itinerary.endLabel) + 1),
      };
      setItinerary(shifted);
      return;
    }
    const map = {
      closer: 'closer',
      food: 'food',
      skip: 'skip-next',
      cheaper: 'cheaper',
    } as const;
    const action = map[kind as keyof typeof map];
    if (!action) return;
    const result = mutateRoute(itinerary, prefs, action, navIndex);
    if (!result.ok) {
      pushBot(result.message, [
        { label: 'Increase budget', value: 'fix:budget' },
        { label: 'Show 2 stops', value: 'fix:2' },
      ], 'fallback');
      return;
    }
    setItinerary(result.itinerary);
    pushBot(
      kind === 'food'
        ? "I've got you — next stop leans more snacks."
        : kind === 'skip'
          ? 'Skipped ahead. New next stop locked in.'
          : kind === 'closer'
            ? 'Tightened the walking. Updated route below.'
            : 'Cheaper nearby options — route updated.'
    );
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput('');
    pushUser(text);

    const lower = text.toLowerCase();

    // conversational edits when route exists
    if (itinerary) {
      if (/more casual|second stop|swap/.test(lower)) {
        const idx = /second|2/.test(lower) ? 1 : swapIndex ?? 1;
        const { alternatives, message } = swapStop(itinerary, Math.min(idx, itinerary.stops.length - 1), prefs, visitedVenueIds);
        setSwapIndex(Math.min(idx, itinerary.stops.length - 1));
        setAlts(alternatives);
        if (alternatives[0]) {
          const current = venueById(itinerary.stops[idx]?.venueId);
          const save = Math.max(0, (current?.estSpend ?? 20) - (alternatives[0].estSpend ?? 18));
          setPendingSwap({
            index: Math.min(idx, itinerary.stops.length - 1),
            venue: alternatives[0],
            save,
            walkCut: 4,
          });
          pushBot(
            `Yep — I'd swap ${current?.name ?? 'that stop'} for ${alternatives[0].name}. You'll save about $${save} and cut the walk by ~4 minutes.`,
            [{ label: 'Swap it', value: 'swap:confirm' }]
          );
        } else {
          pushBot(message);
        }
        return;
      }
      if (/music/.test(lower)) {
        const result = mutateRoute(itinerary, { ...prefs, vibe: 'music' }, 'surprise');
        if (result.ok) {
          setItinerary(result.itinerary);
          pushBot(
            "I've got you. I found a nearby option with live music and a later happy hour.",
            [{ label: 'Update route', value: 'update:confirm' }]
          );
        }
        return;
      }
      if (/stay|another hour|closer|food|skip|cheaper/.test(lower)) {
        if (/stay|another hour/.test(lower)) handleLive('stay');
        else if (/closer/.test(lower)) handleLive('closer');
        else if (/food/.test(lower)) handleLive('food');
        else if (/skip/.test(lower)) handleLive('skip');
        else handleLive('cheaper');
        return;
      }
    }

    const next = extractPrefsFromText(text, prefs);
    setPrefs(next);
    tryBuild(next);
  }

  function runEdit(action: (typeof EDIT_ACTIONS)[number]['action']) {
    if (!itinerary) return;
    if (action === 'swap') {
      setSwapIndex(1);
      const { alternatives, message } = swapStop(itinerary, 1, prefs, visitedVenueIds);
      setAlts(alternatives);
      pushBot(message);
      return;
    }
    const result = mutateRoute(itinerary, prefs, action);
    if (!result.ok) {
      pushBot(result.message, [
        { label: 'Increase budget', value: 'fix:budget' },
        { label: 'Show 2 stops', value: 'fix:2' },
      ], 'fallback');
      return;
    }
    setItinerary(result.itinerary);
    pushBot(
      action === 'surprise'
        ? 'Surprise twist applied.'
        : action === 'cheaper'
          ? 'Trimmed the spend.'
          : action === 'shorten'
            ? 'Shortened — fewer stops, same vibe.'
            : action === 'add'
              ? 'Added another stop to the loop.'
              : 'Route updated.'
    );
  }

  function startRoute() {
    if (!itinerary) return;
    setMode('nav');
    setNavIndex(0);
    pushBot("You're on stop 1. Take it easy — and plan a safe way home.");
  }

  function imHere() {
    if (!itinerary) return;
    const stop = itinerary.stops[navIndex];
    if (stop) markVisited(stop.venueId);
    pushBot('Nice. Enjoy 🍻');
    if (navIndex >= itinerary.stops.length - 1) {
      pushBot("That's the night. You crushed it.");
      setMode('route');
      return;
    }
    setNavIndex((i) => i + 1);
  }

  function skipStop() {
    if (!itinerary) return;
    if (navIndex >= itinerary.stops.length - 1) {
      setMode('route');
      return;
    }
    setNavIndex((i) => i + 1);
    pushBot('Skipped. Next stop is up.');
  }

  function onSave() {
    if (!itinerary) return;
    saveNight(itinerary);
    setSavedFlash(true);
    pushBot('Saved to your profile.');
    setTimeout(() => setSavedFlash(false), 2000);
  }

  const navVenue = itinerary ? venueById(itinerary.stops[navIndex]?.venueId) : null;
  const nowHour =
    itinerary && mode === 'nav'
      ? parseHourLabel(itinerary.stops[navIndex]?.arriveLabel ?? '5:00 PM')
      : 17;

  return (
    <div className={`plan${itinerary ? ' plan--split' : ''}`}>
      <header className="plan__header">
        <div>
          <p className="plan__eyebrow">Planner</p>
          <h1 className="plan__title">Plan my night</h1>
          <p className="plan__sub">
            I&apos;ll build you a happy hour route around Queen West.
          </p>
        </div>
        <button type="button" className="plan__close" onClick={() => navigate('/explore')}>
          Close
        </button>
      </header>

      <div className="plan__body">
        <div className="plan__chat" ref={feedRef}>
          {messages.map((msg) => (
            <div key={msg.id} className={`plan-bubble plan-bubble--${msg.role}`}>
              <p>{msg.text}</p>
              {msg.chips && (
                <div className="plan-chips">
                  {msg.chips.map((c) => (
                    <button
                      key={c.value + c.label}
                      type="button"
                      className="plan-chip"
                      onClick={() => handleChip(c.value, c.label)}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {pendingSwap && (
            <div className="plan-bubble plan-bubble--bot">
              <button
                type="button"
                className="plan-chip plan-chip--accent"
                onClick={() => handleChip('swap:confirm', 'Swap it')}
              >
                Swap it
              </button>
            </div>
          )}

          {swapIndex != null && alts.length > 0 && mode !== 'nav' && (
            <div className="plan-alts">
              <p className="plan-alts__label">Swap options</p>
              {alts.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className="plan-alt"
                  onClick={() => {
                    if (!itinerary) return;
                    setItinerary(applySwap(itinerary, swapIndex, v, prefs));
                    setAlts([]);
                    setSwapIndex(null);
                    pushBot(`Swapped in ${v.name}.`);
                  }}
                >
                  <img src={v.photos[0]} alt="" />
                  <span>
                    <strong>{v.name}</strong>
                    <em>{v.drinkDeals[0]}</em>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {itinerary && mode !== 'nav' && (
          <aside className="plan__route" aria-label="Your route">
            <div className="plan-route-card">
              <p className="plan-route-card__kicker">Your route</p>
              <h2>{itinerary.title}</h2>
              <p className="plan-route-card__meta">
                {itinerary.startLabel} → {itinerary.endLabel}
              </p>
              <p className="plan-route-card__stats">
                {itinerary.stops.length} stops · ~${itinerary.estimatedSpend} estimated ·{' '}
                {itinerary.totalWalkMinutes} min walking
              </p>

              <RouteMap venues={routeVenues} />

              <ol className="plan-stops">
                {itinerary.stops.map((stop, i) => {
                  const v = venueById(stop.venueId);
                  if (!v) return null;
                  return (
                    <li key={stop.venueId + i} className="plan-stop">
                      <div className="plan-stop__num">{i + 1}</div>
                      <div className="plan-stop__body">
                        <div className="plan-stop__top">
                          <h3>{v.name}</h3>
                          <span>{v.category}</span>
                        </div>
                        <p className="plan-stop__time">
                          {stop.arriveLabel}–{stop.leaveLabel}
                        </p>
                        <p className="plan-stop__hh">
                          Happy hour {v.happyHourStart}–{v.happyHourEnd}
                        </p>
                        {(v.status === 'community' || v.status === 'recent') && (
                          <p className="plan-stop__verified">✓ Community verified</p>
                        )}
                        {stop.note && <p className="plan-stop__note">{stop.note}</p>}
                        <div className="plan-stop__deals">
                          {dealIcons(v).map((d) => (
                            <span key={d}>{d}</span>
                          ))}
                        </div>
                        <div className="plan-why">
                          <strong>Why this stop?</strong>
                          <p>{stop.reason}</p>
                        </div>
                        {i < itinerary.stops.length - 1 && (
                          <p className="plan-stop__walk">
                            {itinerary.stops[i + 1].walkMinutesFromPrev} min walk
                            <span aria-hidden> ↓</span>
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>

              <p className="plan-safety">{itinerary.safetyNote}</p>

              <p className="plan-route-card__ask">Looks good?</p>
              <div className="plan-actions">
                <button type="button" className="plan-btn plan-btn--primary" onClick={startRoute}>
                  Start Route
                </button>
                <button type="button" className="plan-btn" onClick={onSave}>
                  {savedFlash ? 'Saved ✓' : 'Save this night'}
                </button>
              </div>
              <div className="plan-actions plan-actions--wrap">
                {EDIT_ACTIONS.map((a) => (
                  <button
                    key={a.action}
                    type="button"
                    className="plan-btn plan-btn--ghost"
                    onClick={() => runEdit(a.action)}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        )}

        {itinerary && mode === 'nav' && navVenue && (
          <aside className="plan__route plan__nav">
            <div className="plan-route-card">
              <p className="plan-route-card__kicker">
                Stop {navIndex + 1} of {itinerary.stops.length}
              </p>
              <h2>{navVenue.name}</h2>
              {navIndex < itinerary.stops.length - 1 && (
                <p className="plan-route-card__meta">
                  {itinerary.stops[navIndex + 1].walkMinutesFromPrev} min walk to next
                </p>
              )}
              <p className="plan-hh-countdown">
                Happy hour ends in:{' '}
                <strong>{minutesUntilHhEnd(navVenue, nowHour)} min</strong>
              </p>
              <RouteMap venues={routeVenues} activeIndex={navIndex} />
              <div className="plan-actions">
                <a
                  className="plan-btn plan-btn--primary"
                  href={`https://www.google.com/maps/dir/?api=1&destination=${navVenue.lat},${navVenue.lng}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open Maps
                </a>
                <button type="button" className="plan-btn" onClick={imHere}>
                  I&apos;m here
                </button>
                <button type="button" className="plan-btn plan-btn--ghost" onClick={skipStop}>
                  Skip
                </button>
              </div>
              <p className="plan-safety">Drinking tonight? Plan a safe way home.</p>
              <div className="plan-chips" style={{ marginTop: 12 }}>
                {LIVE_CHIPS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    className="plan-chip"
                    onClick={() => handleChip(c.value, c.label)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="plan-btn plan-btn--ghost"
                style={{ marginTop: 12 }}
                onClick={() => setMode('route')}
              >
                Back to full route
              </button>
            </div>
          </aside>
        )}
      </div>

      <form className="plan__composer" onSubmit={onSubmit}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tell me what you're looking for…"
          aria-label="Message"
        />
        <button type="submit" className="plan-btn plan-btn--primary">
          Send
        </button>
      </form>

      <button
        type="button"
        className="plan-fab"
        onClick={() => navigate('/plan')}
        aria-label="Plan my night"
        hidden
      />
    </div>
  );
}

// re-export pool size for sanity checks
export const PLANNER_VENUE_COUNT = QUEEN_WEST_VENUES.length;
