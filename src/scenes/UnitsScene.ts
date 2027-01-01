import { toColumn, wayOut } from '../ui/wayOut';
import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { CAPTURE_POINTS, PLUNGING, TERRAIN, UNIT_STATS } from '../engine/data';
import { hitOf, isShooter, openHit, versusSaid, wholeHit, shoots } from '../engine/hits';
import { gainsHeight, isBoat } from '../engine/rules';
import type { Scenario, Terrain, UnitType } from '../engine/types';
import { battlesOf, fielded, sidesWith } from '../war/fielded';
import { slug } from '../battleLink';
import { takeShown, tellAddress } from '../screenLink';
import { tabRow } from '../ui/tabRow';
import { wearersOf } from '../war/peoples';
import { addSideTag, makeUnitFigure } from '../ui/figures';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { phoneBar, PHONE_END, phoneEnds, phoneScreen, PHONE_BOTTOM, PHONE_TOP, together, type PhoneScreen } from '../ui/phoneMenu';
import { addAudioControls, MENU_OPTIONS } from '../ui/musicToggle';
import { lettering, GAME_H, GAME_W, INK } from '../ui/theme';
import { drawSkulls, skullsWidth } from '../ui/skulls';
import { UNIT_GROUPS, UNIT_NOTES } from '@setting/ui/unitNotes';
import { makeButton, makeScrollbar, panel, type Scrollbar } from '../ui/widgets';
import { onTap } from '../ui/touch';
import { EraBox } from '../ui/eraBox';
import { ERAS, eraShown, sidesOf } from '../war/eras';
import { enterEra, otherSide, sideIn } from '../engine/sides';
import { BATTLES, TUTORIAL } from '@setting/scenario/index';
import { onAction } from '../ui/controls';
import { drawUnitTable, headingPicture, headingsOf } from '../ui/unitTable';
import { kindRow } from '../ui/unitRow';
import { can } from '../engine/kinds';

const HEALTH = `Units start with 100 health. ${hitOf(Object.keys(UNIT_STATS)[0] as UnitType) ? 'They hit a fifth less hard at 80, 60, 40 and 20 health. Each star of cover takes 10% off a hit' : 'Damage shrinks as it loses health, and each star of cover cuts it further'}.`;

/** The list: a heading for each group, then its units. */
const ROWS: (string | { type: UnitType })[] = UNIT_GROUPS.flatMap((group) => [
  group,
  ...(Object.keys(UNIT_NOTES) as UnitType[]).filter((type) => UNIT_NOTES[type].group === group).map((type) => ({ type })),
]);
/** The list for an era, or for one side of it: only the kinds of unit that fight in its battles, and the headings that have any of them. */
function rowsFor(era: string | null, side: string | null = null): typeof ROWS {
  if (!era) return ROWS;
  const there = fielded(era, side);
  const kept = ROWS.filter((r) => typeof r === 'string' || there.has(r.type));
  return kept.filter((r, i) => typeof r !== 'string' || typeof (kept[i + 1] ?? '') !== 'string');
}

const TOP = 76;
const HEIGHT = 568;
const DESKTOP_LIST = { x: 30, y: TOP, w: 290, h: HEIGHT, row: 36, visible: 15 };
/** What a phone shows of a unit at a time. */
const PARTS = ['Base stats', 'Arms', 'Damage', 'Use', 'Ground'] as const;
const PAGE = { x: 334, w: 916 };
const FAINT = '#55607f';
const RULE = 0x8a97bd;

/** Percent of a full-strength defender's strength that a full-strength attacker takes off, lowest and highest luck: from a distance for a kind that shoots for its living, and hand to hand for the others. */
function damageRange(attacker: UnitType, defender: UnitType): string {
  const far = isShooter(attacker);
  if (!openHit(attacker, defender, 0, { far })) return '–';
  // on open ground: fields, or the water for a ship
  const { defense, shots } = TERRAIN[isBoat({ type: defender }) ? 'water' : 'plain'];
  const stars = shots && !shoots(attacker, far) ? 0 : defense;
  const cover = (100 - Math.max(0, stars - (can(attacker, 'lobs') ? PLUNGING : 0)) * 10) / 100;
  const hit = (luck: number) => wholeHit(openHit(attacker, defender, luck, { far }) * cover);
  return `${hit(0)}-${hit(9)}%`;
}

const yesNo = (b: boolean) => (b ? 'Yes' : 'No');

