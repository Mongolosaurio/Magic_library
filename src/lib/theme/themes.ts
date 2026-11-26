// To add a theme: add an entry here and its name (theme_<id>) in the two language files.
import { writable } from 'svelte/store';
import { readPref, writePref } from '../prefs';
import { artUrl, toArt } from '../paint/art';
import { sprite } from './pixel';
import { texture } from './textures';

interface Theme {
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
  wallpaper: { art: string[]; colors: Record<string, string> };
}

const stones = {
  art: [
    'aaaaaaab', 'aaaaaaab', 'aaaaaaab', 'bbbbbbbb',
    'aaabaaaa', 'aaabaaaa', 'aaabaaaa', 'bbbbbbbb',
  ],
  colors: { a: '#251d38', b: '#1a1429' },
};

const leaves = {
  art: [
    '............', '..aa........', '.aaab.......', '..abb.......',
    '...b........', '............', '........a...', '.......aaa..',
    '......baa...', '......bb....', '............', '............',
  ],
  colors: { a: '#1f4a34', b: '#183b2a' },
};

const stars = {
  art: [
    '................', '..a.............', '................', '.........b......',
    '................', '.............a..', '....b...........', '................',
    '..........a.....', '.........aaa....', '..........a.....', '.b..............',
    '................', '............b...', '......a.........', '................',
  ],
  colors: { a: '#8f9fe0', b: '#3d4a82' },
};

export const themes = {
  tower: {
    colors: {
      bg: '#171226', panel: '#2b2140', text: '#f6ecd9', muted: '#c3b4d6',
      accent: '#f4c95d', 'accent-text': '#2a1c05', wood: '#7a4e2d', 'wood-light': '#a8703f',
      'wood-dark': '#472b18', back: '#2a1a12', glass: '#9fd8ff', spark: '#ffe49a',
    },
    wallpaper: stones,
  },
  forest: {
    colors: {
      bg: '#10271c', panel: '#1d3b2b', text: '#eef7df', muted: '#b4cfb0',
      accent: '#a9e063', 'accent-text': '#16260a', wood: '#6b5a2e', 'wood-light': '#93803f',
      'wood-dark': '#3b3118', back: '#1c2313', glass: '#b8ffd9', spark: '#d6ff8f',
    },
    wallpaper: leaves,
  },
  observatory: {
    colors: {
      bg: '#080c1f', panel: '#16204a', text: '#e8ecff', muted: '#aab4e0',
      accent: '#8fd3ff', 'accent-text': '#05233a', wood: '#3f4f7c', 'wood-light': '#6577ad',
      'wood-dark': '#222c4c', back: '#10152b', glass: '#c9d6ff', spark: '#ffffff',
    },
    wallpaper: stars,
  },
} satisfies Record<string, Theme>;

export type ThemeId = keyof typeof themes;
export const themeIds = Object.keys(themes) as ThemeId[];

export const theme = writable<ThemeId>(
  themeIds.find((id) => id === readPref('theme')) ?? 'tower',
);

theme.subscribe((id) => {
  writePref('theme', id);
  const { colors, wallpaper } = themes[id];
  const root = document.documentElement.style;
  for (const [name, value] of Object.entries(colors)) root.setProperty(`--${name}`, value);
  root.setProperty('--wood-image', artUrl(toArt(texture('wood', colors))));
  root.setProperty('--wallpaper', sprite(wallpaper.art, wallpaper.colors));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors.bg);
});
