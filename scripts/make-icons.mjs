// Draws the app icons from a small pixel grid and writes them as PNG files.
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const colors = {
  '.': [23, 18, 38],
  w: [122, 78, 45],
  r: [178, 59, 72],
  g: [63, 140, 106],
  b: [70, 100, 180],
  y: [244, 201, 93],
};

const art = [
  '................',
  '........y.......',
  '.......yyy......',
  '........y.......',
  '................',
  '...rr...bb......',
  '...rr.ggbb.rr...',
  '...yy.ggyy.rr...',
  '...rr.yybb.yy...',
  '...rr.ggbb.rr...',
  '...rr.ggbb.rr...',
  '..wwwwwwwwwwww..',
  '..wwwwwwwwwwww..',
  '................',
  '................',
  '................',
];

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

/** `padding` adds empty cells around the art (needed for "maskable" icons). */
function png(size, padding) {
  const cells = art.length + padding * 2;
  const rows = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cx = Math.floor((x * cells) / size) - padding;
      const cy = Math.floor((y * cells) / size) - padding;
      const color = colors[art[cy]?.[cx] ?? '.'];
      rows.set(color, y * (size * 3 + 1) + 1 + x * 3);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8 bits per channel, RGB
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

for (const [name, size, padding] of [
  ['icon-180.png', 180, 0],
  ['icon-192.png', 192, 0],
  ['icon-512.png', 512, 0],
  ['icon-maskable-512.png', 512, 3],
]) {
  writeFileSync(new URL(`../public/${name}`, import.meta.url), png(size, padding));
}
