// The battle summary: what the battle cost each side in the game, put into men, beside the real battle's losses.

import * as Phaser from 'phaser';
import { divide, HIT_SHARE, menFielded, menLost, menTaken, realShare, sourcesOf, howDivided, type RealLoss } from '../engine/casualties';
import { MEN_NOTE } from '@setting/units';
import { REAL } from '@setting/scenario/realLosses';
import { armyLeft, wholePercent } from '../engine/rules';
import type { VeteranNews } from '../campaign';
import type { GameState, Side } from '../engine/types';
import { GAME_H, GAME_W, INK, lettering, SIDE_COLORS } from './theme';
import { howItEnded } from './ending';
import { inTime } from './settings';
import { makeButton, panel, plaque } from './widgets';
import { fitPhone, ROOM } from './phoneMenu';
import { wanted } from './phoneSize';
import { popPerson, popupOpen } from './personPopup';
import { makeTabs } from './tabs';
import { drawUnits } from './unitsPage';
import { onAction } from './controls';
import { clipped } from './clipped';
import { linkWords } from './links';
import { openPage } from './newspaper';
import { PAPERS } from '@setting/scenario/papers';
import { SIDES, FIRST, forBoth, sideIn } from '../engine/sides';

const n = (x: number) => x.toLocaleString('en-US');

