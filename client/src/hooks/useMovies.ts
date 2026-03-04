import { useState, useEffect, useCallback } from 'react';
import { Movie, MovieFilters } from '../types';
import { moviesApi } from '../api';

export function useMovies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<MovieFilters>({});

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await moviesApi.getAll(filters);
      setMovies(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  const addMovie = async (movie: Parameters<typeof moviesApi.create>[0]) => {
    const created = await moviesApi.create(movie);
    await fetchMovies();
    return created;
  };

  const updateMovie = async (id: number, data: Parameters<typeof moviesApi.update>[1]) => {
    const updated = await moviesApi.update(id, data);
    await fetchMovies();
    return updated;
  };

  const removeMovie = async (id: number) => {
    await moviesApi.delete(id);
    await fetchMovies();
  };

  return {
    movies, loading, error,
    filters, setFilters,
    addMovie, updateMovie, removeMovie,
    refresh: fetchMovies,
  };
}
