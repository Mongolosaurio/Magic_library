// What the room can show, and the floor and rug of each theme. The things
// standing and hanging in the room are drawn in `room/pieces.ts`.
import type { ThemeId } from './definitions';
import type { FloorColors, FloorKind } from './room/floor';
import type { RugColors, RugMotif } from './room/rug';

export const PIECES = ['floor', 'walls', 'rug', 'chair', 'ladder', 'table', 'lamps', 'stats'] as const;
export type Piece = (typeof PIECES)[number];

export interface Furnishing {
  floor: { kind: FloorKind; colors: FloorColors };
  rug: { motif: RugMotif; colors: RugColors };
}

export const furniture: Record<ThemeId, Furnishing> = {
  tower: {
    floor: { kind: 'wood', colors: { wood: '#4d3320', 'wood-light': '#6e4b2e', 'wood-dark': '#2b1b10' } },
    rug: { motif: 'diamonds', colors: ['#6e2440', '#d9a838', '#2b1b3d'] },
  },
  forest: {
    floor: { kind: 'wood', colors: { wood: '#3f3a1f', 'wood-light': '#5c552c', 'wood-dark': '#242110' } },
    rug: { motif: 'leaves', colors: ['#2f5d3a', '#c9a94f', '#183b2a'] },
  },
  observatory: {
    floor: { kind: 'stone', colors: { wood: '#252f55', 'wood-light': '#3a4775', 'wood-dark': '#131a34' } },
    rug: { motif: 'stars', colors: ['#1d2f66', '#c9d6ff', '#0d1536'] },
  },
  dragon: {
    floor: { kind: 'rock', colors: { wood: '#34231f', 'wood-light': '#553c30', 'wood-dark': '#1a100e' } },
    rug: { motif: 'flames', colors: ['#7a1f14', '#ffc247', '#3a0f0a'] },
  },
  cottage: {
    floor: { kind: 'wood', colors: { wood: '#6a4a30', 'wood-light': '#8a6442', 'wood-dark': '#3d2818' } },
    rug: { motif: 'fret', colors: ['#d8c595', '#7a2a1c', '#5f6b45'] },
  },
  divine: {
    floor: { kind: 'jade', colors: { wood: '#79b0a0', 'wood-light': '#b5dcd0', 'wood-dark': '#4a8074' } },
    rug: { motif: 'clouds', colors: ['#e9f3ea', '#e0b84f', '#4fa88c'] },
  },
};
