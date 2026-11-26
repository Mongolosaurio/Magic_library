/**
 * Turns a text drawing into an image. Each character is one pixel; characters
 * missing from `colors` (like ".") are transparent.
 */
export function sprite(art: string[], colors: Record<string, string>): string {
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

const candleBody = [
  '....kk.....',
  '..wwkkww...',
  '..wwwwwsd..',
  '.wwwwwwsd..',
  '.wwwwwwssd.',
  '..wwwwwsd..',
  '..wwwwssd..',
  '..wwwwssd..',
  'ggwwwwssdgg',
  'gbbbbbbbbbg',
  '.gbbbbbbbg.',
  '...gbbbg...',
  '..bbbbbbb..',
];

/** Two moments of the flame, shown one after the other. */
export const candleArt = [
  [
    '.....y.....',
    '....yy.....',
    '....yoy....',
    '...yooy....',
    '...yoroy...',
    '....yry....',
    ...candleBody,
  ],
  [
    '......y....',
    '.....yy....',
    '....yoy....',
    '....yooy...',
    '...yoroy...',
    '....yry....',
    ...candleBody,
  ],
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
