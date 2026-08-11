export type GTAArea =
  | 'Toronto'
  | 'Downtown Toronto'
  | 'North York'
  | 'Scarborough'
  | 'Etobicoke'
  | 'Mississauga'
  | 'Brampton'
  | 'Vaughan'
  | 'Markham'
  | 'Richmond Hill'
  | 'Oakville'
  | 'Burlington'
  | 'Pickering'
  | 'Ajax'
  | 'Whitby'
  | 'Whole GTA';

export type ValidationStatus = 'unverified' | 'community' | 'recent';

export type VenueCategory =
  | 'Bar'
  | 'Restaurant'
  | 'Pub'
  | 'Wine Bar'
  | 'Cocktail Bar'
  | 'Cafe'
  | 'Pizza'
  | 'Brewery';

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  date: string;
  photos?: string[];
  helpful: number;
}

export interface Venue {
  id: string;
  name: string;
  category: VenueCategory;
  address: string;
  area: GTAArea;
  lat: number;
  lng: number;
  distance: string;
  happyHourDays: string;
  happyHourStart: string;
  happyHourEnd: string;
  foodDeals: string[];
  drinkDeals: string[];
  photos: string[];
  rating: number;
  reviewCount: number;
  reviews: Review[];
  validationCount: number;
  lastValidated: string;
  status: ValidationStatus;
  /** 1 = cheap … 4 = splurge */
  priceLevel?: 1 | 2 | 3 | 4;
  neighbourhood?: string;
  vibeTags?: string[];
  /** Estimated spend per person during a stop */
  estSpend?: number;
}

export interface SavedNight {
  id: string;
  title: string;
  areaLabel: string;
  startLabel: string;
  endLabel: string;
  stopCount: number;
  estimatedSpend: number;
  savedAt: string;
  itinerary: PlannerItinerary;
}

export interface PlannerPrefs {
  startHour: number | null; // 16 = 4 PM
  durationHours: number | null;
  budgetMax: number | null;
  vibe: 'cheap' | 'cocktails' | 'food' | 'atmosphere' | 'new' | 'date' | 'music' | 'late' | null;
  walking: 'tight' | 'some' | 'lots' | null;
  neighbourhood: string;
  stopCount: number;
  intent: string;
}

export interface RouteStop {
  venueId: string;
  arriveLabel: string;
  leaveLabel: string;
  walkMinutesFromPrev: number;
  reason: string;
  note?: string;
}

export interface PlannerItinerary {
  id: string;
  title: string;
  areaLabel: string;
  startLabel: string;
  endLabel: string;
  estimatedSpend: number;
  totalWalkMinutes: number;
  stops: RouteStop[];
  safetyNote: string;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  reward: number;
  completed: boolean;
}

export interface Contribution {
  id: string;
  type: string;
  label: string;
  points: number;
  date: string;
}

export interface AppState {
  selectedArea: GTAArea | null;
  hasGtaAccess: boolean;
  /** ISO timestamp when pay-per-use access expires; null if never purchased */
  accessExpiresAt: string | null;
  points: number;
  quests: Quest[];
  contributions: Contribution[];
  venues: Venue[];
  validatedVenueIds: string[];
  viewMode: 'list' | 'map';
  savedNights: SavedNight[];
  visitedVenueIds: string[];
}
