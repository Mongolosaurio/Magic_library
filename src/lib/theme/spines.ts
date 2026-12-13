import { BINDINGS, BOOK_KINDS, patternsOf, shapesOf, SPINE_HEIGHT, SPINE_PATTERNS, SPINE_WIDTH, type BookDetails } from '../data/types';

const palette = [
  ['#8e2f3c', '#f4c95d'],
  ['#25597a', '#e8dcb5'],
  ['#2f6b46', '#f0b84b'],
  ['#5a3a80', '#8fe3d0'],
  ['#9a5b24', '#fff0c2'],
  ['#23233f', '#b9a4ff'],
  ['#c9b68a', '#6b2d2d'],
  ['#7a2f66', '#ffd1e8'],
];

const between = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
const pick = <T>(items: readonly T[]) => items[between(0, items.length - 1)];

/** A random look for a new book. `anyKind` also picks scrolls, grimoires and others. */
export function randomSpine(anyKind = false): Pick<
  BookDetails,
  'spineColor' | 'accentColor' | 'spineHeight' | 'spineWidth' | 'spinePattern' | 'kind' | 'kindShape' | 'kindPattern' | 'binding'
> {
  const [spineColor, accentColor] = pick(palette);
  // Mostly bound books; now and then another kind, for surprise.
  const kind = anyKind && Math.random() < 0.4 ? pick(BOOK_KINDS) : 'book';
  return {
    spineColor,
    accentColor,
    spineHeight: between(SPINE_HEIGHT.min + 8, SPINE_HEIGHT.max),
    spineWidth: between(SPINE_WIDTH.min + 4, SPINE_WIDTH.max - 8),
    spinePattern: pick(SPINE_PATTERNS),
    ...(kind !== 'book' && { kind }),
    ...(anyKind && !shapesOf(kind).length && Math.random() < 0.4 && { binding: pick(BINDINGS) }),
    ...(shapesOf(kind).length && { kindShape: pick(shapesOf(kind)), kindPattern: pick(patternsOf(kind)) }),
  };
}

/** How bright a "#rrggbb" color looks, from 0 to 1. */
function luminance(color: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(color.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** How easy one color is to read on another: 1 (invisible) to 21. Text wants 4.5. */
export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Black or white, whichever is easier to read on the given color. */
export function readableOn(color: string): string {
  return luminance(color) > 0.179 ? '#000000' : '#ffffff';
}
