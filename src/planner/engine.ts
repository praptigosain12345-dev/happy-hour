import type { PlannerItinerary, PlannerPrefs, RouteStop, Venue } from '../types';
import { QUEEN_WEST_VENUES } from './queenWest';

export function parseHourLabel(label: string): number {
  const m = label.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (!m) return 17;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0) / 60;
  const ap = m[3].toUpperCase();
  if (ap === 'PM' && h !== 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return h + min;
}

export function formatHour(h: number): string {
  const hour = Math.floor(h) % 24;
  const mins = Math.round((h % 1) * 60);
  const ap = hour >= 12 ? 'PM' : 'AM';
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return mins === 0 ? `${display}:00 ${ap}` : `${display}:${String(mins).padStart(2, '0')} ${ap}`;
}

function haversineMeters(a: Venue, b: Venue): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function walkMinutesBetween(a: Venue, b: Venue): number {
  const m = haversineMeters(a, b);
  return Math.max(3, Math.round(m / 80)); // ~4.8 km/h stroll
}

function hhActiveAt(v: Venue, hour: number): boolean {
  const start = parseHourLabel(v.happyHourStart);
  const end = parseHourLabel(v.happyHourEnd);
  return hour >= start - 0.15 && hour < end;
}

function hhEndsSoon(v: Venue, hour: number): string | undefined {
  const end = parseHourLabel(v.happyHourEnd);
  if (hour < end && end - hour <= 1.25) {
    return `Start here first — happy hour ends at ${v.happyHourEnd}.`;
  }
  return undefined;
}

function vibeScore(v: Venue, vibe: PlannerPrefs['vibe']): number {
  const tags = v.vibeTags ?? [];
  if (!vibe) return 0;
  const map: Record<string, string[]> = {
    cheap: ['cheap', 'casual'],
    cocktails: ['cocktails'],
    food: ['food', 'snacks'],
    atmosphere: ['atmosphere', 'patio'],
    new: ['new'],
    date: ['date', 'atmosphere'],
    music: ['music'],
    late: ['late'],
  };
  const want = map[vibe] ?? [];
  return want.reduce((s, t) => s + (tags.includes(t) ? 3 : 0), 0);
}

function statusBoost(v: Venue): number {
  if (v.status === 'recent') return 2;
  if (v.status === 'community') return 1.5;
  return 0;
}

export function defaultPrefs(partial?: Partial<PlannerPrefs>): PlannerPrefs {
  return {
    startHour: null,
    durationHours: null,
    budgetMax: null,
    vibe: null,
    walking: null,
    neighbourhood: 'Queen West',
    stopCount: 3,
    intent: '',
    ...partial,
  };
}

export function extractPrefsFromText(text: string, base: PlannerPrefs): PlannerPrefs {
  const t = text.toLowerCase();
  const next = { ...base, intent: text };

  const startMatch = t.match(
    /(?:starting at|start(?:ing)?(?: at)?|from)\s*(\d{1,2})\s*(?::(\d{2}))?\s*(am|pm)?/
  );
  const bareTime = t.match(/\b(\d{1,2})\s*(am|pm)\b/);
  if (startMatch) {
    let h = Number(startMatch[1]);
    const ap = (startMatch[3] ?? 'pm').toLowerCase();
    if (ap === 'pm' && h < 12) h += 12;
    if (ap === 'am' && h === 12) h = 0;
    next.startHour = h + Number(startMatch[2] ?? 0) / 60;
  } else if (bareTime && /tonight|bar hop|route|out/.test(t)) {
    let h = Number(bareTime[1]);
    if (bareTime[2] === 'pm' && h < 12) h += 12;
    next.startHour = h;
  }

  const dur = t.match(/(\d)\s*[-–]?\s*hour/);
  const range = t.match(/(\d{1,2})\s*[-–]\s*(\d{1,2})\s*(pm|am)/);
  if (range) {
    let a = Number(range[1]);
    let b = Number(range[2]);
    const ap = range[3];
    if (ap === 'pm') {
      if (a < 12) a += 12;
      if (b < 12) b += 12;
    }
    next.startHour = a;
    next.durationHours = Math.max(1, b - a);
  } else if (dur) {
    next.durationHours = Number(dur[1]);
  } else if (/4\+/.test(t) || /all night/.test(t)) {
    next.durationHours = 4;
  }

  if (/under\s*\$?\s*30|<\s*\$?30|cheap/.test(t) && !/cocktails/.test(t)) {
    next.budgetMax = 30;
  }
  if (/under\s*\$?\s*50|\$50|50 bucks/.test(t)) next.budgetMax = 50;
  if (/\$50[-–]75|under\s*\$?\s*75/.test(t)) next.budgetMax = 75;
  if (/no limit|splash|fancy/.test(t)) next.budgetMax = 200;

  if (/date/.test(t)) next.vibe = 'date';
  else if (/music|live/.test(t)) next.vibe = 'music';
  else if (/late/.test(t)) next.vibe = 'late';
  else if (/cocktail/.test(t)) next.vibe = 'cocktails';
  else if (/snack|food|pizza|eat/.test(t)) next.vibe = 'food';
  else if (/cheap|budget/.test(t)) next.vibe = 'cheap';
  else if (/new|never been|explore/.test(t)) next.vibe = 'new';
  else if (/chill|casual|atmosphere/.test(t)) next.vibe = 'atmosphere';

  if (/minimal walk|tight|no walk/.test(t)) next.walking = 'tight';
  else if (/walk(?:ing)? is part|lots of walk/.test(t)) next.walking = 'lots';
  else if (/a little walk/.test(t)) next.walking = 'some';

  if (/2 stops|two stops/.test(t)) next.stopCount = 2;
  if (/4 stops|four stops/.test(t)) next.stopCount = 4;
  if (/bar hop/.test(t) && !next.durationHours) next.durationHours = 3;

  return next;
}

