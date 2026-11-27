// Which fonts exist, and checks for the files you upload.

/** Included with the app (see the imports in `main.ts`). All are openly licensed (OFL). */
export const BUILTIN_FONTS = {
  pixelify: 'Pixelify Sans',
  'press-start': 'Press Start 2P',
  vt323: 'VT323',
  medieval: 'MedievalSharp',
  blackletter: 'UnifrakturMaguntia',
  uncial: 'Uncial Antiqua',
  cinzel: 'Cinzel',
  fell: 'IM Fell English',
  handwritten: 'Caveat',
  brush: 'Kaushan Script',
} as const;

export const MAX_FONT_BYTES = 2 * 1024 * 1024;
export const TITLE_SIZE = { min: 8, normal: 12, max: 22 } as const;

/** A font you uploaded. */
export interface CustomFont {
  id: string;
  name: string;
  data: Blob;
}

export const customId = (id: string) => `custom:${id}`;
/** The name under which an uploaded font is known to the browser. */
export const customFamily = (id: string) => `custom-${id}`;

/** True for the ids that books and names may carry. */
export function isFontId(value: string): boolean {
  return Object.hasOwn(BUILTIN_FONTS, value) || /^custom:[0-9a-f]{1,64}$/.test(value);
}

/** CSS for `font-family`. A font that no longer exists falls back to the normal one. */
export function fontFamily(id: string | undefined): string | undefined {
  if (!id || !isFontId(id)) return undefined;
  const family = id.startsWith('custom:')
    ? customFamily(id.slice('custom:'.length))
    : BUILTIN_FONTS[id as keyof typeof BUILTIN_FONTS];
  return `'${family}', 'Pixelify Sans', sans-serif`;
}

/** The first bytes tell whether a file is a TrueType, OpenType or web font. */
export async function isFontFile(file: Blob): Promise<boolean> {
  const start = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const mark = String.fromCharCode(...start);
  return ['\u0000\u0001\u0000\u0000', 'OTTO', 'true', 'wOFF', 'wOF2'].includes(mark);
}
