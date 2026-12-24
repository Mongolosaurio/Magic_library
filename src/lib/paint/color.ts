/** Lighter (amount above 0) or darker (below 0) version of "#rrggbb". */
export function shade(color: string, amount: number): string {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(color.slice(start, start + 2), 16);
    const target = amount > 0 ? 255 : 0;
    return Math.round(value + (target - value) * Math.abs(amount));
  });
  return `#${channels.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

/** A color part of the way from `color` to `other` (0 stays, 1 arrives). */
export function mix(color: string, other: string, amount: number): string {
  const at = (value: string, start: number) => parseInt(value.slice(start, start + 2), 16);
  const channels = [1, 3, 5].map((start) =>
    Math.round(at(color, start) + (at(other, start) - at(color, start)) * amount),
  );
  return `#${channels.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

/** Five tones of a color, from deep shadow to highlight, for shading drawings. */
export function tones(color: string) {
  return {
    deep: shade(color, -0.55),
    dark: shade(color, -0.3),
    base: color,
    light: shade(color, 0.2),
    shine: shade(color, 0.45),
  };
}
export type Tones = ReturnType<typeof tones>;

/** Hue (0 to 360), strength and lightness (0 to 1) of "#rrggbb". */
function toHsl(color: string): [number, number, number] {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const high = Math.max(r, g, b);
  const range = high - Math.min(r, g, b);
  const light = high - range / 2;
  if (!range) return [0, 0, light];
  const hue = high === r ? ((g - b) / range + 6) % 6 : high === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return [hue * 60, range / (1 - Math.abs(2 * light - 1)), light];
}

function fromHsl(hue: number, strength: number, light: number): string {
  const channel = (n: number) => {
    const k = (n + hue / 30 + 12) % 12;
    const value = light - strength * Math.min(light, 1 - light) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255).toString(16).padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

/** Turns a hue towards the nearest of some others, at most `most` degrees. */
function towards(hue: number, targets: number[], most: number): number {
  const turns = targets.map((target) => ((target - hue + 540) % 360) - 180);
  const turn = turns.reduce((best, t) => (Math.abs(t) < Math.abs(best) ? t : best));
  return (hue + Math.max(-most, Math.min(most, turn)) + 360) % 360;
}

/**
 * Colors of something that shines, all made from one: from its dark outline to its white
 * heart. As in real light, pale tones lean to yellow, cyan or pink (the brightest hues)
 * and dark ones to red, green or blue, whichever is closest.
 */
export function glowTones(color: string) {
  const [hue, vivid, given] = toHsl(color);
  // Very dark or pale colors move a little, so there is room for the other tones.
  const light = Math.max(0.28, Math.min(0.68, given));
  // A nearly white or black color stays nearly gray when it moves.
  const strength = vivid * Math.min(1, (1 - Math.abs(2 * given - 1)) / (1 - Math.abs(2 * light - 1)));
  const pale = (turn: number, up: number) => fromHsl(towards(hue, [60, 180, 300], turn), strength, light + (1 - light) * up);
  const deep = (turn: number, down: number) => fromHsl(towards(hue, [0, 120, 240], turn), strength, light * down);
  return {
    outline: deep(16, 0.3),
    edge: deep(10, 0.68),
    body: light === given ? color : fromHsl(hue, strength, light),
    glow: pale(10, 0.22),
    bright: pale(20, 0.5),
    core: pale(30, 0.85),
  };
}

/**
 * Colors of letters raised from a material: their lit face, their side and the dark line
 * around them. The hue stays the same, so they look made of what is under them.
 */
export function reliefTones(color: string) {
  const [hue, vivid, given] = toHsl(color);
  // Very dark or pale materials move a little, so the letters still stand out.
  const light = Math.max(0.28, Math.min(0.78, given));
  // Pale colors look more vivid than they are: the face calms down a little.
  return {
    face: fromHsl(hue, vivid * 0.75, light + (1 - light) * 0.5),
    side: fromHsl(hue, vivid * 0.9, light * 0.92),
    around: fromHsl(hue, vivid * 0.8, Math.min(0.17, light * 0.32)),
  };
}
