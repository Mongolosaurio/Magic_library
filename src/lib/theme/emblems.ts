// Small symbols for book spines, 9 pixels wide.
import type { Emblem } from '../data/types';

export const emblemArt: Record<Emblem, string[]> = {
  moon: [
    '...xxx...', '..xxx....', '.xxx.....', '.xxx.....', '.xxx.....',
    '.xxxx..x.', '..xxxxxx.', '...xxxx..', '.........',
  ],
  sword: [
    '....x....', '...xxx...', '...x.x...', '...x.x...', '...x.x...',
    '.xxxxxxx.', '....x....', '....x....', '...xxx...',
  ],
  crown: [
    '.........', 'x...x...x', 'xx.xxx.xx', 'xxxxxxxxx', 'x.xx.xx.x',
    'xxxxxxxxx', '.........', 'xxxxxxxxx', '.........',
  ],
  leaf: [
    '......xx.', '....xxxx.', '..xxx.xx.', '.xxx.xxx.', '.xx.xxx..',
    '.x.xxx...', '.xxxx....', 'x........', '.........',
  ],
  star: [
    '....x....', '....x....', '...xxx...', 'xxxxxxxxx', '.xxxxxxx.',
    '..xxxxx..', '..xx.xx..', '.xx...xx.', '.x.....x.',
  ],
  dragon: [
    '..xx.....', '.xx.xx...', 'xxxxxx...', '...xxx..x', '..xxx..xx',
    '.xxx...x.', '.xxx..xx.', '..xxxxxx.', '...xxxx..',
  ],
  lotus: [
    '....x....', '...xxx...', '.x.xxx.x.', 'xx.x.x.xx', 'xxx.x.xxx',
    '.xxx.xxx.', '..xxxxx..', 'xxxxxxxxx', '.........',
  ],
};
