// A QR code for a short text such as the game's address: the dark and light squares, without a picture of them.
// Bytes only, error correction level M, sizes 1 to 6 (up to 106 bytes), which is all an address needs. It imports nothing.

/** For each size: how many blocks its codewords are split into, the data codewords in each, and the error correction codewords after each. */
const SIZES: Record<number, [blocks: number, data: number, check: number]> = { 1: [1, 16, 10], 2: [1, 28, 16], 3: [1, 44, 26], 4: [2, 32, 18], 5: [2, 43, 24], 6: [4, 27, 16] };

/** The powers of 2 in the field of 256 that the code counts in, and their logarithms. */
const EXP: number[] = [];
const LOG: number[] = [];
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x;
  LOG[x] = i;
  x <<= 1;
  if (x & 0x100) x ^= 0x11d;
}
const times = (a: number, b: number): number => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);

/** The error correction codewords for a block of data: the rest of its division by the generator. */
function checkOf(data: number[], count: number): number[] {
  let gen = [1];
  for (let i = 0; i < count; i++) {
    const next = Array.from<number>({ length: gen.length + 1 }).fill(0);
    gen.forEach((g, j) => {
      next[j] ^= g;
      next[j + 1] ^= times(g, EXP[i]);
    });
    gen = next;
  }
  const rest = Array.from<number>({ length: count }).fill(0);
  for (const byte of data) {
    const lead = byte ^ rest.shift()!;
    rest.push(0);
    for (let j = 0; j < count; j++) rest[j] ^= times(gen[j + 1], lead);
  }
  return rest;
}

/** The codewords of a text in the smallest size that holds it: data and error correction, in the order in which they are laid. */
function codewords(bytes: number[]): { size: number; words: number[] } {
  const size = Object.keys(SIZES).map(Number).find((v) => SIZES[v][0] * SIZES[v][1] - 2 >= bytes.length);
  if (!size) throw new Error('too long for a QR code of these sizes');
  const [blocks, perBlock, check] = SIZES[size];
  const bits: number[] = [];
  const put = (value: number, count: number) => {
    for (let i = count - 1; i >= 0; i--) bits.push((value >> i) & 1);
  };
  put(4, 4); // bytes
  put(bytes.length, 8);
  for (const b of bytes) put(b, 8);
  const room = blocks * perBlock * 8;
  put(0, Math.min(4, room - bits.length));
  while (bits.length % 8) bits.push(0);
  for (let pad = 0xec; bits.length < room; pad ^= 0xec ^ 0x11) put(pad, 8);
  const data: number[][] = [];
  for (let b = 0; b < blocks; b++) data.push(Array.from({ length: perBlock }, (_, i) => bits.slice((b * perBlock + i) * 8, (b * perBlock + i + 1) * 8).reduce((n, bit) => n * 2 + bit, 0)));
  const checks = data.map((d) => checkOf(d, check));
  const words: number[] = [];
  for (let i = 0; i < perBlock; i++) for (const d of data) words.push(d[i]);
  for (let i = 0; i < check; i++) for (const c of checks) words.push(c[i]);
  return { size, words };
}

/** Whether a mask turns the square at x, y over. */
const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** How hard a pattern is to read, by the standard's four rules: the mask with the lowest number is used. */
function penalty(m: boolean[][]): number {
  const n = m.length;
  let points = 0;
  const lines = [...m, ...m.map((_, x) => m.map((row) => row[x]))];
  for (const line of lines) {
    // five or more of one color in a row
    for (let i = 0, run = 1; i < n; i++, run++) {
      if (i + 1 < n && line[i + 1] === line[i]) continue;
      if (run >= 5) points += run - 2;
      run = 0;
    }
    // what looks like the eye in a corner: dark, light, three dark, light, dark, with four light beside it
    const s = line.map((d) => (d ? '1' : '0')).join('');
    for (let i = 0; i + 11 <= n; i++) if (s.startsWith('10111010000', i) || s.startsWith('00001011101', i)) points += 40;
  }
  // blocks of two by two
  for (let y = 0; y + 1 < n; y++) for (let x = 0; x + 1 < n; x++) if (m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) points += 3;
  // far more of one color than of the other
  const dark = m.flat().filter(Boolean).length;
  points += Math.floor(Math.abs((dark * 20) / (n * n) - 10)) * 10;
  return points;
}

/** The squares of the QR code for `text`, row by row: true is dark. The light edge around it, four squares wide, is not part of it. */
export function qrCode(text: string): boolean[][] {
  const { size, words } = codewords([...new TextEncoder().encode(text)]);
  const n = 17 + 4 * size;
  const dark: boolean[][] = Array.from({ length: n }, () => Array.from<boolean>({ length: n }).fill(false));
  /** The squares that are part of the pattern itself, and carry no data. */
  const fixed: boolean[][] = Array.from({ length: n }, () => Array.from<boolean>({ length: n }).fill(false));
  const set = (x: number, y: number, on: boolean) => {
    if (x < 0 || y < 0 || x >= n || y >= n) return;
    dark[y][x] = on;
    fixed[y][x] = true;
  };
  // the three eyes, with a light ring around each
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]])
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        set(cx + dx, cy + dy, d !== 2 && d !== 4);
      }
  // the small eye near the fourth corner
  if (size > 1) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(n - 7 + dx, n - 7 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  // the dotted lines between the eyes
  for (let i = 8; i < n - 8; i++) {
    set(i, 6, i % 2 === 0);
    set(6, i, i % 2 === 0);
  }
  /** Where the 15 bits that name the level and the mask go, twice. */
  const format = (bits: number) => {
    const bit = (i: number) => ((bits >> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6));
    set(8, 8, bit(7));
    set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(i));
    set(8, n - 8, true);
  };
  format(0);
  // the data, in a zigzag from the bottom right, two columns at a time
  let at = 0;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < n; step++)
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const y = ((right + 1) & 2) === 0 ? n - 1 - step : step;
        if (fixed[y][x] || at >= words.length * 8) continue;
        dark[y][x] = ((words[at >> 3] >> (7 - (at & 7))) & 1) === 1;
        at++;
      }
  }
  let best: boolean[][] | null = null;
  let least = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    // level M is 00; ten check bits after the five, then the standard's pattern over all of them
    let rest = mask;
    for (let i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >> 9) * 0x537);
    format(((mask << 10) | rest) ^ 0x5412);
    const tried = dark.map((row, y) => row.map((d, x) => (fixed[y][x] ? d : d !== MASKS[mask](x, y))));
    const points = penalty(tried);
    if (points < least) [best, least] = [tried, points];
  }
  return best!;
}
