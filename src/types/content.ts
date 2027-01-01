export type InterfaceLang = 'en' | 'mr' | 'hi';

export type ContentLang = 'en' | 'mr' | 'hi';

export type DestinationId =
  | 'storyland'
  | 'perspective'
  | 'journey'
  | 'art-studio'
  | 'frame';

export type PublicationStatus = 'published' | 'draft';

export interface TranslatedBody {
  title: string;
  subtitle: string;
  description: string;
  paragraphs: string[];
  translatorNote?: string;
}

export interface Publication {
  id: string;
  slug: string;
  category: 'storyland' | 'perspective' | 'journey';
  originalLanguage: ContentLang;
  date: string;
  readingTimeMinutes: number;
  coverImage: string;
  coverAlt: string;
  status: PublicationStatus;
  featured: boolean;
  title: string;
  subtitle: string;
  description: string;
  paragraphs: string[];
  pullQuote?: string;
  location?: string;
  translations?: Partial<Record<ContentLang, TranslatedBody>>;
}

export interface ArtworkItem {
  id: string;
  slug: string;
  destination: 'art-studio' | 'frame';
  originalLanguage: ContentLang;
  date: string;
  title: string;
  caption: string;
  description: string;
  mediumOrCamera: string;
  location?: string;
  image?: string;
  aspect: 'landscape' | 'portrait' | 'square';
  studyMotif?: 'motorcycle-lamp' | 'ghat-contours';
  status: PublicationStatus;
}

export interface DestinationMeta {
  id: DestinationId;
  number: string;
  route: string;
  accentHex: string;
  coverImage: string;
  roadPosition: number; // 0 to 1000m along the continuous scenic loop
  stampKey: string;
  weather: 'rain' | 'golden' | 'mist' | 'dusk' | 'stars';
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  hillColor: string;
  roadTint: string;
  shoulderColor: string;
}

export type AppView =
  | { kind: 'home' }
  | { kind: 'destination'; destination: DestinationId }
  | { kind: 'reader'; slug: string }
  | { kind: 'about' }
  | { kind: 'basecamp' };
