import { db, MovieRecord } from '../db';
import { Movie, MovieFilters, MovieFormData } from '../types';

function toMovie(record: MovieRecord): Movie {
  return {
    id: record.id!,
    imdbId: record.imdbId,
    title: record.title,
    originalTitle: record.originalTitle,
    overview: record.overview,
    releaseDate: record.releaseDate,
    releaseYear: record.releaseYear,
    genres: record.genres,
    mediaType: record.mediaType,
    rating: record.rating,
    imdbRating: record.imdbRating,
    posterUrl: record.posterUrl,
    runtime: record.runtime,
    director: record.director,
    cast: record.cast,
    notes: record.notes,
    lastViewed: record.lastViewed,
    location: record.location,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

function matchesSearch(movie: MovieRecord, term: string): boolean {
  const lower = term.toLowerCase();
  return (
    movie.title.toLowerCase().includes(lower) ||
    (movie.director?.toLowerCase().includes(lower) ?? false) ||
    (movie.cast?.toLowerCase().includes(lower) ?? false)
  );
}

function matchesFilters(movie: MovieRecord, filters: MovieFilters): boolean {
  if (filters.search && !matchesSearch(movie, filters.search)) return false;
  if (filters.mediaType && movie.mediaType !== filters.mediaType) return false;
  if (filters.genre && !movie.genres.includes(filters.genre)) return false;
  if (filters.minRating !== undefined && (movie.rating === null || movie.rating < filters.minRating)) return false;
  if (filters.maxRating !== undefined && (movie.rating === null || movie.rating > filters.maxRating)) return false;
  if (filters.releaseYearFrom !== undefined && (movie.releaseYear === null || movie.releaseYear < filters.releaseYearFrom)) return false;
  if (filters.releaseYearTo !== undefined && (movie.releaseYear === null || movie.releaseYear > filters.releaseYearTo)) return false;
  return true;
}

function getSortValue(movie: MovieRecord, sortBy: string): any {
  switch (sortBy) {
    case 'title': return movie.title.toLowerCase();
    case 'releaseYear': return movie.releaseYear ?? 0;
    case 'rating': return movie.rating ?? 0;
    case 'imdbRating': return movie.imdbRating ?? 0;
    case 'createdAt': return movie.createdAt;
    case 'mediaType': return movie.mediaType;
    case 'lastViewed': return movie.lastViewed ?? '';
    default: return movie.title.toLowerCase();
  }
}

export async function getAllMovies(filters: MovieFilters = {}): Promise<Movie[]> {
  const allRecords = await db.movies.toArray();
  let filtered = allRecords.filter(m => matchesFilters(m, filters));

  const sortBy = filters.sortBy || 'title';
  const sortDir = filters.sortDir || 'asc';
  const ascending = sortDir === 'asc';

  filtered.sort((a, b) => {
    const va = getSortValue(a, sortBy);
    const vb = getSortValue(b, sortBy);
    if (va < vb) return ascending ? -1 : 1;
    if (va > vb) return ascending ? 1 : -1;
    return 0;
  });

  return filtered.map(toMovie);
}

export async function getMovieById(id: number): Promise<Movie | undefined> {
  const record = await db.movies.get(id);
  return record ? toMovie(record) : undefined;
}

export async function createMovie(data: MovieFormData): Promise<Movie> {
  const now = new Date().toISOString();
  const record: MovieRecord = {
    ...data,
    createdAt: now,
    updatedAt: now,
  };
  const id = await db.movies.add(record);
  return toMovie({ ...record, id: id as number });
}

export async function updateMovie(id: number, data: Partial<MovieFormData>): Promise<Movie> {
  const now = new Date().toISOString();
  await db.movies.update(id, { ...data, updatedAt: now });
  const updated = await db.movies.get(id);
  return toMovie(updated!);
}

export async function deleteMovie(id: number): Promise<void> {
  await db.movies.delete(id);
}

export async function getDistinctGenres(): Promise<string[]> {
  const allRecords = await db.movies.toArray();
  const genreSet = new Set<string>();
  for (const record of allRecords) {
    try {
      const parsed = JSON.parse(record.genres);
      if (Array.isArray(parsed)) {
        parsed.forEach((g: string) => genreSet.add(g));
      }
    } catch { /* ignore */ }
  }
  return Array.from(genreSet).sort();
}

export async function getCollectionStats(): Promise<{
  total: number;
  byMedia: { mediaType: string; count: number }[];
  avgRating: number | null;
}> {
  const allRecords = await db.movies.toArray();
  const total = allRecords.length;

  const mediaMap = new Map<string, number>();
  let ratingSum = 0;
  let ratingCount = 0;

  for (const m of allRecords) {
    mediaMap.set(m.mediaType, (mediaMap.get(m.mediaType) || 0) + 1);
    if (m.rating !== null) {
      ratingSum += m.rating;
      ratingCount++;
    }
  }

  const byMedia = Array.from(mediaMap.entries()).map(([mediaType, count]) => ({ mediaType, count }));
  const avgRating = ratingCount > 0 ? Math.round((ratingSum / ratingCount) * 10) / 10 : null;

  return { total, byMedia, avgRating };
}

export async function getRandomMovies(count: number, genre?: string): Promise<Movie[]> {
  let allRecords = await db.movies.toArray();

  if (genre) {
    allRecords = allRecords.filter(m => m.genres.includes(genre));
  }

  // Shuffle using Fisher-Yates
  for (let i = allRecords.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allRecords[i], allRecords[j]] = [allRecords[j], allRecords[i]];
  }

  return allRecords.slice(0, count).map(toMovie);
}

export async function exportAllMovies(): Promise<Movie[]> {
  const allRecords = await db.movies.toArray();
  return allRecords.map(toMovie);
}

export async function importMovies(movies: any[]): Promise<{ imported: number; skipped: number; errors: string[] }> {
  const errors: string[] = [];
  let imported = 0;
  let skipped = 0;

  for (let i = 0; i < movies.length; i++) {
    const m = movies[i];
    if (!m.title || !m.mediaType) {
      errors.push(`Row ${i + 1}: missing required field (title or mediaType)`);
      skipped++;
      continue;
    }

    try {
      const now = new Date().toISOString();

      // Check if movie with same imdbId exists (for upsert)
      if (m.imdbId) {
        const existing = await db.movies.where('imdbId').equals(m.imdbId).first();
        if (existing) {
          await db.movies.update(existing.id!, {
            title: m.title,
            originalTitle: m.originalTitle ?? null,
            overview: m.overview ?? null,
            releaseDate: m.releaseDate ?? null,
            releaseYear: m.releaseYear ?? null,
            genres: m.genres ?? '[]',
            mediaType: m.mediaType,
            rating: m.rating ?? null,
            imdbRating: m.imdbRating ?? null,
            posterUrl: m.posterUrl ?? null,
            runtime: m.runtime ?? null,
            director: m.director ?? null,
            cast: m.cast ?? null,
            notes: m.notes ?? null,
            lastViewed: m.lastViewed ?? null,
            location: m.location ?? null,
            updatedAt: now,
          });
          imported++;
          continue;
        }
      }

      await db.movies.add({
        imdbId: m.imdbId ?? null,
        title: m.title,
        originalTitle: m.originalTitle ?? null,
        overview: m.overview ?? null,
        releaseDate: m.releaseDate ?? null,
        releaseYear: m.releaseYear ?? null,
        genres: m.genres ?? '[]',
        mediaType: m.mediaType,
        rating: m.rating ?? null,
        imdbRating: m.imdbRating ?? null,
        posterUrl: m.posterUrl ?? null,
        runtime: m.runtime ?? null,
        director: m.director ?? null,
        cast: m.cast ?? null,
        notes: m.notes ?? null,
        lastViewed: m.lastViewed ?? null,
        location: m.location ?? null,
        createdAt: m.createdAt ?? now,
        updatedAt: now,
      });
      imported++;
    } catch (err: any) {
      errors.push(`Row ${i + 1} ("${m.title}"): ${err.message}`);
      skipped++;
    }
  }

  return { imported, skipped, errors };
}
