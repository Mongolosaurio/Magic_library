/** The default bookcase and row always exist. Things from deleted containers end up here. */
export const DEFAULT_BOOKCASE_ID = 'default-bookcase';
export const DEFAULT_ROW_ID = 'default-row';

import type { CustomFont } from '../fonts/fonts';
import type { PixelArt } from '../paint/art';
import type { ThemeId } from '../theme/definitions';

export const SPINE_PATTERNS = [
  'plain', 'bands', 'runes', 'gems', 'stars', 'scales', 'vines', 'chains', 'checkers',
  'lattice', 'waves', 'feathers', 'moons', 'sunburst', 'tree', 'filigree',
] as const;
export type SpinePattern = (typeof SPINE_PATTERNS)[number];

/** What stands on the shelf. `paper` and `bamboo` are scrolls; `jacket` has a dust jacket. */
export const BOOK_KINDS = [
  'book', 'worn', 'paper', 'bamboo', 'paperback', 'grimoire', 'jacket', 'tablet', 'crystal', 'journal', 'electronic',
] as const;
export type BookKind = (typeof BOOK_KINDS)[number];

/** Forms with shapes and patterns of their own, which `shape` and `spinePattern` do not touch. */
export type SpecialKind = Exclude<BookKind, 'book' | 'worn'>;
/** Shapes of each of those forms. The first one is the normal one. */
export const KIND_SHAPES = {
  paper: ['rollers', 'tapered', 'knobbed', 'sealed'],
  bamboo: ['tied', 'wideSlats', 'unrolled', 'capped'],
  paperback: ['softcover', 'softCorners', 'creased', 'slipcase'],
  grimoire: ['locked', 'spiked', 'clawed', 'crowned'],
  jacket: ['fullJacket', 'tornEdge', 'halfJacket', 'bellyBand'],
  tablet: ['slab', 'arched', 'broken', 'stepped'],
  crystal: ['faceted', 'pointed', 'cluster', 'framed'],
  journal: ['wrappedCord', 'strapped', 'stuffed', 'patched'],
  electronic: ['reader', 'cartridge', 'diskette', 'server'],
} as const satisfies Record<SpecialKind, readonly string[]>;
export type KindShape = (typeof KIND_SHAPES)[SpecialKind][number];
/** Patterns of each of those forms. The first one is the normal one. */
export const KIND_PATTERNS = {
  paper: ['blank', 'clouds', 'mountains', 'waves', 'calligraphy', 'blossoms'],
  bamboo: ['natural', 'darkBamboo', 'leaves', 'carved', 'crossedCords', 'redSeals'],
  paperback: ['solid', 'stripes', 'halftone', 'speedLines', 'twoColor', 'sunset'],
  grimoire: ['bare', 'runicCircle', 'eye', 'thorns', 'constellations', 'moonPhases'],
  jacket: ['smooth', 'artDeco', 'pinstripes', 'flowers', 'nightSky', 'hills'],
  tablet: ['smoothStone', 'glyphs', 'mossy', 'glowingCracks', 'spirals'],
  crystal: ['clear', 'innerLight', 'frozenStars', 'veins', 'bubbles'],
  journal: ['unmarked', 'map', 'stamps', 'pressedLeaves', 'compass'],
  electronic: ['circuits', 'dataRain', 'equalizer', 'pixelScreen'],
} as const satisfies Record<SpecialKind, readonly string[]>;
export type KindPattern = (typeof KIND_PATTERNS)[SpecialKind][number];

/** The shapes a form has of its own; none for bound books. */
export const shapesOf = (kind: BookKind = 'book'): readonly KindShape[] =>
  kind === 'book' || kind === 'worn' ? [] : KIND_SHAPES[kind];
export const patternsOf = (kind: BookKind = 'book'): readonly KindPattern[] =>
  kind === 'book' || kind === 'worn' ? [] : KIND_PATTERNS[kind];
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
/** What the cover of a bound book is made of. The first one is the normal one. */
export const BINDINGS = ['leather', 'wood', 'dragonHide', 'velvet', 'marble'] as const;
export type Binding = (typeof BINDINGS)[number];
export const EMBLEMS = ['moon', 'sword', 'crown', 'leaf', 'star', 'dragon', 'lotus'] as const;
export type Emblem = (typeof EMBLEMS)[number];

