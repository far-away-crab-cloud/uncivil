// The commander's orders as a page of the side panel, in the place of the battle: who he is, what his army is about and by which strategy, what he
// thinks the other side is doing, and a tick box for each thing that can be shown of his orders on the map. The words are in orderWords.ts.

import * as Phaser from 'phaser';
import type { GameState, Side } from '../engine/types';
import { ORDER_PARTS, type Orders, type PageLine, pageLines } from './orderWords';
import { getChainShown, getOrderPart, setChainShown, setOrderPart } from './settings';
import { GAME_H, INK, lettering, MAP_Y, PANEL_W, PANEL_X, PAPER_DARK } from './theme';
import { onPoint, touching } from './touch';
import { icon, makeButton } from './widgets';

interface Host {
  /** What is drawn again when a box is ticked. */
  redraw(): void;
  /** The part of the army that is pointed at, or nothing. */
  light(says?: string): void;
  key(): void;
  help: { show(ax: number, cy: number, side: 'left' | 'right', text: string): void; hide(): void };
}

/** Where the page begins, under the plate that says whose turn it is, which both pages have. */
const TOP = MAP_Y + 66;
/** Where it ends, over the arrows for the next unit and End Turn. */
const FOOT = GAME_H - 112;
const ROW = 20;

export class OrdersPage {
  readonly box: Phaser.GameObjects.Container;
  private words: Phaser.GameObjects.Container;
  private boxes: (() => void)[] = [];
  private said = '';
  private orders: Orders | null | undefined;

  constructor(private scene: Phaser.Scene, private host: Host) {
    const x = PANEL_X;
    const w = PANEL_W;
    this.box = scene.add.container(0, 0).setDepth(48).setVisible(false).setName('orders page');
    this.words = scene.add.container(0, 0);
    // over the page of the battle, and no click goes through to it
    const back = scene.add.rectangle(x + 9, TOP, w - 18, FOOT - TOP, 0xfffdf0).setOrigin(0).setInteractive();
    this.box.add([back, this.words]);

    // the boxes stand at the foot, always in the same place
    const flips: { name: string; help: string; on: () => boolean; set: (on: boolean) => void }[] = [
      ...ORDER_PARTS.map(({ part, name, help }) => ({ name, help, on: () => getOrderPart(part), set: (on: boolean) => setOrderPart(part, on) })),
      { name: 'Chain of command', help: 'Click a unit, and stars mark its commanders on the map, with lines from each to the next.', on: getChainShown, set: setChainShown },
    ];
    const buttons = FOOT - 30;
    const first = buttons - 6 - flips.length * ROW;
    this.heading(this.box, first - 23, 'Show on the map');
    flips.forEach((f, i) => this.tick(first + i * ROW, f));
    const half = (w - 36) / 2;
    const all = (on: boolean) => () => {
      for (const { part } of ORDER_PARTS) setOrderPart(part, on);
      this.refresh();
    };
    const third = (half - 8) / 2;
    this.box.add([
      makeButton(scene, x + 14, buttons, third, 26, 'All', all(true), { fontSize: 13 }),
      makeButton(scene, x + 14 + third + 8, buttons, third, 26, 'None', all(false), { fontSize: 13 }),
      makeButton(scene, x + 14 + half + 8, buttons, half, 26, 'Key', () => host.key(), { fontSize: 13 }),
    ]);
    this.room = first - 23 - 4;
  }

  /** How far down the words may come. */
  private room: number;

  private heading(into: Phaser.GameObjects.Container, y: number, says: string) {
    const t = this.scene.add.text(PANEL_X + 16, y + 9.5, says, { ...lettering(14, 'bold'), color: INK }).setOrigin(0, 0.5);
    into.add([this.scene.add.rectangle(PANEL_X + 10, y, PANEL_W - 20, 19, 0xdbe5fb).setOrigin(0), t.setScale(Math.min(1, (PANEL_W - 32) / t.width))]);
  }

