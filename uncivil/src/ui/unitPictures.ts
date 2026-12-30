// The pictures of each kind of unit: the figures of the original set, the counters, the silhouettes, the symbol on a
// counter drawn by hand, and the small figures drawn by hand that stand in when a picture did not load.
// src/ui/figures.ts, draw.ts and silhouettes.ts show them, and name no kind themselves.

import * as Phaser from 'phaser';
import type { UnitType } from '@core/engine/types';
import { UNIFORMS, type Side } from '../sides';

// Units that have a pixel art figure (see assets/units/CREDITS.md). The drawings below stand in if one does not load.
// Each one faces the way its side does: Union figures left, Confederate ones right.
export const SPRITES: Record<string, string> = {
  'union-infantry': new URL('../assets/units/union-infantry.png', import.meta.url).href,
  'union-cavalry': new URL('../assets/units/union-cavalry.png', import.meta.url).href,
  'union-artillery': new URL('../assets/units/union-artillery.png', import.meta.url).href,
  'confederate-infantry': new URL('../assets/units/confederate-infantry.png', import.meta.url).href,
  'confederate-cavalry': new URL('../assets/units/confederate-cavalry.png', import.meta.url).href,
  'confederate-artillery': new URL('../assets/units/confederate-artillery.png', import.meta.url).href,
};
/** Rows of poses for each kind of unit; every unit keeps one of them. The plain figures above stand in if a row does not load. */
export const POSES: Record<string, string> = {
  'union-infantry': new URL('../assets/units/union-infantry-poses.png', import.meta.url).href,
  'union-cavalry': new URL('../assets/units/union-cavalry-poses.png', import.meta.url).href,
  'union-dismounted': new URL('../assets/units/union-dismounted-poses.png', import.meta.url).href,
  'confederate-dismounted': new URL('../assets/units/confederate-dismounted-poses.png', import.meta.url).href,
  'union-artillery': new URL('../assets/units/union-artillery-poses.png', import.meta.url).href,
  'confederate-infantry': new URL('../assets/units/confederate-infantry-poses.png', import.meta.url).href,
  'confederate-cavalry': new URL('../assets/units/confederate-cavalry-poses.png', import.meta.url).href,
  'confederate-artillery': new URL('../assets/units/confederate-artillery-poses.png', import.meta.url).href,
  'union-horse': new URL('../assets/units/union-horse-poses.png', import.meta.url).href,
  'confederate-horse': new URL('../assets/units/confederate-horse-poses.png', import.meta.url).href,
  'union-sharpshooter': new URL('../assets/units/union-sharpshooter-poses.png', import.meta.url).href,
  'confederate-sharpshooter': new URL('../assets/units/confederate-sharpshooter-poses.png', import.meta.url).href,
  'union-civilian': new URL('../assets/units/union-civilian-poses.png', import.meta.url).href,
  'confederate-civilian': new URL('../assets/units/confederate-civilian-poses.png', import.meta.url).href,
  'union-engineer': new URL('../assets/units/union-engineer-poses.png', import.meta.url).href,
  'confederate-engineer': new URL('../assets/units/confederate-engineer-poses.png', import.meta.url).href,
  'union-signal': new URL('../assets/units/union-signal-poses.png', import.meta.url).href,
  'confederate-signal': new URL('../assets/units/confederate-signal-poses.png', import.meta.url).href,
  'union-ambulance': new URL('../assets/units/union-ambulance-poses.png', import.meta.url).href,
  'confederate-ambulance': new URL('../assets/units/confederate-ambulance-poses.png', import.meta.url).href,
  'union-ordnance': new URL('../assets/units/union-ordnance-poses.png', import.meta.url).href,
  'confederate-ordnance': new URL('../assets/units/confederate-ordnance-poses.png', import.meta.url).href,
  'union-ironclad': new URL('../assets/units/union-ironclad-poses.png', import.meta.url).href,
  'confederate-ironclad': new URL('../assets/units/confederate-ironclad-poses.png', import.meta.url).href,
  'union-gunboat': new URL('../assets/units/union-gunboat-poses.png', import.meta.url).href,
  'confederate-gunboat': new URL('../assets/units/confederate-gunboat-poses.png', import.meta.url).href,
  'union-mortar': new URL('../assets/units/union-mortar-poses.png', import.meta.url).href,
  'confederate-mortar': new URL('../assets/units/confederate-mortar-poses.png', import.meta.url).href,
  'union-wagon': new URL('../assets/units/union-wagon-poses.png', import.meta.url).href,
  'confederate-wagon': new URL('../assets/units/confederate-wagon-poses.png', import.meta.url).href,
};
/** The Traditional style's counters, 56x56 each: Union then Confederate, in the order of COUNTER_TYPES. */
export const COUNTERS_URL = new URL('../assets/units/counters.png', import.meta.url).href;
export const COUNTER_TYPES: UnitType[] = ['infantry', 'cavalry', 'artillery', 'horse', 'sharpshooter', 'civilian', 'wagon'];


