# Tee Time Atlas

One-tap golf tee-time launcher for Denver-area public courses.

## Deploy to Vercel (~5 minutes, free)

### Option A: GitHub + Vercel (recommended — easy updates later)

1. **Create a free GitHub account** at github.com if you don't have one.
2. **Make a new repository** called `tee-time-atlas` (public is fine).
3. **Upload these files** — drag the whole `tee-time-atlas` folder onto GitHub's "upload files" page, or use the GitHub Desktop app.
4. **Create a free Vercel account** at vercel.com — sign in with GitHub.
5. Click **"Add New Project"** → pick `tee-time-atlas` from the list → click **Deploy**.
6. Vercel auto-detects Vite. ~30 seconds later you'll have a URL like `tee-time-atlas-xyz.vercel.app`.
7. **Share the URL** with friends. They'll be prompted to set their location on first visit.

### Option B: Vercel CLI (no GitHub)

1. Install Node.js from nodejs.org if you don't have it.
2. Open a terminal in this folder and run:
   ```
   npm install
   npm install -g vercel
   vercel
   ```
3. Follow the prompts — Vercel will give you a URL.

## Updating later

If you used Option A: edit files on GitHub (or your computer) and push. Vercel rebuilds automatically.

If you used Option B: re-run `vercel --prod` from this folder.

## What's where

- `src/App.jsx` — the whole dashboard (course list at the top, edit there to add/fix courses)
- `src/main.jsx` — entry point (don't touch)
- `index.html` — page wrapper

## Privacy

- Each visitor's home address is geocoded via OpenStreetMap's free Nominatim service to get coordinates, then stored in their own browser's localStorage. Nothing is sent to any other server.
- Booking happens on the third-party course websites — this app just opens links.
