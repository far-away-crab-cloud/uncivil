// The figures of units: the original set, the other sets of Army style, and small ones drawn with Phaser Graphics.
// Every figure is drawn facing right in a box roughly 44 px wide with the
// ground line at y = +15; Union figures are mirrored to face left (west),
// toward the enemy at Bull Run.

import * as Phaser from 'phaser';
import { COUNTER_TYPES, COUNTERS_URL, drawStandIn, POSES, SPRITES } from '@setting/ui/unitPictures';
import { UNIT_LOOKS } from '@setting/ui/unitLooks';
import type { Side, UnitType } from '../engine/types';
import { turnGray } from './gray';
import { headTop } from './headTop';
import { coatTwin } from './coats';
import { keepApart } from './sheets';
import { inkOn, labelColor } from './labelColors';
import { isArmySet, SET_CELL, SET_SHEETS, type ArmySet, type UnitStyle } from '@setting/ui/armySets';
import type { SetSheet } from './setSheet';
import { getSideLetters, getUnitMotion, getUnitStyle } from './settings';
import { SIDE_COLORS } from './theme';
import { SIDE } from '../engine/sides';
import { placeOf } from '../engine/sides';
import { setPicture } from '@setting/ui/pictures';

const COUNTERS = 'unit-counters';
const COUNTER_SIZE = 56;
const SPRITE_SIZE = 32;
/** A figure is enlarged in hard-edged steps first, then shown smaller, so the pixels stay even. */
const SPRITE_STEPS = 5;

export function loadSoldiers(scene: Phaser.Scene) {
  for (const key of Object.keys(SPRITES)) if (!scene.textures.exists(key)) scene.load.image(key, SPRITES[key]);
  // horse artillery has poses only
  for (const key of Object.keys(POSES)) if (!scene.textures.exists(`${key}-poses`)) scene.load.image(`${key}-poses`, POSES[key]);
  if (COUNTERS_URL && !scene.textures.exists(COUNTERS)) scene.load.image(COUNTERS, COUNTERS_URL);
  const style = getUnitStyle();
  for (const sheet of SET_SHEETS) {
    const set = setOf(sheet, style);
    if (set) void loadSet(scene.game, set, sheet);
  }
}

/** The sheets of the sets asked for so far. Each is fetched only once it is chosen; one that failed is tried again. */
const sets = new Map<string, Promise<boolean>>();
const setKey = (set: ArmySet, sheet: SetSheet) => `army-${sheet.of}${set}`;
/** The sheet that a people's soldiers are on. */
const sheetOf = (people: string): SetSheet => SET_SHEETS.find((s) => s.peoples.includes(people)) ?? SET_SHEETS[0];
/** The set a sheet's soldiers are shown in: the one chosen, or its first where it is one of several sheets and has not got that; null for the figures the game began with. */
const setOf = (sheet: SetSheet, style: UnitStyle): ArmySet | null =>
  isArmySet(style) && sheet.sets.includes(style) ? style : SET_SHEETS.length > 1 && !sheet.others?.includes(style) ? (sheet.sets[0] as ArmySet) : null;
/** A set's pictures are doubled with hard edges, for the same reason as the figures above. */
const SET_STEPS = 2;
/** How wide a set's picture is on the map, more than the tile it stands on, and the row of it that its feet are on. */
const setSize = (set: ArmySet) => (set === 'giants' ? 60 : 56);
const SET_GROUND = 61;
/** How long each frame of a moving set stays, in ms. */
const SET_BEAT = 170;

/** The style a side's or a people's soldiers are shown in. */
export const styleOf = (people: string): UnitStyle => setOf(sheetOf(people), getUnitStyle()) ?? getUnitStyle();

function loadSet(game: Phaser.Game, set: ArmySet, sheet: SetSheet): Promise<boolean> {
  const key = setKey(set, sheet);
  let loading = sets.get(key);
  if (!loading) {
    loading = readSet(game, set, sheet).catch(() => {
      sets.delete(key);
      return false;
    });
    sets.set(key, loading);
  }
  return loading;
}

/** The sheets of the chosen style that are not there yet, for a screen that is not to open without them. */
export function loadChosenSets(scene: Phaser.Scene) {
  for (const sheet of SET_SHEETS) {
    const set = setOf(sheet, getUnitStyle());
    if (!set || scene.textures.exists(setKey(set, sheet))) continue;
    const raw = `${setKey(set, sheet)}-file`;
    scene.load.once(`filecomplete-image-${raw}`, () => {
      buildSet(scene.game, set, sheet, scene.textures.get(raw).getSourceImage() as HTMLImageElement);
      scene.textures.remove(raw);
    });
    scene.load.image(raw, setPicture(set, sheet.of));
  }
}

