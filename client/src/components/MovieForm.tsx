import React, { useState } from 'react';
import { MovieFormData, Movie } from '../types';

interface Props {
  initial?: Partial<MovieFormData>;
  editingMovie?: Movie;
  onSubmit: (data: MovieFormData) => Promise<void>;
  onCancel: () => void;
}

const emptyForm: MovieFormData = {
  imdbId: null,
  title: '',
  originalTitle: null,
  overview: null,
  releaseDate: null,
  releaseYear: null,
  genres: '[]',
  mediaType: 'bluray',
  rating: null,
  imdbRating: null,
  posterUrl: null,
  runtime: null,
  director: null,
  cast: '[]',
  notes: null,
  lastViewed: null,
  location: null,
};

export default function MovieForm({ initial, editingMovie, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState<MovieFormData>(() => {
    if (editingMovie) {
      return {
        imdbId: editingMovie.imdbId,
        title: editingMovie.title,
        originalTitle: editingMovie.originalTitle,
        overview: editingMovie.overview,
        releaseDate: editingMovie.releaseDate,
        releaseYear: editingMovie.releaseYear,
        genres: editingMovie.genres,
        mediaType: editingMovie.mediaType,
        rating: editingMovie.rating,
        imdbRating: editingMovie.imdbRating,
        posterUrl: editingMovie.posterUrl,
        runtime: editingMovie.runtime,
        director: editingMovie.director,
        cast: editingMovie.cast,
        notes: editingMovie.notes,
        lastViewed: editingMovie.lastViewed,
        location: editingMovie.location,
      };
    }
    return { ...emptyForm, ...initial };
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (patch: Partial<MovieFormData>) => setForm(f => ({ ...f, ...patch }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit(form);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="movie-form" onSubmit={handleSubmit}>
      <h3>{editingMovie ? 'Edit Movie' : 'Add to Collection'}</h3>
      {error && <div className="error-msg">{error}</div>}

      <div className="form-grid">
        <div className="form-group">
          <label>Title *</label>
          <input
            type="text"
            value={form.title}
            onChange={e => update({ title: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label>Media Type *</label>
          <select
            value={form.mediaType}
            onChange={e => update({ mediaType: e.target.value as any })}
          >
            <option value="dvd">DVD</option>
            <option value="bluray">Blu-ray</option>
            <option value="4k_bluray">4K Blu-ray</option>
            <option value="digital">Digital</option>
          </select>
        </div>

        <div className="form-group">
          <label>My Rating (1-10)</label>
          <input
            type="number"
            min={1}
            max={10}
            value={form.rating ?? ''}
            onChange={e => update({ rating: e.target.value ? Number(e.target.value) : null })}
          />
        </div>

        <div className="form-group">
          <label>Release Year</label>
          <input
            type="number"
            value={form.releaseYear ?? ''}
            onChange={e => update({ releaseYear: e.target.value ? Number(e.target.value) : null })}
          />
        </div>

        <div className="form-group">
          <label>Director</label>
          <input
            type="text"
            value={form.director ?? ''}
            onChange={e => update({ director: e.target.value || null })}
          />
        </div>

        <div className="form-group">
          <label>Last Viewed</label>
          <input
            type="date"
            value={form.lastViewed ?? ''}
            onChange={e => update({ lastViewed: e.target.value || null })}
          />
        </div>

        <div className="form-group">
          <label>Storage Location</label>
          <input
            type="text"
            placeholder="e.g. Living room shelf A"
            value={form.location ?? ''}
            onChange={e => update({ location: e.target.value || null })}
          />
        </div>

        <div className="form-group">
          <label>Genres (comma-separated)</label>
          <input
            type="text"
            value={(() => {
              try { return JSON.parse(form.genres).join(', '); } catch { return form.genres; }
            })()}
            onChange={e => update({ genres: JSON.stringify(e.target.value.split(',').map(s => s.trim()).filter(Boolean)) })}
          />
        </div>

        <div className="form-group full-width">
          <label>Overview</label>
          <textarea
            rows={3}
            value={form.overview ?? ''}
            onChange={e => update({ overview: e.target.value || null })}
          />
        </div>

        <div className="form-group full-width">
          <label>Notes</label>
          <textarea
            rows={2}
            placeholder="Personal notes about this movie..."
            value={form.notes ?? ''}
            onChange={e => update({ notes: e.target.value || null })}
          />
        </div>
      </div>

      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? 'Saving...' : editingMovie ? 'Update Movie' : 'Add to Collection'}
        </button>
        <button className="btn btn-secondary" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
