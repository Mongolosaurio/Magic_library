/** Every row is this wide, in shelf units. The screen scales it to fit. */
export const ROW_WIDTH = 640;
export const ROW_HEIGHT = 176;

/** Screen pixels of wood around the rows of a bookcase, on wide screens. */
export const BOOKCASE_FRAME = 72;

/**
 * Widest a row is drawn, in screen pixels: between 1.25 and 2 times its units.
 * Low screens get narrower rows, so that about two of them stay in view.
 */
export function widestRow(screenHeight: number): number {
  const scale = (screenHeight * 0.29) / ROW_HEIGHT;
  return Math.round(ROW_WIDTH * Math.min(2, Math.max(1.25, scale)));
}

/** Space taken by each side of a vidriera: its wooden frame and a little air. */
export const CASE_FRAME = 8;
export const CASE_WIDTH = { min: 80, initial: 140, max: ROW_WIDTH } as const;
export const CASE_HEIGHT = 168;

export const insideWidth = (caseWidth: number) => caseWidth - CASE_FRAME * 2;
