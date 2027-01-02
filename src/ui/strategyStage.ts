// The field on which a strategy is played out, on the Strategies page: strategyFilms.ts says who moves where, and this draws it.
// The counters, the ground and what stands on it are pictures; each is fetched when the page is first opened.

import * as Phaser from 'phaser';
import { COLUMNS, type Counter, type Film, filmAt, filmLength, type Ground, LYING, ROWS } from './strategyFilms';
import { lettering } from './theme';

const FILES = {
  field: new URL('../assets/strategies/field.png', import.meta.url).href,
  f: new URL('../assets/strategies/redfoot.png', import.meta.url).href,
  h: new URL('../assets/strategies/redhorse.png', import.meta.url).href,
  g: new URL('../assets/strategies/redguns.png', import.meta.url).href,
  F: new URL('../assets/strategies/bluefoot.png', import.meta.url).href,
  H: new URL('../assets/strategies/bluehorse.png', import.meta.url).href,
  G: new URL('../assets/strategies/blueguns.png', import.meta.url).href,
  hill: new URL('../assets/strategies/hill.png', import.meta.url).href,
  wall: new URL('../assets/strategies/wall.png', import.meta.url).href,
  works: new URL('../assets/strategies/works.png', import.meta.url).href,
  river: new URL('../assets/strategies/river.png', import.meta.url).href,
  bridge: new URL('../assets/strategies/bridge.png', import.meta.url).href,
  camp: new URL('../assets/strategies/camp.png', import.meta.url).href,
  burst: new URL('../assets/strategies/burst.png', import.meta.url).href,
};
type Name = keyof typeof FILES;

const key = (name: Name) => `strategy-${name}`;
/** A place on the field, in the pixels of its picture. */
const TILE = { w: 48, h: 32 };
export const STAGE = { w: 400, h: 224 };
/** What runs down the whole field is cut to the height of a row, so that the pieces join. */
const RUNS: readonly Ground[] = ['wall', 'works', 'river'];

/** The pictures, once they are all there. */
export function loadStage(scene: Phaser.Scene): Promise<unknown> {
  const { textures } = scene;
  return Promise.all(
    (Object.keys(FILES) as Name[]).map(
      (name) =>
        new Promise<void>((done) => {
          if (textures.exists(key(name))) return done();
          const img = new Image();
          img.onload = () => {
            if (!textures.exists(key(name))) {
              const texture = textures.addImage(key(name), img);
              texture?.setFilter(Phaser.Textures.FilterMode.NEAREST);
              if ((RUNS as readonly string[]).includes(name)) texture?.add('row', 0, 0, 4, img.width, TILE.h);
            }
            done();
          };
          img.onerror = () => done(); // the page then does without it
          img.src = FILES[name];
        }),
    ),
  );
}

/** One counter on its own, for the line that says what each means. */
export const counter = (scene: Phaser.Scene, kind: Counter, x: number, y: number) => scene.add.image(x, y, key(kind));

export interface Troops {
  /** One unit, with its middle at x, y. */
  make(kind: Counter, x: number, y: number): Phaser.GameObjects.Container | Phaser.GameObjects.Image;
  /** What each is, for the line that says so. */
  words: [Counter, string][];
}

/** Map symbols, which can stand for any army. */
export const symbols = (scene: Phaser.Scene): Troops => ({
  make: (kind, x, y) => counter(scene, kind, x, y),
  words: [['f', 'Infantry'], ['h', 'Cavalry'], ['g', 'Artillery'], ['F', 'The enemy, with round ends']],
});

