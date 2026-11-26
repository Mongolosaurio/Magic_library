// How bookcases and the wall look.
import type { PixelArt } from '../paint/art';
import { db, transaction } from './db';
import type { BookcaseLook } from './types';

/** Changes some choices. Pass `undefined` for one to go back to the normal look. */
export function setLook(bookcaseId: string, look: BookcaseLook): Promise<void> {
  return transaction(async () => {
    await db.bookcases
      .where(':id')
      .equals(bookcaseId)
      .modify((bookcase) => {
        for (const [key, value] of Object.entries(look)) {
          if (value === undefined) delete bookcase[key as keyof BookcaseLook];
          else Object.assign(bookcase, { [key]: value });
        }
      });
  });
}

export async function setWallArt(art: PixelArt | undefined): Promise<void> {
  if (art) await db.settings.put({ id: 'wall', art });
  else await db.settings.delete('wall');
}