/** The battles a kind of unit is in. */
function seenIn(type: UnitType, era: string | null): string {
  const seen = UNIT_NOTES[type].seen;
  if (seen) return seen;
  const battles = battlesOf(era); // those on the list of battles for now
  const names = battles.filter((b) => [...b.units, ...b.reinforcements.flatMap((r) => r.units)].some((u) => u.type === type)).map((b) => b.title);
  if (!names.length) return 'The tutorial';
  if (names.length === battles.length) return era ? 'Every battle of this era' : 'Every battle';
  return names.length > 5 ? `${names.length} of the ${battles.length} battles` : names.join(', ');
}

/** Every kind of unit in a list, and a page about the one chosen, worked out from the rules themselves. */
export class UnitsScene extends Phaser.Scene {
  constructor() {
    super('units');
  }

  /** Kept while the game is open, so the screen comes back where it was left. */
  private era = eraShown();
  /** The side whose units are listed, by its name in the era, or null for both. */
  private side: string | null = null;
  private rows = rowsFor(this.era);
  private tabs: Phaser.GameObjects.GameObject[] = [];
  /** Puts what is shown into the page's address. */
  private tell = () => {};
  private chosen: UnitType = this.types()[0];
  private top = 0;
  private phone: PhoneScreen | null = null;
  private at = DESKTOP_LIST;
  private part: (typeof PARTS)[number] = 'Base stats';
  private list: Phaser.GameObjects.Container | null = null;
  private page: Phaser.GameObjects.Container | null = null;
  private bar!: Scrollbar;
  private eras: EraBox | null = null;

  private types(rows = this.rows): UnitType[] {
    return rows.flatMap((r) => (typeof r === 'string' ? [] : [r.type]));
  }

  /** The list for the era that the Archives show, and a kind that is in it. */
  private takeEra() {
    this.era = eraShown();
    if (!this.era || !sidesOf(this.era).includes(this.side ?? '')) this.side = null;
    this.rows = rowsFor(this.era, this.side);
    if (!this.types().includes(this.chosen)) this.chosen = this.types()[0];
  }

  /** Whose soldiers show a kind: both sides' own, or those of the only peoples that have it, in the era that is open. */
  private shownFor(type: UnitType) {
    const has = (b: Scenario) => [...b.units, ...b.reinforcements.flatMap((r) => r.units)].some((u) => u.type === type);
    const offered = battlesOf(this.era);
    // on the tab of a side, its own alone
    const theirs = offered.filter((b) => this.side && sidesWith(b, type).some((s) => sideIn(b, s).name === this.side));
    const mine = theirs.length ? wearersOf(theirs, type).filter((w) => sidesWith(theirs[0], type).some((s) => s === w.side && sideIn(theirs[0], s).name === this.side)) : [];
    if (mine.length) return mine;
    return wearersOf(offered.some(has) ? offered : [...BATTLES, TUTORIAL], type);
  }