/** A formation that faces right, with its middle at 0, 0: each unit by its column and row from 0. */
export function showFormation(scene: Phaser.Scene, units: readonly { kind: Counter; x: number; y: number }[], troops: Troops): Phaser.GameObjects.Container {
  const box = scene.add.container(0, 0);
  box.add(scene.add.rectangle(0, 0, STAGE.w + 4, STAGE.h + 4, 0x101c44));
  box.add(scene.add.image(0, 0, key('field')));
  const [across, down] = [Math.max(...units.map((u) => u.x)), Math.max(...units.map((u) => u.y))];
  // as far apart as there is room for, and the soldiers smaller where they stand close
  const [w, h] = [Math.min(TILE.w, 250 / Math.max(1, across)), Math.min(TILE.h, 176 / Math.max(1, down))];
  const size = Math.min(1, (h / TILE.h) * 1.25, (w / TILE.w) * 1.25);
  for (const u of [...units].sort((a, b) => a.y - b.y)) box.add(troops.make(u.kind, Math.round((u.x - across / 2) * w) - 30, Math.round((u.y - down / 2) * h)).setScale(size));
  // where the enemy is
  const arrow = scene.add.graphics().fillStyle(0x101c44, 0.85).fillRect(150, -4, 22, 8).fillTriangle(170, -12, 170, 12, 188, 0);
  // (written twice as large and made smaller again, since the field is shown at up to twice its size)
  const word = scene.add.text(169, 20, 'Enemy', { ...lettering(20, 'bold'), color: '#fffdf0' }).setOrigin(0.5).setStroke('#101c44', 6).setScale(0.5);
  return box.add([arrow, word]);
}

/** A strategy played out over and over, with its middle at 0, 0, until it is destroyed. */
export function playStrategy(scene: Phaser.Scene, film: Film, troops: Troops = symbols(scene)): Phaser.GameObjects.Container {
  const box = scene.add.container(0, 0);
  const at = (column: number, row: number) => ({ x: Math.round((column - (COLUMNS - 1) / 2) * TILE.w), y: Math.round((row - (ROWS - 1) / 2) * TILE.h) });
  box.add(scene.add.rectangle(0, 0, STAGE.w + 4, STAGE.h + 4, 0x101c44));
  box.add(scene.add.image(0, 0, key('field')));
  for (const [what, column, row, turned] of film.ground ?? []) {
    const { x, y } = at(column, row);
    const runs = RUNS.includes(what);
    const picture = scene.add.image(x, y, key(what), runs && !turned ? 'row' : undefined);
    if (turned) picture.setAngle(90).setDisplaySize(picture.width, TILE.w * LYING);
    box.add(picture);
  }
  const counters = new Map(Object.entries(film.units).map(([name, [kind, x, y]]) => [name, troops.make(kind, at(x, y).x, at(x, y).y)]));
  const shots = scene.add.graphics();
  const bursts = scene.add.container(0, 0);
  // whoever is farther down stands in front
  const field = scene.add.container(0, 0, [...counters.values()]);
  box.add([field, shots, bursts]);
  const length = filmLength(film);
  let t = 0;
  const step = (_: number, passed: number) => {
    t = (t + Math.min(passed, 100)) % length;
    const now = filmAt(film, t);
    const shown = new Map(now.units.map((u) => [u.name, u]));
    for (const [name, c] of counters) {
      const u = shown.get(name);
      c.setAlpha(u?.alpha ?? 0);
      if (u) c.setPosition(at(u.x, u.y).x, at(u.x, u.y).y);
    }
    field.sort('y');
    shots.clear();
    for (const [x, y] of now.shots) shots.fillStyle(0x1b1b1b).fillRect(at(x, y).x - 2, at(x, y).y - 2, 4, 4);
    while (bursts.length < now.hits.length) bursts.add(scene.add.image(0, 0, key('burst')));
    bursts.each((b: Phaser.GameObjects.Image) => {
      const hit = now.hits[bursts.getIndex(b)];
      b.setVisible(!!hit);
      if (hit) b.setPosition(at(...hit).x + 15, at(...hit).y - 9);
    });
  };
  step(0, 0);
  scene.events.on('update', step);
  box.once('destroy', () => scene.events.off('update', step));
  return box;
}
