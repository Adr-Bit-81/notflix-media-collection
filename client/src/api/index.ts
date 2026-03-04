import { Movie, MovieFilters, MovieFormData, OmdbSearchResult } from '../types';
import * as movieService from '../services/movieService';
import * as omdbService from '../services/omdbService';

// Movies API — delegates to local IndexedDB via movieService
export const moviesApi = {
  getAll: (filters: MovieFilters = {}): Promise<Movie[]> =>
    movieService.getAllMovies(filters),

  getById: (id: number): Promise<Movie | undefined> =>
    movieService.getMovieById(id),

  create: (data: MovieFormData): Promise<Movie> =>
    movieService.createMovie(data),

  update: (id: number, data: Partial<MovieFormData>): Promise<Movie> =>
    movieService.updateMovie(id, data),

  delete: (id: number): Promise<void> =>
    movieService.deleteMovie(id),

  getGenres: (): Promise<string[]> =>
    movieService.getDistinctGenres(),

  getStats: (): Promise<{ total: number; byMedia: { mediaType: string; count: number }[]; avgRating: number | null }> =>
    movieService.getCollectionStats(),

  getRandom: (count = 2, genre?: string): Promise<Movie[]> =>
    movieService.getRandomMovies(count, genre),
};

// OMDB Search API — calls OMDB directly from the browser
export const searchApi = {
  search: (query: string, page = 1): Promise<{ results: OmdbSearchResult[]; totalResults: number }> =>
    omdbService.searchMovies(query, page),

  getDetails: (imdbId: string): Promise<Partial<MovieFormData>> =>
    omdbService.getMovieDetails(imdbId),
};

// Settings API — uses localStorage for API key, local services for import/export
export const settingsApi = {
  getApiKey: async (): Promise<{ key: string; hasKey: boolean }> => {
    const masked = omdbService.getMaskedApiKey();
    return { key: masked, hasKey: omdbService.hasApiKey() };
  },

  updateApiKey: async (key: string): Promise<{ message: string }> => {
    omdbService.saveApiKey(key);
    return { message: 'API key updated successfully' };
  },

  exportMovies: async (): Promise<void> => {
    const movies = await movieService.exportAllMovies();
    const json = JSON.stringify(movies, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'notflix-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  },

  importMovies: (data: any): Promise<{ imported: number; skipped: number; errors: string[] }> =>
    movieService.importMovies(Array.isArray(data) ? data : data.movies || []),
};