  create() {
    this.list = null;
    this.page = null;
    this.top = 0;
    this.tell = () => {};
    const wanted = takeShown('units');
    if (wanted) this.side = sidesOf(eraShown() ?? '').find((s) => slug(s) === wanted.side) ?? null;
    if (wanted?.open) this.chosen = wanted.open as UnitType;
    this.takeEra();
    const phone = (this.phone = phoneScreen(this));
    const h = PHONE_BOTTOM - PHONE_TOP;
    const LIST = (this.at = phone ? { x: phone.left + 10, y: PHONE_TOP, w: 380, h, row: (h - 28) / 9, visible: 9 } : DESKTOP_LIST);
    drawBackdrop(this, phone);
    const heading = phone ? null : drawHeading(this, 'Unit types');
    music.play('title');
    const options = addAudioControls(this, MENU_OPTIONS.x, MENU_OPTIONS.y, MENU_OPTIONS.x - 16, 18, () => sfx.speak('Fix bayonets!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { size: MENU_OPTIONS, button: !phone });
    panel(this, LIST.x, LIST.y, LIST.w, LIST.h);
    if (phone && ERAS.length) {
      phoneEnds(this, phone, () => toColumn(this, 'intel'), () => options.toggle(0, 0));
    } else if (phone) {
      phoneBar(this, phone, 'Unit types', { label: 'Menu', w: 196, picture: 'back', go: () => toColumn(this, 'intel') }, [{ label: 'Options', w: 232, picture: 'gear', go: () => options.toggle(0, 0) }]);
    } else panel(this, PAGE.x, TOP, PAGE.w, HEIGHT);
    // it shows only once the list is too long for its panel
    this.bar = makeScrollbar(this, LIST.x + LIST.w - (phone ? 50 : 42), LIST.y + 14, LIST.h - 28, {
      total: this.rows.length,
      visible: LIST.visible,
      drag: LIST.w,
      paused: () => !!this.eras?.open,
      onScroll: (row) => {
        this.top = row;
        this.showList();
      },
    });
    if (!phone) wayOut(this);
    this.add
      .text(GAME_W / 2 + 152, GAME_H - 41, HEALTH, { ...lettering(16), color: '#fff8e0' })
      .setOrigin(0.5)
      .setStroke('#101c44', 4)
      .setVisible(!phone);
    this.eras = null;
    if (ERAS.length) {
      this.eras = new EraBox(this, phone ? { x: phone.left + PHONE_END, y: 7, w: 380, h: 70 } : { x: LIST.x, y: 18, w: 370, h: 44 }, !!phone, () => {
        this.side = null;
        this.relist();
        this.time.delayedCall(0, () => this.drawTabs(heading)); // after the click that chose it has run its course
      }, (era) => rowsFor(era).filter((r) => typeof r !== 'string').length);
      heading?.setX(LIST.x + 370 + 24);
      this.tabs = [];
      this.drawTabs(heading);
    }
    const step = (by: number) => {
      const types = this.types();
      this.choose(types[(types.indexOf(this.chosen) + by + types.length) % types.length]);
    };
    onAction(this, 'up', () => step(-1));
    onAction(this, 'down', () => step(1));
    onAction(this, 'back', () => (this.eras?.open ? this.eras.close() : toColumn(this, 'intel')));
    this.choose(this.chosen);
    this.tell = tellAddress(this, 'units', () => ({ side: this.side, open: this.chosen }));
  }

  /** The list again, for another era or side. */
  private relist() {
    this.takeEra();
    this.bar.reset(this.rows.length);
    this.choose(this.chosen);
  }

  /** A tab for each side of the era that is shown, and one for all. All eras together have none, and the name of the screen in their place. */
  private drawTabs(heading: Phaser.GameObjects.Text | null) {
    for (const o of this.tabs) o.destroy();
    const { era, phone } = this;
    heading?.setVisible(!era);
    const before = new Set(this.children.list);
    if (era) {
      const count = (side: string | null) => rowsFor(era, side).filter((r) => typeof r !== 'string').length;
      const battles = battlesOf(era);
      const sides = sidesOf(era);
      const sideOf = (name: string) => battles.flatMap((b) => [b.firstSide, otherSide(b.firstSide)].filter((s) => sideIn(b, s).name === name))[0];
      const x = (phone ? phone.left + PHONE_END + 380 : DESKTOP_LIST.x + 370) + 12;
      const bar = phone ? { x, y: 7, w: phone.right - PHONE_END - 4 - x, h: 70 } : { x, y: 18, w: MENU_OPTIONS.x - 4 - x, h: 44 };
      tabRow(this, bar, !!phone, [{ name: 'All', n: count(null) }, ...sides.map((name) => ({ name, n: count(name), side: sideOf(name) }))], this.side ? sides.indexOf(this.side) + 1 : 0, (i) => {
        this.side = i ? sides[i - 1] : null;
        this.relist();
      });
    }
    this.tabs = this.children.list.filter((o) => !before.has(o));
  }

  private choose(type: UnitType) {
    this.chosen = type;
    enterEra(this.shownFor(type)[0].side); // what the ground does to it is its own war's
    const row = this.rows.findIndex((r) => typeof r !== 'string' && r.type === type);
    if (row < this.top) this.bar.scrollTo(row);
    else if (row >= this.top + this.at.visible) this.bar.scrollTo(row - this.at.visible + 1);
    this.showList();
    this.showPage();
    this.tell();
  }

  private showList() {
    this.list?.destroy();
    const c = (this.list = this.add.container(0, 0));
    const LIST = this.at;
    const big = !!this.phone;
    const w = LIST.w - (big ? 72 : this.rows.length > LIST.visible ? 54 : 28);
    this.rows.slice(this.top, this.top + LIST.visible).forEach((r, i) => {
      const x = LIST.x + 14;
      const y = LIST.y + 14 + i * LIST.row;
      if (typeof r === 'string') {
        c.add(big ? this.text(x + 4, y + 26, r, 20, FAINT, 'bold') : this.text(x + 4, y + 13, r, 14, FAINT, 'bold'));
        c.add(this.add.rectangle(x, y + LIST.row - 3, w, 1, RULE).setOrigin(0));
        return;
      }
      const on = r.type === this.chosen;
      const back = this.add.rectangle(x, y + 1, w, LIST.row - 2, 0xffc21a, 1).setOrigin(0).setAlpha(on ? 0.75 : 0.001).setInteractive({ useHandCursor: true });
      back.on('pointerover', () => on || back.setAlpha(0.25));
      back.on('pointerout', () => on || back.setAlpha(0.001));
      onTap(back, () => {
        music.unlock();
        sfx.play((s, t) => s.beep(t));
        this.choose(r.type);
      });
      const [first] = this.shownFor(r.type);
      const fig = makeUnitFigure(this, r.type, first.side, undefined, { boxed: true, people: first.people }).setPosition(x + (big ? 38 : 26), y + LIST.row / 2).setScale(big ? 1.2 : 0.72);
      c.add([back, fig, this.text(x + (big ? 82 : 54), y + LIST.row / 2, UNIT_STATS[r.type].label, big ? 24 : 18, INK, on ? 'bold' : '').setOrigin(0, 0.5)]);
    });
  }

  private text(x: number, y: number, s: string, size = 16, color = INK, style = '') {
    return this.add.text(x, y, s, { ...lettering(size, style), color, lineSpacing: 3 });
  }

  /** The same for a phone: who it is on top, and one part of the rest at a time. */
  private showPhonePage(c: Phaser.GameObjects.Container, phone: PhoneScreen) {
    const type = this.chosen;
    const s = UNIT_STATS[type];
    const left = this.at.x + this.at.w + 34;
    const right = phone.right - 34;
    const w = right - left;
    const put = (x: number, y: number, label: string, size: number, color = INK, style = '') => {
      const t = this.text(x, y, label, size, color, style);
      c.add(t);
      return t;
    };
    const y0 = PHONE_TOP + 14;
    this.shownFor(type).forEach(({ side, people }, k) => {
      const fig = this.add.container(left + 50 + k * 112, y0 + 92, [makeUnitFigure(this, type, side, undefined, { moves: true, people })]);
      addSideTag(this, fig, side, people);
      c.add(fig.setScale(2.1));
    });
    put(left + 230, y0 + 4, s.label, 32, INK, 'bold');
    const about = put(left + 230, y0 + 48, [s.description, UNIT_NOTES[type].also].filter(Boolean).join(' '), 25).setWordWrapWidth(w - 230);
    for (const size of [24, 23, 22, 21, 20, 19, 18, 17]) if (about.height > 100) about.setFontSize(lettering(size).fontSize).setLineSpacing(1);
    const ty = y0 + 158;
    const tw = (w - 30) / PARTS.length;
    PARTS.forEach((part, i) =>
      c.add(
        makeButton(this, left + i * (tw + 10), ty, tw, 72, part === 'Base stats' ? 'Numbers' : part === 'Use' ? 'How to use' : part, () => {
          this.part = part;
          this.time.delayedCall(0, () => this.showPage());
        }, { look: part === this.part ? 'gold' : 'cream', fontSize: 21 }),
      ),
    );
    const top = ty + 92;
    const room = PHONE_BOTTOM - 14 - top;
    if (this.part === 'Base stats') {
      this.showNumbers(c, left, top, w, room, 20);
    } else if (this.part === 'Arms') {
      const half = w / 2 - 20;
      const versus = versusSaid(type);
      const columns: [string, string][][] = [this.arms(type), [...this.facts(type), ...(versus.length ? ([['Its damage to others', versus.join(', ')]] as [string, string][]) : []), ['Where you meet it', seenIn(type, this.era)]]];
      // (where the war does not say what its men carry, the one column has the whole width)
      columns.filter((all) => all.length).forEach((all, n, shown) => {
        for (const size of [22, 21, 20, 19, 18, 17, 16, 15, 14]) {
          const made: Phaser.GameObjects.Text[] = [];
          const x = left + n * (half + 40);
          let y = top + 4;
          for (const [name, value] of all) {
            const label = put(x, y, `${name}:`, size, FAINT);
            const says = put(x + 12, y + label.height, value, size, INK, 'bold').setWordWrapWidth(shown.length > 1 ? half - 12 : w - 12);
            made.push(label, says);
            // a short one stands beside its name
            if (label.width + 12 + says.width <= (shown.length > 1 ? half : w) && says.getWrappedText().length === 1) says.setPosition(x + label.width + 12, y);
            y = says.y + says.height + 5;
          }
          if (y - 5 <= top + room || size === 14) break;
          made.forEach((t) => t.destroy());
        }
      });
    } else if (this.part === 'Damage') {
      const others = this.types(rowsFor(this.era)); // on the tab of a side too: it is the other one's that it fights
      const rows = Math.ceil(others.length / 2);
      const rowH = (room - 34) / rows;
      const cw = w / 2 - 24;
      [0, 1].forEach((n) => {
        const x = left + n * (cw + 48);
        put(x + cw - 120, top - 4, 'does', 18, FAINT).setOrigin(1, 0);
        put(x + cw, top - 4, 'takes', 18, FAINT).setOrigin(1, 0);
        others.slice(n * rows, (n + 1) * rows).forEach((other, i) => {
          const y = top + 34 + (i + 0.5) * rowH;
          put(x, y, UNIT_STATS[other].label, 20).setOrigin(0, 0.5);
          put(x + cw - 120, y, damageRange(type, other), 20, INK, 'bold').setOrigin(1, 0.5);
          put(x + cw, y, damageRange(other, type), 20, INK, 'bold').setOrigin(1, 0.5);
        });
      });
    } else if (this.part === 'Use') {
      const tips = [...UNIT_NOTES[type].tips, HEALTH];
      for (const size of [22, 21, 20, 19, 18, 17]) {
        const made: Phaser.GameObjects.Text[] = [];
        let y = top + 4;
        for (const tip of tips) {
          made.push(put(left, y, '•', size));
          const t = put(left + 24, y, tip, size).setWordWrapWidth(w - 24);
          made.push(t);
          y += t.height + 10;
        }
        if (y - 10 <= top + room || size === 17) break;
        made.forEach((t) => t.destroy());
      }
    } else {
      this.showGround(c, left, top, w, room);
    }
    c.addAt(together(this, () => panel(this, left - 24, PHONE_TOP, w + 48, PHONE_BOTTOM - PHONE_TOP)), 0);
  }

  /** Every kind of ground: how it covers, and what it costs this unit to go there. */
  private showGround(c: Phaser.GameObjects.Container, left: number, top: number, w: number, room: number) {
    const type = this.chosen;
    const ground = (Object.keys(TERRAIN) as Terrain[]).filter((t) => t !== 'objective');
    const cols = 3;
    const big = this.phone ? 20 : 17;
    const put = (x: number, y: number, label: string, size: number, color = INK, style = '') => {
      const t = this.text(x, y, label, size, color, style);
      c.add(t);
      return t;
    };
    const rows = Math.ceil(ground.length / cols);
    const cw = (w - (cols - 1) * 40) / cols;
    const rowH = (room - 30) / rows;
    for (let n = 0; n < cols; n++) {
      const x = left + n * (cw + 40);
      put(x + cw - 70, top - 4, 'cover', big - 3, FAINT).setOrigin(1, 0);
      put(x + cw, top - 4, 'cost', big - 3, FAINT).setOrigin(1, 0);
      ground.slice(n * rows, (n + 1) * rows).forEach((t, i) => {
        const y = top + 28 + (i + 0.5) * rowH;
        const info = TERRAIN[t];
        const cost = info.cost[type];
        const can = Number.isFinite(cost);
        const skulls = info.trap ? skullsWidth(info.trap) + 3 : 0;
        const stars = put(x + cw - 70 - skulls, y, info.trap ? '-' : info.defense ? '★'.repeat(info.defense) : '–', big - 1, info.trap ? '#b01c10' : '#a0701a').setOrigin(1, 0.5);
        if (info.trap) c.add(drawSkulls(this, x + cw - 70 - skulls + 3, y, info.trap));
        const name = put(x, y, info.shots ? `${info.label} (from shots)` : info.label, big, can ? INK : FAINT).setOrigin(0, 0.5);
        name.setScale(Math.min(1, (cw - 80 - stars.width - skulls) / name.width));
        put(x + cw, y, can ? String(cost) : 'no', big, can ? INK : FAINT, can ? 'bold' : '').setOrigin(1, 0.5);
      });
    }
  }

  /** What its men fight with and what they wear, where the war says so, and how often they can throw. */
  private arms(type: UnitType): [string, string][] {
    const arms = UNIT_NOTES[type].arms;
    if (!arms) return [];
    const throws = hitOf(type)?.far?.throws;
    return [
      ['Armed with, hand to hand', arms.melee ?? 'Nothing: it cannot fight hand to hand'],
      ['Armed with, from a distance', arms.ranged ? `${arms.ranged}${throws ? '' : '. Does not run out'}` : 'Nothing: it fights hand to hand only'],
      ...(throws ? ([['Ammunition', `Enough for ${throws} attacks from a distance in a battle, and then hand to hand only`]] as [string, string][]) : []),
      ['Armor', arms.armor],
    ];
  }

  /** Every number of a unit's card with its picture, and what it is. */
  private showNumbers(c: Phaser.GameObjects.Container, left: number, top: number, w: number, room: number, size: number) {
    const row = kindRow(this.chosen);
    const all = headingsOf(row);
    const step = Math.min(46, room / all.length);
    all.forEach((h, i) => {
      const y = top + (i + 0.5) * step;
      const value = String(h.of in (row.hit ?? {}) ? row.hit![h.of as keyof NonNullable<typeof row.hit>] : row[h.of as 'move']);
      const said = value === 'Y' ? 'Yes' : value === 'N' ? 'No' : value;
      c.add(headingPicture(this, h, left + 18, y));
      c.add(this.text(left + 44, y, h.name, size, INK, 'bold').setOrigin(0, 0.5));
      const number = this.text(left + size * 13.2, y, said, size, INK, 'bold').setOrigin(0.5);
      if (said === '∞') number.setFontFamily('sans-serif').setFontSize(size * 1.5); // the pixel letters have only a dot for it
      c.add(number);
      const x = left + size * 16;
      const about = this.text(x, y, h.short, size - 2, FAINT).setOrigin(0, 0.5).setWordWrapWidth(left + w - x);
      if (about.height > step) about.setFontSize(lettering(size - 4).fontSize).setLineSpacing(0);
      c.add(about);
    });
  }

  /** The rest of a unit's numbers, by name: what its card does not say. */
  private facts(type: UnitType): [string, string][] {
    const s = UNIT_STATS[type];
    const reach = s.minRange === s.maxRange ? `${s.maxRange}` : `${s.minRange}-${s.maxRange}`;
    const far = s.maxRange === 0 ? 'Cannot fire' : s.maxRange === 1 ? 'Next to it only' : gainsHeight(type) && !isBoat({ type }) ? `${reach}, ${s.maxRange + 1} on a hill` : `${reach} tiles`;
    const hit = hitOf(type);
    return [
      ['Range', far],
      ['Fires back', !s.maxRange ? 'No' : hit?.far?.throws || (s.indirect && hit?.damage) ? 'Hand to hand only' : yesNo(!s.indirect)],
      ['Takes objectives', s.canCapture ? `In ${CAPTURE_POINTS / 100} turns or more` : 'No'],
    ];
  }

  /** The chosen unit: both sides' figures, what it is for, its numbers, how to use it, and where it can go. */
  private showPage() {
    this.page?.destroy();
    const c = (this.page = this.add.container(0, 0));
    if (this.phone) return this.showPhonePage(c, this.phone);
    const type = this.chosen;
    const s = UNIT_STATS[type];
    const left = PAGE.x + 26;
    const right = PAGE.x + PAGE.w - 26;
    const put = (x: number, y: number, label: string, size?: number, color?: string, style?: string) => {
      const t = this.text(x, y, label, size, color, style);
      c.add(t);
      return t;
    };
    const heading = (x: number, y: number, w: number, label: string) => {
      put(x, y, label, 16, INK, 'bold');
      c.add(this.add.rectangle(x, y + 23, w, 1, RULE).setOrigin(0));
    };

    this.shownFor(type).forEach(({ side, people, name }, k) => {
      const fig = this.add.container(left + 54 + k * 112, TOP + 94, [makeUnitFigure(this, type, side, undefined, { moves: true, people })]);
      addSideTag(this, fig, side, people);
      c.add(fig.setScale(2));
      put(left + 54 + k * 112, TOP + 134, name, 13, FAINT).setOrigin(0.5, 0);
    });
    const title = put(left + 240, TOP + 22, s.label, 30, INK, 'bold');
    title.setScale(Math.min(1, (right - 366 - left - 240) / title.width));
    put(left + 240, TOP + 62, [s.description, UNIT_NOTES[type].also].filter(Boolean).join(' '), 17).setWordWrapWidth(right - left - 240);

    // --- one part of the rest at a time ---
    const ground = this.part === 'Ground';
    const numbers = this.part === 'Base stats';
    ([['Numbers', 'Base stats'], ['In battle', 'Damage'], ['Ground', 'Ground']] as const).forEach(([label, part], i) =>
      c.add(
        makeButton(this, right - 350 + i * 118, TOP + 16, 114, 40, label, () => {
          this.part = part;
          this.time.delayedCall(0, () => this.showPage());
        }, { look: (part === 'Ground' ? ground : part === 'Base stats' ? numbers : !ground && !numbers) ? 'gold' : 'cream', fontSize: 16 }),
      ),
    );
    const y0 = TOP + 150;
    if (ground) {
      c.add(this.add.rectangle(left, y0 - 6, right - left, 1, RULE).setOrigin(0));
      return this.showGround(c, left, y0 + 8, right - left, HEIGHT - 180);
    }

    // --- the table of its card, what it carries, and what each number is ---
    if (numbers) {
      heading(left, y0, 330, 'Its card in a battle');
      let y = y0 + 34 + drawUnitTable(this, c, kindRow(type), left, y0 + 34, 330) + 16;
      for (const [name, value] of this.arms(type)) {
        heading(left, y, 330, name);
        y += 30 + put(left, y + 28, value, 16).setWordWrapWidth(330).height + 12;
      }
      const x = left + 366;
      heading(x, y0, right - x, 'What the numbers mean');
      return this.showNumbers(c, x, y0 + 30, right - x, HEIGHT - 190, 16);
    }

    // --- the rest of what it can do ---
    heading(left, y0, 270, 'What it can do');
    const facts = this.facts(type);
    const line = facts.length > 6 ? 21 : 26;
    facts.forEach(([name, value], i) => {
      put(left, y0 + 34 + i * line, name, 16, FAINT);
      put(left + 270, y0 + 34 + i * line, value, 16, INK, 'bold').setOrigin(1, 0);
    });
    const versus = versusSaid(type);
    let below = y0 + 46 + facts.length * line;
    if (versus.length) {
      heading(left, below, 270, 'Its damage to others');
      below += 32 + put(left, below + 32, versus.join(', '), 16).setWordWrapWidth(270).height + 14;
    }
    heading(left, below, 270, 'Where you meet it');
    put(left, below + 32, seenIn(type, this.era), 16).setWordWrapWidth(270);

    // --- damage both ways ---
    const dx = left + 306;
    heading(dx, y0, 290, 'Damage in the open');
    put(dx + 220, y0 + 3, hitOf(type) && isShooter(type) ? 'shoots' : 'does', 13, FAINT).setOrigin(1, 0);
    put(dx + 290, y0 + 3, 'takes', 13, FAINT).setOrigin(1, 0);
    const others = this.types(rowsFor(this.era)); // on the tab of a side too: it is the other one's that it fights
    const step = Math.min(25, (HEIGHT - 150 - 32 - 12) / others.length);
    others.forEach((other, i) => {
      const y = y0 + 32 + i * step;
      put(dx, y, UNIT_STATS[other].label, 16);
      put(dx + 220, y, damageRange(type, other), 16, INK, 'bold').setOrigin(1, 0);
      put(dx + 290, y, damageRange(other, type), 16, INK, 'bold').setOrigin(1, 0);
    });

    // --- how to use it ---
    const tx = dx + 326;
    heading(tx, y0, right - tx, 'How to use it');
    for (const size of [16, 15, 14, 13]) {
      const made: Phaser.GameObjects.Text[] = [];
      let ty = y0 + 32;
      for (const tip of UNIT_NOTES[type].tips) {
        const said = put(tx + 14, ty, tip, size).setWordWrapWidth(right - tx - 14);
        made.push(put(tx, ty, '•', size), said);
        ty += said.height + 9;
      }
      if (ty - 9 <= TOP + HEIGHT - 8 || size === 13) break;
      made.forEach((t) => t.destroy());
    }
  }
}