/** The silhouettes for the list in the side panel, made by uncivil/art/pixellab/build_silhouettes.py: how wide each cell is, how high the tallest, and the width of each kind, in the order of the sheet. */
export const SILHOUETTE_SHEET: { url: string; cell: number; height: number; widths: Record<UnitType, number> } = {
  url: new URL('../assets/units/silhouettes.png', import.meta.url).href,
  cell: 64,
  height: 32,
  widths: {
    infantry: 26, cavalry: 36, dismounted: 58, artillery: 48, horse: 54, mortar: 36, sharpshooter: 40, civilian: 22,
    wagon: 40, engineer: 30, signal: 25, ambulance: 40, ordnance: 40, ironclad: 54, gunboat: 48,
  },
};

/** The symbol of a kind in the frame of a counter drawn by hand (`fx`, `fy` its corner, `fw` by `fh`), as on the counters of a board wargame. */
export function drawCounterSymbol(g: Phaser.GameObjects.Graphics, type: UnitType, fx: number, fy: number, fw: number, fh: number): void {
  if (type === 'infantry') {
    g.lineBetween(fx, fy, fx + fw, fy + fh);
    g.lineBetween(fx + fw, fy, fx, fy + fh);
  } else if (type === 'cavalry') {
    g.lineBetween(fx, fy + fh, fx + fw, fy);
  } else if (type === 'dismounted') {
    // cavalry's slash, standing on two feet
    g.lineBetween(fx, fy + fh - 5, fx + fw, fy);
    g.fillStyle(0x1a1a1a, 1).fillRect(fx + 5, fy + fh - 4, 4, 4).fillRect(fx + fw - 9, fy + fh - 4, 4, 4);
  } else if (type === 'mortar') {
    // the gun's dot with an arc over it: shells that come down from above
    g.fillStyle(0x1a1a1a, 1).fillCircle(fx + fw / 2, fy + 10.5, 3);
    g.beginPath();
    g.arc(fx + fw / 2, fy + 11, 8, Math.PI, 0);
    g.strokePath();
  } else if (type === 'horse') {
    // the gun's dot with cavalry's slash: artillery that rides
    g.lineBetween(fx, fy + fh, fx + fw, fy);
    g.fillStyle(0x1a1a1a, 1).fillCircle(fx + fw / 2, fy + fh / 2, 4);
  } else if (type === 'civilian') {
    // a house: people, not soldiers
    g.strokeRect(fx + 6, fy + 6, 10, 7);
    g.lineBetween(fx + 4, fy + 7, fx + 11, fy + 2);
    g.lineBetween(fx + 11, fy + 2, fx + 18, fy + 7);
  } else if (type === 'wagon') {
    // two wheels and a load: supplies, not soldiers
    g.strokeRect(fx + 5, fy + 4, 12, 6);
    g.strokeCircle(fx + 8, fy + 12, 2.5);
    g.strokeCircle(fx + 14, fy + 12, 2.5);
  } else if (type === 'sharpshooter') {
    // infantry's cross over a rifle's sight: riflemen who aim
    g.lineBetween(fx, fy, fx + fw, fy + fh);
    g.lineBetween(fx + fw, fy, fx, fy + fh);
    g.strokeCircle(fx + fw / 2, fy + fh / 2, 4.5);
  } else if (type === 'engineer') {
    // the engineers' mark: a bridge's deck on two piers
    g.lineBetween(fx + 4, fy + 5, fx + fw - 4, fy + 5);
    g.lineBetween(fx + 4, fy + 5, fx + 4, fy + 11);
    g.lineBetween(fx + fw / 2, fy + 5, fx + fw / 2, fy + 11);
    g.lineBetween(fx + fw - 4, fy + 5, fx + fw - 4, fy + 11);
  } else if (type === 'ironclad' || type === 'gunboat') {
    // a hull on the water, with the gun's dot: guns afloat
    g.lineBetween(fx + 3, fy + 9, fx + fw - 3, fy + 9);
    g.lineBetween(fx + 3, fy + 9, fx + 6, fy + 13);
    g.lineBetween(fx + fw - 3, fy + 9, fx + fw - 6, fy + 13);
    g.lineBetween(fx + 6, fy + 13, fx + fw - 6, fy + 13);
    g.fillStyle(0x1a1a1a, 1).fillCircle(fx + fw / 2, fy + 5, 2.5);
    if (type === 'ironclad') g.fillRect(fx + 7, fy + 10, fw - 14, 2);
  } else if (type === 'ambulance') {
    // the medical mark: an upright cross from edge to edge
    g.lineBetween(fx, fy + fh / 2, fx + fw, fy + fh / 2);
    g.lineBetween(fx + fw / 2, fy, fx + fw / 2, fy + fh);
  } else if (type === 'ordnance') {
    // three cartridges side by side: ammunition
    g.fillStyle(0x1a1a1a, 1);
    for (const dx of [5, 10, 15]) g.fillRect(fx + dx - 1, fy + 5, 3, 7).fillTriangle(fx + dx - 1, fy + 5, fx + dx + 2, fy + 5, fx + dx + 0.5, fy + 2);
  } else if (type === 'signal') {
    // the signal mark: a flash of lightning across the box
    g.lineBetween(fx + 2, fy + 10, fx + 9, fy + 4);
    g.lineBetween(fx + 9, fy + 4, fx + 13, fy + 11);
    g.lineBetween(fx + 13, fy + 11, fx + fw - 2, fy + 4);
  } else {
    g.fillStyle(0x1a1a1a, 1).fillCircle(fx + fw / 2, fy + fh / 2, 4);
  }
}

