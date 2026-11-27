// The furniture of the room, as text drawings (see `pixel.ts`). Letters:
// o outline, a main, b light, c dark, d accent, e second accent, y glow.
import type { ThemeId } from './definitions';
import type { FloorColors, FloorKind } from './room/floor';
import type { RugColors, RugMotif } from './room/rug';

export const PIECES = ['floor', 'walls', 'rug', 'chair', 'ladder', 'table', 'lamps'] as const;
export type Piece = (typeof PIECES)[number];

const armchair = [
  '......oooooooooooo......',
  '.....obbbbbbbbbbbbo.....',
  '....obaaaaaaaaaaaabo....',
  '....obaaaaaaaaaaaaco....',
  '....obaadaaaaaadaaco....',
  '....obaaaaaaaaaaaaco....',
  '....obaaaaaaaaaaaaco....',
  '....obaadaaaaaadaaco....',
  '....obaaaaaaaaaaaaco....',
  '.oooobaaaaaaaaaaaacoooo.',
  'obbbobaaaaaaaaaaaacobbbo',
  'obaaooooooooooooooooaaco',
  'obaaobbbbbbbbbbbbbboaaco',
  'obaaobaaaaaaaaaaaacoaaco',
  'obaaooooooooooooooooaaco',
  'obaaaaaaaaaaaaaaaaaaaaco',
  'occcccccccccccccccccccco',
  '.oooooooooooooooooooooo.',
  '..oeeo............oeeo..',
  '..oeeo............oeeo..',
  '..ooo..............ooo..',
];

const throne = [
  '..oo................oo..',
  '..obo....oooooo....obo..',
  '..obco..obbddbbo..obco..',
  '..obacoobaaddaacoobaco..',
  '..obaaaaaaaaaaaaaaaaco..',
  '..obaacccccccccccaaaco..',
  '..obaacaaaaeeaaacaaaco..',
  '..obaacaaaeeeeaacaaaco..',
  '..obaacaaaaeeaaacaaaco..',
  '..obaacaaaaaaaaacaaaco..',
  '..obaacccccccccccaaaco..',
  'ooobaaaaaaaaaaaaaaaacooo',
  'obbooooooooooooooooooobo',
  'obaobbbbbbbbbbbbbbbboaco',
  'obaoddddddddddddddddoaco',
  'obaooooooooooooooooooaco',
  'obaaaaaaaaaaaaaaaaaaaaco',
  'obaacccaaaaaaaaaacccaaco',
  'obaco.obaaaaaaaaco.obaco',
  'occco.occcccccccco.occco',
  'ooooo.oooooooooooo.ooooo',
];

const cushion = [
  '........oooooooo........',
  '.....ooobbbbbbbbooo.....',
  '...oobbbaaaddaaabbboo...',
  '..obaaaaaddddddaaaaabo..',
  '.obaaaaaaaaddaaaaaaaaco.',
  '.occaaaaaaaaaaaaaaaacco.',
  '..ooccccccccccccccccoo..',
  '.ooooooooooooooooooooooo',
  'oeeeeeeeeeeeeeeeeeeeeeeo',
  'oececececececececececeeo',
  'oooooooooooooooooooooooo',
];

const lotusSeat = [
  '...........dd...........',
  '..........dyyd..........',
  '.....b....dyyd....b.....',
  '....bab..daaaad..bab....',
  '.b..baab.daaaad.baab..b.',
  'bab.baaabbaaaabbaaab.bab',
  'baaabbaaaaaaaaaaaabbaaab',
  '.baaaaaaaaaaaaaaaaaaaab.',
  '..bcaaaaaaaaaaaaaaaacb..',
  '....cccccccccccccccc....',
  '...oooooooooooooooooo...',
  '..oeeeeeeeeeeeeeeeeeeo..',
  '...oooooooooooooooooo...',
];

const desk = [
  '...eeeee................',
  '..eewwweeeeee...........',
  '..ewwwwwewwwe...........',
  'oooooooooooooooooooooooo',
  'obbbbbbbbbbbbbbbbbbbbbbo',
  'oaaaaaaaaaaaaaaaaaaaaaao',
  'occcccccccccccccccccccco',
  'oooooooooooooooooooooooo',
  '..obaco..........obaco..',
  '..obaco..........obaco..',
  '..obaco..........obaco..',
  '..obaco..........obaco..',
  '..obaco..........obaco..',
  '..ooooo..........ooooo..',
];

const globeTable = [
  '.........oooooo.........',
  '.......ooeedddeoo.......',
  '......oeeedddddeeo......',
  '.....oeeeeeddddeeeo.....',
  '.....oeedeeeddeeeeo.....',
  '.....oedddeeeeeddeo.....',
  '......oedddeeeeeeo......',
  '.......ooeeeeeeoo.......',
  '.........oobboo.........',
  '..........obbo..........',
  'oooooooooooooooooooooooo',
  'obbbbbbbbbbbbbbbbbbbbbbo',
  'occcccccccccccccccccccco',
  'oooooooooooooooooooooooo',
  '..obaco..........obaco..',
  '..obaco..........obaco..',
  '..obaco..........obaco..',
  '..ooooo..........ooooo..',
];

