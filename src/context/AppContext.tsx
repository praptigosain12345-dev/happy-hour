import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { INITIAL_QUESTS, INITIAL_VENUES, POINTS } from '../data/mockData';
import type {
  AppState,
  Contribution,
  GTAArea,
  Quest,
  Review,
  Venue,
} from '../types';

interface AppContextValue extends AppState {
  setArea: (area: GTAArea) => void;
  unlockGtaAccess: () => void;
  setViewMode: (mode: 'list' | 'map') => void;
  addPoints: (amount: number, label: string, type: string) => void;
  validateVenue: (venueId: string, accurate: boolean) => void;
  updateVenue: (venueId: string, updates: Partial<Venue>) => void;
  addVenue: (venue: Omit<Venue, 'id' | 'reviews' | 'reviewCount' | 'rating' | 'validationCount' | 'lastValidated' | 'status' | 'distance'> & { photos?: string[] }) => string;
  addReview: (venueId: string, review: Omit<Review, 'id' | 'helpful' | 'date'>) => void;
  updateQuestProgress: (questId: string, increment?: number) => void;
  markHelpful: (venueId: string, reviewId: string) => void;
  resetOnboarding: () => void;
}

const STORAGE_KEY = 'happy-hour-state-v1';

const defaultState: AppState = {
  selectedArea: null,
  hasGtaAccess: false,
  points: 12,
  quests: INITIAL_QUESTS,
  contributions: [
    {
      id: 'c0',
      type: 'welcome',
      label: 'Welcome bonus',
      points: 12,
      date: 'Just now',
    },
  ],
  venues: INITIAL_VENUES,
  validatedVenueIds: [],
  viewMode: 'list',
};

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...defaultState,
      ...parsed,
      venues: parsed.venues?.length ? parsed.venues : INITIAL_VENUES,
      quests: parsed.quests?.length ? parsed.quests : INITIAL_QUESTS,
    };
  } catch {
    return defaultState;
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const setArea = useCallback((area: GTAArea) => {
    setState((s) => ({
      ...s,
      selectedArea: area,
      hasGtaAccess: area === 'Whole GTA' ? s.hasGtaAccess : s.hasGtaAccess,
    }));
  }, []);

  const unlockGtaAccess = useCallback(() => {
    setState((s) => ({
      ...s,
      hasGtaAccess: true,
      selectedArea: 'Whole GTA',
    }));
  }, []);

  const setViewMode = useCallback((mode: 'list' | 'map') => {
    setState((s) => ({ ...s, viewMode: mode }));
  }, []);

  const addPoints = useCallback((amount: number, label: string, type: string) => {
    const contribution: Contribution = {
      id: `c-${Date.now()}`,
      type,
      label,
      points: amount,
      date: 'Just now',
    };
    setState((s) => ({
      ...s,
      points: s.points + amount,
      contributions: [contribution, ...s.contributions],
    }));
  }, []);

  const validateVenue = useCallback((venueId: string, accurate: boolean) => {
    setState((s) => {
      if (s.validatedVenueIds.includes(venueId)) return s;
      const venues = s.venues.map((v) => {
        if (v.id !== venueId) return v;
        if (!accurate) {
          return { ...v, status: 'unverified' as const };
        }
        return {
          ...v,
          validationCount: v.validationCount + 1,
          lastValidated: 'Just now',
          status: 'recent' as const,
        };
      });
      const contribution: Contribution = {
        id: `c-${Date.now()}`,
        type: 'validate',
        label: accurate
          ? `Validated ${s.venues.find((v) => v.id === venueId)?.name ?? 'venue'}`
          : `Flagged ${s.venues.find((v) => v.id === venueId)?.name ?? 'venue'}`,
        points: accurate ? POINTS.validate : 1,
        date: 'Just now',
      };
      let quests = s.quests;
      const extra: Contribution[] = [];
      let bonus = 0;
      if (accurate) {
        quests = bumpQuest(s.quests, 'q2');
        const done = questJustCompleted(s.quests, quests, 'q2');
        if (done) {
          bonus += done.reward;
          extra.push({
            id: `c-quest-${Date.now()}`,
            type: 'quest',
            label: `Completed: ${done.title}`,
            points: done.reward,
            date: 'Just now',
          });
        }
      }
      return {
        ...s,
        venues,
        points: s.points + contribution.points + bonus,
        contributions: [...extra, contribution, ...s.contributions],
        validatedVenueIds: [...s.validatedVenueIds, venueId],
        quests,
      };
    });
  }, []);

  const updateVenue = useCallback((venueId: string, updates: Partial<Venue>) => {
    setState((s) => ({
      ...s,
      venues: s.venues.map((v) => (v.id === venueId ? { ...v, ...updates } : v)),
    }));
  }, []);

  const addVenue = useCallback(
    (
      venue: Omit<
        Venue,
        | 'id'
        | 'reviews'
        | 'reviewCount'
        | 'rating'
        | 'validationCount'
        | 'lastValidated'
        | 'status'
        | 'distance'
      > & { photos?: string[] }
    ) => {
      const id = `v-${Date.now()}`;
      const newVenue: Venue = {
        ...venue,
        id,
        photos: venue.photos?.length
          ? venue.photos
          : [
              'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&q=80',
            ],
        rating: 0,
        reviewCount: 0,
        reviews: [],
        validationCount: 0,
        lastValidated: 'Never',
        status: 'unverified',
        distance: 'Nearby',
      };
      const photoBonus = (venue.photos?.length ?? 0) > 0 ? POINTS.addPhotos : 0;
      const total = POINTS.addVenue + photoBonus;
      setState((s) => {
        const quests = bumpQuest(s.quests, 'q3');
        const done = questJustCompleted(s.quests, quests, 'q3');
        const extras: Contribution[] = [
          {
            id: `c-${Date.now()}`,
            type: 'add',
            label: `Added ${venue.name}`,
            points: total,
            date: 'Just now',
          },
        ];
        let bonus = 0;
        if (done) {
          bonus = done.reward;
          extras.unshift({
            id: `c-quest-${Date.now()}`,
            type: 'quest',
            label: `Completed: ${done.title}`,
            points: done.reward,
            date: 'Just now',
          });
        }
        return {
          ...s,
          venues: [newVenue, ...s.venues],
          points: s.points + total + bonus,
          contributions: [...extras, ...s.contributions],
          quests,
        };
      });
      return id;
    },
    []
  );

  const addReview = useCallback(
    (venueId: string, review: Omit<Review, 'id' | 'helpful' | 'date'>) => {
      setState((s) => {
        const venues = s.venues.map((v) => {
          if (v.id !== venueId) return v;
          const newReview: Review = {
            ...review,
            id: `r-${Date.now()}`,
            helpful: 0,
            date: 'Just now',
          };
          const reviews = [newReview, ...v.reviews];
          const rating =
            reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
          return {
            ...v,
            reviews,
            reviewCount: reviews.length,
            rating: Math.round(rating * 10) / 10,
          };
        });
        const venue = s.venues.find((v) => v.id === venueId);
        const isPizza = venue?.category === 'Pizza';
        let quests = s.quests;
        const extras: Contribution[] = [];
        let bonus = 0;
        if (isPizza) {
          quests = bumpQuest(s.quests, 'q1');
          const done = questJustCompleted(s.quests, quests, 'q1');
          if (done) {
            bonus += done.reward;
            extras.push({
              id: `c-quest-${Date.now()}`,
              type: 'quest',
              label: `Completed: ${done.title}`,
              points: done.reward,
              date: 'Just now',
            });
          }
        }
        const contribution: Contribution = {
          id: `c-${Date.now()}`,
          type: 'review',
          label: `Reviewed ${venue?.name ?? 'venue'}`,
          points: 2,
          date: 'Just now',
        };
        return {
          ...s,
          venues,
          quests,
          points: s.points + 2 + bonus,
          contributions: [...extras, contribution, ...s.contributions],
        };
      });
    },
    []
  );

  const updateQuestProgress = useCallback((questId: string, increment = 1) => {
    setState((s) => ({
      ...s,
      quests: bumpQuest(s.quests, questId, increment),
    }));
  }, []);

  const markHelpful = useCallback((venueId: string, reviewId: string) => {
    setState((s) => ({
      ...s,
      venues: s.venues.map((v) => {
        if (v.id !== venueId) return v;
        return {
          ...v,
          reviews: v.reviews.map((r) =>
            r.id === reviewId ? { ...r, helpful: r.helpful + 1 } : r
          ),
        };
      }),
    }));
  }, []);

  const resetOnboarding = useCallback(() => {
    setState((s) => ({
      ...s,
      selectedArea: null,
      hasGtaAccess: false,
    }));
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      setArea,
      unlockGtaAccess,
      setViewMode,
      addPoints,
      validateVenue,
      updateVenue,
      addVenue,
      addReview,
      updateQuestProgress,
      markHelpful,
      resetOnboarding,
    }),
    [
      state,
      setArea,
      unlockGtaAccess,
      setViewMode,
      addPoints,
      validateVenue,
      updateVenue,
      addVenue,
      addReview,
      updateQuestProgress,
      markHelpful,
      resetOnboarding,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

function bumpQuest(quests: Quest[], questId: string, increment = 1): Quest[] {
  return quests.map((q) => {
    if (q.id !== questId || q.completed) return q;
    const progress = Math.min(q.target, q.progress + increment);
    const completed = progress >= q.target;
    return {
      ...q,
      progress,
      completed,
    };
  });
}

function questJustCompleted(
  before: Quest[],
  after: Quest[],
  questId: string
): Quest | undefined {
  const prev = before.find((q) => q.id === questId);
  const next = after.find((q) => q.id === questId);
  if (prev && next && !prev.completed && next.completed) return next;
  return undefined;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export function filterVenuesByArea(venues: Venue[], area: GTAArea | null): Venue[] {
  if (!area || area === 'Whole GTA') return venues;
  if (area === 'Toronto') {
    return venues.filter(
      (v) => v.area === 'Toronto' || v.area === 'Downtown Toronto'
    );
  }
  return venues.filter((v) => v.area === area);
}