// ---- the figures drawn by hand ----
// Each is drawn facing right in a box roughly 44 px wide, with the ground line at y = +15.

type Palette = (typeof UNIFORMS)[Side];

const SKIN = 0xe3b78f;
const BLACK = 0x1a1a1a;
const BRASS = 0xd4a017;
const WOOD = 0x7a4a24;
const WOOD_DARK = 0x553218;
const STEEL = 0xc4c8cc;
const BRONZE = 0x9a7330;
const HORSE = 0x6b4423;
const HORSE_DARK = 0x3e2614;

/** Flat x,y list to the point array Graphics.fillPoints expects. */
const pts = (...xy: number[]): Phaser.Math.Vector2[] => {
  const out: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < xy.length; i += 2) out.push(new Phaser.Math.Vector2(xy[i], xy[i + 1]));
  return out;
};

/** A soldier with feet at (x, y), `s` = scale. Rifle at right-shoulder shift. */
function soldier(g: Phaser.GameObjects.Graphics, x: number, y: number, s: number, pal: Palette, shade = false, weapon: 'rifle' | 'rammer' = 'rifle') {
  const coat = shade ? pal.coatShade : pal.coat;
  // legs, mid-stride
  g.lineStyle(3 * s, pal.trousers, 1);
  g.lineBetween(x - 1 * s, y - 10 * s, x - 4 * s, y - 1 * s);
  g.lineBetween(x + 1 * s, y - 10 * s, x + 3.5 * s, y - 1 * s);
  g.fillStyle(BLACK, 1);
  g.fillRect(x - 6 * s, y - 2 * s, 4 * s, 2 * s);
  g.fillRect(x + 2.5 * s, y - 2 * s, 4 * s, 2 * s);
  // coat (frock coat with skirt)
  g.fillStyle(coat, 1);
  g.fillRoundedRect(x - 4.5 * s, y - 21 * s, 9 * s, 12 * s, 2 * s);
  g.fillPoints(pts(x - 4.5 * s, y - 11 * s, x + 4.5 * s, y - 11 * s, x + 5.5 * s, y - 7.5 * s, x - 5.5 * s, y - 7.5 * s), true);
  // belt, buckle and white cross-belt
  g.fillStyle(BLACK, 1).fillRect(x - 4.5 * s, y - 12 * s, 9 * s, 1.6 * s);
  g.fillStyle(BRASS, 1).fillRect(x - 1 * s, y - 12.2 * s, 2 * s, 2 * s);
  g.lineStyle(1.3 * s, 0xf0ead8, 0.9).lineBetween(x - 4 * s, y - 20 * s, x + 4 * s, y - 12.5 * s);
  // head
  g.fillStyle(SKIN, 1).fillCircle(x + 0.5 * s, y - 24 * s, 3.4 * s);
  // kepi: crown slopes forward, black visor to the front (right)
  g.fillStyle(pal.cap, 1);
  g.fillPoints(pts(x - 3.2 * s, y - 25 * s, x + 3.6 * s, y - 25.5 * s, x + 2.2 * s, y - 30 * s, x - 3.6 * s, y - 29 * s), true);
  g.fillStyle(BLACK, 1).fillRect(x + 2 * s, y - 26 * s, 3.4 * s, 1.3 * s);
  // arm forward, hand on the weapon
  g.lineStyle(2.6 * s, coat, 1).lineBetween(x + 1 * s, y - 19 * s, x + 4 * s, y - 14 * s);
  g.fillStyle(SKIN, 1).fillCircle(x + 4.3 * s, y - 13.6 * s, 1.3 * s);
  if (weapon === 'rifle') {
    // musket on the shoulder, bayonet up and back
    g.lineStyle(2.2 * s, WOOD, 1).lineBetween(x + 5 * s, y - 12 * s, x + 2 * s, y - 20 * s);
    g.lineStyle(1.3 * s, 0x55585c, 1).lineBetween(x + 2 * s, y - 20 * s, x - 3 * s, y - 33 * s);
    g.lineStyle(0.9 * s, STEEL, 1).lineBetween(x - 3 * s, y - 33 * s, x - 4.6 * s, y - 38 * s);
  } else {
    // artillery rammer staff
    g.lineStyle(1.6 * s, WOOD, 1).lineBetween(x + 6 * s, y - 2 * s, x + 3 * s, y - 32 * s);
    g.fillStyle(WOOD_DARK, 1).fillRect(x + 1.6 * s, y - 35 * s, 3 * s, 4 * s);
  }
}

