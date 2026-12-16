// How bookcases and the wall look.
import type { PixelArt } from '../paint/art';
import { db, transaction } from './db';
import type { BookcaseLook, MenuLook } from './types';

/** An empty name goes back to the name of the app. */
export async function setLibraryName(name: string): Promise<void> {
  const typed = name.trim();
  if (typed) await db.settings.put({ id: 'name', name: typed });
  else await db.settings.delete('name');
}

/** Changes some choices for the menus. An empty one goes back to following the theme. */
export function setMenuLook(changes: MenuLook): Promise<void> {
  return transaction(async () => {
    const saved = await db.settings.get('menu');
    const look: MenuLook = { ...(saved?.id === 'menu' && saved.look), ...changes };
    for (const key of Object.keys(look) as (keyof MenuLook)[]) if (!look[key]) delete look[key];
    if (Object.keys(look).length) await db.settings.put({ id: 'menu', look });
    else await db.settings.delete('menu');
  });
}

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
