import React, { useState } from 'react';
import { searchApi } from '../api';
import { OmdbSearchResult, MovieFormData } from '../types';

interface Props {
  onSelect: (movieData: Partial<MovieFormData>) => void;
}

export default function OmdbSearch({ onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<OmdbSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const data = await searchApi.search(query);
      setResults(data.results);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = async (result: OmdbSearchResult) => {
    setLoadingId(result.imdbID);
    try {
      const details = await searchApi.getDetails(result.imdbID);
      onSelect(details);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="search-section">
      <h3>🔍 Search OMDB</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
        Search the Open Movie Database to auto-fill movie details.
      </p>
      <form className="search-input-row" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search for a movie..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <div className="error-msg" style={{ marginTop: '0.75rem' }}>{error}</div>}

      {results.length > 0 && (
        <div className="search-results">
          {results.slice(0, 12).map(r => (
            <div
              key={r.imdbID}
              className="search-result-card"
              onClick={() => handleSelect(r)}
              style={{ opacity: loadingId === r.imdbID ? 0.5 : 1 }}
            >
              {r.Poster && r.Poster !== 'N/A' ? (
                <img
                  src={r.Poster}
                  alt={r.Title}
                />
              ) : (
                <div style={{ width: 60, height: 90, background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4, flexShrink: 0 }}>
                  🎬
                </div>
              )}
              <div className="sr-info">
                <div className="sr-title">{r.Title}</div>
                <div className="sr-meta">
                  {r.Year || 'Unknown year'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
