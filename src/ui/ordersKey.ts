// The key of Show commander orders: a button beside the line about the whole army while the orders are shown, and the box that it opens, which says
// what each line and each word on the units means. The words are in orderWords.ts, and the marks are drawn as on the map (commanderOrders.ts).

import type * as Phaser from 'phaser';
import { aim, course, ring, suspect } from './commanderOrders';
import { fitAtEnd, LINES_KEY, WORDS_KEY, type LineKind } from './orderWords';
import { GAME_H, GAME_W, INK, lettering } from './theme';
import { dialogPanel, makeButton, makeScrollbar, plaque } from './widgets';

const SAMPLE: Record<LineKind, (g: Phaser.GameObjects.Graphics, a: Phaser.Types.Math.Vector2Like, b: Phaser.Types.Math.Vector2Like) => void> = {
  goes: (g, a, b) => course(g, at(a), at(b), false),
  waits: (g, a, b) => course(g, at(a), at(b), true),
  next: (g, a, b) => ring(g, at(a), at(b)),
  attacks: (g, a, b) => aim(g, at(a), at(b)),
  guess: (g, a, b) => suspect(g, at(a), at(b)),
};
const at = (p: Phaser.Types.Math.Vector2Like) => ({ x: p.x ?? 0, y: p.y ?? 0 });

/** The box, over the whole screen. A click beside it closes it, as does its button. */
export function ordersKey(scene: Phaser.Scene, close: () => void): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0);
  const shade = scene.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.55).setOrigin(0).setInteractive();
  const stop = (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => ev.stopPropagation();
  shade.on('pointerdown', (p: Phaser.Input.Pointer, x: number, y: number, ev: Phaser.Types.Input.EventData) => {
    stop(p, x, y, ev);
    close();
  });
  const [w, h] = [860, 664];
  const [x, y] = [(GAME_W - w) / 2, (GAME_H - h) / 2 + 8];
  // over the box itself a click does nothing
  const box = scene.add.zone(x, y, w, h).setOrigin(0).setInteractive().on('pointerdown', stop);
  const g = scene.add.graphics();
  layer.add([shade, dialogPanel(scene, x, y, w, h), box, g, plaque(scene, GAME_W / 2, y, "Key to the commander's orders", 'brown', { size: 26, centered: true })]);
  const words = (tx: number, ty: number, text: string, bold = false) => scene.add.text(tx, ty, text, { ...lettering(17, ...(bold ? (['bold'] as const) : [])), color: INK }).setOrigin(0, 0.5);
  // what does not fit scrolls, line by line: the lines first, and then the words
  const [top, room] = [y + 44, h - 44 - 70];
  const says = (text: string) => words(x + 184, 0, text).setWordWrapWidth(w - 184 - 82);
  const rows = [
    ...LINES_KEY.map((l) => ({ kind: l.kind, parts: [says(l.says)], least: 33 })),
    ...WORDS_KEY.map(([word, text]) => ({ kind: null, parts: [words(x + 34, 0, word, true), says(text)], least: 24 })),
  ].map((r) => ({ ...r, high: Math.max(r.least, ...r.parts.map((t) => t.height + 4)) }));
  for (const r of rows) layer.add(r.parts);
  const show = (first: number) => {
    g.clear();
    let ty = top;
    let full = false;
    rows.forEach((r, i) => {
      full ||= i >= first && ty + r.high > top + room;
      const seen = i >= first && !full;
      for (const t of r.parts) t.setVisible(seen).setY(ty + r.high / 2);
      if (!seen) return;
      if (r.kind) {
        // on a strip as dark as the map, where the pale lines can be seen
        const mid = ty + r.high / 2;
        g.fillStyle(0x4f7a3a, 1).fillRoundedRect(x + 34, mid - 15, 130, 30, 5);
        SAMPLE[r.kind](g, { x: x + 46, y: mid }, { x: x + 148, y: mid });
      }
      ty += r.high;
    });
  };
  show(0);
  layer.add(makeScrollbar(scene, x + w - 62, top, room, { total: rows.length, visible: fitAtEnd(rows.map((r) => r.high), room), onScroll: show, drag: w - 80 }));
  layer.add(makeButton(scene, GAME_W / 2 - 100, y + h - 58, 200, 44, 'Close', close, { fontSize: 18 }));
  return layer;
}
