# Project Context — NotFlix (My Physical Media Collection)

> This file provides AI agents with full project context so they can assist
> without scanning every source file. Read this first before making changes.

## Overview

A single-user, fully client-side web app ("NotFlix") for cataloguing a personal
DVD / Blu-ray / 4K Blu-ray / Digital movie collection. Users can add titles manually
or search the OMDB API (called directly from the browser) to auto-populate metadata,
then filter, sort, roll the dice for random picks, manage settings, and export/import
their library. Includes three visual themes: dark (default), light, and Tron.

**No backend server is required.** All data is stored in the browser's IndexedDB via
Dexie.js. The app is deployed to GitHub Pages via a GitHub Actions workflow.

## Tech Stack

| Layer | Technology | Notes |
|-------|-----------|-------|
| Frontend | React 19 + TypeScript ~5.7 + Vite 6 | SPA, no router — view state via `useState<View>` |
| Storage | IndexedDB via Dexie.js 4 | `NotFlixDB` database with `movies` table, persists in browser |
| Movie API | OMDB (omdbapi.com) | Free tier, called directly from browser, API key in `localStorage` |
| Hosting | GitHub Pages | Static site deployed via GitHub Actions on push to `main` |

## Directory Layout

```
root
├── .github/
│   ├── copilot-instructions.md # This file — AI agent context
│   └── workflows/
│       └── deploy.yml          # GitHub Actions: build & deploy to Pages
│
├── client/
│   ├── package.json            # Client deps: react, dexie, vite, typescript
│   ├── tsconfig.json
│   ├── vite.config.ts          # Vite build config (base: '/notflix-media-collection/')
│   ├── index.html              # SPA entry point (includes redirect handler script)
│   ├── public/
│   │   └── 404.html            # SPA redirect for GitHub Pages 404s
│   └── src/
│       ├── App.tsx             # Main app — view switching (collection | add | detail | dice | settings)
│       ├── main.tsx            # React entry point
│       ├── db/
│       │   └── index.ts        # Dexie.js IndexedDB schema (NotFlixDB class, MovieRecord interface)
│       ├── services/
│       │   ├── movieService.ts # All CRUD, filtering, sorting, stats, random, export, import
│       │   └── omdbService.ts  # Direct OMDB API calls from browser + API key management (localStorage)
│       ├── api/
│       │   └── index.ts        # Facade: moviesApi, searchApi, settingsApi — delegates to services
│       ├── types/index.ts      # Movie, MovieFormData, OmdbSearchResult, MovieFilters, View
│       ├── hooks/useMovies.ts  # State management for movie list + filters
│       ├── utils/index.ts      # getPosterUrl, parseGenres, parseCast, formatters
│       ├── components/
│       │   ├── DiceRoller.tsx  # Random movie suggestions with genre filter
│       │   ├── FilterBar.tsx   # Search, genre, media type, rating, year, sort controls
│       │   ├── MovieCard.tsx   # Grid card with poster, title, year, rating
│       │   ├── MovieDetail.tsx # Full movie view with all metadata
│       │   ├── MovieForm.tsx   # Add/edit form with all fields
│       │   ├── OmdbSearch.tsx  # OMDB search modal — populates form on select
│       │   └── Settings.tsx    # API key management, export JSON backup, import from file
│       └── styles/
│           └── global.css      # All styles incl. dark, light, tron themes
```

## Client-Side Architecture

### Data Flow

```
Components → api/index.ts (facade) → services/ → IndexedDB (Dexie.js) / OMDB API
```

- **`api/index.ts`** — Exports `moviesApi`, `searchApi`, and `settingsApi` objects. All components import from here. Internally delegates to `movieService` and `omdbService`.
- **`services/movieService.ts`** — All movie CRUD, filtering, sorting, stats, random picks, export, and import. Uses IndexedDB via Dexie.js.
- **`services/omdbService.ts`** — Searches OMDB and fetches movie details directly from the browser. Manages the API key in `localStorage`. Parses OMDB responses (runtime string → number, comma-separated genres/actors → JSON arrays, "N/A" → null).
- **`db/index.ts`** — Dexie.js database class `NotFlixDB` with a `movies` table. Schema: `'++id, imdbId, title, mediaType, releaseYear, rating'`.

### IndexedDB Schema (single table: `movies`)

