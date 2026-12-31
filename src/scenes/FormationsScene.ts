import { tellAddress } from '../screenLink';
import { toColumn, wayOut } from '../ui/wayOut';
import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import type { Side, Unit } from '../engine/types';
import { BATTLES } from '@setting/scenario/index';
import { commandsOf, eraOfFormation, levelsIn, type UnitsShown } from '../war/commands';
import { sorted, wallOf, type Others } from '../war/armyChart';
import { below, daysOf, formations, leadersOf, LEVELS, ofLevel, type Day, type Formation, type Level } from '@setting/scenario/orderOfBattle';
import { isFormation } from '../war/placeNames';
import { onAction, type Heard } from '../ui/controls';
import { drawArmyList, drawChart, drawWall } from '../ui/armyView';
import { makeUnitIcon } from '../ui/draw';
import { Finder } from '../ui/finder';
import { fits, formationDetails, oneLine } from '../ui/formationDetails';
import { drawBackdrop } from '../ui/menu';
import { addAudioControls, MENU_OPTIONS } from '../ui/musicToggle';
import { popPage, popupOpen } from '../ui/personPopup';
import { PHONE_END, phoneEnds, phoneScreen, PHONE_BOTTOM, PHONE_TOP, type PhoneScreen } from '../ui/phoneMenu';
import { loadStandards } from '../ui/standards';
import { GAME_H, GAME_W, INK, lettering } from '../ui/theme';
import { onTap } from '../ui/touch';
import { sideBadge } from '../ui/warMap';
import { makeButton, makeScrollbar, panel, pointIn, type Scrollbar } from '../ui/widgets';
import { plainName, tell, tellName, wrapName } from '../ui/wrapName';
import { ALL_SIDES, SIDES, tabOf } from '../engine/sides';
import { ERAS, eraShown, showEra } from '../war/eras';
import { EraBox, openSelect } from '../ui/eraBox';

const FAINT = '#55607f';
const HEAD = '#1d4aa8';
/** The sides have tabs. A game that has eras has a select box for those instead (src/ui/eraBox.ts). */
const TABS: [Side | null, string][] = [[null, 'All'], ...SIDES.map((s): [Side, string] => [s, tabOf(s)])];

/** The days of each army, found once. */
const found = new Map<Formation, Day[]>();
const days = (f: Formation): Day[] => {
  const its = found.get(f) ?? daysOf(f);
  found.set(f, its);
  return its;
};

/** By the name as it is shown, "Mississippi" for the Army of the Mississippi. */
const byName = (list: Formation[]): Formation[] => [...list].sort((a, b) => tell(a.name).main.localeCompare(tell(b.name).main, 'en', { numeric: true }) || a.side.localeCompare(b.side));

/** Every army, corps, division, brigade and unit in the game. It opens on a wall of armies, or in a game with eras on a list of those of the era that was picked, and each army is shown as it stood at each of its battles. The other levels are lists: a choice opens what it was made up of in a list beside it, down to the single unit, with details about the last one chosen on the right. */
export class FormationsScene extends Phaser.Scene {
  private phone: PhoneScreen | null = null;
  /** These are kept while the game is open, so the screen comes back where it was left. */
  private level: Level = 'Armies';
  private side: Side | null = null;
  private eras: EraBox | null = null;
  /** The army that is open, the battle it is shown at, and what is chosen in it. */
  private chart: { army: Formation; at: number; chosen: Formation; top: number } | null = null;
  private wallTop = 0;
  /** The side whose other commands are open: those that are not on the wall, or in the list, by themselves. */
  private others: Side | null = null;
  /** Whose commands the first list has, where a person's page led here. */
  private led: { id: string; name: string } | null = null;
  private wanted: UnitsShown | null = null;
  /** What is chosen in each list, from the left. */
  private path: Formation[] = [];
  /** The first row on the screen of each list. */
  private tops: number[] = [];
  private finder!: Finder;
  private tabs!: Phaser.GameObjects.Container;
  private shown: Phaser.GameObjects.Container | null = null;
  private menu: Phaser.GameObjects.Container | null = null;
  /** How many rows each list has room for. */
  private room: number[] = [];
  private bars: Scrollbar[] = [];
  private box = { x: 30, y: 76, w: 1220, h: 568 };

