// The list of books you want to read: they are not on a shelf until you start them.
import { tidySome, type LooseDetails } from './bookFields';
import { createBook } from './books';
import { db, newId, transaction } from './db';
import { WANTED_FIELDS, type BookDetails, type Place, type WantedDetails } from './types';

/** What is saved of the filled-in form: without empty values. */
export const tidyWanted = (form: LooseDetails): WantedDetails => tidySome(form, WANTED_FIELDS);

export async function addWanted(details: WantedDetails): Promise<string> {
  const id = newId();
  await db.wanted.add({ ...details, id, added: new Date().toISOString() });
  return id;
}

/** Replaces the details of an entry; it keeps the day it was added. */
export async function updateWanted(id: string, details: WantedDetails): Promise<void> {
  await transaction(async () => {
    const old = await db.wanted.get(id);
    if (old) await db.wanted.put({ ...details, id, added: old.added });
  });
}

export async function deleteWanted(id: string): Promise<void> {
  await db.wanted.delete(id);
}

/**
 * Puts the book on a shelf and takes it off the list, both at once: it is never lost or
 * on both. `relocated` means there was no room there, so it went somewhere else.
 */
export function startReading(
  id: string,
  details: BookDetails,
  place: Place,
): Promise<{ id: string; relocated: boolean }> {
  return transaction(async () => {
    const created = await createBook(details, place);
    await db.wanted.delete(id);
    return created;
  });
}
