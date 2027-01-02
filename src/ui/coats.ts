// Soldiers in the color of their side, for two armies that may have the same uniforms: in the arena. Only cloth, plumes and shields with a
// strong color of their own are dyed: faces, leather, horses, metal, and whatever is white, gray or brown stay as they are. Like the gray ones
// (gray.ts), each figure gets a twin the first time it is needed: of its own frames alone, for a whole sheet is very large.

import * as Phaser from 'phaser';
import { keepApart } from './sheets';

/** Hue in degrees, and how strong a color is, of 0 to 1. */
function hueOf(r: number, g: number, b: number): [number, number] {
  const most = Math.max(r, g, b);
  const d = most - Math.min(r, g, b);
  if (!d) return [0, 0];
  const h = most === r ? (((g - b) / d) % 6 + 6) % 6 : most === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d / most];
}

/** Dyes the cloth in pixels, four numbers each, in place. The light and the shade in it stay. */
export function dye(pixels: Uint8ClampedArray, color: number): void {
  const [hue] = hueOf(color >> 16, (color >> 8) & 255, color & 255);
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue;
    const [h, strong] = hueOf(pixels[i], pixels[i + 1], pixels[i + 2]);
    const light = Math.max(pixels[i], pixels[i + 1], pixels[i + 2]);
    // 12 to 70 is skin, leather, horses, straw and brass; what is darker than 28 is an outline
    if (strong < 0.28 || light <= 28 || (h >= 12 && h <= 70)) continue;
    const s = Math.min(0.85, Math.max(0.62, strong));
    const v = Math.min(255, light * 0.95 + 28);
    [5, 3, 1].forEach((n, at) => {
      const k = (n + hue / 60) % 6;
      pixels[i + at] = v * (1 - s * Math.min(1, Math.max(0, Math.min(k, 4 - k))));
    });
  }
}

/** The dyed twin of some frames of a sheet, numbered from 0, with a motion of the same name if there are several. Null if it could not be made. */
export function coatTwin(scene: Phaser.Scene, key: string, frames: number[], color: number, frameRate: number): string | null {
  const twin = `${key}-${frames[0]}-coat-${color.toString(16)}`;
  if (scene.textures.exists(twin)) return twin;
  const from = scene.textures.get(key);
  const { cutWidth: w, cutHeight: h } = from.get(frames[0]);
  const canvas = document.createElement('canvas');
  canvas.width = w * frames.length;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const picture = from.getSourceImage() as HTMLCanvasElement;
  frames.forEach((name, i) => {
    const f = from.get(name);
    ctx.drawImage(picture, f.cutX, f.cutY, w, h, i * w, 0, w, h);
  });
  const all = ctx.getImageData(0, 0, canvas.width, h);
  dye(all.data, color);
  ctx.putImageData(all, 0, 0);
  const texture = scene.textures.addCanvas(twin, canvas);
  if (!texture) return null;
  frames.forEach((_, i) => texture.add(i, 0, i * w, 0, w, h));
  keepApart(texture, 0.5);
  if (frames.length > 1) scene.anims.create({ key: twin, frames: frames.map((_, frame) => ({ key: twin, frame })), frameRate, repeat: -1 });
  return twin;
}
