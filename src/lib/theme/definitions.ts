// To add a theme: add an entry here and its name (theme_<id>) in the two language files.
import type { Grid } from '../paint/art';
import type { SceneryId } from './scenery';
import type { Texture } from './textures';
import { cave, clouds, fromText, lattice } from './walls';

export interface Theme {
  colors: {
    bg: string;
    panel: string;
    text: string;
    muted: string;
    accent: string;
    'accent-text': string;
    wood: string;
    'wood-light': string;
    'wood-dark': string;
    back: string;
    glass: string;
    spark: string;
  };
  wallpaper: Grid;
  /** Landscape seen instead of the wallpaper and the side walls, unless the user painted a wall. */
  scenery?: SceneryId;
  /** Pattern of the bookcases when no other material is chosen. */
  texture: Texture;
  /** What floats in the air. */
  particle: 'spark' | 'ember' | 'petal' | 'mote';
}

// Walls: 32 x 32 drawings that repeat in every direction.
const stones = {
  art: [
    'ccccccccccccccccdccccccccccccccc',
    'caaaaaaaaaaaaaaadcaaaaaaaaaaaaaa',
    'caaaaaaaaaaaaaaadcaaaaaaaaaaaaaa',
    'caaaaaaaaaaaaaaadcaaaaaaaadaaaaa',
    'caaaadaaaaaaaaaadcaaaaaaadaaaaaa',
    'caaaaaaaaaaaaaaadcaaaaaaaaaaaaaa',
    'caaaaaaaaaaaaaaadcaaaaaaaaaaaaaa',
    'dddddddddddddddddddddddddddddddd',
    'cccccccdccccccccccccccccdccccccc',
    'aaaaaaadcaaaaaaaaaaaaaaadcaaaaaa',
    'aaaaaaadcaaaaaaaaaaaaaaadcaaaaaa',
    'aaaaaaadcaaaaaadaaaaaaaadcaaaaaa',
    'aaaaaaadcaaaaaaaaaaaaaaadcaaaaaa',
    'aaaaaaadcaaaaaaaaaaaaaaadcaaaaaa',
    'aaaaaaadcaaaaaaaaaaamaaadcaaaaaa',
    'dddddddddddddddddddmmmdddddddddd',
    'ccccccccccccccccdccccccccccccccc',
    'caaaaaaaaaaaaaaadcaaaaaaaaaaaaaa',
    'caaaaaaaaaaaaaaadcaaaaaaaaaaaaaa',
    'caaaaaaaaaaaaaaadcaaaaaaaadaaaaa',
    'caaaadaaaaaaaaaadcaaaaaaadaaaaaa',
    'caaaaaaaaaaaaaaadcaaaaaaaaaaaaaa',
    'caaaaaaaaaaaaaaadcaaaaaaaaaaaaaa',
    'dddddddddddddddddddddddddddddddd',
    'cccccccdccccccccccccccccdccccccc',
    'aaaaaaadcaaaaaaaaaaaaaaadcaaaaaa',
    'aaaaaaadcaaaaaaaaaaaaaaadcaaaaaa',
    'aaaaaaadcaaaaaadaaaaaaaadcaaaaaa',
    'aaaaaaadcaaaaaaaaaaaaaaadcaaaaaa',
    'aaaaaaadcaaaaaaaaaaaaaaadcaaaaaa',
    'aaaaaaadcaaaaaaaaaaamaaadcaaaaaa',
    'dddddddddddddddddddmmmdddddddddd',
  ],
  colors: { a: '#251d38', c: '#2f2647', d: '#161024', m: '#223a35' },
};

const leaves = {
  art: [
    '................................',
    '....aa..................b.......',
    '...aaac................bbb......',
    '..aaacc...............bbcb......',
    '..aacc.........f.......bc.......',
    '...cs...................s.......',
    '....s..................s........',
    '.....s....aaa.........s.........',
    '......sssaaccc.................r',
    '..........aacc..................',
    '...................bbb..........',
    '.....f............bbccb.........',
    '.................sbbc...........',
    '................s...............',
    '..bb...........s.......aa.......',
    '.bbcb.................aaac......',
    '..bcs................aaccc......',
    '.....s.......r........cs........',
    '......s......s........s.........',
    '.............s.......s......f...',
    '...........aas..................',
    '..........aaac..................',
    '..........acc..........bb.......',
    '......................bbcb......',
    '...r...................bcs......',
    '...s..........................s.',
    '...........f.....aaa............',
    '................aacc............',
    '.....bbb.........cs.............',
    '....bbccb..........s............',
    '.....bcs............s...........',
    '................................',
  ],
  colors: { a: '#1e4631', b: '#1a3d2b', c: '#163324', s: '#17301f', r: '#5a2f3d', f: '#7f9a45' },
};

