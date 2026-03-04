import React from 'react';
import { MovieFilters } from '../types';

interface Props {
  filters: MovieFilters;
  onChange: (filters: MovieFilters) => void;
  genres: string[];
}

export default function FilterBar({ filters, onChange, genres }: Props) {
  const update = (patch: Partial<MovieFilters>) => {
    onChange({ ...filters, ...patch });
  };

  return (
    <div className="filter-bar">
      <div className="filter-group" style={{ flex: 2 }}>
        <label>Search</label>
        <input
          type="text"
          placeholder="Title, director, cast..."
          value={filters.search || ''}
          onChange={e => update({ search: e.target.value })}
        />
      </div>

      <div className="filter-group">
        <label>Media Type</label>
        <select
          value={filters.mediaType || ''}
          onChange={e => update({ mediaType: e.target.value || undefined })}
        >
          <option value="">All</option>
          <option value="dvd">DVD</option>
          <option value="bluray">Blu-ray</option>
          <option value="4k_bluray">4K Blu-ray</option>
          <option value="digital">Digital</option>
        </select>
      </div>

      <div className="filter-group">
        <label>Genre</label>
        <select
          value={filters.genre || ''}
          onChange={e => update({ genre: e.target.value || undefined })}
        >
          <option value="">All</option>
          {genres.map(g => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label>Min Rating</label>
        <select
          value={filters.minRating ?? ''}
          onChange={e => update({ minRating: e.target.value ? Number(e.target.value) : undefined })}
        >
          <option value="">Any</option>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
            <option key={n} value={n}>{n}+</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label>Sort By</label>
        <select
          value={filters.sortBy || 'title'}
          onChange={e => update({ sortBy: e.target.value })}
        >
          <option value="title">Title</option>
          <option value="releaseYear">Year</option>
          <option value="rating">My Rating</option>
          <option value="imdbRating">IMDb Rating</option>
          <option value="createdAt">Date Added</option>
          <option value="lastViewed">Last Viewed</option>
        </select>
      </div>

      <div className="filter-group">
        <label>Order</label>
        <select
          value={filters.sortDir || 'asc'}
          onChange={e => update({ sortDir: e.target.value as 'asc' | 'desc' })}
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>
    </div>
  );
}
