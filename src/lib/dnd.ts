import { TRIGGERS, type DndEvent } from 'svelte-dnd-action';
import type { Book, LibraryData, Vidriera } from './data/types';
import { ui } from './ui.svelte';

export const FLIP_MS = 150;
/** On touch screens you press and hold this long to drag, so swiping still scrolls. */
export const TOUCH_DELAY_MS = 300;

export type BookItem = { id: string; kind: 'book'; book: Book };
export type VidrieraItem = { id: string; kind: 'vidriera'; vidriera: Vidriera };
export type Item = BookItem | VidrieraItem;

export function bookItems(data: LibraryData, vidrieraId: string): BookItem[] {
  return data.books
    .filter((book) => book.vidrieraId === vidrieraId)
    .map((book) => ({ id: book.id, kind: 'book', book }));
}

export function rowItems(data: LibraryData, rowId: string): Item[] {
  const items: Item[] = [
    ...data.vidrieras
      .filter((vidriera) => vidriera.rowId === rowId)
      .map((vidriera): Item => ({ id: vidriera.id, kind: 'vidriera', vidriera })),
    ...data.books
      .filter((book) => book.rowId === rowId && !book.vidrieraId)
      .map((book): Item => ({ id: book.id, kind: 'book', book })),
  ];
  const position = (item: Item) => (item.kind === 'book' ? item.book : item.vidriera).position;
  return items.sort((a, b) => position(a) - position(b));
}

/** Remembers that a vidriera is being dragged, so vidrieras refuse to receive it. */
export function trackDrag(event: CustomEvent<DndEvent<Item>>): void {
  const { items, info } = event.detail;
  if (info.trigger === TRIGGERS.DRAG_STARTED) {
    ui.draggingVidriera = items.some((item) => item.id === info.id && item.kind === 'vidriera');
  }
}
