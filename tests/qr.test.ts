// The QR code of the Share box: its squares for a text, and the address it is made from.
import { describe, expect, it } from 'vitest';
import { qrCode } from '../src/ui/qr';
import { gameAddress } from '../src/ui/share';

const ADDRESS = 'https://uncivil.zaptillion.net/';
/** The code for the game's address, as OpenCV's reader read it back (December 2026). */
const READ = [
    '11111110001101110010001111111',
    '10000010101000010000001000001',
    '10111010110010101010101011101',
    '10111010101000110101101011101',
    '10111010001101110111101011101',
    '10000010001101101010101000001',
    '11111110101010101010101111111',
    '00000000100111000000000000000',
    '10000010101010110101011001110',
    '01111000001010100111010110110',
    '01001010100010000100000110000',
    '00010100110100111000101001000',
    '00000110001011100001001100001',
    '01100100101101100111101110011',
    '00011111100011111100011101100',
    '11010100010001101010111010101',
    '01101110101100110110100001100',
    '11100000110100001111101110111',
    '11010010001111101001000101001',
    '10011000101100111010000100000',
    '10110011010000000100111110111',
    '00000000110101001110100011000',
    '11111110000011111101101011100',
    '10000010011011011011100010011',
    '10111010001001001001111111000',
    '10111010010011010010100001110',
    '10111010001001110000111111110',
    '10000010011001100001010111101',
    '11111110111011011101011111100',
];

/** The powers of 2 in the field of 256, worked out apart from the code under test. */
const EXP: number[] = [];
for (let i = 0, x = 1; i < 510; i++) {
  EXP[i] = x;
  x = (x << 1) ^ (x & 0x80 ? 0x11d : 0);
}
const LOG = (v: number) => EXP.indexOf(v);
const times = (a: number, b: number) => (a && b ? EXP[LOG(a) + LOG(b)] : 0);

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

/** The 15 bits beside the top left eye, the lowest first. */
function formatOf(m: boolean[][]): number {
  const at: [number, number][] = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
  return at.reduce((bits, [x, y], i) => bits | (Number(m[y][x]) << i), 0);
}

/** Read a code back as a reader does: the mask from the format bits, the codewords in their zigzag, the blocks apart, then the bytes. */
function read(m: boolean[][], blocks: number, check: number): { text: string; level: number; sound: boolean } {
  const n = m.length;
  const format = formatOf(m) ^ 0x5412;
  const mask = (format >> 10) & 7;
  const fixed = (x: number, y: number) =>
    (x < 9 && y < 9) || (x >= n - 8 && y < 9) || (x < 9 && y >= n - 8) || x === 6 || y === 6 || (n > 21 && Math.abs(x - (n - 7)) <= 2 && Math.abs(y - (n - 7)) <= 2);
  const bits: number[] = [];
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < n; step++)
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const y = ((right + 1) & 2) === 0 ? n - 1 - step : step;
        if (!fixed(x, y)) bits.push(Number(m[y][x] !== MASKS[mask](x, y)));
      }
  }
  const words = Array.from({ length: Math.floor(bits.length / 8) }, (_, i) => bits.slice(i * 8, i * 8 + 8).reduce((v, b) => v * 2 + b, 0));
  const perBlock = (words.length - blocks * check) / blocks;
  const block = (b: number) => [...Array.from({ length: perBlock }, (_, i) => words[i * blocks + b]), ...Array.from({ length: check }, (_, i) => words[perBlock * blocks + i * blocks + b])];
  // a sound block is a multiple of the generator: it is zero at each of the generator's roots
  const sound = Array.from({ length: blocks }, (_, b) => block(b)).every((codeword) =>
    Array.from({ length: check }, (_, r) => codeword.reduce((sum, w) => times(sum, EXP[r]) ^ w, 0)).every((s) => s === 0),
  );
  const data = Array.from({ length: blocks }, (_, b) => block(b).slice(0, perBlock)).flat();
  const stream = data.flatMap((w) => Array.from({ length: 8 }, (_, i) => (w >> (7 - i)) & 1));
  const take = (from: number, count: number) => stream.slice(from, from + count).reduce((v, b) => v * 2 + b, 0);
  expect(take(0, 4)).toBe(4); // bytes
  const length = take(4, 8);
  const text = new TextDecoder().decode(Uint8Array.from({ length }, (_, i) => take(12 + i * 8, 8)));
  return { text, level: format >> 13, sound };
}

