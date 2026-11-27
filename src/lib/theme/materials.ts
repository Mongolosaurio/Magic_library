// What the bookcase choices look like. They override the colors of the theme.
import type { BookcaseLook } from '../data/types';
import { artUrl, toArt, type Grid } from '../paint/art';
import { texture, type Texture, type Wood } from './textures';

interface Material {
  texture: Texture;
  colors: Wood & { back: string };
}

const materials: Record<Exclude<NonNullable<BookcaseLook['material']>, 'theme'>, Material> = {
  oak: {
    texture: 'wood',
    colors: { wood: '#a87638', 'wood-light': '#c9964f', 'wood-dark': '#6f4a1f', back: '#3d2a14' },
  },
  walnut: {
    texture: 'wood',
    colors: { wood: '#4a2c20', 'wood-light': '#6e4533', 'wood-dark': '#24130d', back: '#170d09' },
  },
  stone: {
    texture: 'stone',
    colors: { wood: '#6d6f7a', 'wood-light': '#878a97', 'wood-dark': '#3d3f48', back: '#1f2027' },
  },
  crystal: {
    texture: 'crystal',
    colors: { wood: '#4f8fa8', 'wood-light': '#79bfd2', 'wood-dark': '#27566b', back: '#10252f' },
  },
};

const frames = {
  wood: {},
  gold: { frame: '#e3b23c', 'frame-dark': '#8a641a' },
  iron: { frame: '#5b606b', 'frame-dark': '#2b2e35' },
};

/** The colors of a bookcase: those of its material, or else of the theme. */
export function lookColors<T extends Wood & { back: string }>(
  look: BookcaseLook | undefined,
  theme: T,
): T {
  return { ...theme, ...materials[look?.material as keyof typeof materials]?.colors };
}

/** The pattern a bookcase has when nothing is painted on it. */
export function plainTexture(
  look: BookcaseLook | undefined,
  theme: { colors: Wood; texture: Texture },
): Grid {
  const material = materials[look?.material as keyof typeof materials];
  return material
    ? texture(material.texture, material.colors)
    : texture(theme.texture, theme.colors);
}

/** CSS variables for the element that holds a bookcase (or something taken from it). */
export function bookcaseStyle(look: BookcaseLook | undefined): string {
  const material = materials[look?.material as keyof typeof materials];
  const colors = { ...material?.colors, ...frames[look?.frame ?? 'wood'] };
  const variables = Object.entries(colors).map(([name, value]) => `--${name}: ${value}`);
  // Without a painting or a special material, the wood of the theme is used.
  const art = look?.woodArt ?? (material && toArt(texture(material.texture, material.colors)));
  if (art) variables.push(`--wood-image: ${artUrl(art)}`);
  return variables.join('; ');
}
