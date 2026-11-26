# Librería de recuerdos

A pixel art magic library for the books you have read. It is a PWA: a web app that can be
installed on PC and phone and works offline. Interface in Spanish and English.

Your books are saved only on the device you use. Use **Settings > Export library** to back
them up or move them to another device. Online search sends the search text (and downloads
the chosen cover) to [Open Library](https://openlibrary.org).

## How the library is organised

Bookcase > shelf row > display case (optional; "vidriera" in Spanish and in the code) > book

- Drag books, display cases, rows (by the ≡ handle) and bookcase tabs to arrange them.
  On touch screens, press and hold. "Move to…" moves things between bookcases.
- Keyboard: Space starts and ends a drag, arrows move, Enter opens.
- Deleting a bookcase, row or display case never deletes books.

## Running it

You need [Node.js](https://nodejs.org). In a terminal, inside this folder:

| Command | What it does |
|---|---|
| `npm install` | Downloads the libraries (only the first time) |
| `npm run dev` | Starts the app for development; open the address it prints |
| `npm test` | Runs the automatic tests |
| `npm run check` | Looks for type mistakes |
| `npm run build` | Creates the final app in `dist/` |
| `npm run preview` | Serves the final app, with offline mode (run `build` first) |
| `npm run icons` | Redraws the app icons |

Each address keeps its own library, so `dev` (port 5173) and `preview` (port 4173) show
different books.

## Folders

| Path | Content |
|---|---|
| `src/main.ts`, `src/App.svelte` | Where the app starts |
| `src/lib/components/` | The pieces of the screen; each `.svelte` file has its logic, HTML and style |
| `src/lib/data/` | Saving and loading. Nothing else touches the database |
| `src/lib/search/` | Open Library search |
| `src/lib/i18n/` | Texts in English (`en.ts`) and Spanish (`es.ts`) |
| `src/lib/theme/` | Themes, colors and pixel art |
| `src/lib/ui.svelte.ts`, `src/lib/dnd.ts` | What is open on screen; drag and drop helpers |
| `tests/` | Automatic tests |
| `public/`, `scripts/` | App icons and the script that draws them |

## Easy first changes

- **A text:** edit it in `src/lib/i18n/en.ts` and `es.ts`.
- **A color:** edit a theme in `src/lib/theme/themes.ts`.
- **A new theme:** add an entry there, plus its name `theme_<id>` in both language files.
- **Spine color combinations:** the list in `src/lib/theme/spines.ts`.

## Ideas for later

Magic effects per book, bookcase appearance, ambience controls, publishing on GitHub Pages,
and a Play Store version with Capacitor.
