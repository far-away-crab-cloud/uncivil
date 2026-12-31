// The select box for the era at the top left of the screens under Archives and Achievements, in a game with eras (src/war/eras.ts):
// which of them is shown, or all, and how many the screen has of each. The choice is the same everywhere, and is kept with the options.

import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { ERAS, eraShown, showEra } from '../war/eras';
import { INK, lettering } from './theme';
import { onTap } from './touch';
import { GAME_H, GAME_W } from './theme';
import { makeButton, panel } from './widgets';

interface Place { x: number; y: number; w: number; h: number }

/** The open list of a select box, under the box at `at`, and a sheet over the rest of the screen: a tap on that closes it. */
export function openSelect(scene: Phaser.Scene, at: Place, big: boolean, items: readonly string[], chosen: number, pick: (i: number) => void, close: () => void): Phaser.GameObjects.Container {
  const rowH = big ? 62 : 38;
  const { x, w } = at;
  const y = at.y + at.h + 4;
  const c = scene.add.container(0, 0).setDepth(50);
  const shade = scene.add.rectangle(0, 0, GAME_W * 2, GAME_H * 2, 0x000000, 0.001).setInteractive();
  // not when the mouse lifts: that would be the end of the click that opened it
  onTap(shade, close);
  c.add([shade, panel(scene, x, y, w, items.length * rowH + 20)]);
  items.forEach((item, i) => {
    const on = i === chosen;
    const back = scene.add.rectangle(x + 10, y + 10 + i * rowH, w - 20, rowH - 2, 0xffc21a, 1).setOrigin(0).setAlpha(on ? 0.75 : 0.001).setInteractive({ useHandCursor: true });
    back.on('pointerover', () => on || back.setAlpha(0.3)).on('pointerout', () => on || back.setAlpha(0.001));
    onTap(back, () => {
      sfx.play((s, t) => s.beep(t));
      close();
      pick(i);
    });
    const words = scene.add.text(x + 24, y + 9 + (i + 0.5) * rowH, item, { ...lettering(big ? 24 : 18, on ? 'bold' : ''), color: INK }).setOrigin(0, 0.5);
    c.add([back, words.setScale(Math.min(1, (w - 44) / words.width))]);
  });
  return c;
}

/** The eras to choose from. Null is all of them. */
const CHOICES: { id: string | null; name: string; short: string }[] = [...ERAS, { id: null, name: 'All eras', short: 'All eras' }];

export class EraBox {
  /** The box itself, for what takes its place, such as the field of a search. */
  readonly box: Phaser.GameObjects.Container;
  private menu: Phaser.GameObjects.Container | null = null;

  constructor(private scene: Phaser.Scene, private at: Place, private big: boolean, private changed: () => void, private count?: (era: string | null) => number | string, private current?: (era: string) => boolean) {
    this.box = scene.add.container(0, 0);
    this.draw();
  }

  /** Each with how many the screen has of it, where it has said how to count them, and with a word on the one that has what is going on now, such as the tune. */
  private names(): string[] {
    return CHOICES.map((e) => `${this.count ? `${e.short} (${this.count(e.id)})` : e.name}${e.id && this.current?.(e.id) ? ' (current)' : ''}`);
  }

  get open(): boolean {
    return !!this.menu;
  }

  close() {
    const c = this.menu;
    // not until the click that asked for it is over
    this.scene.time.delayedCall(0, () => {
      c?.destroy();
      if (this.menu === c) this.menu = null;
    });
  }

  /** Again, where something else than this box chose the era. */
  draw() {
    const { x, y, w, h } = this.at;
    const on = CHOICES.findIndex((e) => e.id === eraShown());
    this.box.removeAll(true);
    this.box.add(makeButton(this.scene, x, y, w, h, `${this.names()[on]}  ▼`, () => {
      if (this.menu) return this.close();
      this.menu = openSelect(this.scene, this.at, this.big, this.names(), on, (i) => {
        showEra(CHOICES[i].id);
        this.changed();
        this.scene.time.delayedCall(0, () => this.draw());
      }, () => this.close());
    }, { fontSize: this.big ? 21 : 17 }));
  }
}