const teaTable = [
  '..........oo............',
  '........ooddoo....y.....',
  '.......odddddoo.........',
  '...oo..odddddo.o..ee....',
  '..odo..odddddooo.eeee...',
  '..oooo..ooooo.....ee....',
  'oooooooooooooooooooooooo',
  'obbbbbbbbbbbbbbbbbbbbbbo',
  'occcccccccccccccccccccco',
  'oooooooooooooooooooooooo',
  '.obaaco..........obaaco.',
  'obaaco............obaaco',
  'ooooo..............ooooo',
];

const treasure = [
  '..........dd............',
  '.......d.dyyd.d.........',
  '......dydddddyddd.......',
  '....ddddddyddddddddd....',
  '..oooooooooooooooooooo..',
  '.obbbbbbbbbbbbbbbbbbbbo.',
  'obaaoeoaaaaaaaaaaoeoaaco',
  'ooooooooooooooooooooooo.',
  'obaaoeoaaaoddoaaaoeoaaco',
  'obaaoeoaaaoyyoaaaoeoaaco',
  'obaaoeoaaaaooaaaaoeoaaco',
  'obaaoeoaaaaaaaaaaoeoaaco',
  'occcoeoccccccccccoeoccco',
  'oooooooooooooooooooooooo',
];

const incense = [
  '...........y............',
  '..........y.............',
  '...........y............',
  '............y...........',
  '...........ee...........',
  '...........ee...........',
  '.......oooooooooo.......',
  '......obbbbbbbbbbo......',
  '....o.obaaddddaaco.o....',
  '....oooaaaddddaaaooo....',
  '......obaaaaaaaaco......',
  '.......occcccccco.......',
  'oooooooooooooooooooooooo',
  'obbbbbbbbbbbbbbbbbbbbbbo',
  'occcccccccccccccccccccco',
  '..oaao............oaao..',
  '..oooo............oooo..',
];

const rung = [
  'obc.......obc',
  'obc.......obc',
  'obc.......obc',
  'obcoooooooobc',
  'obcbbbbbbbobc',
  'obcaaaaaaaobc',
  'obcoooooooobc',
  'obc.......obc',
];

const lantern = [
  '.....oo.....', '.....oo.....', '.....oo.....', '....oooo....',
  '..oobbbboo..', '.obaaaaaaco.', '..oooooooo..', '..oyyoyyyo..',
  '..oyyoyyyo..', '..oyyoyyyo..', '..oyyoyyyo..', '..oooooooo..',
  '.obaaaaaaco.', '..oocccco...', '.....dd.....',
];

const redLantern = [
  '.....oo.....', '.....oo.....', '.....oo.....', '....dddd....',
  '...obbbbo...', '.oobaaaacoo.', 'obbaayyaacco', 'obaayyyyaaco',
  'obaayyyyaaco', 'obbaayyaacco', '.oobaaaacoo.', '...occcco...',
  '....dddd....', '.....dd.....', '....d.dd....', '....d..d....',
];

const crystal = [
  '.....dd.....', '............', '.....dd.....', '............',
  '.....bb.....', '....byyb....', '...byyyyb...', '..byyyyyyb..',
  '..ayyyyyya..', '...ayyyya...', '....ayya....', '.....aa.....',
  '............', '..d......d..',
];

const brazier = [
  '.....cc.....', '....c..c....', '...c....c...', '..c.y....c..',
  '..cyy..y.c..', '.c.ydyyy..c.', '.cyddddyy.c.', 'oooooooooooo',
  'obbaaaaaaaco', '.obaaaaaaco.', '..occccccc..', '....oooo....',
];

type Colors = Record<string, string>;

export interface Furnishing {
  chair: { art: string[]; colors: Colors };
  table: { art: string[]; colors: Colors };
  lamp: { art: string[]; colors: Colors };
  ladder: { art: string[]; colors: Colors };
  floor: { kind: FloorKind; colors: FloorColors };
  rug: { motif: RugMotif; colors: RugColors };
}

const palette = (o: string, a: string, b: string, c: string, d: string, e: string): Colors => ({
  o, a, b, c, d, e, y: '#ffe08a', w: '#f3ead2',
});

const oak = palette('#1c0f08', '#8a5a2e', '#b07c45', '#5c3817', '#f4c95d', '#c9b68a');
const brass = palette('#1c0f08', '#b8892f', '#e6bd5a', '#7a5815', '#ffe08a', '#c9962c');
const ladder = { art: rung, colors: oak };

