/** Every row is this wide, in shelf units. The screen scales it to fit. */
export const ROW_WIDTH = 640;
export const ROW_HEIGHT = 176;

/** Space taken by each side of a vidriera: its wooden frame and a little air. */
export const CASE_FRAME = 8;
export const CASE_WIDTH = { min: 80, initial: 140, max: ROW_WIDTH } as const;
export const CASE_HEIGHT = 168;

export const insideWidth = (caseWidth: number) => caseWidth - CASE_FRAME * 2;
