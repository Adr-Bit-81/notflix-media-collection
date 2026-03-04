import React, { useState, useEffect } from 'react';
import { View, Movie, MovieFormData } from './types';
import { useMovies } from './hooks/useMovies';
import { moviesApi } from './api';
import FilterBar from './components/FilterBar';
import MovieCard from './components/MovieCard';
import MovieDetail from './components/MovieDetail';
import MovieForm from './components/MovieForm';
import OmdbSearch from './components/OmdbSearch';
import DiceRoller from './components/DiceRoller';
import Settings from './components/Settings';

export default function App() {
  const [view, setView] = useState<View>('collection');
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [omdbData, setOmdbData] = useState<Partial<MovieFormData> | null>(null);
  const [genres, setGenres] = useState<string[]>([]);
  const [stats, setStats] = useState<{ total: number; byMedia: any[]; avgRating: number | null } | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light' | 'tron'>(() => {
    const saved = localStorage.getItem('theme');
    return (saved === 'light' || saved === 'tron') ? saved : 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const cycleTheme = () => {
    setTheme(t => t === 'dark' ? 'light' : t === 'light' ? 'tron' : 'dark');
  };

  const themeIcon = theme === 'dark' ? '☀️' : theme === 'light' ? '🔴' : '🌙';
  const themeTitle = theme === 'dark' ? 'Switch to light mode' : theme === 'light' ? 'Switch to Tron mode' : 'Switch to dark mode';

  const { movies, loading, error, filters, setFilters, addMovie, updateMovie, removeMovie, refresh } = useMovies();

  useEffect(() => {
    moviesApi.getGenres().then(setGenres).catch(() => {});
    moviesApi.getStats().then(setStats).catch(() => {});
  }, [movies]);

  const navigateTo = (v: View) => {
    setView(v);
    setSelectedMovie(null);
    setEditingMovie(null);
    setOmdbData(null);
  };

  const handleMovieClick = (movie: Movie) => {
    setSelectedMovie(movie);
    setView('detail');
  };

  const handleAddSubmit = async (data: MovieFormData) => {
    await addMovie(data);
    navigateTo('collection');
  };

  const handleEditSubmit = async (data: MovieFormData) => {
    if (editingMovie) {
      await updateMovie(editingMovie.id, data);
    }
    navigateTo('collection');
  };

  const handleDelete = async (id: number) => {
    await removeMovie(id);
    navigateTo('collection');
  };

  const handleOmdbSelect = (data: Partial<MovieFormData>) => {
    setOmdbData(data);
  };

  const formatMediaLabel = (item: any) => {
    switch (item.mediaType) {
      case 'dvd': return 'DVD';
      case 'bluray': return 'Blu-ray';
      case '4k_bluray': return '4K';
      case 'digital': return 'Digital';
      default: return item.mediaType;
    }
  };

  return (
    <>
      <header className="header">
        <h1>📀 NotFlix - My Physical Media Collection</h1>
        <nav>
          <button
            className={`nav-btn ${view === 'collection' && !selectedMovie && !editingMovie ? 'active' : ''}`}
            onClick={() => navigateTo('collection')}
          >
            Collection
          </button>
          <button
            className={`nav-btn ${view === 'add' ? 'active' : ''}`}
            onClick={() => navigateTo('add')}
          >
            + Add Movie
          </button>
          <button
            className={`nav-btn ${view === 'dice' ? 'active' : ''}`}
            onClick={() => navigateTo('dice')}
          >
            🎲 Dice
          </button>
          <button
            className={`nav-btn ${view === 'settings' ? 'active' : ''}`}
            onClick={() => navigateTo('settings')}
          >
            ⚙️ Settings
          </button>
          <button
            className="theme-toggle"
            onClick={cycleTheme}
            title={themeTitle}
          >
            {themeIcon}
          </button>
        </nav>
      </header>

      <main className="main">
        {/* Collection view */}
        {view === 'collection' && !selectedMovie && !editingMovie && (
          <>
            {stats && (
              <div className="stats-bar">
                <div className="stat-item">
                  <div className="stat-value">{stats.total}</div>
                  <div className="stat-label">Total Movies</div>
                </div>
                {stats.byMedia.map((m: any) => (
                  <div className="stat-item" key={m.mediaType}>
                    <div className="stat-value">{m.count}</div>
                    <div className="stat-label">{formatMediaLabel(m)}</div>
                  </div>
                ))}
                {stats.avgRating && (
                  <div className="stat-item">
                    <div className="stat-value">★ {stats.avgRating}</div>
                    <div className="stat-label">Avg Rating</div>
                  </div>
                )}
              </div>
            )}

            <FilterBar filters={filters} onChange={setFilters} genres={genres} />

            {loading && <div className="loading">Loading collection...</div>}
            {error && <div className="error-msg">{error}</div>}

            {!loading && movies.length === 0 && (
              <div className="empty-state">
                <h3>No movies found</h3>
                <p>Start adding movies to your collection!</p>
                <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigateTo('add')}>
                  + Add Your First Movie
                </button>
              </div>
            )}

            <div className="movie-grid">
              {movies.map(movie => (
                <MovieCard key={movie.id} movie={movie} onClick={handleMovieClick} />
              ))}
            </div>
          </>
        )}

        {/* Detail view */}
        {view === 'detail' && selectedMovie && !editingMovie && (
          <MovieDetail
            movie={selectedMovie}
            onBack={() => navigateTo('collection')}
            onEdit={(m) => { setEditingMovie(m); setView('detail'); }}
            onDelete={handleDelete}
          />
        )}

        {/* Edit view */}
        {editingMovie && (
          <>
            <button className="back-link" onClick={() => { setEditingMovie(null); navigateTo('collection'); }}>
              ← Back to collection
            </button>
            <MovieForm
              editingMovie={editingMovie}
              onSubmit={handleEditSubmit}
              onCancel={() => { setEditingMovie(null); setSelectedMovie(editingMovie); setView('detail'); }}
            />
          </>
        )}

        {/* Dice view */}
        {view === 'dice' && (
          <DiceRoller genres={genres} onMovieClick={handleMovieClick} />
        )}

        {/* Settings view */}
        {view === 'settings' && (
          <Settings onImportComplete={refresh} />
        )}

        {/* Add view */}
        {view === 'add' && (
          <div className="add-page">
            <OmdbSearch onSelect={handleOmdbSelect} />
            <MovieForm
              initial={omdbData ?? undefined}
              key={omdbData ? JSON.stringify(omdbData) : 'empty'}
              onSubmit={handleAddSubmit}
              onCancel={() => navigateTo('collection')}
            />
          </div>
        )}
      </main>
    </>
  );
}