/** Show the summary over everything until it is closed. `veterans`: the stars that the battle won and cost in a campaign. */
export function showSummary(scene: Phaser.Scene, state: GameState, button = true, veterans: VeteranNews[] = []): Promise<void> {
  return new Promise((resolve) => {
    const sc = state.scenario;
    const real = REAL[sc.id];
    const layer = scene.add.container(0, 0).setDepth(300);
    layer.add(scene.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.6).setOrigin(0).setInteractive());
    const w = 1180;
    // a phone has the two battles on a page each, in larger letters
    const phone = button && wanted();
    const h = phone ? Phaser.Math.Clamp(Math.floor(((w + 24) * scene.scale.height) / scene.scale.width) - 94, 500, 780) : 620; // the button at its foot stands out under it, and has to be on the screen with its shadow
    const tall = h >= 700; // a tablet has room for both on one page
    const x = (GAME_W - w) / 2;
    const y = (GAME_H - h) / 2 + 12;
    layer.setData(ROOM, { w: w + 24, h: h + 90 });
    layer.add(panel(scene, x, y, w, h));
    layer.add(plaque(scene, GAME_W / 2 + (phone ? 200 : 0), y, `Battle summary: ${sc.title}`, 'brown', { size: 28, centered: true }));

    type Part = 'both' | 'game' | 'real';
    /** The page in the largest letters that fit it. */
    const battlePage = (page: Phaser.GameObjects.Container, part: Part = 'both') => {
      if (!button) return void drawPage(page, part, 1);
      for (const g of [1.3, 1.25, 1.2, 1.15, 1.1, 1.05, 1]) {
        page.removeAll(true);
        if (drawPage(page, part, g) <= y + h - 52) return;
      }
      // too long for the box even in the smallest letters: it scrolls, clear of the button under it, with room for the bar
      page.removeAll(true);
      inner = w - 44;
      linked = false;
      drawPage(page, part, 1);
      inner = w;
      linked = true;
      const [top, bottom] = [y + 40, y + h - 56];
      const links = scene.add.container(0, 0);
      const body = [...page.list];
      // the links of the note are there while all of it can be seen
      const link = () => {
        links.removeAll(true);
        if (note?.active && note.y >= top && note.y + note.height <= bottom) linkNote(links);
      };
      const bar = clipped(scene, body, top, bottom, x + w - 40, w - 80, link);
      page.add(links);
      if (bar) page.add(bar);
      else link();
    };
    /** How wide the page is written, whether the note's sources are links as it is drawn, and the note. */
    let inner = w;
    let linked = true;
    let note: Phaser.GameObjects.Text | null = null;
    const linkNote = (into: Phaser.GameObjects.Container) => {
      if (note) for (const { at, length, url } of sourcesOf(sc.id, PAPERS[sc.id]?.wikipedia)) linkWords(scene, into, note, at, length, `source ${url}`, () => openPage(url));
    };
    /** `g`: how much larger than usual. Returns where it ends. */
    const drawPage = (page: Phaser.GameObjects.Container, part: Part, g: number): number => {
      const text = (tx: number, ty: number, s: string, size = 19, color = INK, ww = 0) => {
        const t = scene.add.text(tx, ty, s, { ...lettering(Math.round(size * g)), color, lineSpacing: 3 });
        if (ww) t.setWordWrapWidth(ww);
        page.add(t);
        return t;
      };
      const rule = (ry: number) => page.add(scene.add.rectangle(x + 24, ry, inner - 48, 2, 0x8a97bd).setOrigin(0));

      const names = 230 * Math.min(g, 1.2); // the labels' column
      const colW = (inner - 48 - names) / 2;
      const col = (i: number) => x + 24 + names + i * colW;
      let top = y + 44;
      SIDES.forEach((s, i) => text(col(i), top, sideIn(sc, s).name, 26, SIDE_COLORS[s].css));

      // a row: a label at the left, then a value for each side
      const row = (label: string, values: Record<Side, string>, size = 19) => {
        text(x + 24, top, label, size);
        const hs = SIDES.map((s, i) => text(col(i), top, values[s], size, INK, colW - 16).height);
        top += Math.max(...hs, 20 * g) + 7 * g;
      };

      if (part !== 'real') {
      // --- the game's battle, its heading beside the names of the sides
      text(x + 24, top + 2, 'This Battle', 23, '#1d4aa8');
      top += 36 * g;
      const res = state.result;
      if (res && res.reason !== 'lesson') {
        text(x + 24, top, 'Result');
        top += Math.max(20, text(col(0), top, inTime(howItEnded(res, state.turn, sideIn(sc, res.winner).name)), 19, INK, inner - 48 - names).height) + 7 * g;
      }
      // of the strength that came onto the field: what was lost, beside what is still standing
      const share = (s: Side) => `${100 - wholePercent(1 - state.losses[s].hp / Math.max(1, state.losses[s].hp + armyLeft(state, s).left))}%`;
      row('Health lost', forBoth(share));
      row('Units destroyed', forBoth((s) => n(state.losses[s].units)));
      const lost = (s: Side) => menLost(state, s);
      row('Men lost (estimate)', forBoth((s) => `${n(lost(s))} of ${n(menFielded(sc, s))}`));
      const parts = (s: Side) => {
        const d = divide(sc, s, lost(s), menTaken(state, s));
        return d ? `${n(d.killed)} killed, ${n(d.wounded)} wounded, ${n(d.missing)} missing or captured` : '';
      };
      if (parts(SIDES[0])) row('Of whom, about', forBoth(parts));

      }
      // --- the real battle
      if (part === 'both') {
        top += 6;
        rule(top);
        top += 12;
      }
      if (part === 'game') top += 8;
      else if (real) {
        text(x + 24, top, 'Real Battle', 23, '#1d4aa8');
        top += 32 * g;
        const share = (s: Side) => {
          const r = realShare(sc.id, s);
          return r === null ? 'not known' : r > 0 && r < 0.01 ? 'under 1%' : `${typeof real.losses[s].total === 'number' ? '' : 'about '}${Math.round(r * 100)}%`;
        };
        row('Health lost', forBoth(share));
        row('Army', forBoth((s) => real.strength[s].text));
        const total = (l: RealLoss) => (typeof l.total === 'number' ? n(l.total) : l.total);
        row('Casualties', forBoth((s) => total(real.losses[s])));
        const split = (l: RealLoss) =>
          l.killed !== undefined && l.wounded !== undefined
            ? `${n(l.killed)} killed, ${n(l.wounded)} wounded${l.missing !== undefined ? `, ${n(l.missing)} missing or captured` : ''}`
            : l.missing !== undefined
              ? `${n(l.missing)} missing or captured`
              : 'no breakdown known';
        row('Of whom', forBoth((s) => split(real.losses[s])));
        top += 4;
        note = text(x + 24, top, real.note, 17, '#3a466e', inner - 48);
        if (linked) linkNote(page);
        top += note.height + 10;
      } else {
        text(x + 24, top, 'Not a real battle', 23, '#1d4aa8');
        top += 32 * g;
        text(x + 24, top, 'There is no real battle to compare this one with.', 19, INK, inner - 48);
        top += 30;
      }

      if (part === 'real') return top;
      // --- how the estimate is made
      const how = real
        ? `How the estimate is made: your armies are set at the real armies' size. About ${Math.round(HIT_SHARE * 100)}% of lost health counts as men hit or missing; the rest is men scattered or shaken, since a real brigade broke long before it was all gone.${howDivided(sc, FIRST)} Many of these battles are only part of the real fighting, but the real casualties are for the whole battle, and its health lost is their share of the army.`
        : `How the estimate is made: ${MEN_NOTE} About ${Math.round(HIT_SHARE * 100)}% of lost health counts as men hit or missing; the rest is men scattered or shaken.${howDivided(sc, FIRST)}`;
      const foot = text(x + 24, button ? top : Math.min(top, y + h - 90), how, 16, '#55607f', inner - 48);
      return foot.y + foot.height;
    };
    // the video shows only the numbers
    if (!button) battlePage(layer);
    else {
      makeTabs(scene, layer, x + 20, y, [
        { label: 'Battle', picture: 'sabers', page: (page) => battlePage(page, phone && !tall ? 'game' : 'both') },
        ...(phone && !tall ? [{ label: 'History', picture: 'quill' as const, page: (page: Phaser.GameObjects.Container) => battlePage(page, 'real') }] : []),
        { label: 'Units', picture: 'soldier', page: (page) => drawUnits(scene, page, state, x + 28, y + 44, w - 56, h - 78, (p) => popPerson(scene, p, 301), popupOpen, veterans) },
      ]);
    }

    const close = () => {
      deaf();
      layer.destroy(true);
      resolve();
    };
    const deaf = onAction(scene, 'back', close);
    if (button) layer.add(makeButton(scene, GAME_W / 2 - 110, y + h - 24, 220, 46, 'Close', close, { fontSize: 18 }));
    if (button) fitPhone(scene, layer);
  });
}
