# ChoreBoard

> **Strava for chores. Prove it, get judged, climb the board.**

Turn solo chores into a cheat-resistant, real-time social competition among friends and roommates.

## Features Implemented
- **Chore Menu**: Dishes, Desk Reset, Laundry, Trash, and Bathroom with target durations.
- **In-App Live Watermarked Camera**: Captures live webcam frames (plus a built-in **Demo Camera Mode** for laptops without webcams or fast stage demos) and burns a live timestamp & session code (`LIVE • HH:MM:SS • CB-XXXX`) directly into the Before/After frames.
- **AI Delta Judge**: Evaluates *improvement* (not baseline cleanliness) and checks frame continuity to catch unchanged "fake" photos. Works out-of-the-box with **Local Delta Vision** (pixel & clutter-edge delta analysis) and upgrades seamlessly to **Gemini 2.5 Flash Vision** when `GEMINI_API_KEY` is configured in `.env` or Settings.
- **Interactive Before / After Proof Feed**: Drag-to-compare swipe slider + side-by-side toggle, friend **Vibe Votes** (`🔥 Clutch Reset`, `👏 Solid Work`, `🤨 Mid / Sus`), and live comments.
- **Real-Time Weekly Leaderboard**: Syncs instantaneously across browser tabs via Server-Sent Events (`/api/events`), tracking weekly scores, daily streaks, dynamic titles, weekly reset countdown, and the **Loser's Penalty**.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173` (you can open a second tab at `http://localhost:5173/?user=maya` to watch live friend votes & leaderboard changes in real time).

### Optional: Enable Live Gemini Vision
Set `GEMINI_API_KEY` before running `npm run dev`, or paste your key into the in-app **Settings** modal.

## Scripts
- `npm run dev` — Starts both the Express real-time API (`:3001`) and Vite frontend (`:5173`)
- `npm run typecheck` — TypeScript check
- `npm test` — Runs Vitest unit tests
- `npm run build` — Builds production frontend bundle

