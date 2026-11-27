import { describe, expect, it } from 'vitest';
import { ROW_WIDTH, widestRow } from '../src/lib/layout/sizes';

describe('row width', () => {
  it('grows with the height of the screen, within limits', () => {
    expect(widestRow(500)).toBe(ROW_WIDTH * 1.25);
    expect(widestRow(1080)).toBe(1139);
    expect(widestRow(2000)).toBe(ROW_WIDTH * 2);
  });
});
