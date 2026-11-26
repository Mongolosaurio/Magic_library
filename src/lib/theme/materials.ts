// What the bookcase choices look like. They override the colors of the theme.
import type { BookcaseLook } from '../data/types';
import { artUrl } from '../paint/art';

const materials = {
  theme: {},
  oak: { wood: '#b5813f', 'wood-light': '#d9a862', 'wood-dark': '#6f4a1f', back: '#3d2a14' },
  walnut: { wood: '#4a2c20', 'wood-light': '#6e4533', 'wood-dark': '#24130d', back: '#170d09' },
  stone: { wood: '#6d6f7a', 'wood-light': '#969aa8', 'wood-dark': '#3d3f48', back: '#1f2027' },
  crystal: { wood: '#4f8fa8', 'wood-light': '#8fd0e0', 'wood-dark': '#27566b', back: '#10252f' },
};

const frames = {
  wood: {},
  gold: { frame: '#e3b23c', 'frame-dark': '#8a641a' },
  iron: { frame: '#5b606b', 'frame-dark': '#2b2e35' },
};

/** CSS variables for the element that holds a bookcase (or something taken from it). */
export function bookcaseStyle(look: BookcaseLook | undefined): string {
  const colors = { ...materials[look?.material ?? 'theme'], ...frames[look?.frame ?? 'wood'] };
  const variables = Object.entries(colors).map(([name, value]) => `--${name}: ${value}`);
  if (look?.woodArt) variables.push(`--wood-image: ${artUrl(look.woodArt)}`);
  return variables.join('; ');
}
