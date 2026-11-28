/** The default bookcase and row always exist. Things from deleted containers end up here. */
export const DEFAULT_BOOKCASE_ID = 'default-bookcase';
export const DEFAULT_ROW_ID = 'default-row';

import type { CustomFont } from '../fonts/fonts';
import type { PixelArt } from '../paint/art';
import type { ThemeId } from '../theme/definitions';

export const SPINE_PATTERNS = ['plain', 'bands', 'runes', 'gems'] as const;
export type SpinePattern = (typeof SPINE_PATTERNS)[number];

/** What stands on the shelf. `paper` and `bamboo` are scrolls. */
export const BOOK_KINDS = ['book', 'worn', 'paper', 'bamboo'] as const;
export type BookKind = (typeof BOOK_KINDS)[number];
/** What the book is. The first one is the normal one. */
export const FORMATS = ['book', 'manga', 'manhwa', 'manhua', 'lightNovel', 'webNovel'] as const;
export type Format = (typeof FORMATS)[number];
/** What progress is counted in. */
export const UNITS = ['page', 'chapter'] as const;
export type Unit = (typeof UNITS)[number];

/** How far you were in a book on a day. */
export interface ProgressNote {
  /** Format: YYYY-MM-DD */
  date: string;
  /** The page or chapter, in the unit of the book. */
  at: number;
}
/** Outline of the spine, for the normal kind of book. */
export const SHAPES = ['straight', 'rounded', 'raised', 'ornate'] as const;
export type Shape = (typeof SHAPES)[number];
export const EMBLEMS = ['moon', 'sword', 'crown', 'leaf', 'star', 'dragon', 'lotus'] as const;
export type Emblem = (typeof EMBLEMS)[number];

export const EFFECTS = ['glow', 'sparkles'] as const;
export type Effect = (typeof EFFECTS)[number];

/** Choices for how a bookcase looks. The first of each is the normal one. */
export const MATERIALS = ['theme', 'oak', 'walnut', 'stone', 'crystal'] as const;
export const PLATES = ['plain', 'gold', 'parchment'] as const;
export const FRAMES = ['wood', 'gold', 'iron'] as const;

export interface BookcaseLook {
  /** Theme of the whole room while this bookcase is open. Left out to follow Settings. */
  style?: ThemeId;
  material?: (typeof MATERIALS)[number];
  plate?: (typeof PLATES)[number];
  /** Frame of its vidrieras. */
  frame?: (typeof FRAMES)[number];
  /** Painted pattern repeated over the bookcase. */
  woodArt?: PixelArt;
}

export const SPINE_HEIGHT = { min: 90, max: 140 } as const;
export const SPINE_WIDTH = { min: 24, max: 48 } as const;

/** How the name of a bookcase, row or vidriera is written. */
export interface NameStyle {
  /** See `lib/fonts`. Left out for the normal font. */
  nameFont?: string;
  nameColor?: string;
}

export interface Bookcase extends BookcaseLook, NameStyle {
  id: string;
  /** Empty for the default bookcase until you rename it (the screen shows a translated name). */
  name: string;
  position: number;
}

export interface Row extends NameStyle {
  id: string;
  bookcaseId: string;
  name: string;
  position: number;
}

/** Choices for one display case. */
export const CASE_FRAMES = ['wood', 'gold', 'iron', 'jade'] as const;
export const CASE_TOPS = ['cornice', 'arch', 'pointed'] as const;
export const CASE_GLASSES = ['clear', 'blue', 'green', 'amber'] as const;

export interface CaseStyle {
  /** Left out to follow the frame chosen for the bookcase. */
  frame?: (typeof CASE_FRAMES)[number];
  /** Left out for the square cornice. */
  top?: (typeof CASE_TOPS)[number];
  /** Left out for clear glass. */
  glass?: (typeof CASE_GLASSES)[number];
}

export interface Vidriera extends NameStyle, CaseStyle {
  id: string;
  rowId: string;
  name: string;
  /** Distance from the left end of the row, in shelf units. */
  x: number;
  /** Outer width, frame included. */
  width: number;
}

export interface BookDetails {
  title: string;
  author: string;
  year?: number;
  /** Format: YYYY-MM-DD */
  dateRead?: string;
  /** 1 to 5 */
  rating?: number;
  notes?: string;
  cover?: Blob;
  /** Painted by hand; shown instead of the cover picture. */
  coverArt?: PixelArt;
  spineColor: string;
  accentColor: string;
  spineHeight: number;
  spineWidth: number;
  spinePattern: SpinePattern;
  /** Left out for a normal book. */
  format?: Format;
  /** What progress is counted in. Left out for pages. */
  unit?: Unit;
  /** How many pages or chapters the book has, if you know. */
  total?: number;
  /** Oldest first. */
  progress?: ProgressNote[];
  /** Left out for a normal book. */
  kind?: BookKind;
  /** Left out for a straight one. */
  shape?: Shape;
  emblem?: Emblem;
  /** The title on the spine and the drawn cover. */
  titleFont?: string;
  titleSize?: number;
  titleColor?: string;
  /** Painted by hand; replaces the colors and pattern on the shelf. */
  spineArt?: PixelArt;
  /** Only used with painted spines. */
  hideSpineTitle?: boolean;
  /** A magic effect on the shelf, in the chosen color. */
  effect?: Effect;
  effectColor?: string;
}

export interface Book extends BookDetails {
  id: string;
  rowId: string;
  /** Empty string when the book stands loose on the row. */
  vidrieraId: string;
  /** Distance from the left end of the row, or from the inside of the vidriera. */
  x: number;
}

export type ItemKind = 'book' | 'vidriera';

/** Where a book can be: loose on a row, or inside one of its vidrieras. */
export interface Place {
  rowId: string;
  /** Empty string for "loose on the row". */
  vidrieraId: string;
}

export interface LibraryData {
  bookcases: Bookcase[];
  rows: Row[];
  vidrieras: Vidriera[];
  books: Book[];
  /** Painted pattern repeated over the background wall. */
  wall?: PixelArt;
  /** Fonts you uploaded. */
  fonts?: CustomFont[];
}
