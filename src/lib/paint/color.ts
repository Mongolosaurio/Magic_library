/** Lighter (amount above 0) or darker (below 0) version of "#rrggbb". */
export function shade(color: string, amount: number): string {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(color.slice(start, start + 2), 16);
    const target = amount > 0 ? 255 : 0;
    return Math.round(value + (target - value) * Math.abs(amount));
  });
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