async function readSet(game: Phaser.Game, set: ArmySet, sheet: SetSheet): Promise<boolean> {
  const image = new Image();
  image.src = setPicture(set, sheet.of);
  await image.decode();
  return buildSet(game, set, sheet, image);
}

function buildSet(game: Phaser.Game, set: ArmySet, sheet: SetSheet, image: HTMLImageElement): boolean {
  const { columns, peoples } = sheet;
  const key = setKey(set, sheet);
  if (game.textures.exists(key)) return true; // both ways to load it were under way
  const px = SET_CELL * SET_STEPS;
  const rows = image.height / SET_CELL;
  const canvas = document.createElement('canvas');
  canvas.width = px * columns;
  canvas.height = px * rows;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const texture = game.textures.addCanvas(key, canvas);
  if (!texture) return false;
  for (let i = 0; i < rows * columns; i++) texture.add(i, 0, (i % columns) * px, Math.floor(i / columns) * px, px, px);
  keepApart(texture, 0.5);
  const frames = rows / peoples.length;
  if (frames > 1)
    for (let i = 0; i < peoples.length * columns; i++) {
      const first = (i % columns) + Math.floor(i / columns) * frames * columns;
      game.anims.create({
        key: `${key}-${i}`,
        frames: Array.from({ length: frames }, (_, f) => ({ key, frame: first + f * columns })),
        frameRate: 1000 / SET_BEAT,
        repeat: -1,
      });
    }
  return true;
}

/** Fetch the soldiers of a people as they walk, in the first set that there is of them, whatever Army style is chosen. */
export function loadPeople(scene: Phaser.Scene, people: string): Promise<boolean> {
  const sheet = sheetOf(people);
  return loadSet(scene.game, sheet.sets[0] as ArmySet, sheet);
}

/** One of them, for a scene: its sheet, its frames in order, and how much of its cell is above its feet. Null until loadPeople is done. */
export function walkOf(scene: Phaser.Scene, people: string, kind: string): { key: string; frames: number[]; feet: number; steps: number; faces: 1 | -1 } | null {
  const sheet = sheetOf(people);
  const key = setKey(sheet.sets[0] as ArmySet, sheet);
  const column = sheet.column(kind as never, 1);
  if (!scene.textures.exists(key) || column < 0 || !sheet.peoples.includes(people)) return null;
  const rows = scene.textures.get(key).getSourceImage().height / (SET_CELL * SET_STEPS);
  const each = rows / sheet.peoples.length;
  const first = column + sheet.peoples.indexOf(people) * each * sheet.columns;
  return { key, frames: Array.from({ length: each }, (_, f) => first + f * sheet.columns), feet: SET_GROUND / SET_CELL, steps: SET_STEPS, faces: sheet.left?.includes(people) ? -1 : 1 };
}

/** A unit's picture from a set that is loaded. */
function setFigure(scene: Phaser.Scene, set: ArmySet, sheet: SetSheet, type: UnitType, side: Side, id: string | undefined, how: FigureLook): Phaser.GameObjects.Sprite {
  const pick = id === undefined ? 1 : poseOf(id, 997);
  const { columns, peoples } = sheet;
  const key = setKey(set, sheet);
  const column = sheet.column(type as never, pick);
  const rows = scene.textures.get(key).getSourceImage().height / (SET_CELL * SET_STEPS);
  const across = Math.max(0, peoples.indexOf(how.people ?? side));
  const frames = rows / peoples.length;
  const size = how.boxed ? 42 : setSize(set);
  const y = how.boxed ? -1 : 15 - (SET_GROUND / SET_CELL - 0.5) * size;
  const first = column + across * frames * columns;
  const coat = how.coat ? coatTwin(scene, key, Array.from({ length: frames }, (_, f) => first + f * columns), SIDE_COLORS[side].main, 1000 / SET_BEAT) : null;
  const sprite = scene.add.sprite(0, y, coat ?? key, coat ? 0 : first).setDisplaySize(size, size);
  const motion = coat ?? `${key}-${column + across * columns}`;
  if (how.moves && getUnitMotion() && scene.anims.exists(motion)) {
    // in step with the clock, so that a unit drawn anew goes on where it was, and not with its neighbors
    sprite.play({ key: motion, startFrame: (Math.floor(performance.now() / SET_BEAT) + pick) % frames });
  }
  return sprite;
}

