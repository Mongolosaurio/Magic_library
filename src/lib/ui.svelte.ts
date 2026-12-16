// What is open on screen. Shared by all components.
import type { BookDetails, Format, ItemKind, Place, WantedDetails } from './data/types';
import { readPref, writePref } from './prefs';

export type Dialog =
  /** `wantedId`: the book comes from the "want to read" list, and leaves it when saved. */
  | { type: 'bookForm'; bookId?: string; place?: Place; prefill?: Partial<BookDetails>; coverMissing?: boolean; wantedId?: string }
  /** `back` is the window to return to when the book is closed. */
  | { type: 'bookDetail'; bookId: string; back?: Dialog }
  /** The rest says where you were, to come back to the same place. */
  | { type: 'statistics'; bookcaseId?: string; format?: Format; year?: number; tab?: string; calendarYear?: number; day?: string; focus?: string }
  | { type: 'vidriera'; id: string }
  | { type: 'move'; kind: ItemKind; id: string }
  /** Without a place, what you pick goes on the "want to read" list. */
  | { type: 'search'; place?: Place }
  | { type: 'wanted' }
  | { type: 'wantedForm'; id?: string; prefill?: Partial<WantedDetails>; coverMissing?: boolean }
  | { type: 'appearance'; bookcaseId: string }
  | { type: 'nameStyle'; kind: 'bookcase' | 'row' | 'vidriera'; id: string }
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
  /** Off when the app opens: nothing can be moved, renamed or deleted by accident. */
  editing: false,
  /** A short message shown for a few seconds. */
  notice: null as 'noRoom' | 'relocated' | null,
  error: false,
});

export function open(dialog: Dialog): void {
  ui.dialog = dialog;
}

export function close(): void {
  ui.dialog = null;
}

let noticeTimer: ReturnType<typeof setTimeout>;

export function notify(notice: NonNullable<typeof ui.notice>): void {
  ui.notice = notice;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => (ui.notice = null), 4000);
}

export function showBookcase(id: string): void {
  ui.bookcaseId = id;
  writePref('bookcase', id);
}

function ask(message: string, initial?: string): Promise<string | null> {
  // An open question is cancelled, so whatever waits for it does not wait forever.
  ui.question?.answer(null);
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
