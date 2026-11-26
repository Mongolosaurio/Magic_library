// Painted patterns of bookcases and of the wall.
import type { PixelArt } from '../paint/art';
import { db, transaction } from './db';

/** Pass nothing to go back to the normal wood. */
export function setWoodArt(bookcaseId: string, art: PixelArt | undefined): Promise<void> {
  return transaction(async () => {
    await db.bookcases
      .where(':id')
      .equals(bookcaseId)
      .modify((bookcase) => {
        if (art) bookcase.woodArt = art;
        else delete bookcase.woodArt;
      });
  });
}

export async function setWallArt(art: PixelArt | undefined): Promise<void> {
  if (art) await db.settings.put({ id: 'wall', art });
  else await db.settings.delete('wall');
}
