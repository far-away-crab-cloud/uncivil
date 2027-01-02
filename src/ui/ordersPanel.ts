// The commander's orders as a page of the side panel, in the place of the battle: who he is, what his army is about and by which strategy, what he
// thinks the other side is doing, and a tick box for each thing that can be shown of his orders on the map. The words are in orderWords.ts.

import * as Phaser from 'phaser';
import { bareSideIn, SIDES } from '../engine/sides';
import type { GameState, Side } from '../engine/types';
import { peopleOf } from '../war/peoples';
import { makeSideFlag } from './flags';
import { chiefOf, ORDER_PARTS, type Orders, type PageLine, pageLines } from './orderWords';
import { getChainShown, getEvalShown, getOrderPart, setChainShown, setEvalShown, setOrderPart } from './settings';
import { GAME_H, INK, lettering, MAP_Y, PANEL_W, PANEL_X, PAPER_DARK } from './theme';
import { onPoint, touching } from './touch';
import { icon, makeButton } from './widgets';

interface Host {
  /** What is drawn again when a box is ticked. */
  redraw(): void;
  /** The part of the army that is pointed at, or nothing. */
  light(says?: string): void;
  key(): void;
  /** Light up the commander of this side on the map, or nobody. */
  find(side?: Side): void;
  /** Open the commander's page from the People screen. */
  open(side: Side): void;
  /** Open a strategy's page from the Strategies screen. */
  strategy(id: string): void;
  /** Show the orders of this side from now on, or those of the side to move. */
  pick(side?: Side): void;
  help: { show(ax: number, cy: number, side: 'left' | 'right', text: string): void; hide(): void };
}

/** Where the page begins in the arena, whose pages all leave the bars in view: how strong each army still is, and how much is left of its goal. */
export const UNDER_BARS = MAP_Y + 138;
/** Where it ends, over the arrows for the next unit and End Turn. */
const FOOT = GAME_H - 112;
const ROW = 20;
/** How tall the tabs of the two commanders are. */
const TAB = 27;

/** Whether the orders are shown at all, where the page itself has the box for it: in the arena. */
interface Whole {
  on: boolean;
  set: (on: boolean) => void;
}

export class OrdersPage {
  readonly box: Phaser.GameObjects.Container;
  private words: Phaser.GameObjects.Container;
  private boxes: (() => void)[] = [];
  private said = '';
  private orders: Orders | null | undefined;
  private side?: Side;