| Field | Type | Notes |
|-------|------|-------|
| id | number | Auto-increment primary key |
| imdbId | string \| null | Unique — OMDB/IMDb ID (e.g. `tt0118880`) |
| title | string | Required |
| originalTitle | string \| null | |
| overview | string \| null | Plot synopsis |
| releaseDate | string \| null | Date string |
| releaseYear | number \| null | Extracted year for filtering |
| genres | string | JSON array as string, e.g. `'["Action","Thriller"]'` |
| mediaType | string | `dvd`, `bluray`, `4k_bluray`, or `digital` — required |
| rating | number \| null | User's personal 1–10 rating |
| imdbRating | number \| null | From OMDB |
| posterUrl | string \| null | Full URL from OMDB |
| runtime | number \| null | Minutes |
| director | string \| null | |
| cast | string \| null | JSON array as string |
| notes | string \| null | |
| lastViewed | string \| null | Date last watched |
| location | string \| null | Physical storage location |
| createdAt | string | ISO timestamp, set on create |
| updatedAt | string | ISO timestamp, updated on every write |

Dexie indexes on: `id` (auto), `imdbId`, `title`, `mediaType`, `releaseYear`, `rating`.

## Key Conventions

- **Fully client-side** — no backend server, no REST API at runtime. All logic runs in the browser.
- **Genres and cast** are stored as JSON arrays in string fields. Parse with `JSON.parse()` on read.
- **OMDB poster URLs** are full URLs (not relative paths) — `getPosterUrl()` returns them directly.
- **OMDB API key** is stored in `localStorage('omdb_api_key')`, managed via `omdbService.ts`.
- **No authentication** — single-user app.
- **Frontend state** is managed with React hooks (`useState`, `useEffect`) — no Redux or context providers.
- **View routing** uses a `View` union type (`'collection' | 'add' | 'detail' | 'dice' | 'settings'`), not a router library.
- **Three themes** — dark (default), light, and Tron — cycled via a header toggle button, persisted in `localStorage('theme')`.
- **Tron theme** uses black background, red (#cc0000) accents, monospace font, and neon glow text-shadows.
- **Export/Import** — Settings page allows downloading the full collection as `notflix-backup.json` and importing from a previously exported file. Import upserts by `imdbId`.

## Common Commands

```bash
cd client && npm install      # Install client dependencies
cd client && npm run dev      # Start Vite dev server (port 5173)
cd client && npm run build    # Production build → client/dist/
cd client && npx serve dist   # Serve built files locally
```

## Security Notes

- **OMDB API key** is in `localStorage`, never in source code or build output. Each user enters their own.
- **API key is visible** in browser DevTools Network tab (acceptable for personal app with free-tier key).
- **No secrets in build output** — safe to deploy as a public static site.
- **No server-side code** — eliminates SQL injection, SSRF, and other server-side vulnerabilities.
- **HTTPS recommended** for deployment (GitHub Pages provides it automatically).

## Deployment

- **Hosted on GitHub Pages** at `https://<user>.github.io/notflix-media-collection/`.
- **Deployed automatically** via GitHub Actions (`.github/workflows/deploy.yml`) on every push to `main`.
- **Vite `base` path** is set to `'/notflix-media-collection/'` in `vite.config.ts` — required for correct asset URLs on GitHub Pages.
- **SPA routing on GitHub Pages** is handled by a `404.html` → `index.html` redirect pair (see `client/public/404.html` and the redirect script in `client/index.html`).
- To enable Pages on a new repo/fork: Settings → Pages → Source → **GitHub Actions**.

## Notes for AI Agents

- There is **no backend to start**. The app runs entirely from `client/`.
- When adding new movie fields, update: `db/index.ts` (MovieRecord) → `services/movieService.ts` → `types/index.ts` (Movie + MovieFormData) → `MovieForm.tsx` → `MovieDetail.tsx`.
- The `omdbService.ts` transforms OMDB's raw response (comma-separated Genre/Actors, "115 min" runtime string, "N/A" placeholders) into clean structured data.
- The `api/index.ts` facade keeps the same interface (`moviesApi`, `searchApi`, `settingsApi`) so components don't import services directly.
- Data lives in IndexedDB — clearing browser data or switching browsers means starting fresh (use export/import for portability).
- The Vite `base` path must match the GitHub repo name. If the repo is renamed, update `base` in `vite.config.ts` and the `pathSegmentsToKeep` value in `client/public/404.html`.
