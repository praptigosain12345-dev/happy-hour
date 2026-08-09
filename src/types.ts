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
  points: number;
  quests: Quest[];
  contributions: Contribution[];
  venues: Venue[];
  validatedVenueIds: string[];
  viewMode: 'list' | 'map';
}