const stars = {
  art: [
    '................................',
    '..a.......................b.....',
    '................................',
    '..........b.....................',
    '................................',
    '................................',
    '.....w......................a...',
    '....wWw.........................',
    '.....w..........................',
    '......l.........................',
    '.......l........................',
    '........a.......b...............',
    '.........l......................',
    '..........l...............w.....',
    '...........a.............wWw....',
    '.b..........lll...........w.....',
    '...............a.........l......',
    '........................l.......',
    '.....................lla........',
    '....a..........b....l...........',
    '..................ll............',
    '.................a..............',
    '.......b........................',
    '............................b...',
    '.............w..................',
    '............wWw.........a.......',
    '.a...........w..................',
    '................................',
    '.....................b..........',
    '.........a......................',
    '...b...........................a',
    '................................',
  ],
  colors: { a: '#6f7fc4', b: '#3d4a82', w: '#5666a8', W: '#cdd6ff', l: '#161f45' },
};

export const themes = {
  tower: {
    colors: {
      bg: '#171226', panel: '#2b2140', text: '#f6ecd9', muted: '#c3b4d6',
      accent: '#f4c95d', 'accent-text': '#2a1c05', wood: '#7a4e2d', 'wood-light': '#a8703f',
      'wood-dark': '#472b18', back: '#2a1a12', glass: '#9fd8ff', spark: '#ffe49a',
    },
    wallpaper: fromText(stones.art, stones.colors),
    scenery: 'kingdom',
    texture: 'wood',
    particle: 'spark',
  },
  forest: {
    colors: {
      bg: '#10271c', panel: '#1d3b2b', text: '#eef7df', muted: '#b4cfb0',
      accent: '#a9e063', 'accent-text': '#16260a', wood: '#6b5a2e', 'wood-light': '#93803f',
      'wood-dark': '#3b3118', back: '#1c2313', glass: '#b8ffd9', spark: '#d6ff8f',
    },
    wallpaper: fromText(leaves.art, leaves.colors),
    scenery: 'grove',
    texture: 'wood',
    particle: 'spark',
  },
  observatory: {
    colors: {
      bg: '#080c1f', panel: '#16204a', text: '#e8ecff', muted: '#aab4e0',
      accent: '#8fd3ff', 'accent-text': '#05233a', wood: '#3f4f7c', 'wood-light': '#6577ad',
      'wood-dark': '#222c4c', back: '#10152b', glass: '#c9d6ff', spark: '#ffffff',
    },
    wallpaper: fromText(stars.art, stars.colors),
    scenery: 'space',
    texture: 'wood',
    particle: 'spark',
  },
  dragon: {
    colors: {
      bg: '#1b100e', panel: '#351d18', text: '#fbeadb', muted: '#d5b3a2',
      accent: '#ffc247', 'accent-text': '#2b1600', wood: '#4d3630', 'wood-light': '#8a6038',
      'wood-dark': '#231513', back: '#170d0c', glass: '#ffb48a', spark: '#ff8a2e',
    },
    wallpaper: cave(),
    scenery: 'cavern',
    texture: 'rock',
    particle: 'ember',
  },
  cottage: {
    colors: {
      bg: '#4a423a', panel: '#33180f', text: '#f8edd8', muted: '#dcc6a6',
      accent: '#ffcf70', 'accent-text': '#2c1000', wood: '#5a2c1c', 'wood-light': '#96482c',
      'wood-dark': '#2c130b', back: '#1f130d', glass: '#e9e2c8', spark: '#ffb7c5',
    },
    wallpaper: lattice(),
    scenery: 'hall',
    texture: 'fret',
    particle: 'petal',
  },
  divine: {
    colors: {
      bg: '#224d6b', panel: '#10393a', text: '#fdf8e8', muted: '#c9e3d8',
      accent: '#ffe08a', 'accent-text': '#2a2100', wood: '#2e6e5f', 'wood-light': '#3f8a74',
      'wood-dark': '#17413a', back: '#0e2b30', glass: '#d6fff0', spark: '#fff3b0',
    },
    wallpaper: clouds(),
    scenery: 'heavens',
    texture: 'jade',
    particle: 'mote',
  },
} satisfies Record<string, Theme>;

export type ThemeId = keyof typeof themes;
/** The landscape of a theme, if it has one. */
export const sceneryOf = (id: ThemeId): SceneryId | undefined => (themes[id] as Theme).scenery;
export const themeIds = Object.keys(themes) as ThemeId[];