function drawInfantry(g: Phaser.GameObjects.Graphics, pal: Palette) {
  soldier(g, -6, 13, 0.82, pal, true);
  soldier(g, 4, 15, 0.92, pal);
}

/** A covered wagon with a family walking beside it, if the civilians' pixel art does not load. */
function drawCivilians(g: Phaser.GameObjects.Graphics) {
  // wheels
  g.lineStyle(2, WOOD_DARK, 1).strokeCircle(-8, 10, 5).strokeCircle(8, 10, 5);
  // wagon box and canvas cover
  g.fillStyle(WOOD, 1).fillRect(-14, 0, 28, 7);
  g.fillStyle(0xefe6cf, 1).fillPoints(pts(-13, 0, -12, -12, -4, -16, 4, -16, 12, -12, 13, 0), true);
  g.lineStyle(1.2, 0xb9ad8e, 1).lineBetween(-5, -15, -6, 0).lineBetween(5, -15, 6, 0);
  // a woman in a bonnet and a child walking ahead
  g.fillStyle(0x7a3b3b, 1).fillPoints(pts(15, -2, 21, -2, 22, 12, 14, 12), true);
  g.fillStyle(SKIN, 1).fillCircle(18, -5, 3);
  g.fillStyle(0xd9cfae, 1).fillCircle(17.5, -6, 3.4);
  g.fillStyle(SKIN, 1).fillCircle(19, -5, 2.2);
  g.fillStyle(0x3d5a7a, 1).fillRect(23, 4, 4, 8);
  g.fillStyle(SKIN, 1).fillCircle(25, 2, 2.2);
}

