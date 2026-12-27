// Book spines drawn as pixel art, one pixel per shelf unit (like the display cases).
// The drawing also says where the title goes, so it sits between the decorations.
import type { Shape } from '../../data/types';
import { mix } from '../../paint/color';
import {
  Canvas, corners, extras, headband, leather, METAL_COLORS, noise, OUTLINE, tint,
  type SpineDrawing, type SpineLook,
} from './canvas';
import { crystal } from './crystal';
import { electronic } from './electronic';
import { grimoire } from './grimoire';
import { journal } from './journal';
import { panel, pattern, ridge } from './patterns';
import { printed } from './printed';
import { scroll } from './scroll';
import { dragonHide, marble, velvet, wood } from './surfaces';
import { tablet } from './tablet';

export type { SpineDrawing, SpineLook, TitleArea } from './canvas';

// ---------- Leather books ----------

/** Cuts the top of the spine to its shape. Returns the first row of the body below it. */
function shapeTop(c: Canvas, shape: Shape, accent: string): number {
  const w = c.width;
  if (shape === 'rounded') {
    const cut = [3, 2, 1, 1];
    cut.forEach((n, y) => {
      for (let i = 0; i < n; i++) {
        c.clear(1 + i, y + 1);
        c.clear(w - 2 - i, y + 1);
      }
    });
    return 2;
  }
  if (shape === 'ornate') {
    // A stepped crest with a gilded rim.
    for (let y = 1; y < 10; y++) {
      const inset = y < 4 ? 8 : y < 7 ? 4 : 0;
      for (let i = 0; i < inset; i++) {
        c.clear(1 + i, y);
        c.clear(w - 2 - i, y);
      }
    }
    for (let y = 1; y < c.height - 2; y++) {
      for (const x of [3, w - 4]) if (y > 11) c.paint(x, y, accent);
    }
    for (let x = 3; x < w - 3; x++) c.paint(x, 11, accent);
    for (let x = 3; x < w - 3; x++) c.paint(x, c.height - 4, accent);
    return 12;
  }
  return 1;
}

const faded = new Map<string, string>();

/** Old leather: faded, scratched and stained, with frayed ends. */
function wear(c: Canvas) {
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      const color = c.get(x, y);
      if (!color || color === OUTLINE) continue;
      const n = noise(x, y, 3);
      let worn = faded.get(color);
      if (!worn) faded.set(color, (worn = mix(color, '#8a7a62', 0.28)));
      if (n < 0.04) worn = tint(worn, 0.22);
      else if (n > 0.97) worn = tint(worn, -0.25);
      // Long scratches across, going down to the right.
      if ((x * 2 + y * 3) % 47 === 0 && noise(0, y, 9) < 0.5) worn = tint(worn, 0.3);
      c.set(x, y, worn);
    }
  }
  // A big stain near the bottom and frayed corners.
  const cx = Math.floor(c.width * 0.35);
  const cy = Math.floor(c.height * 0.8);
  for (let y = cy - 5; y <= cy + 5; y++) {
    for (let x = cx - 6; x <= cx + 6; x++) {
      if ((x - cx) ** 2 / 36 + (y - cy) ** 2 / 25 < 1 && noise(x, y, 5) < 0.7) c.paint(x, y, tint(c.get(x, y), -0.18));
    }
  }
  for (let x = 1; x < c.width - 1; x++) {
    if (noise(x, 0, 11) < 0.35) c.clear(x, 1);
    if (noise(x, 1, 11) < 0.12) c.clear(x, 2);
  }
  for (let y = Math.floor(c.height * 0.55); y < Math.floor(c.height * 0.62); y++) c.clear(c.width - 2, y);
}

function cover(c: Canvas, { binding, color }: SpineLook) {
  if (binding === 'wood') wood(c, color);
  else if (binding === 'dragonHide') dragonHide(c, color);
  else if (binding === 'velvet') velvet(c, color);
  else if (binding === 'marble') marble(c, color);
  else leather(c, color);
}

/** The bare material again, to show it inside the panel of the title. Leather has a smooth panel. */
function bareCover(look: SpineLook): Canvas | undefined {
  if (!look.binding || look.binding === 'leather') return undefined;
  const bare = new Canvas(look.width, look.height);
  cover(bare, look);
  return bare;
}

function boundBook(look: SpineLook): SpineDrawing {
  const c = new Canvas(look.width, look.height);
  const { color, accent } = look;
  cover(c, look);
  let top = shapeTop(c, look.shape, accent);
  let bottom = c.height - 2;
  if (look.shape !== 'ornate') {
    headband(c, top, accent, color);
    top += 2;
  }
  const metal = METAL_COLORS[look.metal ?? 'gold'];
  const fittings = look.metal ? (look.fittings ?? 'corners') : undefined;
  if (fittings === 'corners' || fittings === 'both') {
    top += corners(c, metal, top, bottom + 1);
    bottom -= 5;
  }

  let reserved = pattern(c, look, top, bottom);
  // Raised ridges for that shape go in the decorated ends.
  if (look.shape === 'raised') {
    for (const y of [top + reserved.top, bottom - reserved.bottom - 3]) ridge(c, y, color);
    reserved = { ...reserved, top: reserved.top + 4, bottom: reserved.bottom + 4 };
  }
  top += reserved.top;
  bottom = extras(c, look, top, bottom - reserved.bottom, metal);

  if (reserved.panel) panel(c, top, bottom, color, accent, bareCover(look));
  if (look.kind === 'worn') wear(c);
  c.outline();
  const inset = reserved.panel ? 5 : 4;
  return { grid: c.grid, area: { top: top + 2, bottom: c.height - bottom + 1, left: inset, right: inset } };
}

/** The drawing of a spine, without its title. */
export function drawSpine(look: SpineLook): SpineDrawing {
  switch (look.kind) {
    case 'paper':
    case 'bamboo':
      return scroll(look);
    case 'paperback':
    case 'jacket':
      return printed(look);
    case 'grimoire':
      return grimoire(look);
    case 'tablet':
      return tablet(look);
    case 'electronic':
      return electronic(look);
    case 'crystal':
      return crystal(look);
    case 'journal':
      return journal(look);
    default:
      return boundBook(look);
  }
}