export type MissingField = 'time' | 'duration' | 'budget' | 'vibe' | 'walking';

export function missingFields(prefs: PlannerPrefs): MissingField[] {
  const miss: MissingField[] = [];
  if (prefs.startHour == null) miss.push('time');
  if (prefs.durationHours == null) miss.push('duration');
  if (prefs.budgetMax == null) miss.push('budget');
  // vibe/walking optional if intent already rich
  const intent = prefs.intent.toLowerCase();
  if (!prefs.vibe && !/(bar hop|cocktail|cheap|date|food|music|snack)/.test(intent)) {
    miss.push('vibe');
  }
  if (!prefs.walking && prefs.durationHours != null && prefs.durationHours >= 3) {
    // skip walking for short nights
  }
  return miss.slice(0, 1); // ask one at a time
}

function scoreVenue(
  v: Venue,
  prefs: PlannerPrefs,
  hour: number,
  prev: Venue | null,
  usedCategories: Set<string>,
  visited: Set<string>
): number {
  let score = v.rating * 2 + statusBoost(v);
  if (hhActiveAt(v, hour)) score += 8;
  else score -= 12;

  score += vibeScore(v, prefs.vibe);

  const spend = v.estSpend ?? 18;
  if (prefs.budgetMax != null) {
    const perStop = prefs.budgetMax / Math.max(2, prefs.stopCount);
    if (spend <= perStop) score += 4;
    else if (spend > perStop * 1.4) score -= 6;
  }

  if (prefs.vibe === 'cheap' && (v.priceLevel ?? 2) <= 1) score += 4;
  if (prefs.vibe === 'new' && !visited.has(v.id)) score += 5;
  if (visited.has(v.id)) score -= 3;

  if (usedCategories.has(v.category)) score -= 2.5;

  if (prev) {
    const walk = walkMinutesBetween(prev, v);
    if (prefs.walking === 'tight') score -= Math.max(0, walk - 6) * 1.5;
    else if (prefs.walking === 'lots') score += Math.min(walk, 15) * 0.2;
    else score -= Math.max(0, walk - 10);
  }

  return score;
}

export type RouteResult =
  | { ok: true; itinerary: PlannerItinerary; venues: Venue[] }
  | { ok: false; found: number; message: string };

