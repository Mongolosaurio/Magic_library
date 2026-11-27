// Which detailed drawings each theme uses. Themes not listed yet still use the
// simple drawings in `../furniture.ts`.
import type { ThemeId } from '../definitions';
import type { LadderColors } from './ladder';
import type { Piece } from './piece';
import { armchair } from './seats';
import { desk } from './tables';

export interface Pieces {
  seat: () => Piece;
  table: () => Piece;
  ladder: LadderColors;
}

export const pieces: Partial<Record<ThemeId, Pieces>> = {
  tower: {
    seat: () => armchair({ cloth: '#7a2f4e', wood: '#6e4526', trim: '#e3b23c' }),
    table: () => desk({ wood: '#8a5a2e', cloth: '#7a2f4e', metal: '#d9a838' }),
    ladder: { wood: '#8a5a2e', metal: '#7d7a86' },
  },
};
