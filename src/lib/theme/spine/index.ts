// Spine pictures for the screen, kept once made: many books share a look.
import { BOOK_FIELDS } from '../../data/bookFields';
import { patternsOf, shapesOf, type BookDetails } from '../../data/types';
import { artUrl, toArt } from '../../paint/art';
import { pngUrl } from '../../paint/canvas';
import { drawSpine, type SpineLook, type TitleArea } from './draw';

export type { TitleArea } from './draw';

/** What of a book changes its drawing. */
export function spineLook(book: BookDetails): SpineLook {
  // A choice of another form is ignored: the normal one is drawn.
  const own = <T>(choices: readonly T[], value: T | undefined) =>
    value !== undefined && choices.includes(value) ? value : undefined;
  return {
    width: book.spineWidth,
    height: book.spineHeight,
    kind: book.kind ?? BOOK_FIELDS.kind.normal,
    pattern: book.spinePattern,
    shape: book.shape ?? BOOK_FIELDS.shape.normal,
    color: book.spineColor,
    accent: book.accentColor,
    binding: book.binding,
    kindShape: own(shapesOf(book.kind), book.kindShape),
    kindPattern: own(patternsOf(book.kind), book.kindPattern),
    emblem: book.emblem,
    metal: book.metal,
    fittings: book.fittings,
    volume: book.volume,
  };
}

const pictures = new Map<string, { url: string; area: TitleArea }>();
const KEEP = 3000;

/** The spine as an image usable in CSS, and where its title goes. */
export function spinePicture(look: SpineLook): { url: string; area: TitleArea } {
  const key = JSON.stringify(look);
  let picture = pictures.get(key);
  if (!picture) {
    const { grid, area } = drawSpine(look);
    picture = { url: pngUrl(grid) ?? artUrl(toArt(grid)), area };
    pictures.set(key, picture);
    if (pictures.size > KEEP) pictures.delete(pictures.keys().next().value!);
  }
  return picture;
}
