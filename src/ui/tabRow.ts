// The row of tabs at the top of a screen of the Archives, each in the color of its side, with how many it has.

import type * as Phaser from 'phaser';
import { SIDE } from '../engine/sides';
import type { Side } from '../engine/types';
import { lettering } from './theme';
import { buttonEnds, makeButton, markButton } from './widgets';

export interface Bar {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The tabs from left to right, with number `on` marked. `pick` is told which one was clicked. */
export function tabRow(scene: Phaser.Scene, bar: Bar, phone: boolean, shown: { name: string; n: number; side?: Side }[], on: number, pick: (i: number) => void): void {
  if (!shown.length) return;
  let labels = shown.map((g) => `${g.name} (${g.n})`);
  // All in letters of one size, the largest that lets every label fit, and each tab as wide as its words need.
  const ruler = scene.add.text(0, 0, '').setVisible(false);
  let size = phone ? 23 : 15;
  let tabs: { label: string; x: number; w: number }[] = [];
  for (; ; size--) {
    // where the numbers would make the names too small to read on a phone, they go
    if (phone && size < 17 && labels[0] !== shown[0].name) [labels, size] = [shown.map((g) => g.name), 21];
    const words = labels.map((l) => ruler.setStyle(lettering(size, 'bold')).setText(l).width);
    const spare = (bar.w - words.reduce((a, b) => a + b, 0)) / shown.length;
    let x = bar.x;
    tabs = labels.map((label, i) => {
      const w = words[i] + spare - 8;
      x += w + 8;
      return { label, x: x - w - 8, w };
    });
    if (size <= 9 || tabs.every((t, i) => words[i] <= t.w - buttonEnds(t.w, bar.h))) break;
  }
  ruler.destroy();

  const marks = scene.add.graphics().setDepth(1);
  const mark = (i: number) => {
    markButton(marks.clear(), tabs[i].x, bar.y, tabs[i].w, bar.h);
  };
  shown.forEach(({ side }, i) => {
    makeButton(scene, tabs[i].x, bar.y, tabs[i].w, bar.h, tabs[i].label, () => {
      mark(i);
      pick(i);
    }, { look: side ? SIDE[side].look : 'cream', fontSize: size });
  });
  mark(on);
}
