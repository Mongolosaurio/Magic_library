// Makes uploaded fonts available to the browser.
import { addFont } from '../data/fonts';
import { customFamily, customId, isFontFile, MAX_FONT_BYTES, type CustomFont } from './fonts';

const loaded = new Map<string, FontFace>();

async function face(id: string, data: Blob): Promise<FontFace> {
  return new FontFace(customFamily(id), await data.arrayBuffer()).load();
}

// Updates wait for the one before, so a font is never loaded twice at once.
let queue = Promise.resolve();

/** Loads new fonts and forgets deleted ones. Call it whenever the library changes. */
export function syncFonts(fonts: CustomFont[]): Promise<void> {
  queue = queue.then(() => sync(fonts));
  return queue;
}

async function sync(fonts: CustomFont[]): Promise<void> {
  for (const [id, font] of loaded) {
    if (!fonts.some((item) => item.id === id)) {
      document.fonts.delete(font);
      loaded.delete(id);
    }
  }
  for (const font of fonts) {
    if (loaded.has(font.id)) continue;
    try {
      const ready = await face(font.id, font.data);
      document.fonts.add(ready);
      loaded.set(font.id, ready);
    } catch (error) {
      console.warn(`The font "${font.name}" could not be loaded`, error);
    }
  }
}

export type FontProblem = 'fontTooBig' | 'fontInvalid';

/** Checks an uploaded file and saves it. Returns the font id to use, or the problem. */
export async function importFont(file: File): Promise<{ id: string } | { problem: FontProblem }> {
  if (file.size > MAX_FONT_BYTES) return { problem: 'fontTooBig' };
  if (!(await isFontFile(file))) return { problem: 'fontInvalid' };
  try {
    // The browser has the last word on whether it can use it.
    await face('check', file);
  } catch {
    return { problem: 'fontInvalid' };
  }
  const name = file.name.replace(/\.[^.]*$/, '').slice(0, 60) || 'Font';
  return { id: customId(await addFont(name, file)) };
}
