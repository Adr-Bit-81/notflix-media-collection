import Dexie, { type Table } from 'dexie';

export interface MovieRecord {
  id?: number;
  imdbId: string | null;
  title: string;
  originalTitle: string | null;
  overview: string | null;
  releaseDate: string | null;
  releaseYear: number | null;
  genres: string; // JSON array as string
  mediaType: 'dvd' | 'bluray' | '4k_bluray' | 'digital';
  rating: number | null;
  imdbRating: number | null;
  posterUrl: string | null;
  runtime: number | null;
  director: string | null;
  cast: string | null; // JSON array as string
  notes: string | null;
  lastViewed: string | null;
  location: string | null;
  createdAt: string;
  updatedAt: string;
}

class NotFlixDB extends Dexie {
  movies!: Table<MovieRecord, number>;

  constructor() {
    super('NotFlixDB');
    this.version(1).stores({
      // Only indexed/searchable fields go here; all other fields are stored automatically
      movies: '++id, imdbId, title, mediaType, releaseYear, rating',
    });
  }
}

export const db = new NotFlixDB();