const rows = (m: boolean[][]) => m.map((r) => r.map((d) => (d ? '1' : '0')).join(''));

describe('A QR code', () => {
  it("of the game's address is the one that a reader has read back", () => {
    expect(rows(qrCode(ADDRESS))).toEqual(READ);
  });

  it('is the smallest size that holds the text', () => {
    expect(qrCode('A').length).toBe(21);
    expect(qrCode('x'.repeat(14)).length).toBe(21);
    expect(qrCode('x'.repeat(15)).length).toBe(25);
    expect(qrCode(ADDRESS).length).toBe(29);
    expect(qrCode('x'.repeat(106)).length).toBe(41);
    expect(() => qrCode('x'.repeat(107))).toThrow();
  });

  it('has its three eyes, the lines between them and the dark square', () => {
    const m = qrCode(ADDRESS);
    const n = m.length;
    const eye = ['1111111', '1000001', '1011101', '1011101', '1011101', '1000001', '1111111'];
    for (const [x, y] of [[0, 0], [n - 7, 0], [0, n - 7]]) expect(rows(m.slice(y, y + 7).map((r) => r.slice(x, x + 7)))).toEqual(eye);
    for (let i = 8; i < n - 8; i++) {
      expect(m[6][i]).toBe(i % 2 === 0);
      expect(m[i][6]).toBe(i % 2 === 0);
    }
    expect(m[n - 8][8]).toBe(true);
    // the fourth corner has none
    expect(rows(m.slice(n - 7).map((r) => r.slice(n - 7)))).not.toEqual(eye);
  });

  it('says twice, and soundly, which level and mask it has', () => {
    for (const text of ['A', ADDRESS, 'x'.repeat(80)]) {
      const m = qrCode(text);
      const n = m.length;
      const first = formatOf(m);
      const second: [number, number][] = [...Array.from({ length: 8 }, (_, i): [number, number] => [n - 1 - i, 8]), ...Array.from({ length: 7 }, (_, i): [number, number] => [8, n - 7 + i])];
      expect(second.reduce((bits, [x, y], i) => bits | (Number(m[y][x]) << i), 0)).toBe(first);
      // the ten check bits: nothing is left when the fifteen are divided by the standard's generator
      let rest = first ^ 0x5412;
      for (let i = 14; i >= 10; i--) if (rest & (1 << i)) rest ^= 0x537 << (i - 10);
      expect(rest).toBe(0);
    }
  });

  it('reads back as the text it was made from, with sound error correction', () => {
    for (const [text, blocks, check] of [['A', 1, 10], ['Fort Sumter, 1861', 1, 16], [ADDRESS, 1, 26], ['x'.repeat(50) + 'é ü', 2, 18], ['A long way to Richmond. '.repeat(3), 2, 24], ['y'.repeat(100), 4, 16]] as const)
      expect(read(qrCode(text), blocks, check), text).toEqual({ text, level: 0, sound: true });
  });

  it('is not the same for another text', () => {
    expect(rows(qrCode(ADDRESS + 'x'))).not.toEqual(READ);
  });
});

describe("The game's address", () => {
  it('is the one its page names as its own', () => {
    expect(gameAddress({ querySelector: (s) => (s === 'link[rel="canonical"]' ? { href: ADDRESS } : null) }, 'http://localhost:5173/')).toBe(ADDRESS);
  });

  it('is where the page is, when it names none', () => {
    expect(gameAddress({ querySelector: () => null }, 'http://localhost:5173/')).toBe('http://localhost:5173/');
  });

  it('is on the page that is shipped', async () => {
    const { readFileSync } = await import('node:fs');
    expect(readFileSync('index.html', 'utf8')).toContain(`<link rel="canonical" href="${ADDRESS}" />`);
  });
});
