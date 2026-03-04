# NotFlix — My Physical Media Collection

A fully client-side web application for tracking and managing your personal DVD, Blu-ray, 4K Blu-ray, and digital movie collection. Search for movies using the OMDB API, add them to your library with custom details, and filter/sort your collection — all running entirely in the browser with no backend server required.

## Features

- **Collection Management** — Add, edit, and delete movies from your personal collection
- **OMDB Search** — Search the OMDB (Open Movie Database) to auto-populate movie details (title, year, genre, cast, director, plot, poster, IMDb rating, runtime)
- **Filtering & Sorting** — Filter by title, genre, media type (DVD/Blu-ray/4K/Digital), release year range, and personal rating; sort by title, year, rating, IMDb rating, date added, media type, or last viewed
- **🎲 Dice Roller** — Can't decide what to watch? Roll the dice to get two random movie suggestions, optionally filtered by genre
- **Collection Stats** — View total movies, average rating, and media breakdown at a glance
- **Three Themes** — Dark mode (default), light mode, and Tron mode (neon red glow, monospace font)
- **Settings Page** — Manage your OMDB API key, export your collection as JSON, and import from a backup file
- **No Server Required** — Runs entirely in the browser; deploy as static files to any host
- **Persistent Storage** — Movie data is stored in the browser's IndexedDB, persisted across sessions

## Tech Stack

| Technology | Purpose |
|---|---|
| **React 19** | UI framework |
| **TypeScript ~5.7** | Type safety |
| **Vite 6** | Build tool & dev server |
| **Dexie.js 4** | IndexedDB wrapper for client-side storage |
| **OMDB API** | Movie metadata (called directly from the browser) |

> **Architecture:** This is a fully client-side single-page application. There is no backend server. All data is stored in the browser's IndexedDB via Dexie.js, and OMDB API calls are made directly from the browser.

## Project Structure

```
notflix-media-collection/
├── client/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts        # Vite build config
│   ├── index.html            # SPA entry point
│   └── src/
│       ├── App.tsx            # Main app — view switching
│       ├── main.tsx           # React entry
│       ├── db/
│       │   └── index.ts       # Dexie.js IndexedDB schema (NotFlixDB)
│       ├── services/
│       │   ├── movieService.ts  # CRUD, filtering, stats, random, export/import
│       │   └── omdbService.ts   # Direct OMDB API calls + API key management
│       ├── api/
│       │   └── index.ts       # Facade: moviesApi, searchApi, settingsApi
│       ├── components/
│       │   ├── DiceRoller.tsx   # Random movie suggestions with genre filter
│       │   ├── FilterBar.tsx    # Search, genre, media type, rating, year, sort
│       │   ├── MovieCard.tsx    # Grid card with poster, title, year, rating
│       │   ├── MovieDetail.tsx  # Full movie view with all metadata
│       │   ├── MovieForm.tsx    # Add/edit form with all fields
│       │   ├── OmdbSearch.tsx   # OMDB search modal — populates form on select
│       │   └── Settings.tsx     # API key, export, import settings
│       ├── hooks/
│       │   └── useMovies.ts   # State management for movie list + filters
│       ├── styles/
│       │   └── global.css     # All styles incl. dark, light, tron themes
│       ├── types/
│       │   └── index.ts       # Movie, MovieFormData, OmdbSearchResult, Filters, View
│       └── utils/
│           └── index.ts       # getPosterUrl, parseGenres, parseCast, formatters
```

## Prerequisites