export const furniture: Record<ThemeId, Furnishing> = {
  tower: {
    chair: { art: armchair, colors: palette('#160b14', '#7a2f4e', '#a34a6e', '#4d1c32', '#f4c95d', '#5c3817') },
    table: { art: desk, colors: { ...oak, e: '#7a2f4e' } },
    lamp: { art: lantern, colors: brass },
    ladder,
    floor: { kind: 'wood', colors: { wood: '#4d3320', 'wood-light': '#6e4b2e', 'wood-dark': '#2b1b10' } },
    rug: { motif: 'diamonds', colors: ['#6e2440', '#d9a838', '#2b1b3d'] },
  },
  forest: {
    chair: { art: armchair, colors: palette('#0f160a', '#4c7a35', '#6da04d', '#2f4f20', '#e8d27a', '#6b4a24') },
    table: { art: desk, colors: { ...oak, e: '#4c7a35' } },
    lamp: { art: lantern, colors: palette('#0f160a', '#6b5a2e', '#93803f', '#3b3118', '#d6ff8f', '#4c7a35') },
    ladder,
    floor: { kind: 'wood', colors: { wood: '#3f3a1f', 'wood-light': '#5c552c', 'wood-dark': '#242110' } },
    rug: { motif: 'leaves', colors: ['#2f5d3a', '#c9a94f', '#183b2a'] },
  },
  observatory: {
    chair: { art: armchair, colors: palette('#050813', '#2c4a8a', '#4668b5', '#1b2e59', '#c9d6ff', '#3f4f7c') },
    table: { art: globeTable, colors: palette('#050813', '#3f4f7c', '#6577ad', '#222c4c', '#4fa37a', '#2f6fc0') },
    lamp: { art: lantern, colors: palette('#050813', '#6577ad', '#8fa0d8', '#3f4f7c', '#c9d6ff', '#2c4a8a') },
    ladder: { art: rung, colors: palette('#050813', '#6577ad', '#8fa0d8', '#3f4f7c', '#fff', '#fff') },
    floor: { kind: 'stone', colors: { wood: '#252f55', 'wood-light': '#3a4775', 'wood-dark': '#131a34' } },
    rug: { motif: 'stars', colors: ['#1d2f66', '#c9d6ff', '#0d1536'] },
  },
  dragon: {
    chair: { art: throne, colors: palette('#0c0605', '#5a423a', '#7d5e52', '#33221d', '#ffc247', '#b8321c') },
    table: { art: treasure, colors: palette('#0c0605', '#7a4a24', '#a46a36', '#4a2a12', '#ffc247', '#8a8a8a') },
    lamp: { art: brazier, colors: { ...palette('#0c0605', '#5b5560', '#85808c', '#332f38', '#ff6a1e', '#b8321c'), y: '#ffc247' } },
    ladder: { art: rung, colors: palette('#0c0605', '#5b5560', '#85808c', '#332f38', '#ffc247', '#b8321c') },
    floor: { kind: 'rock', colors: { wood: '#34231f', 'wood-light': '#553c30', 'wood-dark': '#1a100e' } },
    rug: { motif: 'flames', colors: ['#7a1f14', '#ffc247', '#3a0f0a'] },
  },
  cottage: {
    chair: { art: cushion, colors: palette('#160805', '#9c2f24', '#c4503c', '#661b14', '#ffcf70', '#5a2c1c') },
    table: { art: teaTable, colors: { ...palette('#160805', '#6e3520', '#96482c', '#401c0e', '#dfe3d0', '#4f8a6a'), y: '#ffffff' } },
    lamp: { art: redLantern, colors: palette('#2a0a06', '#c9321f', '#ee5a3a', '#8a1c10', '#ffcf70', '#8a1c10') },
    ladder: { art: rung, colors: palette('#1c1404', '#a8903f', '#d4bd68', '#6e5a20', '#fff', '#fff') },
    floor: { kind: 'wood', colors: { wood: '#6a4a30', 'wood-light': '#8a6442', 'wood-dark': '#3d2818' } },
    rug: { motif: 'fret', colors: ['#d8c595', '#7a2a1c', '#5f6b45'] },
  },
  divine: {
    chair: { art: lotusSeat, colors: palette('#0c2a2a', '#f1a8c0', '#ffd9e4', '#c06a8a', '#ffe08a', '#4fb59a') },
    table: { art: incense, colors: { ...palette('#08201e', '#4fa88c', '#8fdcc0', '#2c6b58', '#ffe08a', '#d9c7a0'), y: '#e8fff6' } },
    lamp: { art: crystal, colors: { ...palette('#08201e', '#6fc4d8', '#c8f4ff', '#3a8aa0', '#ffe08a', '#fff'), y: '#fffbe0' } },
    ladder: { art: rung, colors: palette('#3a2a05', '#e0b84f', '#ffe9a0', '#a8812a', '#fff', '#fff') },
    floor: { kind: 'jade', colors: { wood: '#79b0a0', 'wood-light': '#b5dcd0', 'wood-dark': '#4a8074' } },
    rug: { motif: 'clouds', colors: ['#e9f3ea', '#e0b84f', '#4fa88c'] },
  },
};
