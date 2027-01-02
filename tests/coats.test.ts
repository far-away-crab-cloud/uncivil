import { expect, it } from 'vitest';
import { dye } from '../src/ui/coats';

const RED = 0xc23a2e;
const BLUE = 0x2358c4;
const dyed = (rgb: number[], color: number, alpha = 255) => {
  const pixels = new Uint8ClampedArray([...rgb, alpha]);
  dye(pixels, color);
  return Array.from(pixels.slice(0, 3));
};

it('dyes a coat of any strong color red or blue', () => {
  for (const coat of [[40, 70, 160], [30, 110, 60], [170, 30, 40], [110, 40, 130]]) {
    const [red, blue] = [dyed(coat, RED), dyed(coat, BLUE)];
    expect(red[0], coat.join()).toBeGreaterThan(Math.max(red[1], red[2]) * 1.5);
    expect(blue[2], coat.join()).toBeGreaterThan(Math.max(blue[0], blue[1]) * 1.3);
  }
});

it('leaves faces, horses, metal, white cloth, outlines and what is transparent', () => {
  for (const other of [[236, 180, 138], [122, 74, 42], [150, 152, 158], [245, 245, 240], [20, 12, 26]]) expect(dyed(other, BLUE), other.join()).toEqual(other);
  expect(dyed([40, 70, 160], RED, 0)).toEqual([40, 70, 160]);
});

it('keeps the light and the shade in the cloth', () => {
  const sum = (c: number[]) => c[0] + c[1] + c[2];
  expect(sum(dyed([60, 100, 210], RED))).toBeGreaterThan(sum(dyed([30, 50, 105], RED)) + 60);
});
