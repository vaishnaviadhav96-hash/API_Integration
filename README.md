# WALLORA — Wallpaper Discovery Platform

A modern, dark-themed wallpaper discovery web application built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **Lucide React**. Search high-resolution wallpapers, browse by category, save favorites locally, preview images full-screen, and download them with one click.

## Features

- **Modern Dark UI** — Deep navy background (`#08080D`), elevated cards (`#15151E`), purple accent (`#9B7AFF`), glassmorphic sticky navbar, and responsive mobile drawer menu.
- **Hero Search** — Large rounded search bar with instant clear button, popular search keyword pills, and subtle ambient purple glow effects.
- **Category Browsing** — Horizontal pill selector (`All`, `Nature`, `Architecture`, `Space`, `Automotive`, `Minimal`, `Abstract`, `City`, `Ocean`, `Art`) with horizontal scrolling on mobile.
- **Responsive Masonry Gallery** — 4 columns on desktop, 3 columns on tablet, and 2 columns on mobile with smooth hover animations, image titles, creator info, and **Load more** pagination.
- **Local Favorites** — Save and manage favorite wallpapers in browser `localStorage` (`wallora_favorites`) with a live count badge in the navbar.
- **Preview Modal & Download** — Full-screen image preview with creator attribution, resolution/license badges, original link, and one-click download (with fallback tab-open if CORS blocks direct blob download).
- **Resilient Live API Pipeline** — No API keys or static demo images required.

## API Integration

`GET /api/images?q=<query>&page=<page>&page_size=<size>` in `wallpaper-explorer/app/api/images/route.js` proxies live image searches with a 15-minute in-memory cache, in-flight request deduplication, and automatic fallback:

1. **Openverse API** (primary) — `https://api.openverse.org/v1/images/` *(respects `retry-after` cooldown when rate-limited by the anonymous 10 searches/day quota)*
2. **Wikimedia Commons API** (secondary fallback) — `https://commons.wikimedia.org/w/api.php`
3. **NASA Images API** (tertiary fallback) — `https://images-api.nasa.gov/search`

## Project Structure

```text
API_Integration/
├── README.md
└── wallpaper-explorer/
    ├── app/
    │   ├── api/
    │   │   └── images/
    │   │       └── route.js          # Multi-provider image search API route
    │   ├── Components/
    │   │   ├── navbar.jsx            # Sticky navbar + mobile drawer
    │   │   ├── Hero.jsx              # Hero section + search bar
    │   │   ├── Categories.jsx        # Category filter pills
    │   │   ├── ImageGallery.jsx      # Masonry gallery, favorites, preview modal
    │   │   └── Footer.jsx            # Footer with Openverse credit
    │   ├── globals.css               # Tailwind CSS v4 config & base styles
    │   ├── layout.js                 # Root layout & metadata
    │   └── page.js                   # Main page & localStorage state
    ├── public/
    ├── next.config.ts
    ├── package.json
    └── postcss.config.cjs
```

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/vaishnaviadhav96-hash/API_Integration.git
   cd API_Integration/wallpaper-explorer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   Visit [http://localhost:3000](http://localhost:3000)

5. **Build for production**
   ```bash
   npm run build
   npm start
   ```

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack)
- **UI:** React `19.3.1`, JavaScript (JSX)
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **Image Sources:** Openverse, Wikimedia Commons, NASA Image and Video Library

## Notes

- Openverse's anonymous public API has a strict daily search limit (`10/day`). When rate-limited, WALLORA automatically falls back to Wikimedia Commons and NASA Images API so results keep loading.
- Favorites are stored locally in the browser under `localStorage` key `wallora_favorites`.