  constructor(private scene: Phaser.Scene, private host: Host, private top: number) {
    const x = PANEL_X;
    const w = PANEL_W;
    this.box = scene.add.container(0, 0).setDepth(48).setVisible(false).setName('orders page');
    this.words = scene.add.container(0, 0);
    // over the page of the battle, and no click goes through to it
    const back = scene.add.rectangle(x + 9, this.top, w - 18, FOOT - this.top, 0xfffdf0).setOrigin(0).setInteractive();
    this.box.add([back, this.words]);

    // the boxes stand at the foot, always in the same place
    const flips: { name: string; help: string; on: () => boolean; set: (on: boolean) => void }[] = [
      ...ORDER_PARTS.map(({ part, name, help }) => ({ name, help, on: () => getOrderPart(part), set: (on: boolean) => setOrderPart(part, on) })),
      { name: 'Chain of command', help: 'Click a unit, and stars mark its commanders on the map, with lines from each to the next.', on: getChainShown, set: setChainShown },
      { name: 'Eval bar', help: 'The bar down the left edge of the map: who is winning, and by how much. Point at it to see why.', on: getEvalShown, set: setEvalShown },
    ];
    const buttons = FOOT - 30;
    const first = buttons - 6 - Math.ceil(flips.length / 2) * ROW;
    this.heading(this.box, first - 23, 'Show on the map');
    const half = (w - 36) / 2;
    const down = Math.ceil(flips.length / 2);
    flips.forEach((f, i) => this.tick(x + 14 + Math.floor(i / down) * (half + 8), first + (i % down) * ROW, half, f));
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

  private heading(into: Phaser.GameObjects.Container, y: number, says: string, tall = 19) {
    const t = this.scene.add.text(PANEL_X + 16, y + tall / 2, says, { ...lettering(Math.min(14, tall - 4), 'bold'), color: INK }).setOrigin(0, 0.5);
    into.add([this.scene.add.rectangle(PANEL_X + 10, y, PANEL_W - 20, tall, 0xdbe5fb).setOrigin(0), t.setScale(Math.min(1, (PANEL_W - 32) / t.width))]);
    return t;
  }

  /** The commander's name, underlined: it lights him up on the map, and opens his page. */
  private link(name: Phaser.GameObjects.Text, side: Side) {
    const line = this.scene.add.rectangle(name.x, name.y + 8, name.displayWidth, 1, 0x1c4fa3).setOrigin(0);
    name.setColor('#1c4fa3').setName(`link to the commander of ${side}`);
    const zone = this.scene.add.zone(name.x, name.y - 10, name.displayWidth, 20).setOrigin(0).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.host.open(side);
    });
    this.words.add(line);
    this.finds(zone, side);
  }

  private tick(x: number, y: number, w: number, f: { name: string; help: string; on: () => boolean; set: (on: boolean) => void }) {
    const { scene } = this;
    const mid = y + ROW / 2;
    const name = scene.add.text(x, mid, f.name, { ...lettering(14), color: INK }).setOrigin(0, 0.5);
    name.setScale(Math.min(1, (w - 26) / name.width));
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

  /** Bring the page up to what he has ordered, or take it away. `both`: a computer leads both sides, so that there are two commanders to pick from. */
  show(on: boolean, state: GameState, side: Side | undefined, orders: Orders | null, both?: { picked?: Side }, whole?: Whole) {
    if (this.box.visible && !on) {
      this.host.help.hide();
      this.host.light();
      this.host.find();
    }
    if (this.box.visible === on && (!on || (this.orders === orders && this.side === side && !both && !whole))) return;
    this.box.setVisible(on);
    this.orders = orders;
    this.side = side;
    if (!on || !side) return;
    for (const draw of this.boxes) draw();
    const lines: PageLine[] = whole && !whole.on ? [{ kind: 'quiet', says: 'The orders are not shown, here or on the map.' }] : pageLines(state, side, orders);
    const key = JSON.stringify([side, both, lines, whole?.on]);
    if (key === this.said) return; // what is pointed at stays as it is
    this.said = key;
    this.host.help.hide();
    this.host.light();
    this.host.find();
    // with the notes on the strategies written out if there is room; otherwise only where one is pointed at, with short lines side by side; and in smaller letters if even that is too long
    let down = 0;
    for (const size of [0, 14, 13, 12, 11]) {
      this.words.removeAll(true).setScale(1).setPosition(0, 0);
      const top = whole ? this.wholeTick(whole) : this.top;
      const shown = !whole || whole.on;
      down = this.write(lines, !size, size || 14, shown && orders?.looks?.length !== 2 && chiefOf(state, side) ? side : undefined, both && shown ? this.commanders(state, side, both.picked, top) : top + 4);
      if (down <= this.room) return;
    }
    const k = (this.room - this.top) / (down - this.top);
    this.words.setScale(k).setPosition(PANEL_X + 10 - (PANEL_X + 10) * k, this.top - this.top * k);
  }

  /** While this is pointed at, the commander of that side is lit up on the map. */
  private finds(zone: Phaser.GameObjects.Zone, side: Side, y = 0, help = '') {
    this.words.add(zone);
    onPoint(zone, () => {
      this.host.find(side);
      if (help && !touching()) this.host.help.show(PANEL_X - 24, y, 'left', help);
    }, () => {
      this.host.find();
      this.host.help.hide();
    });
  }

  /** The box at the top that turns all of it on and off, where the page is there either way. Returns where the page goes on. */
  private wholeTick({ on, set }: Whole): number {
    const { scene } = this;
    const [x, w, mid] = [PANEL_X + 16, PANEL_W - 32, this.top + 12];
    const t = scene.add.text(x, mid, 'Show the orders', { ...lettering(14, 'bold'), color: INK }).setOrigin(0, 0.5);
    const mark = icon(scene, on ? 'ticked' : 'box', x + w - 11, mid)?.setScale(0.66) ?? scene.add.text(x + w, mid, on ? 'on' : 'off', { ...lettering(14), color: INK }).setOrigin(1, 0.5);
    const zone = scene.add.zone(x, this.top + 2, w, 20).setOrigin(0).setInteractive({ useHandCursor: true }).setName('orders: show them');
    onPoint(zone, () => t.setColor('#b4500a'), () => t.setColor(INK));
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      set(!on);
    });
    this.words.add([t, mark, zone]);
    return this.top + 24;
  }

  /** A tab for each commander, by his army and its flag. Returns where the page goes on. */
  private commanders(state: GameState, side: Side, picked?: Side, top = this.top): number {
    const { scene } = this;
    const [x, y, w] = [PANEL_X + 12, top + 2, (PANEL_W - 24 - 4) / 2];
    const line = scene.add.rectangle(PANEL_X + 10, y + TAB, PANEL_W - 20, 2, 0x101c44).setOrigin(0);
    SIDES.forEach((s, i) => {
      const left = x + i * (w + 4);
      const g = scene.add.graphics();
      const round = { tl: 7, tr: 7, bl: 0, br: 0 };
      g.fillStyle(0x101c44, 1).fillRoundedRect(left, y, w, TAB, round);
      g.fillStyle(s === side ? 0xffd21f : PAPER_DARK, 1).fillRoundedRect(left + 2, y + 2, w - 4, TAB - 2, round);
      const flag = scene.add.container(left + 6, y + 6, [makeSideFlag(scene, s, 0, 0, peopleOf(state.scenario, s))]).setScale(0.6);
      const name = bareSideIn(state.scenario, s);
      const t = scene.add.text(left + 28, y + TAB / 2 + 1, name, { ...lettering(14, 'bold'), color: INK }).setOrigin(0, 0.5);
      t.setScale(Math.min(1, (w - 34) / t.width));
      const zone = scene.add.zone(left, y, w, TAB).setOrigin(0).setInteractive({ useHandCursor: true }).setName(`orders of ${s}`);
      const help = picked === s ? 'You stay with this commander. Click again to follow whoever is to move.' : 'Shows the orders of this commander, on his turn and the other. Until you pick one, the page follows whoever is to move.';
      this.finds(zone, s, y + TAB / 2, help);
      zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.host.pick(picked === s ? undefined : s);
      });
      this.words.add([g, flag, t, zone]);
    });
    this.words.add(line);
    return y + TAB + 6;
  }

  /** Write the page from `y` on, with the name at the top as a link to the page of `who`'s commander, and return how far down it comes. */
  private write(lines: PageLine[], roomy: boolean, letters: number, who?: Side, y = this.top + 4): number {
    const { scene } = this;
    const [x, w] = [PANEL_X + 16, PANEL_W - 32];
    const less = 14 - letters;
    const tall = 19 - less;
    const text = (says: string, size: number, color = INK, bold = false) => {
      const t = scene.add.text(x, y, says, { ...lettering(size - less, bold ? 'bold' : ''), color, lineSpacing: 1 }).setWordWrapWidth(w);
      this.words.add(t);
      y += t.height + (less ? 0 : 2);
      return t;
    };
    const point = (t: Phaser.GameObjects.Text, over: () => void, out: () => void, go?: () => void) => {
      const color = go ? '#1c4fa3' : INK; // a link is blue
      t.setColor(color).setInteractive({ cursor: go ? 'pointer' : 'help' });
      this.words.add(scene.add.rectangle(t.x, t.y + t.height - 1, t.width, 1, go ? 0x1c4fa3 : 0x8a97bd).setOrigin(0));
      onPoint(t, () => { t.setColor('#b4500a'); over(); }, () => { t.setColor(color); out(); });
      if (go) t.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        go();
      });
    };
    let beside: Phaser.GameObjects.Text | undefined;
    lines.forEach((l, i) => {
      if (l.kind === 'head') {
        if (i) y += less ? 3 : 6;
        const name = this.heading(this.words, y, l.says, tall);
        if (!i && who) this.link(name, who);
        y += tall + (less ? 1 : 4);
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
        point(t, () => { if (!roomy && !touching()) this.host.help.show(PANEL_X - 24, t.y + 8, 'left', l.tip); }, () => this.host.help.hide(), () => this.host.strategy(l.id));
        if (roomy) text(l.tip, 13, '#55607f');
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