export function generateRoute(
  prefs: PlannerPrefs,
  options?: {
    pool?: Venue[];
    excludeIds?: string[];
    visitedIds?: string[];
    forceCount?: number;
  }
): RouteResult {
  const pool = (options?.pool ?? QUEEN_WEST_VENUES).filter(
    (v) => !(options?.excludeIds ?? []).includes(v.id)
  );
  const visited = new Set(options?.visitedIds ?? []);
  const start = prefs.startHour ?? 17;
  const duration = prefs.durationHours ?? 3;
  const count = options?.forceCount ?? prefs.stopCount ?? 3;
  const end = start + duration;
  const stopMinutes = (duration * 60) / count;

  const selected: Venue[] = [];
  const usedCat = new Set<string>();
  let cursor = start;

  for (let i = 0; i < count; i++) {
    const candidates = pool
      .filter((v) => !selected.some((s) => s.id === v.id))
      .map((v) => ({
        v,
        s: scoreVenue(v, prefs, cursor, selected[selected.length - 1] ?? null, usedCat, visited),
      }))
      .sort((a, b) => b.s - a.s);

    const pick = candidates.find((c) => c.s > -5) ?? candidates[0];
    if (!pick || pick.s < -8) break;
    selected.push(pick.v);
    usedCat.add(pick.v.category);
    cursor += stopMinutes / 60;
  }

  if (selected.length < Math.min(2, count)) {
    return {
      ok: false,
      found: selected.length,
      message: `I couldn't find ${count} spots that fit all of those filters. I found ${selected.length || 'a couple of'} great matches — want me to loosen the budget or expand the route?`,
    };
  }

  const stops: RouteStop[] = [];
  let t = start;
  let totalWalk = 0;
  let spend = 0;

  selected.forEach((v, i) => {
    const stay = stopMinutes / 60;
    const arrive = t;
    const leave = Math.min(t + stay, end);
    const walk = i === 0 ? 0 : walkMinutesBetween(selected[i - 1], v);
    if (i > 0) {
      totalWalk += walk;
      t += walk / 60;
    }
    const arriveAdj = i === 0 ? arrive : t;
    const leaveAdj = Math.min(arriveAdj + stay, end);
    const note = hhEndsSoon(v, arriveAdj);
    const reason = whyStop(v, prefs, arriveAdj);

    stops.push({
      venueId: v.id,
      arriveLabel: formatHour(arriveAdj),
      leaveLabel: formatHour(leaveAdj),
      walkMinutesFromPrev: walk,
      reason,
      note,
    });
    spend += v.estSpend ?? 18;
    t = leaveAdj;
  });

  // Cap spend near budget by trimming if way over
  if (prefs.budgetMax && spend > prefs.budgetMax * 1.15 && selected.length > 2) {
    return generateRoute(prefs, {
      ...options,
      forceCount: selected.length - 1,
      excludeIds: options?.excludeIds,
    });
  }

  const vibeTitle =
    prefs.vibe === 'date'
      ? 'Date Night'
      : prefs.vibe === 'cheap'
        ? 'Cheap Drinks Run'
        : prefs.vibe === 'music'
          ? 'Music + Drinks'
          : prefs.vibe === 'food'
            ? 'Drinks + Snacks'
            : 'Bar Hop';

  return {
    ok: true,
    venues: selected,
    itinerary: {
      id: `night-${Date.now()}`,
      title: `Your Queen West ${vibeTitle}`,
      areaLabel: 'Queen West',
      startLabel: formatHour(start),
      endLabel: formatHour(Math.max(...stops.map((s) => parseHourLabel(s.leaveLabel)))),
      estimatedSpend: Math.round(spend),
      totalWalkMinutes: totalWalk,
      stops,
      safetyNote: 'Drinking tonight? Plan a safe way home.',
    },
  };
}

function whyStop(v: Venue, prefs: PlannerPrefs, hour: number): string {
  const bits: string[] = [];
  if (hhActiveAt(v, hour)) {
    bits.push(`${v.name.split(' ')[0]}'s happy hour covers this slot (${v.happyHourStart}–${v.happyHourEnd})`);
  }
  if (prefs.vibe === 'cocktails' && (v.vibeTags ?? []).includes('cocktails')) {
    bits.push('solid cocktail deals for what you asked');
  } else if (prefs.vibe === 'cheap' && (v.priceLevel ?? 2) <= 1) {
    bits.push('keeps the tab friendly');
  } else if (prefs.vibe === 'food' || (v.foodDeals?.length ?? 0) > 0) {
    bits.push(v.foodDeals[0] ? `snacks like ${v.foodDeals[0]}` : 'good food options');
  } else if (prefs.vibe === 'date') {
    bits.push('good energy for a first-date pace');
  } else if (prefs.vibe === 'music') {
    bits.push('music-friendly vibes nearby');
  }
  if (v.status === 'community' || v.status === 'recent') {
    bits.push('community verified');
  }
  if (!bits.length) return `Fits your route timing and stays on Queen West.`;
  return bits.slice(0, 2).join(' — ') + '.';
}

