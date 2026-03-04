export interface Movie {
  id: number;
  imdbId: string | null;
  title: string;
  originalTitle: string | null;
  overview: string | null;
  releaseDate: string | null;
  releaseYear: number | null;
  genres: string;
  mediaType: 'dvd' | 'bluray' | '4k_bluray' | 'digital';
  rating: number | null;
  imdbRating: number | null;
  posterUrl: string | null;
  runtime: number | null;
  director: string | null;
  cast: string | null;
  notes: string | null;
  lastViewed: string | null;
  location: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MovieFilters {
  search?: string;
  mediaType?: string;
  genre?: string;
  minRating?: number;
  maxRating?: number;
  releaseYearFrom?: number;
  releaseYearTo?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export interface OmdbSearchResult {
  imdbID: string;
  Title: string;
  Year: string;
  Type: string;
  Poster: string;
}

export interface MovieFormData {
  imdbId: string | null;
  title: string;
  originalTitle: string | null;
  overview: string | null;
  releaseDate: string | null;
  releaseYear: number | null;
  genres: string;
  mediaType: 'dvd' | 'bluray' | '4k_bluray' | 'digital';
  rating: number | null;
  imdbRating: number | null;
  posterUrl: string | null;
  runtime: number | null;
  director: string | null;
  cast: string | null;
  notes: string | null;
  lastViewed: string | null;
  location: string | null;
}

export type View = 'collection' | 'add' | 'detail' | 'dice' | 'settings';
