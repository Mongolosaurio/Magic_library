/** The default bookcase and row always exist. Things from deleted containers end up here. */
export const DEFAULT_BOOKCASE_ID = 'default-bookcase';
export const DEFAULT_ROW_ID = 'default-row';

export const SPINE_PATTERNS = ['plain', 'bands', 'runes', 'gems'] as const;
export type SpinePattern = (typeof SPINE_PATTERNS)[number];

export const SPINE_HEIGHT = { min: 90, max: 140 } as const;
export const SPINE_WIDTH = { min: 24, max: 48 } as const;

export interface Bookcase {
  id: string;
  /** Empty for the default bookcase until you rename it (the screen shows a translated name). */
  name: string;
  position: number;
}

export interface Row {
  id: string;
  bookcaseId: string;
  name: string;
  position: number;
}

export interface Vidriera {
  id: string;
  rowId: string;
  name: string;
  /** Shares one numbering with the loose books of the same row. */
  position: number;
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
  spineColor: string;
  accentColor: string;
  spineHeight: number;
  spineWidth: number;
  spinePattern: SpinePattern;
}

export interface Book extends BookDetails {
  id: string;
  rowId: string;
  /** Empty string when the book stands loose on the row. */
  vidrieraId: string;
  position: number;
}

/** One thing standing on a row. */
export interface RowEntry {
  kind: 'book' | 'vidriera';
  id: string;
}

export interface LibraryData {
  bookcases: Bookcase[];
  rows: Row[];
  vidrieras: Vidriera[];
  books: Book[];
}