export function swapStop(
  itinerary: PlannerItinerary,
  stopIndex: number,
  prefs: PlannerPrefs,
  visitedIds: string[] = []
): { alternatives: Venue[]; message: string } {
  const currentIds = itinerary.stops.map((s) => s.venueId);
  const hour = parseHourLabel(itinerary.stops[stopIndex].arriveLabel);
  const prev =
    stopIndex > 0
      ? QUEEN_WEST_VENUES.find((v) => v.id === currentIds[stopIndex - 1]) ?? null
      : null;
  const alts = QUEEN_WEST_VENUES.filter((v) => !currentIds.includes(v.id))
    .map((v) => ({
      v,
      s: scoreVenue(v, prefs, hour, prev, new Set(), new Set(visitedIds)),
    }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .map((x) => x.v);

  return {
    alternatives: alts,
    message: alts.length
      ? `Here are ${alts.length} swaps that still fit your timing.`
      : `Hmm — not many swaps nearby for that slot.`,
  };
}

export function applySwap(
  itinerary: PlannerItinerary,
  stopIndex: number,
  newVenue: Venue,
  prefs: PlannerPrefs
): PlannerItinerary {
  const venues = itinerary.stops.map((s) =>
    QUEEN_WEST_VENUES.find((v) => v.id === s.venueId)!
  );
  venues[stopIndex] = newVenue;
  const rebuilt = generateRoute(
    { ...prefs, stopCount: venues.length },
    { pool: [...venues, ...QUEEN_WEST_VENUES], forceCount: venues.length }
  );
  // Prefer keeping exact venue order
  const start = prefs.startHour ?? parseHourLabel(itinerary.startLabel);
  const duration = prefs.durationHours ?? 3;
  const end = start + duration;
  const stay = (duration * 60) / venues.length / 60;
  let t = start;
  let walkTotal = 0;
  let spend = 0;
  const stops: RouteStop[] = venues.map((v, i) => {
    const walk = i === 0 ? 0 : walkMinutesBetween(venues[i - 1], v);
    if (i > 0) {
      walkTotal += walk;
      t += walk / 60;
    }
    const arrive = t;
    const leave = Math.min(arrive + stay, end);
    spend += v.estSpend ?? 18;
    const stop: RouteStop = {
      venueId: v.id,
      arriveLabel: formatHour(arrive),
      leaveLabel: formatHour(leave),
      walkMinutesFromPrev: walk,
      reason: whyStop(v, prefs, arrive),
      note: hhEndsSoon(v, arrive),
    };
    t = leave;
    return stop;
  });

  if (rebuilt.ok) {
    // ignore
  }

  return {
    ...itinerary,
    id: `night-${Date.now()}`,
    estimatedSpend: Math.round(spend),
    totalWalkMinutes: walkTotal,
    endLabel: formatHour(Math.max(...stops.map((s) => parseHourLabel(s.leaveLabel)))),
    stops,
  };
}

export function mutateRoute(
  itinerary: PlannerItinerary,
  prefs: PlannerPrefs,
  action:
    | 'cheaper'
    | 'cocktails'
    | 'food'
    | 'shorten'
    | 'add'
    | 'surprise'
    | 'closer'
    | 'skip-next',
  activeStopIndex = 0
): RouteResult {
  const next = { ...prefs };
  if (action === 'cheaper') {
    next.budgetMax = Math.max(25, (prefs.budgetMax ?? 50) - 15);
    next.vibe = 'cheap';
  }
  if (action === 'cocktails') next.vibe = 'cocktails';
  if (action === 'food') next.vibe = 'food';
  if (action === 'shorten') next.stopCount = Math.max(2, itinerary.stops.length - 1);
  if (action === 'add') next.stopCount = Math.min(4, itinerary.stops.length + 1);
  if (action === 'surprise') {
    next.vibe = (['music', 'atmosphere', 'new', 'late'] as const)[
      Math.floor(Math.random() * 4)
    ];
  }
  if (action === 'skip-next') {
    const exclude = [itinerary.stops[Math.min(activeStopIndex + 1, itinerary.stops.length - 1)]?.venueId].filter(
      Boolean
    ) as string[];
    return generateRoute(
      { ...next, stopCount: itinerary.stops.length },
      { excludeIds: exclude, forceCount: itinerary.stops.length }
    );
  }
  if (action === 'closer') {
    next.walking = 'tight';
  }
  return generateRoute(next, { forceCount: next.stopCount });
}

export function venueById(id: string): Venue | undefined {
  return QUEEN_WEST_VENUES.find((v) => v.id === id);
}

export function minutesUntilHhEnd(v: Venue, nowHour: number): number {
  const end = parseHourLabel(v.happyHourEnd);
  return Math.max(0, Math.round((end - nowHour) * 60));
}
