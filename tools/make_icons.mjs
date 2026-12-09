// The app's icons, drawn here (no copied artwork): the screen's paper, four bell-loop rings of unequal
// length with a few notes on each, a dark centre. node tools/make_icons.mjs -> src/icon-180.png, src/icon-512.png
import fs from "fs";
import zlib from "zlib";

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const PAPER = hex("#f6eeb5"), G1 = hex("#d0dc92"), G3 = hex("#9cb16f"), RIVER = hex("#85c3c1"), RIVER2 = hex("#549995"), INK = hex("#1d1b02");

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, px) {
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) for (let c = 0; c < 3; c++) raw[y * (size * 3 + 1) + 1 + x * 3 + c] = px[(y * size + x) * 3 + c];
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
function draw(size) {
  const SS = 4, N = size * SS, acc = new Float64Array(size * size * 3);
  const c = N / 2, R = N * 0.4;
  const LOOPS = [[13, 0.5, [0, 3, 7, 9]], [17, 0.62, [1, 5, 11]], [23, 0.74, [2, 8, 13, 19]], [29, 0.86, [4, 12, 21]]];
  const dots = [];
  for (const [n, f, notes] of LOOPS)
    for (let s = 0; s < n; s++) {
      const a = (s / n) * Math.PI * 2, has = notes.includes(s);
      dots.push([c + Math.sin(a) * R * f, c - Math.cos(a) * R * f, has ? R * 0.055 : R * 0.016, has ? (s === notes[0] ? RIVER2 : RIVER) : G3]);
    }
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const dx = x - c, dy = y - c, r = Math.hypot(dx, dy);
      let col = PAPER;
      if (Math.abs(r - R * 1.03) < N * 0.006) col = G1;
      if (r < R * 0.3) col = G3;
      if (r < R * 0.2) col = INK;
      for (const [px, py, pr, pc] of dots) if ((x - px) ** 2 + (y - py) ** 2 < pr * pr) col = pc;
      const i = (Math.floor(y / SS) * size + Math.floor(x / SS)) * 3;
      acc[i] += col[0]; acc[i + 1] += col[1]; acc[i + 2] += col[2];
    }
  return Uint8Array.from(acc, (v) => Math.round(v / (SS * SS)));
}
for (const s of [180, 512]) fs.writeFileSync(new URL(`../src/icon-${s}.png`, import.meta.url), png(s, draw(s)));
console.log("icons: src/icon-180.png, src/icon-512.png");
