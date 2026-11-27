import { db, newId } from './db';

export async function addFont(name: string, data: Blob): Promise<string> {
  const id = newId();
  await db.fonts.add({ id, name, data });
  return id;
}

/** Texts that used it go back to the normal font. */
export async function deleteFont(id: string): Promise<void> {
  await db.fonts.delete(id);
}
