/**
 * Turns a text drawing into an image. Each character is one pixel; characters
 * missing from `colors` (like ".") are transparent.
 */
export function sprite(art: string[], colors: Record<string, string>): string {
  // Every spine asks for the same few pictures: each is made once.
  const key = JSON.stringify(colors);
  let made = sprites.get(art);
  if (!made) sprites.set(art, (made = new Map()));
  const known = made.get(key);
  if (known) return known;
  const url = draw(art, colors);
  made.set(key, url);
  return url;
}

const sprites = new WeakMap<string[], Map<string, string>>();

function draw(art: string[], colors: Record<string, string>): string {
  const pixels = art.flatMap((line, y) =>
    [...line].map((char, x) =>
      colors[char] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[char]}"/>` : '',
    ),
  );
  const width = art[0].length;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${art.length}" width="${width * 4}" height="${art.length * 4}" shape-rendering="crispEdges">${pixels.join('')}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export const runeArt = [
  'x...x',
  'xx.x.',
  'x.x..',
  'x....',
  '.....',
  '..x..',
  '.xxx.',
  'x.x.x',
  '..x..',
  '.....',
  '.....',
];

export const gemArt = [
  '.......',
  '..xxx..',
  '.xwxxx.',
  '..xxx..',
  '...x...',
  '.......',
  '.......',
  '.......',
];

/** Silhouette of the carved top of a bookcase (repeats sideways). */
export const crestArt = [
  '..............xxxx..............',
  '............xxxxxxxx............',
  '...xx......xxxxxxxxxx......xx...',
  '..xxxx...xxxxxxxxxxxxxx...xxxx..',
  '.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.',
  'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
];