/** How a figure is shown: `moves` if its set does, `boxed` in a square as large as a tile, for lists and icons, `gray` once it has acted, and as whose soldier, if not its side's own (PEOPLES in ui/armySets.ts). */
export interface FigureLook {
  moves?: boolean;
  boxed?: boolean;
  gray?: boolean;
  people?: string;
  /** Which way it is to look. Without it, as its people or its side are drawn: everybody does but in the arena, where either army can stand at either end. */
  looks?: 'e' | 'w';
  /** In the color of its side: for two armies that may have the same uniforms. */
  coat?: boolean;
  /** On a base with its side's shape and color: for two armies with the same soldiers. */
  marked?: boolean;
}

/** Turns a figure that is drawn looking the other way. */
function lookTo(figure: Phaser.GameObjects.Image, left: boolean, looks: FigureLook['looks']) {
  if (looks) figure.setFlipX((looks === 'w') !== left);
}

/** What lies under a figure: its shadow, or its side's base. */
function underIt(scene: Phaser.Scene, side: Side, wide: number, dark: number, { marked, gray }: FigureLook): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  if (!marked) return g.fillStyle(0x000000, dark).fillEllipse(0, 14, wide, 9);
  const shape = (color: number, half: number, high: number) => {
    g.fillStyle(color, gray ? 0.6 : 1);
    if (SIDE[side].square) g.fillRect(-half, 14 - high, half * 2, high * 2);
    else g.fillEllipse(0, 14, half * 2, high * 2);
  };
  shape(0x1a1a1a, 21, 7.5);
  shape(0xffffff, 20, 6.5);
  shape(SIDE_COLORS[side].main, 18.5, 5);
  return g;
}

/**
 * A Traditional-style counter for a kind of unit, `size` pixels across, or null if the art did not load. Like the
 * figures, the pixel art is blown up first with hard edges, so shrinking it to the map's size stays crisp.
 */
export function counterImage(scene: Phaser.Scene, type: UnitType, side: Side, size = 42): Phaser.GameObjects.Image | null {
  const i = COUNTER_TYPES.indexOf(type);
  if (i < 0 || !scene.textures.exists(COUNTERS)) return null;
  const big = `${COUNTERS}-big`;
  const steps = 3;
  const px = COUNTER_SIZE * steps;
  if (!scene.textures.exists(big)) {
    const source = scene.textures.get(COUNTERS).getSourceImage() as HTMLImageElement;
    const count = Math.floor(source.width / COUNTER_SIZE);
    const canvas = document.createElement('canvas');
    canvas.width = px * count;
    canvas.height = px;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, 0, 0, px * count, px);
    const texture = scene.textures.addCanvas(big, canvas);
    for (let n = 0; n < count; n++) texture?.add(n, 0, n * px, 0, px, px);
    if (texture) keepApart(texture, 0.5);
  }
  const frame = placeOf(side) * COUNTER_TYPES.length + i;
  return scene.add.image(0, 0, big, frame).setDisplaySize(size, size);
}

/** The same pose for a unit every time, chosen from its id. */
function poseOf(id: string, count: number): number {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % count;
}

/** The pixel art figure of a unit, in its own pose when the row of poses is there, or null without any. */
function spriteFigure(scene: Phaser.Scene, type: UnitType, side: Side, id?: string): Phaser.GameObjects.Image | null {
  // a new kind of unit borrows the nearest kind's art until it has its own
  const borrows = UNIT_LOOKS[type].borrows;
  const plain = borrows && !scene.textures.exists(`${side}-${type}-poses`) ? `${side}-${borrows}` : `${side}-${type}`;
  // a unit on the map keeps its own pose; elsewhere the first pose stands in when there is no single figure
  const key = (id !== undefined || !scene.textures.exists(plain)) && scene.textures.exists(`${plain}-poses`) ? `${plain}-poses` : plain;
  if (!scene.textures.exists(key)) return null;
  const source = scene.textures.get(key).getSourceImage() as HTMLImageElement;
  const count = Math.max(1, Math.floor(source.width / SPRITE_SIZE));
  const big = `${key}-big`;
  if (!scene.textures.exists(big)) {
    const px = SPRITE_SIZE * SPRITE_STEPS;
    const canvas = document.createElement('canvas');
    canvas.width = px * count;
    canvas.height = px;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, 0, 0, px * count, px);
    const texture = scene.textures.addCanvas(big, canvas);
    for (let i = 0; i < count; i++) texture?.add(i, 0, i * px, 0, px, px);
  }
  return scene.add.image(0, -1, big, id === undefined ? 0 : poseOf(id, count)).setDisplaySize(40, 40);
}

/**
 * The tile under every unit. Each side has its own shape as well as its own
 * color, so nobody has to tell blue from red: Union square, Confederate round.
 */
