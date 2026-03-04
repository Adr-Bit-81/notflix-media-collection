import React from 'react';
import { Movie } from '../types';
import { getPosterUrl, parseGenres, parseCast, formatMediaType, formatRuntime } from '../utils';

interface Props {
  movie: Movie;
  onBack: () => void;
  onEdit: (movie: Movie) => void;
  onDelete: (id: number) => void;
}

export default function MovieDetail({ movie, onBack, onEdit, onDelete }: Props) {
  const posterUrl = getPosterUrl(movie.posterUrl);
  const genres = parseGenres(movie.genres);
  const cast = parseCast(movie.cast);

  const handleDelete = () => {
    if (window.confirm(`Delete "${movie.title}" from your collection?`)) {
      onDelete(movie.id);
    }
  };

  return (
    <div>
      <button className="back-link" onClick={onBack}>← Back to collection</button>
      <div className="detail-view">
        <div className="detail-poster">
          {posterUrl ? (
            <img src={posterUrl} alt={movie.title} />
          ) : (
            <div className="no-poster" style={{ height: 450, fontSize: '5rem' }}>🎬</div>
          )}
        </div>
        <div className="detail-info">
          <h2>{movie.title}</h2>
          <div className="meta-row">
            <span className={`media-badge ${movie.mediaType === '4k_bluray' ? '_4k_bluray' : movie.mediaType}`}>
              {formatMediaType(movie.mediaType)}
            </span>
            {movie.releaseYear && <span>{movie.releaseYear}</span>}
            {movie.runtime && <span>{formatRuntime(movie.runtime)}</span>}
            {movie.rating && <span className="rating-badge">★ {movie.rating}/10</span>}
            {movie.imdbRating && <span>IMDb: {movie.imdbRating.toFixed(1)}</span>}
          </div>

          {genres.length > 0 && (
            <div className="detail-section">
              <h4>Genres</h4>
              <p>{genres.join(', ')}</p>
            </div>
          )}

          {movie.overview && (
            <div className="detail-section">
              <h4>Overview</h4>
              <p className="overview">{movie.overview}</p>
            </div>
          )}

          {movie.director && (
            <div className="detail-section">
              <h4>Director</h4>
              <p>{movie.director}</p>
            </div>
          )}

          {cast.length > 0 && (
            <div className="detail-section">
              <h4>Cast</h4>
              <p>{cast.join(', ')}</p>
            </div>
          )}

          {movie.notes && (
            <div className="detail-section">
              <h4>Notes</h4>
              <p>{movie.notes}</p>
            </div>
          )}

          {movie.location && (
            <div className="detail-section">
              <h4>Storage Location</h4>
              <p>{movie.location}</p>
            </div>
          )}

          {movie.lastViewed && (
            <div className="detail-section">
              <h4>Last Viewed</h4>
              <p>{new Date(movie.lastViewed).toLocaleDateString()}</p>
            </div>
          )}

          <div className="detail-actions">
            <button className="btn btn-primary" onClick={() => onEdit(movie)}>Edit</button>
            <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
          </div>
        </div>
      </div>
    </div>
  );
}
