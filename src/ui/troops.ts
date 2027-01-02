// The units that play out a strategy or stand in a formation in the Archives, as map symbols or as the soldiers of an army (galleryArmy.ts).

import type * as Phaser from 'phaser';
import { UNIT_STATS } from '../engine/data';
import { peoples } from '../war/arena';
import { loadPeople, walkOf } from './figures';
import { type Arm, kindOf, rivalOf } from './galleryArmy';
import { getUnitMotion } from './settings';
import { SIDE_COLORS } from './theme';
import type { Counter } from './strategyFilms';
import { counter, symbols, type Troops } from './strategyStage';

/** How long a picture of a soldier in motion stays, in milliseconds, and how large he is. */
const BEAT = 170;
const SIZE = 42;

/** These troops, once their pictures are there; symbols where they cannot be had. */
export async function loadTroops(scene: Phaser.Scene, id: string): Promise<Troops> {
  const own = peoples().find((p) => p.id === id);
  if (!own) return symbols(scene);
  const foe = rivalOf(own);
  const there = await Promise.all([loadPeople(scene, own.looks), loadPeople(scene, foe.looks)]);
  if (there.includes(false)) return symbols(scene);
  return {
    make: (kind, x, y) => {
      const mine = kind === kind.toLowerCase();
      const army = mine ? own : foe;
      const walk = walkOf(scene, army.looks, kindOf(army, kind.toLowerCase() as Arm));
      if (!walk) return counter(scene, kind, x, y);
      const c = scene.add.container(x, y);
      // the army on square bases and its enemy on round ones, so that it does not take color to tell
      const base = scene.add.graphics().lineStyle(2, 0x101c44).fillStyle(SIDE_COLORS[army.side].main);
      if (mine) base.fillRect(-15, 7, 30, 9).strokeRect(-15, 7, 30, 9);
      else base.fillEllipse(0, 11, 32, 11).strokeEllipse(0, 11, 32, 11);
      const man = scene.add.sprite(0, 13 - (walk.feet - 0.5) * SIZE, walk.key, walk.frames[0]).setDisplaySize(SIZE, SIZE).setFlipX((walk.faces === 1) !== mine);
      c.add([base, man]);
      if (getUnitMotion() && walk.frames.length > 1) {
        const own = Math.floor(Math.abs(x * 7 + y * 3));
        const step = () => man.setFrame(walk.frames[(Math.floor(performance.now() / BEAT) + own) % walk.frames.length], false, false);
        scene.events.on('update', step);
        c.once('destroy', () => scene.events.off('update', step));
      }
      return c;
    },
    words: [...(['f', 'h', 'g'] as const).map((arm): [Counter, string] => [arm, UNIT_STATS[kindOf(own, arm)].label]), ['F', 'The enemy, on round bases']],
  };
}
