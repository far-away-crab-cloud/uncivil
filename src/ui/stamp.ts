// What holds a unit back now, as a clerk would stamp it on a paper: one word in red ink, slanted, in a frame, with gaps where
// the ink did not take. It goes across the unit's picture on its card, where a small mark on the map is easy to miss.
import Phaser from 'phaser';
import { lettering } from './theme';

const INK = '#c4261a';
/** The stamp is drawn this many times larger than the largest it is shown, so that it stays sharp when it is turned. */
const FINE = 3;
const SLANT = -22;

/** The same gaps in the ink every time, for the same word. */
function specks(word: string): () => number {
  let n = [...word].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return () => ((n = (n * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

function texture(scene: Phaser.Scene, word: string): string {
  const key = `stamp:${word}`;
  if (scene.textures.exists(key)) return key;
  const size = 14 * FINE;
  const font = `bold ${size}px ${lettering(14).fontFamily}`;
  const probe = document.createElement('canvas').getContext('2d')!;
  probe.font = font;
  const pad = 3 * FINE;
  const line = 1.5 * FINE;
  const w = Math.ceil(probe.measureText(word).width) + 2 * pad + line;
  const h = size + pad + line;
  const made = scene.textures.createCanvas(key, w, h)!;
  const ctx = made.getContext();
  ctx.strokeStyle = ctx.fillStyle = INK;
  ctx.lineWidth = line;
  ctx.beginPath();
  ctx.roundRect(line / 2, line / 2, w - line, h - line, 3 * FINE);
  ctx.stroke();
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(word, w / 2, h / 2 + 0.5 * FINE);
  // where the rubber did not touch the paper
  const next = specks(word);
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < (w * h) / (36 * FINE * FINE); i++) {
    const r = (0.6 + 1.2 * next()) * FINE;
    ctx.fillRect(next() * w, next() * h, r, r * (0.5 + next()));
  }
  made.refresh();
  return key;
}

/** The stamp for `word`, `w` wide, with its middle at (x, y). */
export function makeStamp(scene: Phaser.Scene, word: string, x: number, y: number, w: number): Phaser.GameObjects.Image {
  const image = scene.add.image(x, y, texture(scene, word));
  return image.setScale(w / image.width).setAngle(SLANT).setAlpha(0.92);
}