function drawCavalry(g: Phaser.GameObjects.Graphics, pal: Palette) {
  // tail
  g.lineStyle(3.5, HORSE_DARK, 1).lineBetween(-13, -2, -18, 7);
  // legs, galloping
  g.lineStyle(3, HORSE, 1);
  g.lineBetween(-9, 3, -14, 13);
  g.lineBetween(-7, 4, -5, 14);
  g.lineBetween(8, 3, 14, 11);
  g.lineBetween(10, 3, 9, 14);
  g.fillStyle(BLACK, 1);
  for (const [hx, hy] of [[-15, 13], [-6, 14], [14, 11], [8.5, 14]]) g.fillRect(hx - 1.5, hy - 1, 3.5, 2);
  // body
  g.fillStyle(HORSE, 1).fillEllipse(0, -1, 28, 13);
  g.fillStyle(HORSE_DARK, 0.35).fillEllipse(0, 3, 24, 5);
  // neck and head
  g.fillStyle(HORSE, 1);
  g.fillPoints(pts(8, -6, 13, -3, 18, -12, 13, -16), true);
  g.fillPoints(pts(13, -16, 18, -13, 24, -9, 23, -6, 17, -8), true);
  g.fillStyle(HORSE_DARK, 1);
  g.fillPoints(pts(13, -16, 15, -19, 16, -15), true); // ear
  g.lineStyle(2, HORSE_DARK, 1).lineBetween(9, -7, 13, -16); // mane
  g.fillStyle(BLACK, 1).fillCircle(18, -12, 0.9); // eye
  // saddle blanket
  g.fillStyle(pal.blanket, 1).fillRoundedRect(-5, -6, 10, 7, 1.5);
  g.lineStyle(1, BRASS, 0.9).strokeRoundedRect(-5, -6, 10, 7, 1.5);
  // rider
  g.lineStyle(3, pal.trousers, 1).lineBetween(0, -7, 3, 1);
  g.fillStyle(BLACK, 1).fillRect(2, 0, 3.5, 2.5); // boot
  g.fillStyle(pal.coat, 1).fillRoundedRect(-3.5, -18, 7, 11, 2);
  g.fillStyle(BLACK, 1).fillRect(-3.5, -9.5, 7, 1.4);
  g.fillStyle(SKIN, 1).fillCircle(0.5, -21, 3.2);
  g.fillStyle(pal.cap, 1).fillPoints(pts(-3, -22, 3.4, -22.5, 2, -27, -3.4, -26), true);
  g.fillStyle(BLACK, 1).fillRect(2, -23, 3.2, 1.2);
  // raised saber
  g.lineStyle(2.4, pal.coat, 1).lineBetween(2, -16, 6, -21);
  g.lineStyle(1.4, STEEL, 1).lineBetween(6, -21, 14, -33);
  g.fillStyle(BRASS, 1).fillRect(4.6, -22.4, 3, 2.2);
}

/** A river warship: a dark iron casemate, or for a gunboat a wooden hull, with its stacks. */
function drawBoat(g: Phaser.GameObjects.Graphics, pal: Palette, iron: boolean) {
  g.fillStyle(iron ? 0x4a5058 : WOOD, 1).fillPoints(pts(-18, 2, 18, 2, 14, 10, -15, 10), true);
  if (iron) g.fillStyle(0x5e666e, 1).fillPoints(pts(-12, 2, 10, 2, 6, -6, -8, -6), true);
  else g.fillStyle(0xe8e4d8, 1).fillRect(-11, -4, 20, 6);
  g.fillStyle(BLACK, 1).fillRect(-3, -16, 3, 11).fillRect(2, -16, 3, 11);
  g.fillStyle(pal.coat, 1).fillRect(-17, -4, 5, 3); // the flag astern
}