  /** Puts the era that is shown into the page's address. */
  private tell = () => {};

  constructor() {
    super('formations');
  }

  init(data: { show?: UnitsShown }) {
    this.wanted = data.show ?? null;
    // Phaser keeps it for the next start, from the main menu
    this.sys.settings.data = {};
  }

  preload() {
    loadStandards(this);
  }

  create() {
    this.tell = tellAddress(this, 'armies');
    this.shown = this.menu = this.eras = null;
    this.level = this.levels().includes(this.level) ? this.level : 'Armies'; // another screen may have changed the era
    this.bars = [];
    const phone = (this.phone = phoneScreen(this));
    this.box = phone ? { x: phone.left + 10, y: PHONE_TOP, w: phone.w - 20, h: PHONE_BOTTOM - PHONE_TOP } : { x: 30, y: 76, w: 1220, h: 568 };
    drawBackdrop(this, phone);
    music.play('title');
    const options = addAudioControls(this, MENU_OPTIONS.x, MENU_OPTIONS.y, GAME_W - 40, GAME_H - 52, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { size: MENU_OPTIONS, button: !phone });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.hush());
    const home = () => toColumn(this, 'intel');
    if (phone) phoneEnds(this, phone, home, () => options.toggle(0, 0));
    else wayOut(this);
    this.tabs = this.add.container(0, 0);
    const bar = this.topBar();
    this.finder = new Finder(this, {
      at: () => ({ x: bar.x, y: bar.y, w: bar.w, h: bar.h }),
      hidden: () => this.busy() || popupOpen() || (!!phone && options()),
      heading: () => this.tabs,
      changed: () => this.fromTheTop(),
    });
    this.finder.button(bar.x + bar.w + 8, bar.y, phone ? 70 : 44, bar.h, phone ? 2 : 1);
    this.show();
    this.drawTop();
    onAction(this, 'back', () => {
      if (this.eras?.open) this.eras.close();
      else if (this.menu) this.closeMenu();
      else if (this.finder.open) this.finder.close();
      else if (!this.leave()) home();
    });
    const step = (by: number) => (ev: Heard) => {
      ev.preventDefault(); // or the page scrolls as well
      this.step(by);
    };
    onAction(this, 'up', step(-1));
    onAction(this, 'down', step(1));
    onAction(this, 'left', () => (this.chart ? this.day(this.chart.at - 1) : this.path.length > 1 && this.goUp()));
    onAction(this, 'right', () => {
      if (this.chart) return this.day(this.chart.at + 1);
      if (this.wall()) return;
      const last = this.path.at(-1);
      const list = last ? below(last) : this.first();
      if (list.length) this.choose(this.path.length, list[0]);
    });
    this.draw();
  }

  /** What the page of a person or a place asked for. */
  private show() {
    const { wanted } = this;
    if (!wanted) return;
    this.path = [];
    this.tops = [];
    this.chart = this.led = null;
    this.side = null;
    this.level = 'Armies';
    if ('led' in wanted) {
      this.led = { id: wanted.led, name: wanted.name };
      this.path = commandsOf(wanted.led).slice(0, 1);
      if (this.path[0]) this.eraFor(this.path[0]);
      return;
    }
    if ('formation' in wanted) {
      const f = formations().find((g) => g.key === wanted.formation);
      const place = f && this.placeOf(f);
      if (f) this.eraFor(f);
      if (place) this.chart = { ...place, chosen: f, top: 0 };
      else if (f) this.find(f);
      return;
    }
    // the army that had the most units there
    const [army] = wallOf(days).flatMap((f) => {
      const at = days(f).findIndex((d) => d.battle.id === wanted.battle);
      return at < 0 ? [] : [{ f, at, n: days(f)[at].units.length }];
    }).sort((a, b) => b.n - a.n);
    if (!army) return;
    this.eraFor(army.f);
    this.chart = { army: army.f, at: army.at, chosen: army.f, top: 0 };
  }

  /** Show the era of a formation that something else led to, unless all are shown. */
  private eraFor(f: Formation) {
    if (eraShown()) showEra(eraOfFormation(f));
  }

  /** Whether the list of a select box is open. */
  private busy(): boolean {
    return !!this.menu || !!this.eras?.open;
  }

  /** Whether every army is in a list on the left, under its era, with the chosen one beside it: in place of the wall, in a game with eras. A phone has no room for it. */
  private listed(): boolean {
    return !!ERAS.length && !this.phone && this.level === 'Armies' && !this.led && !this.path.length && !this.finder.typed.trim();
  }

  /** Those of the side whose tab is open, or of the era that is shown. */
  private onTab(list: Formation[]): Formation[] {
    return list.filter((f) => (!this.side || f.side === this.side) && (!eraShown() || eraOfFormation(f) === eraShown()));
  }

  /** The armies on the tab that is open: by name, or in a game with eras one side after the other, each in the order it fought. */
  private armies(all = this.onTab(wallOf(days))): Formation[] {
    if (!ERAS.length) return byName(all);
    const place = (f: Formation) => [ERAS.findIndex((e) => e.id === eraOfFormation(f)), ALL_SIDES.indexOf(f.side), BATTLES.indexOf(f.outings[0].battle)];
    return [...all].sort((a, b) => place(a).map((n, i) => n - place(b)[i]).find((n) => n) ?? 0);
  }

  /** Those armies as they are shown: the ones that fought the most, and then each side's other commands under one name, which opens them. */
  private entries(all = this.onTab(wallOf(days))): (Formation | Others)[] {
    const { main, others } = sorted(all, days);
    // of very many, those that fought the most come first
    const most = others.length ? [...main].sort((a, b) => days(b).length - days(a).length) : this.armies(main);
    return [...most, ...others.flatMap((o) => (o.side === this.others ? [o, ...this.armies(o.armies)] : [o]))];
  }

  /** The army that the list was last drawn with. */
  private shownArmy: Formation | null = null;

  private toggle(side: Side) {
    sfx.play((s, t) => s.beep(t));
    this.others = this.others === side ? null : side;
    this.later(() => this.draw());
  }

  /** How many the lists have of a level. */
  private howMany(level: Level): number {
    return this.onTab(level === 'Armies' ? wallOf(days) : ofLevel(level, null)).length;
  }

  /** What there is to choose from in the era that is shown: Alexander had no corps. */
  private levels(): readonly Level[] {
    return levelsIn(eraShown());
  }

  /** Where the tabs for the sides go, after the select box. In a game with eras that is the box for the era, and the one for the level comes after it. */
  private topBar() {
    const p = this.phone;
    const first = ERAS.length ? 390 : p ? 290 : 260;
    return p ? { x: p.left + PHONE_END + first, y: 7, w: p.w - 2 * PHONE_END - first - 80, h: 70 } : { x: 30 + first, y: 18, w: 998 - first, h: 44 };
  }

  private drawTop() {
    this.tabs.removeAll(true);
    const p = this.phone;
    const size = p ? 21 : 17;
    const bar = this.topBar();
    const left = p ? p.left + PHONE_END : 30;
    const [sx, sw] = ERAS.length ? [bar.x, p ? 300 : 230] : [left, p ? 280 : 250];
    this.tabs.add(makeButton(this, sx, this.topBar().y, sw, this.topBar().h, `${this.level} (${this.howMany(this.level)})  ▼`, () => (this.menu ? this.closeMenu() : this.openMenu(sx, sw)), { fontSize: size }));
    if (ERAS.length) {
      if (this.eras) return this.eras.draw();
      this.eras = new EraBox(this, { x: left, y: bar.y, w: p ? 380 : 370, h: bar.h }, !!p, () => {
        if (!this.levels().includes(this.level)) this.level = 'Armies';
        this.fromTheTop();
        this.later(() => this.drawTop());
      }, (era) => formations().filter((f) => !era || eraOfFormation(f) === era).length);
      return;
    }
    const tabs = TABS.map(([side, name]) => {
      const n = this.level === 'Armies' ? wallOf(days).filter((f) => !side || f.side === side).length : ofLevel(this.level, side).length;
      return { side, label: p ? `${name} ${n}` : `${name} (${n})` };
    });
    // a phone gives each as much as its words need, so that all three have one size of lettering
    const weights = tabs.map(({ label }) => (p ? label.length + 5 : 1));
    const sum = weights.reduce((a, b) => a + b, 0);
    let x = bar.x;
    tabs.forEach(({ side, label }, i) => {
      const w = (bar.w * weights[i]) / sum;
      const on = side === this.side;
      this.tabs.add(makeButton(this, x, bar.y, w - 8, bar.h, label, () => {
        this.side = side;
        this.fromTheTop();
        this.later(() => this.drawTop());
      }, { look: on ? 'gold' : 'cream', fontSize: size }));
      // and a line in the one that is open, for those who can't tell the colors apart
      if (on) this.tabs.add(this.add.rectangle(x + 24, bar.y + bar.h - 10, w - 56, 3, 0x101c44).setOrigin(0));
      x += w;
    });
  }

  /** Not until the click that asked for it is over. */
  private later(what: () => void) {
    this.time.delayedCall(0, what);
  }

  private openMenu(x: number, w: number) {
    this.menu = openSelect(this, { x, w, y: this.topBar().y, h: this.topBar().h }, !!this.phone, this.levels().map((l) => `${l} (${this.howMany(l)})`), this.levels().indexOf(this.level), (i) => {
      this.level = this.levels()[i];
      this.fromTheTop();
      this.later(() => this.drawTop());
    }, () => this.closeMenu());
  }

  private closeMenu() {
    const c = this.menu;
    this.later(() => {
      c?.destroy();
      if (this.menu === c) this.menu = null;
    });
  }

  /** The first list: all of the level, or those that the search finds. */
  private first(): Formation[] {
    if (this.led) return commandsOf(this.led.id);
    const typed = this.finder.typed.trim().toLowerCase();
    // from the wall of armies the search goes through everything
    const list = this.level === 'Armies' ? LEVELS.flatMap((level) => this.onTab(level === 'Armies' ? byName(ofLevel(level, null)) : ofLevel(level, null))) : this.onTab(ofLevel(this.level, null));
    return typed ? list.filter((f) => [f.full, f.army, ...f.outings.flatMap((o) => [o.leader, o.battle.title])].some((s) => s.toLowerCase().includes(typed))) : list;
  }

  private fromTheTop() {
    this.path = [];
    this.tops = [];
    this.chart = this.led = this.others = null;
    this.wallTop = 0;
    this.draw();
  }

  /** Whether the wall of armies is what is open. */
  private wall() {
    return !this.listed() && this.level === 'Armies' && !this.led && !this.chart && !this.path.length && !this.finder.typed.trim();
  }

  /** One step back, if there is anywhere to go: from a part of an army to the army, and from there to the wall. */
  private leave(): boolean {
    const { chart } = this;
    if (chart && chart.chosen !== chart.army) this.pick(chart.army);
    else if (this.listed()) return false;
    else if (chart) {
      this.chart = null;
      this.draw();
    } else if (this.wall() && this.others) {
      this.others = null;
      this.wallTop = 0;
      this.draw();
    } else if (this.led && this.path.length < 2) this.fromTheTop();
    else if (this.path.length) this.goUp();
    else return false;
    return true;
  }

  /** An army at one of its battles; the first where nothing else is asked for. */
  private open(army: Formation, at = 0, chosen = army) {
    sfx.play((s, t) => s.beep(t));
    this.chart = { army, at, chosen, top: 0 };
    this.later(() => this.draw());
  }

  private pick(f: Formation) {
    if (!this.chart) return;
    sfx.play((s, t) => s.beep(t));
    this.chart.chosen = f;
    this.later(() => this.draw());
  }

  private day(at: number) {
    const { chart } = this;
    if (!chart || at < 0 || at >= days(chart.army).length || this.busy() || popupOpen()) return;
    // what was chosen stays so while it is still in the army
    const there = chart.chosen === chart.army || chart.chosen.outings.some((o) => o.battle === days(chart.army)[at].battle);
    this.open(chart.army, at, there ? chart.chosen : chart.army);
  }

  /** Where a formation can be seen in its army: the first army and battle that have it. */
  private placeOf(f: Formation): { army: Formation; at: number } | null {
    const its = wallOf(days).filter((a) => a.side === f.side).sort((a, b) => Number(b.name === f.army) - Number(a.name === f.army));
    for (const army of its) {
      const at = days(army).findIndex((d) => army === f || f.outings.some((o) => o.battle === d.battle && o.units.every((u) => d.units.includes(u))));
      if (at >= 0) return { army, at };
    }
    return null;
  }

  /** To one that a text names: on the day that is open if it was there, and else where it is first seen in its army. */
  private visit(f: Formation) {
    const { chart } = this;
    if (chart && f.outings.some((o) => o.battle === days(chart.army)[chart.at].battle && o.units.every((u) => days(chart.army)[chart.at].units.includes(u)))) return this.pick(f);
    const place = this.placeOf(f);
    if (place) return this.open(place.army, place.at, f);
    sfx.play((snd, t) => snd.beep(t));
    this.find(f);
    this.later(() => this.draw());
  }

  /** One that is in no army, in the list of its level. */
  private find(f: Formation) {
    this.chart = this.led = null;
    this.side = null;
    this.eraFor(f);
    this.level = f.level;
    this.path = [f];
    this.tops = [Math.max(0, this.onTab(ofLevel(f.level, null)).indexOf(f) - 2)];
    this.later(() => this.drawTop());
  }

  private choose(list: number, f: Formation) {
    sfx.play((s, t) => s.beep(t));
    this.path = [...this.path.slice(0, list), f];
    this.tops = this.tops.slice(0, list + 1);
    this.draw();
  }

  private goUp() {
    this.path = this.path.slice(0, -1);
    this.tops = this.tops.slice(0, this.path.length + 1);
    this.draw();
  }

  /** The next one in the list where the last choice was made. */
  private step(by: number) {
    if (this.busy() || popupOpen()) return;
    if (this.listed() && this.chart) {
      const all = this.entries().filter((e): e is Formation => !('armies' in e));
      const next = all[all.indexOf(this.chart.army) + by];
      if (next) this.open(next);
      return;
    }
    if (this.chart || this.wall()) return;
    const n = Math.max(0, this.path.length - 1);
    const list = n ? below(this.path[n - 1]) : this.first();
    if (!list.length) return;
    const at = this.path[n] ? list.indexOf(this.path[n]) + by : 0;
    const next = Phaser.Math.Clamp(at, 0, list.length - 1);
    const visible = this.room[n] ?? 1;
    const top = this.tops[n] ?? 0;
    this.tops[n] = next < top ? next : next >= top + visible ? next - visible + 1 : top;
    this.choose(n, list[next]);
  }

  private draw() {
    this.tell();
    this.shown?.destroy();
    this.bars = [];
    const c = (this.shown = this.add.container(0, 0));
    const big = !!this.phone;
    const pen = { scene: this, c, big, fits, busy: (x: number, w: number) => this.busy() || popupOpen() || !this.over(c, x, w) };
    if (this.wall()) {
      const all = this.entries();
      const its = all.find((e): e is Others => 'armies' in e && e.side === this.others);
      drawWall(pen, this.box, its ? this.armies(its.armies) : all, days, this.wallTop, (f) => this.open(f), (top) => (this.wallTop = top), (side) => {
        this.wallTop = 0;
        this.toggle(side);
      });
      return;
    }
    const listW = this.listed() ? 262 : 0;
    if (listW) {
      const all = this.onTab(wallOf(days));
      const eras = ERAS.map((e) => ({ name: e.name, all: all.filter((f) => eraOfFormation(f) === e.id) })).filter((g) => g.all.length);
      const first = this.entries(eras[0].all).find((e): e is Formation => !('armies' in e))!;
      const chart = (this.chart ??= { army: first, at: 0, chosen: first, top: 0 });
      // something else may have led to one of the others
      const hidden = eras.flatMap((g) => sorted(g.all, days).others).find((o) => o.armies.includes(chart.army));
      if (hidden && this.shownArmy !== chart.army) this.others = hidden.side;
      this.shownArmy = chart.army;
      const groups = eras.map((g) => ({ name: g.name, lines: this.entries(g.all) }));
      drawArmyList(pen, { ...this.box, w: listW }, groups, chart.army, this.wallTop, (f) => this.open(f), (top) => (this.wallTop = top), { side: this.others, toggle: (side) => this.toggle(side) });
    }
    if (this.chart) {
      const { chart } = this;
      const detailsW = big ? 420 : listW ? 340 : 372;
      const { y, h } = this.box;
      const [x, w] = listW ? [this.box.x + listW + 8, this.box.w - listW - 8] : [this.box.x, this.box.w];
      drawChart(pen, { x, y, w: w - detailsW - 8, h }, { ...chart, days: days(chart.army) }, { choose: (f) => this.pick(f), day: (i) => this.day(i), scrolled: (top) => (chart.top = top) });
      c.add(panel(this, x + w - detailsW, y, detailsW, h));
      this.drawDetails(c, x + w - detailsW, detailsW, chart.chosen, () => this.leave());
      return;
    }
    // a list for each step, and the one below the last choice if there is anything in it
    const lists = [this.first(), ...this.path.map(below)].filter((l, i) => !i || l.length);
    // there is room for three, and on a phone for two: the first ones make way, and Back brings them again
    const from = Math.max(0, lists.length - (this.phone ? 2 : 3));
    const n = lists.length - from;
    const { x, y, w, h } = this.box;
    const gap = 8;
    const least = this.phone ? 440 : 380;
    const each = Math.min(this.phone ? 380 : 300, Math.floor((w - least) / n) - gap);
    for (let i = from; i < lists.length; i++) this.drawList(c, i, lists[i], x + (i - from) * (each + gap), each);
    const left = x + n * (each + gap);
    c.add(panel(this, left, y, x + w - left, h));
    this.drawDetails(c, left, x + w - left, this.path.at(-1), from > 0 ? () => this.goUp() : null);
  }

  private words(c: Phaser.GameObjects.Container, x: number, y: number, s: string, size: number, color: string, most: number, style = '') {
    return oneLine(this, c, x, y, s, size, color, most, style);
  }

  private over(c: Phaser.GameObjects.Container, x: number, w: number) {
    const p = pointIn(c, this.input.activePointer).x;
    return p >= x && p < x + w;
  }

  private drawList(c: Phaser.GameObjects.Container, n: number, list: Formation[], x: number, w: number) {
    const { y, h } = this.box;
    const big = !!this.phone;
    c.add(panel(this, x, y, w, h));
    // every first line has one size, and every line under it a smaller one. The rows of a list are as high as its longest name needs
    const [size, small, sizeH, smallH] = big ? [21, 17, 26, 21] : [15, 14, 19, 17];
    const pic = big ? 40 : 28;
    const twins = new Map<string, number>();
    if (!n) for (const f of list) twins.set(f.full, (twins.get(f.full) ?? 0) + 1);
    const lay = (bar: number) => {
      const most = w - 24 - bar - pic - 34; // up to the "›"
      const [large, less] = [fits(size, most, 'bold'), fits(small, most)];
      const names = list.map((f) => {
        const name = n ? wrapName(f.name, large, less) : tellName(f.full, large, less);
        // three armies had a I Corps
        return (twins.get(f.full) ?? 0) > 1 && f.army !== f.name && !name.more.length ? { ...name, more: wrapName(f.army, less, less, 1) } : name;
      }).map(({ first, more }) => ({ first, more: Array.isArray(more) ? more : [more.first, ...more.more] }));
      const lines = names.reduce((k, name) => Math.max(k, name.more.length), 0) + 1;
      const rowH = sizeH + lines * smallH + (big ? 12 : 8);
      return { most, names, rowH, visible: Math.floor((h - 54) / rowH) };
    };
    let laid = lay(0);
    const width = list.length > laid.visible ? (big ? 52 : 40) : 0;
    if (width) laid = lay(width);
    const { most, names, rowH, visible } = laid;
    const before = this.room[n] ?? visible;
    this.room[n] = visible;
    const parent = n ? this.path[n - 1] : null;
    this.words(c, x + 16, y + 23, parent ? `In ${parent.name}` : this.led ? `Led by ${this.led.name}` : `${this.level} (${list.length})`, big ? 19 : 15, HEAD, w - 32, 'bold');
    if (!list.length) this.words(c, x + 16, y + 60, 'Nothing fits that.', big ? 20 : 16, FAINT, w - 32);
    const rows = this.add.container(0, 0);
    c.add(rows);
    const show = (top: number) => {
      this.tops[n] = top;
      rows.removeAll(true);
      list.slice(top, top + visible).forEach((f, i) => {
        const ry = y + 40 + i * rowH;
        const on = this.path[n] === f;
        const rw = w - 24 - width;
        const back = this.add.rectangle(x + 12, ry, rw, rowH - 3, 0xffc21a, 1).setOrigin(0).setAlpha(on ? 0.75 : 0.001).setInteractive({ useHandCursor: true }).setName(`row ${f.full}`);
        back.on('pointerover', () => on || back.setAlpha(0.25)).on('pointerout', () => on || back.setAlpha(0.001));
        onTap(back, () => this.choose(n, f));
        rows.add(back);
        const mid = ry + rowH / 2 - 1;
        rows.add(f.unit ? makeUnitIcon(this, f.unit as Unit, x + 18 + pic / 2, mid, pic) : sideBadge(this, x + 18 + pic / 2, mid, f.side, big ? 28 : 20));
        const tx = x + 26 + pic;
        const deeper = below(f).length > 0;
        const { first, more } = names[top + i];
        const leaders = leadersOf(f);
        const leader = plainName(leaders[0].name) + (leaders.length > 1 ? ` and ${leaders.length - 1} more` : '');
        let ly = mid - (sizeH + (more.length + 1) * smallH) / 2 + sizeH / 2;
        this.words(rows, tx, ly, first, size, INK, most, 'bold');
        ly += (sizeH + smallH) / 2;
        for (const line of more) {
          this.words(rows, tx, ly, line, small, INK, most);
          ly += smallH;
        }
        this.words(rows, tx, ly, leader, small, FAINT, most);
        if (deeper) rows.add(this.add.text(x + 8 + rw, mid, '›', { ...lettering(big ? 28 : 20, 'bold'), color: FAINT }).setOrigin(1, 0.5));
      });
    };
    const bar = makeScrollbar(this, x + w - (big ? 48 : 42), y + 38, h - 52, { total: list.length, visible, drag: w, onScroll: show, paused: () => this.busy() || popupOpen() || !this.over(c, x, w) });
    c.add(bar);
    this.bars.push(bar);
    // with less room than before, the chosen one must not drop out of sight
    const at = this.path[n] ? list.indexOf(this.path[n]) : -1;
    let top = this.tops[n] ?? 0;
    if (at >= top + visible && at < top + before) top = at - visible + 1;
    top = Phaser.Math.Clamp(top, 0, Math.max(0, list.length - visible));
    bar.scrollTo(top);
    show(top);
  }

  private drawDetails(c: Phaser.GameObjects.Container, x: number, w: number, f: Formation | undefined, back: (() => void) | null) {
    const { y, h } = this.box;
    const big = !!this.phone;
    if (!f) {
      const hint = this.add.text(x + w / 2, y + h / 2, 'Choose one on the left to see what it was made up of, and to read about it here.', { ...lettering(big ? 24 : 18), color: FAINT, align: 'center' }).setOrigin(0.5).setWordWrapWidth(w - 80);
      c.add(hint);
      return;
    }
    const place = !this.chart && !big ? this.placeOf(f) : null;
    if (place) c.add(makeButton(this, 320, GAME_H - 64, 250, 46, 'See it in its army', () => this.open(place.army, place.at, f), { fontSize: 18 }));
    const backW = 110;
    // on a desk the Back at the bottom left does it (wayOut)
    if (back && big) c.add(makeButton(this, x + w - 20 - backW, y + 18, backW, 56, 'Back', () => this.later(() => back()), { fontSize: 21 }));
    const now = this.chart && days(this.chart.army)[this.chart.at];
    formationDetails(this, c, { x, y, w, h }, f, {
      big,
      battle: now?.battle,
      leader: now && f === this.chart?.army ? now.leader : undefined,
      // on a phone Back needs the room, and the chart beside it has the flag
      flag: !(big && back),
      corner: back && big ? backW + 10 : 0,
      paused: () => this.busy() || popupOpen() || !this.over(c, x, w),
      open: (who) => (isFormation(who) ? this.visit(who) : popPage(this, who)),
    });
  }
}