- **Node.js** v18 or later (for building only)
- **npm** (comes with Node.js)
- **OMDB API Key** — get a free key at [https://www.omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx)

## Running Locally

### 1. Clone and install

```bash
git clone <repo-url>
cd notflix-media-collection/client
npm install
```

### 2. Start the dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Check if the dev server is running

If you're unsure whether the dev server is already running, you can check the port:

```bash
lsof -i :5173
```

If output appears listing a process, the server is running. If there's no output, the server is not running.

### 4. Stop the dev server

- **If running in the foreground:** Press `Ctrl + C` in the terminal where `npm run dev` is running.
- **If the terminal is lost or closed:** Find and kill the process by port:

```bash
# Find the process using port 5173
lsof -ti :5173

# Kill it
kill $(lsof -ti :5173)

# If it won't stop, force kill
kill -9 $(lsof -ti :5173)
```

### 5. Set your OMDB API key

Navigate to **Settings** (gear icon in the header) and enter your OMDB API key. It will be saved in your browser's `localStorage` and persist across sessions.

### 6. Build for production

```bash
npm run build
```

This generates a `dist/` folder containing static `index.html`, JS, and CSS files. You can serve these from any static file server:

```bash
npx serve dist
```

> **Note:** Opening `index.html` directly via `file://` will not work because browsers block ES module imports and fetch calls from `file://` origins. You need an HTTP server (even a simple one like `npx serve`).

## Deploying to GitHub Pages

1. **Build the client:**

   ```bash
   cd client
   npm run build
   ```

2. **Configure the base path** (if deploying to `https://<user>.github.io/<repo>/`):

   Edit `client/vite.config.ts` and add the `base` option:

   ```ts
   export default defineConfig({
     plugins: [react()],
     base: '/<repo-name>/',
     // ...
   });
   ```

   Then rebuild: `npm run build`

3. **Deploy the `dist/` folder** using one of these methods:

   **Option A — GitHub Actions (recommended):**
   Push your code to GitHub. Create a workflow that builds `client/` and deploys the `dist/` folder to GitHub Pages. See [GitHub's SPA deployment docs](https://docs.github.com/en/pages).

   **Option B — Manual with `gh-pages`:**

   ```bash
   npx gh-pages -d dist
   ```

4. **Visit** `https://<your-username>.github.io/<repo-name>/`

5. Open **Settings** in the app and enter your OMDB API key.

## Deploying to Azure Static Web Apps

1. **Build the client:**

   ```bash
   cd client
   npm run build
   ```

2. **Create an Azure Static Web App** via the [Azure Portal](https://portal.azure.com) or the Azure CLI:

   ```bash
   az staticwebapp create \
     --name notflix \
     --resource-group <your-resource-group> \
     --source https://github.com/<user>/<repo> \
     --location "eastus2" \
     --branch main \
     --app-location "/client" \
     --output-location "dist" \
     --login-with-github
   ```

3. **For manual deployment** (without GitHub integration):

   ```bash
   npm install -g @azure/static-web-apps-cli
   cd client
   swa deploy dist --env production
   ```

4. Azure SWA automatically handles SPA routing. No additional configuration needed.

5. Open **Settings** in the deployed app and enter your OMDB API key.

## Data Storage & Backup

All movie data is stored in the browser's **IndexedDB** (via Dexie.js). This means:

- Data persists across sessions and browser restarts
- Data is tied to the browser + origin (domain) — clearing browser data will delete it
- Each browser/device has its own separate collection

### Export & Import

Use the **Settings** page to:

- **Export** — Download your entire collection as a `notflix-backup.json` file
- **Import** — Upload a previously exported JSON file to restore or merge your collection (movies with matching IMDb IDs are updated; new movies are added)

> **Recommendation:** Export a backup regularly, especially before clearing browser data or switching devices.

## Security Considerations

### OMDB API Key

- The OMDB API key is stored in the browser's `localStorage`, **not** in source code or build output
- The key is **never committed to Git** — each user enters their own key via the Settings page
- The key is **not exposed in deployed static files** — visitors must supply their own
- **However:** Because OMDB API calls are made directly from the browser, the key is visible in the browser's Network tab (DevTools). This is acceptable for a personal/single-user app with a free-tier API key. If this concerns you:
  - Use a free OMDB key (easy to regenerate)
  - Do not share your browser session/profile with untrusted users

### Data Privacy

- **No authentication** — this is a single-user personal app
- **No data leaves your browser** except OMDB search queries (sent to `omdbapi.com`)
- **IndexedDB is origin-scoped** — only pages served from the same domain can access the data
- **No server, no database, no cookies** — your movie collection exists only in your browser's local storage
- If deployed publicly, each visitor has their own isolated, empty collection

### Deployment Security

- The app contains no secrets in its build output — safe to deploy as a public static site
- HTTPS is recommended (GitHub Pages and Azure SWA provide it by default) to protect OMDB API key in transit
- No server-side code runs, eliminating entire classes of vulnerabilities (SQL injection, SSRF, etc.)