  private tick(y: number, f: { name: string; help: string; on: () => boolean; set: (on: boolean) => void }) {
    const { scene } = this;
    const [x, w, mid] = [PANEL_X + 16, PANEL_W - 32, y + ROW / 2];
    const name = scene.add.text(x, mid, f.name, { ...lettering(14), color: INK }).setOrigin(0, 0.5);
    const [empty, ticked] = (['box', 'ticked'] as const).map((k) => icon(scene, k, x + w - 11, mid)?.setScale(0.66));
    const plain = empty ? null : scene.add.text(x + w, mid, '', { ...lettering(14), color: INK }).setOrigin(1, 0.5);
    const draw = () => {
      ticked?.setVisible(f.on());
      empty?.setVisible(!f.on());
      plain?.setText(f.on() ? 'on' : 'off');
    };
    const zone = scene.add.zone(x, y, w, ROW).setOrigin(0).setInteractive({ useHandCursor: true }).setName(`orders: ${f.name}`);
    onPoint(zone, () => { name.setColor('#b4500a'); if (!touching()) this.host.help.show(PANEL_X - 24, mid, 'left', f.help); }, () => { name.setColor(INK); this.host.help.hide(); });
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      f.set(!f.on());
      this.refresh();
    });
    this.box.add([name, ...[empty, ticked, plain].filter((o) => !!o), zone]);
    this.boxes.push(draw);
    draw();
  }

  /** The boxes as they are ticked now, also when that was done in the options, and the map with them. */
  private refresh() {
    for (const draw of this.boxes) draw();
    this.host.redraw();
  }

  /** Bring the page up to what he has ordered, or take it away. */
  show(on: boolean, state: GameState, side: Side | undefined, orders: Orders | null) {
    if (this.box.visible && !on) {
      this.host.help.hide();
      this.host.light();
    }
    if (this.box.visible === on && (!on || this.orders === orders)) return;
    this.box.setVisible(on);
    this.orders = orders;
    if (!on || !side) return;
    for (const draw of this.boxes) draw();
    const lines = pageLines(state, side, orders);
    const key = JSON.stringify(lines);
    if (key === this.said) return; // what is pointed at stays as it is
    this.said = key;
    this.host.help.hide();
    this.host.light();
    // with the notes on the strategies written out if there is room; otherwise only where one is pointed at, with short lines side by side; and smaller if even that is too long
    let down = 0;
    for (const roomy of [true, false]) {
      this.words.removeAll(true).setScale(1).setPosition(0, 0);
      down = this.write(lines, roomy);
      if (down <= this.room) return;
    }
    const k = (this.room - TOP) / (down - TOP);
    this.words.setScale(k).setPosition(PANEL_X + 10 - (PANEL_X + 10) * k, TOP - TOP * k);
  }

  /** Write the page, and return how far down it comes. */
  private write(lines: PageLine[], roomy: boolean): number {
    const { scene } = this;
    const [x, w] = [PANEL_X + 16, PANEL_W - 32];
    let y = TOP + 4;
    const text = (says: string, size: number, color = INK, bold = false) => {
      const t = scene.add.text(x, y, says, { ...lettering(size, bold ? 'bold' : ''), color, lineSpacing: 1 }).setWordWrapWidth(w);
      this.words.add(t);
      y += t.height + 2;
      return t;
    };
    const point = (t: Phaser.GameObjects.Text, over: () => void, out: () => void) => {
      t.setInteractive({ cursor: 'help' });
      this.words.add(scene.add.rectangle(t.x, t.y + t.height - 1, t.width, 1, 0x8a97bd).setOrigin(0));
      onPoint(t, () => { t.setColor('#b4500a'); over(); }, () => { t.setColor(INK); out(); });
    };
    let beside: Phaser.GameObjects.Text | undefined;
    lines.forEach((l, i) => {
      if (l.kind === 'head') {
        if (i) y += 6;
        this.heading(this.words, y, l.says);
        y += 23;
      } else if (l.kind === 'text') text(l.says, 14);
      else if (l.kind === 'quiet') text(l.says, 14, '#55607f');
      else if (l.kind === 'group') {
        const t = text(l.says, 14);
        // after the one before, where the row has room for both
        if (!roomy && beside && beside.x + beside.width + 14 + t.width <= x + w) {
          y = t.y;
          t.setPosition(beside.x + beside.width + 14, beside.y);
        }
        beside = t;
        point(t, () => this.host.light(l.says), () => this.host.light());
      }
      else if (l.kind === 'strategy') {
        const t = text(l.says, 15, INK, true);
        if (roomy) text(l.tip, 13, '#55607f');
        else point(t, () => this.host.help.show(PANEL_X - 24, t.y + 8, 'left', l.tip), () => this.host.help.hide());
      }
    });
    return y;
  }
}

/** How a tab on the edge of the panel looks: its words stand upright along it, and the open one is gold. */
export function edgeTab(scene: Phaser.Scene, x: number, y: number, h: number, label: string, open: boolean, go: () => void): Phaser.GameObjects.Container {
  const w = touching() ? 34 : 26;
  const c = scene.add.container(x - w + 6, y).setName(`tab ${label}`);
  const g = scene.add.graphics();
  g.fillStyle(0x101c44, 1).fillRoundedRect(0, 0, w, h, { tl: 8, bl: 8, tr: 0, br: 0 });
  g.fillStyle(open ? 0xffd21f : PAPER_DARK, 1).fillRoundedRect(3, 3, w - 3, h - 6, { tl: 6, bl: 6, tr: 0, br: 0 });
  const t = scene.add.text(w / 2 + 1, h / 2, label, { ...lettering(15, 'bold'), color: INK }).setOrigin(0.5).setAngle(-90);
  const zone = scene.add.zone(w / 2, h / 2, w, h).setInteractive({ useHandCursor: true });
  zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    go();
  });
  return c.add([g, t, zone]);
}
