# MRNY

A workout tracker for iPhone that works without internet. Log sets in the gym, see last time's numbers next to each set, and follow your progress, records and weekly streak.

**Live app:** https://omartarekabdelgawad.github.io/mrny/ (made for iPhone: open it in Safari, then Share → Add to Home Screen)

| Home | Workout | Progress | Awards |
|---|---|---|---|
| ![Home with weekly goal ring](docs/screenshots/home.jpg) | ![Logging sets with a new PR](docs/screenshots/workout.jpg) | ![Bench press chart](docs/screenshots/progress.jpg) | ![Award badges](docs/screenshots/awards.jpg) |

*The screenshots show sample data.*

## Features

- **Workout days** that you build yourself from a library of 86 exercises, or add your own exercise
- **Fast logging:** every set is pre-filled with last time's weight and reps, so a tap on the tick is often enough
- **Rest timer** that starts after each set, and personal records that light up as you lift
- **Nothing gets lost:** every change is saved at once, and a running workout resumes after the app closes
- **History** with a calendar: edit or delete past workouts, or add one you forgot to log
- **Progress:** weekly stats, sets per muscle, body weight and a weight chart per exercise
- **Weekly goal, streak and 31 awards**
- **Backup** to a JSON file, checked completely before it is restored
- **Offline and private:** no account, no server, no tracking

## Tech stack

React 19 · TypeScript (strict) · Vite · Dexie (IndexedDB) · Recharts · React Router · CSS Modules with design tokens · vite-plugin-pwa (Workbox) · Vitest · GitHub Actions and Pages

## Architecture

MRNY uses **MVVM** (Model, ViewModel, View). Each layer only knows the one below it.

```mermaid
flowchart TD
  View["View<br/>features/*/…View.tsx, components/<br/>draws the screen"]
  VM["ViewModel<br/>features/*/use…ViewModel.ts<br/>screen state, actions, display text"]
  Domain["Model: domain/<br/>pure rules: PRs, streak, awards, search, stats"]
  Repo["Model: data/repositories/<br/>the only code that uses Dexie"]
  DB[("IndexedDB<br/>on the phone")]

  View -- "user taps" --> VM
  VM -- "ready-to-show data" --> View
  VM --> Domain
  VM -- "read and write" --> Repo
  Repo --> Domain
  Repo <--> DB
  DB -. "live query: data changed" .-> VM
```

- Views contain no rules and never touch the database.
- Rules are pure functions, so they are tested without a browser.
- ViewModels receive their repositories through React context, so tests give them an in-memory database.

## How offline works

There are two separate kinds of storage:

1. **The app itself.** A service worker saves the code, fonts and icons on the first visit, then opens the app from the phone.
2. **Your workouts.** They live in IndexedDB, the browser's database. Changes that belong together run in one transaction, so a workout is never half saved.

There is no server copy. That is why MRNY has Export and Import backup.

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev       # development server
npm test          # unit tests
npm run build     # type-check and production build
npm run preview   # try the production build, offline mode included
```

Every push to `main` runs the tests and the build, then publishes to GitHub Pages.

## Folders

| Folder | Content |
|---|---|
| `src/models` | TypeScript types |
| `src/domain` | Pure rules, with tests next to them |
| `src/data` | Database, repositories, starter exercises, browser services |
| `src/features` | One folder per screen: ViewModel, View, styles |
| `src/components` | Shared Views |
| `src/styles` | Design tokens and global styles |
| `docs/LEARNING.md` | How it was built, phase by phase |
| `design`, `brand`, `machine-icons` | The original designs and icons |
