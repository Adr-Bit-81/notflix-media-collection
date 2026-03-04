import React, { useState } from 'react';
import { Movie } from '../types';
import { moviesApi } from '../api';
import { getPosterUrl, formatMediaType } from '../utils';

interface Props {
  genres: string[];
  onMovieClick: (movie: Movie) => void;
}

export default function DiceRoller({ genres, onMovieClick }: Props) {
  const [selectedGenre, setSelectedGenre] = useState('');
  const [results, setResults] = useState<Movie[]>([]);
  const [rolling, setRolling] = useState(false);
  const [error, setError] = useState('');
  const [hasRolled, setHasRolled] = useState(false);

  const roll = async () => {
    setRolling(true);
    setError('');
    try {
      const movies = await moviesApi.getRandom(2, selectedGenre || undefined);
      if (movies.length === 0) {
        setError('No movies found for the selected genre.');
        setResults([]);
      } else {
        setResults(movies);
      }
      setHasRolled(true);
    } catch {
      setError('Failed to roll the dice. Try again!');
    } finally {
      setRolling(false);
    }
  };

  return (
    <div className="dice-roller">
      <div className="dice-header">
        <h2>🎲 Roll the Dice</h2>
        <p className="dice-subtitle">Can't decide what to watch? Let fate choose for you!</p>
      </div>

      <div className="dice-controls">
        <label className="dice-label">
          Genre
          <select
            className="dice-select"
            value={selectedGenre}
            onChange={e => setSelectedGenre(e.target.value)}
          >
            <option value="">All Genres</option>
            {genres.map(g => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </label>

        <button
          className={`btn btn-primary dice-btn ${rolling ? 'rolling' : ''}`}
          onClick={roll}
          disabled={rolling}
        >
          {rolling ? '🎲 Rolling...' : '🎲 Roll!'}
        </button>
      </div>

      {error && <div className="error-msg">{error}</div>}

      {hasRolled && results.length > 0 && (
        <div className="dice-results">
          {results.map((movie, i) => (
            <div key={movie.id} className="dice-card" onClick={() => onMovieClick(movie)}>
              <div className="dice-card-number">#{i + 1}</div>
              {getPosterUrl(movie.posterUrl) ? (
                <img className="dice-poster" src={getPosterUrl(movie.posterUrl)!} alt={movie.title} />
              ) : (
                <div className="dice-no-poster">🎬</div>
              )}
              <div className="dice-card-info">
                <div className="dice-card-title">{movie.title}</div>
                <div className="dice-card-meta">
                  <span className={`media-badge ${movie.mediaType === '4k_bluray' ? '_4k_bluray' : movie.mediaType}`}>
                    {formatMediaType(movie.mediaType)}
                  </span>
                  {movie.releaseYear && <span>{movie.releaseYear}</span>}
                  {movie.rating && <span className="rating-badge">★{movie.rating}</span>}
                  {movie.imdbRating && <span className="imdb-badge">IMDb {movie.imdbRating.toFixed(1)}</span>}
                </div>
                {movie.director && <div className="dice-card-director">🎬 {movie.director}</div>}
                {movie.overview && (
                  <div className="dice-card-overview">
                    {movie.overview.length > 150 ? movie.overview.slice(0, 150) + '...' : movie.overview}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {hasRolled && results.length === 1 && (
        <p className="dice-note">Only 1 movie matched — add more to your collection!</p>
      )}
    </div>
  );
}
