# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Librería de recuerdos

A pixel art library PWA (Svelte 5 + TypeScript + Dexie). `README.md` explains the folders and features.
The owner is new to web development: keep the code simple and explain web terms plainly.
Read only what the current task needs: search first, then read the relevant lines (offset and limit). Skip unrelated files and sections. Use the `focused-read` skill for this.

## Commands
- `npm run dev`: dev server on port 5173, shown as "Trials" (`import.meta.env.DEV`). Use it for trying things.
- `npm test`: all Vitest tests. For one file: `npx vitest run tests/spine.test.ts`. For one test: add `-t "<name>"`.
- `npm run check`: type check (svelte-check).
- `npm run build`: build to `dist/`. `npm run preview` serves it on port 4173.
- `npm run release`: builds into `release/`, the owner's **real library**, served on port 4321 by `scripts/open-app.sh`. Run it only when the owner asks. `release/` is not in git.

Each address (5173, 4173, 4321) has its own browser database, so trials never touch the real library.

## Architecture
- **Data** (`src/lib/data/`): the only code that touches IndexedDB, through Dexie (`db.ts`). Tables: bookcases, rows, vidrieras (display cases), books, settings, fonts. Only indexed fields are listed in `db.version(...).stores()`; a schema change needs a new `db.version(n)` with an upgrade, never an edit of an old one. Multi-table writes go through `transaction()`. `library.ts` exposes the whole library as a Svelte store via Dexie `liveQuery`, so the screen updates by itself after any write.
- **Backups** (`data/backup.ts`): export/import JSON. Version 1 files must keep importing. `check.ts` has the checks for values from a file.
- **Book fields** (`data/bookFields.ts`): one entry for each detail of a book, with its normal value, its check for backups and when it is saved. The form, backups and drawings use it. A new field in `BookDetails` needs an entry there (the type check fails without it), and its control in `BookForm.svelte`, also added to the `tidyBook({...})` list there.
- **Layout** (`src/lib/layout/`): pure functions (no screen, no database) for positions on a row. Rows are 640 units wide; items have an `x` spot. The screen finds what stands on each row with `byPlace.ts`, never by searching all books. `migrate.ts` turns old ordered data into `x` spots.
- **Drag** (`src/lib/drag/`): custom drag, touch and keyboard moves; uses layout to place items.
- **UI state** (`src/lib/ui.svelte.ts`): one shared `$state` object with the open dialog (a tagged union `Dialog`), questions and the editing switch. Components open windows by setting `ui.dialog`.
- **Drawing** (`src/lib/theme/`): pixel art is drawn in code. `theme/spine/` draws book spines (`draw.ts` for bound books, with their decorations in `patterns.ts` and materials in `surfaces.ts`, plus `scroll.ts`, `printed.ts`, `grimoire.ts`, `tablet.ts`, `crystal.ts`, `journal.ts` for other kinds) and caches pictures by look in `index.ts`. `effectArt.ts` lists the magic effects, some drawn in their own files (`inkArt.ts`, `flameArt.ts`...). Colors of things that shine come from one color with `glowTones` (`paint/color.ts`). Effects shown picture by picture are made with `makeFilm` (`film.ts`), whose label (pictures, size, time) tells `BookEffect.svelte` how to play them; they are drawn in a worker, beside the page (`drawAway.ts`, `effectWorker.ts`); effects that go around a book follow its real outline, never its rectangle (`contour.ts`); `room/` and `furniture.ts` draw the room per theme. A theme can have a landscape instead of walls (`scenery/`, shown by `Scenery.svelte`).
- **Texts** (`src/lib/i18n/`): every visible text is a key in both `en.ts` and `es.ts`.
- **Security**: the built app has a Content Security Policy in `vite.config.ts`. A new online service must be added to `connect-src` there, or its requests are blocked.

## Tests
Tests live in `tests/` and run in Node with `fake-indexeddb`. `tests/spineBaseline.test.ts` keeps a snapshot of every existing spine drawing: existing books must keep their look, so a changed snapshot is a bug unless the owner asked for that change. Do not update snapshots to make tests pass.

## Commits
- Do not commit every change. Commit only when you judge it relevant, such as a finished feature or a set of related changes that works.
- Before committing, run `npm test` and `npm run check` (and `npm run build` for config or screen changes).
- One topic for each commit: unrelated changes go in separate commits.
- Commit messages, in plain words that the owner understands:
  - Title: up to 60 characters, starts with a verb ("Fix", "Add", "Make"), and says what changes for whoever uses the app, not which code was touched. No "and" joining two topics.
  - Body, after an empty line: first what was wrong or missing and why it matters, then how it was solved. Short sentences or a few bullets, lines up to 72 characters. Leave it out only when the title says everything.
  - Name files or functions only when they help to find something later.
- Never push unless the owner asks: the repository is public.
