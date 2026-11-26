// What is open on screen. Shared by all components.
import type { Place } from './data/books';
import type { BookDetails } from './data/types';
import { readPref, writePref } from './prefs';

export type Dialog =
  | { type: 'bookForm'; bookId?: string; place?: Place; prefill?: Partial<BookDetails>; coverMissing?: boolean }
  | { type: 'bookDetail'; bookId: string }
  | { type: 'vidriera'; id: string }
  | { type: 'move'; kind: 'book' | 'vidriera'; id: string }
  | { type: 'search'; place: Place }
  | { type: 'settings' };

interface Question {
  message: string;
  /** Present when we ask for a text; absent for a yes/no question. */
  initial?: string;
  answer: (value: string | null) => void;
}

export const ui = $state({
  dialog: null as Dialog | null,
  question: null as Question | null,
  bookcaseId: readPref('bookcase') ?? '',
  draggingVidriera: false,
  error: false,
});

export function open(dialog: Dialog): void {
  ui.dialog = dialog;
}

export function close(): void {
  ui.dialog = null;
}

export function showBookcase(id: string): void {
  ui.bookcaseId = id;
  writePref('bookcase', id);
}

function ask(message: string, initial?: string): Promise<string | null> {
  return new Promise((resolve) => {
    ui.question = {
      message,
      initial,
      answer: (value) => {
        ui.question = null;
        resolve(value);
      },
    };
  });
}

/** Resolves to the trimmed name, or null if cancelled. */
export async function askName(message: string, initial = ''): Promise<string | null> {
  return (await ask(message, initial))?.trim() || null;
}

export async function confirmAction(message: string): Promise<boolean> {
  return (await ask(message)) !== null;
}
