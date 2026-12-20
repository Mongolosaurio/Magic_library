// The pile of books to read, lying on the table.
import { blank, type Grid } from '../../paint/art';
import { tones } from '../../paint/color';
import { dot, outline, rect } from '../../paint/shapes';

/** The most books drawn, however long the list is. */
export const PILE_LIMIT = 3;

const WIDTH = 23;
const THICK = 6;
/** Left edge and length of each book, from the bottom one up: piled by hand, not straight. */
const BOOKS = [[1, 21], [3, 18], [1, 17]] as const;

/** One book for each on the list, up to three, seen from their spines. */
export function bookPile(count: number, colors: readonly string[]): Grid {
  const books = BOOKS.slice(0, Math.max(1, count));
  const grid = blank(WIDTH, books.length * THICK + 2);
  books.forEach(([x, long], i) => {
    const cloth = tones(colors[i % colors.length]);
    const y = grid.height - 1 - (i + 1) * THICK;
    rect(grid, x, y, long, THICK - 1, cloth.base);
    rect(grid, x, y, long, 1, cloth.shine);
    rect(grid, x, y + THICK - 2, long, 1, cloth.dark);
    // A dark line keeps it apart from the book underneath.
    rect(grid, x, y + THICK - 1, long, 1, cloth.deep);
    // Golden bands, and a label where the title goes.
    for (const band of [x + 2, x + long - 3]) {
      rect(grid, band, y, 1, THICK - 1, '#e3b23c');
      dot(grid, band, y, '#fff0b0');
    }
    rect(grid, x + 6, y + 2, long - 12, 1, '#f2e6c4');
  });
  outline(grid, '#160b08');
  return grid;
}