export const EFFECTS = [
  'glow', 'sparkles', 'flames', 'frost', 'lightning', 'mist', 'runes', 'petals', 'bubbles', 'shadow', 'ink',
  'galaxy', 'circle', 'vines', 'wisps',
  'fireflies', 'butterflies', 'hologram', 'glitch', 'current',
] as const;
export type Effect = (typeof EFFECTS)[number];

/** Which way the title is written on the spine. `auto` writes short titles across. */
export const TITLE_DIRECTIONS = ['auto', 'down', 'up', 'across'] as const;
export type TitleDirection = (typeof TITLE_DIRECTIONS)[number];
/** How the letters of the title look. */
export const TITLE_FINISHES = ['ink', 'gold', 'silver', 'embossed'] as const;
export type TitleFinish = (typeof TITLE_FINISHES)[number];
/** Metal parts on the spine, and which ones. */
export const METALS = ['gold', 'silver', 'iron'] as const;
export type Metal = (typeof METALS)[number];
export const FITTINGS = ['corners', 'clasp', 'both'] as const;
export type Fittings = (typeof FITTINGS)[number];
/** The bookmark ribbon: `auto` shows it while you are reading the book. */
export const RIBBONS = ['auto', 'on', 'off'] as const;
export type Ribbon = (typeof RIBBONS)[number];
export const VOLUME = { min: 1, max: 9999 } as const;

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
  /** Left out for leather. Only for bound books. */
  binding?: Binding;
  /** For the forms with their own shapes and patterns. Left out for the normal ones. */
  kindShape?: KindShape;
  kindPattern?: KindPattern;
  emblem?: Emblem;
  /** The title on the spine and the drawn cover. */
  titleFont?: string;
  titleSize?: number;
  titleColor?: string;
  /** Painted by hand; replaces the colors and pattern on the shelf. */
  spineArt?: PixelArt;
  /** Only used with painted spines. */
  hideSpineTitle?: boolean;
  /** A shorter text for the spine; the full title is used everywhere else. */
  spineText?: string;
  /** Left out for `auto`. */
  titleDirection?: TitleDirection;
  titleCapitals?: boolean;
  /** Letters spaced wider. */
  titleSpaced?: boolean;
  /** Left out for plain ink. */
  titleFinish?: TitleFinish;
  /** Metal corners or a clasp, in this metal. */
  metal?: Metal;
  fittings?: Fittings;
  /** Its number in a series. */
  volume?: number;
  /** Left out for `auto`. */
  ribbon?: Ribbon;
  ribbonColor?: string;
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

/** The details a book on the "want to read" list can have. */
export const WANTED_FIELDS = ['title', 'author', 'year', 'cover', 'notes', 'format', 'unit', 'total'] as const;
export type WantedDetails = Pick<BookDetails, (typeof WANTED_FIELDS)[number]>;

/** A book you want to read but have not started: it is not on a shelf yet. */
export interface WantedBook extends WantedDetails {
  id: string;
  /** When it was put on the list, as an ISO time: 2026-12-16T10:30:00.000Z */
  added: string;
}

export type ItemKind = 'book' | 'vidriera';

/** Where a book can be: loose on a row, or inside one of its vidrieras. */
export interface Place {
  rowId: string;
  /** Empty string for "loose on the row". */
  vidrieraId: string;
}

/** How the menus look. What is left out follows the theme. */
export interface MenuLook {
  background?: string;
  /** Titles, main buttons and what is selected. */
  accent?: string;
  border?: string;
  /** See `lib/fonts`. */
  font?: string;
}

export interface LibraryData {
  /** What you called your library. Left out for the name of the app. */
  name?: string;
  menu?: MenuLook;
  bookcases: Bookcase[];
  rows: Row[];
  vidrieras: Vidriera[];
  books: Book[];
  /** Painted pattern repeated over the background wall. */
  wall?: PixelArt;
  /** Fonts you uploaded. */
  fonts?: CustomFont[];
  /** Books you want to read. Left out when there are none. */
  wanted?: WantedBook[];
}
