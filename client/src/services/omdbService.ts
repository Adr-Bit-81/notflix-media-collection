import { OmdbSearchResult, MovieFormData } from '../types';

const OMDB_BASE_URL = 'https://www.omdbapi.com';

function getApiKey(): string {
  const key = localStorage.getItem('omdb_api_key');
  if (!key) {
    throw new Error('OMDB API key not set. Go to Settings to add your key.');
  }
  return key;
}

export function hasApiKey(): boolean {
  return !!localStorage.getItem('omdb_api_key');
}

export function getMaskedApiKey(): string {
  const key = localStorage.getItem('omdb_api_key') || '';
  if (key.length > 6) {
    return key.slice(0, 4) + '*'.repeat(key.length - 6) + key.slice(-2);
  }
  return key ? '****' : '';
}

export function saveApiKey(key: string): void {
  localStorage.setItem('omdb_api_key', key);
}

export async function searchMovies(query: string, page = 1): Promise<{ results: OmdbSearchResult[]; totalResults: number }> {
  const apiKey = getApiKey();
  const url = `${OMDB_BASE_URL}/?apikey=${apiKey}&s=${encodeURIComponent(query)}&type=movie&page=${page}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`OMDB search failed: ${response.statusText}`);
  }

  const data = await response.json();
  if (data.Response === 'False') {
    return { results: [], totalResults: 0 };
  }
  return {
    results: data.Search || [],
    totalResults: parseInt(data.totalResults) || 0,
  };
}

export async function getMovieDetails(imdbId: string): Promise<Partial<MovieFormData>> {
  const apiKey = getApiKey();
  const url = `${OMDB_BASE_URL}/?apikey=${apiKey}&i=${encodeURIComponent(imdbId)}&plot=full`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`OMDB fetch failed: ${response.statusText}`);
  }

  const detail = await response.json();
  if (detail.Response === 'False') {
    throw new Error(detail.Error || 'Movie not found');
  }

  // Parse runtime: "115 min" → 115
  const runtimeMatch = detail.Runtime?.match(/(\d+)/);
  const runtime = runtimeMatch ? parseInt(runtimeMatch[1]) : null;

  // Parse year
  const yearMatch = detail.Year?.match(/(\d{4})/);
  const releaseYear = yearMatch ? parseInt(yearMatch[1]) : null;

  // Parse genres from comma-separated string
  const genres = detail.Genre ? detail.Genre.split(',').map((g: string) => g.trim()).filter(Boolean) : [];

  // Parse cast from comma-separated string
  const cast = detail.Actors ? detail.Actors.split(',').map((a: string) => a.trim()).filter(Boolean) : [];

  // Parse IMDb rating
  const imdbRating = detail.imdbRating && detail.imdbRating !== 'N/A' ? parseFloat(detail.imdbRating) : null;

  // Poster URL
  const posterUrl = detail.Poster && detail.Poster !== 'N/A' ? detail.Poster : null;

  return {
    imdbId: detail.imdbID,
    title: detail.Title,
    originalTitle: detail.Title,
    overview: detail.Plot && detail.Plot !== 'N/A' ? detail.Plot : null,
    releaseDate: detail.Released && detail.Released !== 'N/A' ? detail.Released : null,
    releaseYear,
    genres: JSON.stringify(genres),
    imdbRating,
    posterUrl,
    runtime,
    director: detail.Director && detail.Director !== 'N/A' ? detail.Director : null,
    cast: JSON.stringify(cast),
  };
}
