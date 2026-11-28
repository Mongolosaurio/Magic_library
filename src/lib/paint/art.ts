/** A pixel drawing, as it is saved. */
export interface PixelArt {
  width: number;
  height: number;
  /** Colors like "#a1b2c3". */
  palette: string[];
  /** Row by row. 0 is transparent; 1 is the first color of the palette. */
  pixels: number[];
}

/** Size of a painted cover, in art pixels. */
export const COVER_ART = { width: 70, height: 100 } as const;

/** Size of the repeating patterns (wood and wall). */
export const TILE_ART = { width: 32, height: 32 } as const;

/** The same drawing while it is being edited: one color per pixel, '' if transparent. */
export interface Grid {
  width: number;
  height: number;
  cells: string[];
}

export function blank(width: number, height: number, color = ''): Grid {
  return { width, height, cells: Array<string>(width * height).fill(color) };
}

export function toArt({ width, height, cells }: Grid): PixelArt {
  const palette: string[] = [];
  const numbers = new Map<string, number>([['', 0]]);
  const pixels = cells.map((color) => {
    if (!numbers.has(color)) numbers.set(color, palette.push(color));
    return numbers.get(color)!;
  });
  return { width, height, palette, pixels };
}

export function toGrid({ width, height, palette, pixels }: PixelArt): Grid {
  return { width, height, cells: pixels.map((n) => (n ? palette[n - 1] : '')) };
}

/** Stretches or shrinks a drawing, keeping hard pixel edges. */
export function resize(grid: Grid, width: number, height: number): Grid {
  const result = blank(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const fromX = Math.floor(((x + 0.5) * grid.width) / width);
      const fromY = Math.floor(((y + 0.5) * grid.height) / height);
      result.cells[y * width + x] = grid.cells[fromY * grid.width + fromX];
    }
  }
  return result;
}

const urls = new WeakMap<PixelArt, string>();
const keys = new WeakMap<PixelArt, string>();
// The same drawing comes back as a new object after every save, so pictures are also
// kept by content. Only the latest ones, so that memory does not grow forever.
const byContent = new Map<string, string>();
const KEEP = 400;

/** A short text that is the same for drawings with the same pixels and colors. */
export function artKey(art: PixelArt): string {
  let key = keys.get(art);
  if (key) return key;
  // FNV-1a: a quick fingerprint of all the numbers and colors.
  let hash = 0x811c9dc5;
  const add = (n: number) => (hash = Math.imul(hash ^ n, 0x01000193));
  for (const pixel of art.pixels) add(pixel);
  for (const color of art.palette) for (let i = 0; i < color.length; i++) add(color.charCodeAt(i));
  key = `${art.width}x${art.height}:${art.palette.length}:${(hash >>> 0).toString(36)}`;
  keys.set(art, key);
  return key;
}

/** The drawing as an image usable in CSS. It can be stretched to any size. */
export function artUrl(art: PixelArt): string {
  let url = urls.get(art) ?? byContent.get(artKey(art));
  if (url) {
    urls.set(art, url);
    return url;
  }
  const { width, height, palette, pixels } = art;
  // One path per color; neighbours of the same color are drawn as one strip.
  const paths = palette.map(() => '');
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; ) {
      const color = pixels[y * width + x];
      let end = x + 1;
      while (end < width && pixels[y * width + end] === color) end++;
      if (color) paths[color - 1] += `M${x} ${y}h${end - x}v1h${x - end}z`;
      x = end;
    }
  }
  const body = paths.map((d, i) => (d ? `<path fill="${palette[i]}" d="${d}"/>` : '')).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width * 4}" height="${height * 4}" preserveAspectRatio="none" shape-rendering="crispEdges">${body}</svg>`;
  url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  urls.set(art, url);
  byContent.set(artKey(art), url);
  if (byContent.size > KEEP) byContent.delete(byContent.keys().next().value!);
  return url;
}
