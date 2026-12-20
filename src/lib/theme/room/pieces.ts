// The furniture each theme puts in its room.
import type { Grid } from '../../paint/art';
import type { ThemeId } from '../definitions';
import {
  cottageCandles, divineCandles, dragonCandles, forestCandles, observatoryCandles, towerCandles,
  type CandleDesign,
} from './candles';
import type { LadderColors } from './ladder';
import { brassLantern, brazier, floatingCrystal, leafLantern, paperLantern, starLantern } from './lamps';
import type { Piece } from './piece';
import { astrolabe, crystalBall, dragonEgg, jadeMirror, treeRings, wallScroll } from './relics';
import { armchair, cushion, lotusSeat, throne } from './seats';
import { desk, globeTable, incenseTable, teaTable, treasureChest } from './tables';

export interface Pieces {
  seat: () => Piece;
  table: () => Piece;
  /** The lamp hanging on each side, with its chain. */
  lamp: () => Grid;
  /** The magic object on the wall that opens the reading statistics. */
  relic: () => Grid;
  candle: CandleDesign;
  ladder: LadderColors;
  /** Covers of the pile of books to read, from the bottom one up. */
  books: [string, string, string];
}

export const pieces: Record<ThemeId, Pieces> = {
  tower: {
    seat: () => armchair({ cloth: '#7a2f4e', wood: '#6e4526', trim: '#e3b23c' }),
    table: () => desk({ wood: '#8a5a2e', cloth: '#7a2f4e', metal: '#d9a838' }),
    lamp: () => brassLantern('#b8892f'),
    relic: crystalBall,
    candle: towerCandles,
    ladder: { wood: '#8a5a2e', metal: '#7d7a86' },
    books: ['#7a2f4e', '#2f5a6e', '#4a3a7a'],
  },
  forest: {
    seat: () => armchair({ cloth: '#47732f', wood: '#6b4a24', trim: '#e8d27a' }, 'leaves'),
    table: () => desk({ wood: '#7a5a2c', cloth: '#47732f', metal: '#c9a94f' }, true),
    lamp: () => leafLantern('#7a5a2c'),
    relic: treeRings,
    candle: forestCandles,
    ladder: { wood: '#6b5a2e', metal: '#8a8a6a' },
    books: ['#47732f', '#8a4a24', '#5a6b8a'],
  },
  observatory: {
    seat: () => armchair({ cloth: '#2c4a8a', wood: '#46568a', trim: '#c9d6ff' }, 'stars'),
    table: () => globeTable({ wood: '#4a5a8c', metal: '#c9962c' }),
    lamp: () => starLantern('#9aa8cc'),
    relic: astrolabe,
    candle: observatoryCandles,
    ladder: { wood: '#b8892f', metal: '#e6bd5a', style: 'metal' },
    books: ['#2c4a8a', '#6a3a7a', '#2f6e6a'],
  },
  dragon: {
    seat: () => throne({ stone: '#66544f', cloth: '#8e2418', gold: '#e0a832' }),
    table: () => treasureChest({ wood: '#7a4a24', iron: '#6a6470', gold: '#f0b53c' }),
    lamp: () => brazier('#6a6470'),
    relic: dragonEgg,
    candle: dragonCandles,
    ladder: { wood: '#5b5560', metal: '#9a949f', style: 'metal' },
    books: ['#8e2418', '#3a3440', '#8a5a1e'],
  },
  cottage: {
    seat: () => cushion({ cloth: '#a8362a', trim: '#f0c060', mat: '#b89a58' }),
    table: () => teaTable({ wood: '#7a2e1a', trim: '#d8a850', pot: '#9cc4ac' }),
    lamp: () => paperLantern('#c9321f'),
    relic: wallScroll,
    candle: cottageCandles,
    ladder: { wood: '#b8a24c', metal: '#7a3a1c', style: 'bamboo' },
    books: ['#2f4a5a', '#a8362a', '#5f6b45'],
  },
  divine: {
    seat: () => lotusSeat({ petal: '#f1a8c0', base: '#4fa88c', gold: '#f0cd6a' }),
    table: () => incenseTable({ jade: '#3f8a74', gold: '#e0b84f' }),
    lamp: () => floatingCrystal('#7fd0e0'),
    relic: jadeMirror,
    candle: divineCandles,
    ladder: { wood: '#e0b84f', metal: '#fff0b0', style: 'metal' },
    books: ['#2f7a6a', '#b0587a', '#4a6aa8'],
  },
};