/** A mortar: a short fat barrel pointing up steeply from a flat wooden bed, with a gunner behind it. */
function drawMortar(g: Phaser.GameObjects.Graphics, pal: Palette) {
  soldier(g, -12, 15, 0.78, pal, false, 'rammer');
  g.fillStyle(WOOD_DARK, 1).fillRect(-6, 9, 24, 6);
  g.fillStyle(WOOD, 1).fillRect(-6, 9, 24, 3);
  g.fillStyle(WOOD, 1).fillPoints(pts(-1, 9, 13, 9, 9, 2, 3, 2), true);
  g.fillStyle(0x34383e, 1).fillPoints(pts(-1, 4, 7, 9, 17, -7, 7, -13), true);
  g.fillStyle(0x565c64, 1).fillPoints(pts(-1, 4, 2, 6, 11, -10.5, 7, -13), true); // highlight
  g.fillStyle(0x34383e, 1).fillPoints(pts(5.5, -11, 16.5, -4.5, 19, -8.5, 8, -15), true); // the muzzle's rim
  g.fillStyle(BLACK, 1).fillPoints(pts(9, -13.5, 17.5, -8.5, 18.3, -9.8, 9.8, -14.8), true);
}

function drawArtillery(g: Phaser.GameObjects.Graphics, pal: Palette) {
  // gunner behind the piece
  soldier(g, -13, 15, 0.72, pal, false, 'rammer');
  // trail
  g.lineStyle(4.5, WOOD, 1).lineBetween(1, 4, -15, 14);
  g.lineStyle(1, WOOD_DARK, 1).lineBetween(1, 2, -15, 12);
  // barrel (bronze Napoleon), slightly elevated, with muzzle swell
  g.fillStyle(BRONZE, 1);
  g.fillPoints(pts(-7, -1, 15, -7, 16, -3, -6, 4), true);
  g.fillStyle(0xc39a4c, 1).fillPoints(pts(-6, -0.5, 15, -6.5, 15.3, -5.4, -5.7, 1.2), true); // highlight
  g.fillStyle(BRONZE, 1).fillRect(14, -8, 3, 6.5);
  g.fillStyle(BLACK, 1).fillCircle(17.2, -4.8, 1.2);
  g.fillStyle(BRONZE, 1).fillCircle(-7.5, 1.5, 2.6); // cascabel
  // wheel
  const cx = 1;
  const cy = 6;
  const r = 9;
  g.lineStyle(1.4, WOOD_DARK, 1);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 6;
    g.lineBetween(cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  g.lineStyle(2.6, WOOD, 1).strokeCircle(cx, cy, r);
  g.lineStyle(1, 0x3a3a3a, 1).strokeCircle(cx, cy, r + 1.2);
  g.fillStyle(WOOD_DARK, 1).fillCircle(cx, cy, 2.2);
}

/** Draws a kind's figure by hand, facing right, and says how large it is to be shown. */
export function drawStandIn(g: Phaser.GameObjects.Graphics, type: UnitType, side: Side): number {
  const pal = UNIFORMS[side];
  if (type === 'civilian' || type === 'wagon' || type === 'ambulance' || type === 'ordnance') drawCivilians(g);
  else if (type === 'infantry' || type === 'dismounted' || type === 'sharpshooter' || type === 'engineer' || type === 'signal') drawInfantry(g, pal);
  else if (type === 'cavalry') drawCavalry(g, pal);
  else if (type === 'ironclad' || type === 'gunboat') drawBoat(g, pal, type === 'ironclad');
  else if (type === 'mortar') drawMortar(g, pal);
  else drawArtillery(g, pal);
  return type === 'cavalry' ? 0.81 : 1.03;
}