export function drawUnitTile(g: Phaser.GameObjects.Graphics, side: Side, face: number) {
  const layer = (color: number, alpha: number, half: number, dx = 0, dy = 0) => {
    g.fillStyle(color, alpha);
    if (SIDE[side].square) g.fillRoundedRect(dx - half, dy - half, half * 2, half * 2, 5);
    else g.fillCircle(dx, dy, half + 0.5);
  };
  layer(0x000000, 0.3, 20.5, 2, 3);
  layer(0xffffff, 1, 21.5);
  layer(SIDE_COLORS[side].main, 1, 20);
  layer(face, 1, 16.5);
}

/** A small U or C on a unit, for players who have turned them on. Bottom left, clear of place names and strength. A unit of another people than the side's own has that people's initial. */
export function addSideTag(scene: Phaser.Scene, c: Phaser.GameObjects.Container, side: Side, people?: string) {
  if (!getSideLetters()) return;
  const g = scene.add.graphics();
  const color = labelColor(side, 'side', SIDE_COLORS[side].dark);
  g.fillStyle(0xffffff, 1).fillRoundedRect(-22, 8, 14, 14, 3);
  g.fillStyle(color, 1).fillRoundedRect(-21, 9, 12, 12, 2);
  const letter = scene.add
    .text(-15, 15, people?.[0].toUpperCase() ?? SIDE[side].letter, { fontFamily: 'Arial, sans-serif', fontSize: '11px', color: inkOn(color), fontStyle: 'bold' })
    .setOrigin(0.5);
  c.add([g, letter]);
}

const heads = new Map<string, { x: number; y: number } | null>();

/** The middle of the top of a unit's figure as makeUnitFigure draws it, from the middle of its tile: where its commander's crown sits. */
export function headOf(figure: Phaser.GameObjects.Container): { x: number; y: number } {
  const art = figure.list.find((o) => o instanceof Phaser.GameObjects.Image || o instanceof Phaser.GameObjects.Sprite);
  if (!art) return { x: 0, y: -22 };
  const { frame, texture } = art;
  const key = `${texture.key}:${frame.name}`;
  if (!heads.has(key)) {
    const { cutX, cutY, cutWidth: w, cutHeight: h } = frame;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx?.drawImage(texture.getSourceImage() as CanvasImageSource, cutX, cutY, w, h, 0, 0, w, h);
    const data = ctx?.getImageData(0, 0, w, h).data;
    const top = data ? headTop((x, y) => data[(y * w + x) * 4 + 3], w, h, w / 8) : null;
    heads.set(key, top && { x: top.x / w - 0.5, y: top.y / h - 0.5 });
  }
  const at = heads.get(key);
  return at ? { x: art.x + at.x * art.displayWidth * (art.flipX ? -1 : 1), y: art.y + at.y * art.displayHeight } : { x: 0, y: -22 };
}

/**
 * Build a modern-style unit: the figure standing on the map with a shadow under it (or, if the art did not load,
 * a drawn figure on the side's tile). Returns the container; the caller adds the tag and strength badge.
 */
export function makeUnitFigure(scene: Phaser.Scene, type: UnitType, side: Side, id?: string, how: FigureLook = {}): Phaser.GameObjects.Container {
  const c = scene.add.container(0, 0);
  const sheet = sheetOf(how.people ?? side);
  const set = setOf(sheet, getUnitStyle());
  if (set) {
    const show = () => {
      const shadow = how.boxed ? scene.add.graphics() : underIt(scene, side, 40, 0.3, how);
      const figure = setFigure(scene, set, sheet, type, side, id, how);
      lookTo(figure, sheet.left ? sheet.left.includes(how.people ?? side) : SIDE[side].facesLeft, how.looks);
      if (how.gray) turnGray(figure);
      c.add([shadow, figure]);
    };
    if (scene.textures.exists(setKey(set, sheet))) {
      show();
      return c;
    }
    // the original figure stands in until the set is there
    void loadSet(scene.game, set, sheet).then((there) => {
      if (!there || !c.active) return;
      c.removeAll(true);
      show();
    });
  }
  const sprite = spriteFigure(scene, type, side, id);
  if (sprite) {
    // the figure stands on the ground itself, with only a shadow under it
    const shadow = underIt(scene, side, 30, 0.35, how);
    lookTo(sprite, SIDE[side].facesLeft, how.looks);
    if (how.gray) turnGray(sprite);
    c.add([shadow, sprite]);
    return c;
  }

  // the drawn figures, for when the art did not load, keep the side's tile
  const tile = scene.add.graphics();
  drawUnitTile(tile, side, SIDE[side].pale);
  c.add(tile);

  const g = scene.add.graphics();
  const k = drawStandIn(g, type, side);
  g.setScale(SIDE[side].facesLeft ? -k : k, k).setY(-1);
  c.add(g);
  if (how.gray) for (const part of [tile, g]) part.setAlpha(0.65);
  return c;
}
