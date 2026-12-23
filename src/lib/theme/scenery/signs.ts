// Large characters for the hall of the Murim Alliance, drawn from Noto Sans CJK (SIL Open
// Font License). Each row of pixels is a number in base 16: every digit is four pixels.
/** 武 martial, 林 forest, 盟 alliance (together, Murim Alliance), 俠 hero, 義 justice. */
export const signs: Record<string, string[]> = {
  // 武
  martial: [
    '0000f00', '0008e70', '001ce38', '0ffee38', '0000e18', '0000e18', '0000e3c',
    '7fffffe', '0000e00', '0070f00', '0070f00', '0070f00', '0e70700', '0c76700',
    '0c77700', '0c7ff80', '0c70780', '0c70380', '0c703c0', '0c701c2', '0c701e2',
    '0c7f1f4', '1ffc0fc', '7fe007e', '3f0003e', '380001e', '0000004', '0000000',
  ],
  // 林
  forest: [
    '0000000', '0380780', '0380780', '0380780', '0380780', '0380788', '03b079c',
    '7fffffe', '0780780', '0780fc0', '07c0fc0', '07f0fe0', '0fb9fe0', '0fb9fb0',
    '0fb9fb0', '1f9bfb8', '1f837bc', '138779e', '338679e', '638c79e', '439878c',
    '0390784', '03a0780', '0380780', '0380780', '0380780', '0380700', '0200000',
  ],
  // 盟
  alliance: [
    '0000000', '0023030', '1873ff8', '1ffb838', '1c73838', '1c73838', '1c73ff8',
    '1ff3838', '1c73838', '1c73ff8', '1c73838', '1c73838', '1ff3038', '1c771f8',
    '1c06078', '1008070', '0000040', '06000f0', '07ffff0', '0739ce0', '0739ce0',
    '0739ce0', '0739ce0', '0739ce0', '0739ce8', '0739cfc', '7fffffe', '0000000',
  ],
  // 俠
  hero: [
    '0000000', '0703c00', '0783c00', '0f03c00', '0f03c30', '0e03c78', '1effffc',
    '1c03c00', '1c23cc0', '3e7bcf0', '3c73ce0', '7c73ce0', '7c73cc0', 'dc7bdf0',
    '9cdfdb8', '1ccfb1c', '1c8fa1c', '1d03a00', '1c07300', '1c07300', '1c06180',
    '1c0e1c0', '1c0c1f0', '1c180fc', '1c300fc', '1c60070', '1c80030', '1000000',
  ],
  // 義
  justice: [
    '0000400', '01e0780', '00f0f10', '0070c38', '3fffffc', '000f000', '000f070',
    '0fffff8', '000f010', '000f018', '3fffffe', '0010000', '0079dc0', '01fdce0',
    '3fe1ce0', '01e1c68', '01e1c1c', '7fffffe', '01e0e60', '01fcef8', '0ff0fe0',
    '7fe07c0', '39e07c0', '01e0fe4', '01e1dfc', '07c70fe', '03c003e', '0380000',
  ],
};

/** Whether the pixel `x`, `y` of a sign is painted. */
export const inked = (sign: string[], x: number, y: number) =>
  y >= 0 && y < sign.length && x >= 0 && x < sign[0].length * 4
  && ((parseInt(sign[y][x >> 2], 16) >> (3 - (x & 3))) & 1) === 1;
