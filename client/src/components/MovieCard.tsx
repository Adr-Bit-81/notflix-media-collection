import React from 'react';
import { Movie } from '../types';
import { getPosterUrl, formatMediaType } from '../utils';

interface Props {
  movie: Movie;
  onClick: (movie: Movie) => void;
}

export default function MovieCard({ movie, onClick }: Props) {
  const posterUrl = getPosterUrl(movie.posterUrl);

  return (
    <div className="movie-card" onClick={() => onClick(movie)}>
      {posterUrl ? (
        <img className="poster" src={posterUrl} alt={movie.title} loading="lazy" />
      ) : (
        <div className="no-poster">🎬</div>
      )}
      <div className="card-info">
        <div className="card-title" title={movie.title}>{movie.title}</div>
        <div className="card-meta">
          <span className={`media-badge ${movie.mediaType === '4k_bluray' ? '_4k_bluray' : movie.mediaType}`}>
            {formatMediaType(movie.mediaType)}
          </span>
          <span>
            {movie.releaseYear || ''}
            {movie.rating ? <span className="rating-badge"> ★{movie.rating}</span> : ''}
          </span>
        </div>
        {movie.imdbRating && (
          <div className="card-imdb">IMDb {movie.imdbRating.toFixed(1)}</div>
        )}
      </div>
    </div>
  );
}
