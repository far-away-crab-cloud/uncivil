// The timeline of the war: a row for each army of both sides, its years from left to right, a bar for each campaign, and
// between the two sides every battle with its name, so that it shows which campaigns were going on at the same time and
// which battles each of them has.

import * as Phaser from 'phaser';
import { battlesOf, campaignOf, lockedBy, nextBattle, warSoFar } from '../campaign';
import { battlesIn, planOf, timelineSpan, WAR, whenFought, type Plan } from '../war/campaigns';
import { battlesOnTimeline, namedYears, nameLines, plansOnTimeline } from './timelineNames';
import type { Side } from '../engine/types';
import { sfx } from '../audio/sfx';
import { GAME_W, INK, INK_NUM, lettering, PAPER, SIDE_COLORS } from './theme';
import { onTap, touching } from './touch';
import { SIDE } from '../engine/sides';

/** What a bar says of its campaign besides its number: finished, how far it has got, or locked. */
function mark(plan: Plan, side: Side): string {
  const c = plan.id === WAR ? warSoFar(side) : campaignOf(plan.id);
  if (!c) return lockedBy(plan.id) ? 'locked' : '';
  const mine = battlesOf(c);
  return nextBattle(c) ? `${mine.filter((b) => c.results[b.id]).length}/${mine.length}` : '★';
}

/**
 * Draw the timeline of the campaigns in a box at x, y: the armies of `side` at the top, the other side's at the bottom, and between
 * them every battle of them all with its name, so that it shows which campaign of each army a battle belongs to. The bar of `picked`
 * is gold, and its months are a gold band from the top of the box to the bottom; a click on a bar picks it. Pointing at the mark of a
 * battle names it (with a mouse only: the marks are too fine for a finger, whose tap opens the campaign). `k` is how large the lettering is.
 */
export function drawTimeline(scene: Phaser.Scene, x: number, y: number, w: number, h: number, side: Side, picked: string, pick: (id: string) => void, k = 1): Phaser.GameObjects.Container {
  const box = scene.add.container(0, 0);
  /** The campaigns of the war that the picked one belongs to, its months, and the years named over them. */
  const war = planOf(picked).of;
  const shown = plansOnTimeline(side).filter(({ plan }) => plan.of === war);
  const { from: START, months: MONTHS, years: YEARS } = timelineSpan(war);
  /** A row for each army of each side: two armies of the same name, one on each side, are two rows. */
  const rows = [...new Map(shown.map(({ plan, own }) => [`${own}:${plan.army}`, { army: plan.army, own, side: plan.side }])).values()];
  const above = rows.filter((r) => r.own);
  const below = rows.filter((r) => !r.own);
  const head = 26 * k;
  const foot = 30 * k;
  const names = 156 * k;
  const left = x + names;
  const month = (w - names) / MONTHS;
  const inner = h - head - foot;
  // the rows no higher than they need to be: what is left over, in the middle, is for the names of the battles
  const rowH = Math.min(46 * k, inner / rows.length);
  const lane = { y: y + head + above.length * rowH, h: inner - rows.length * rowH };
  const rowY = (row: (typeof rows)[number]) => (row.own ? y + head + above.indexOf(row) * rowH : lane.y + lane.h + below.indexOf(row) * rowH);
  const g = scene.add.graphics();
  box.add(g);
  const words = scene.add.text(10, 7, '', { ...lettering(15), color: INK, lineSpacing: 2 });
  const paper = scene.add.rectangle(0, 0, 10, 10, PAPER).setOrigin(0).setStrokeStyle(2, INK_NUM);
  const tip = scene.add.container(0, 0, [paper, words]).setVisible(false);
  /** Name what is marked near the pointer, on the bar whose top is at `top`. */
  const name = (marks: { at: number; says: string }[], px: number, top: number) => {
    const near = marks.filter((m) => Math.abs(m.at - px) <= 5).sort((a, b) => a.at - b.at);
    if (!near.length || touching()) return void tip.setVisible(false);
    words.setText(near.map((m) => m.says).join('\n'));
    paper.setSize(words.width + 20, words.height + 14);
    // over the bar, or under it if there is no room
    const over = top - paper.height - 12;
    tip.setPosition(Phaser.Math.Clamp(px - paper.width / 2, 8, GAME_W - paper.width - 8), over < 8 ? top + 50 : over).setVisible(true);
  };
  const text = (tx: number, ty: number, words: string, size: number, color = INK, style = '') => {
    const t = scene.add.text(tx, ty, words, { ...lettering(size * k, style), color });
    box.add(t);
    return t;
  };
  rows.forEach((row, i) => i % 2 || g.fillStyle(0xd9e2f7, 0.6).fillRect(x, rowY(row), w, rowH));
  const at = (when: number) => left + (when - START) * month;
  /** Where a campaign's bar begins, and how wide it is. */
  const span = (plan: Plan) => {
    const all = battlesIn(plan.id);
    const x0 = at(whenFought(all[0])) - 3;
    return { x0, bw: Math.max(at(whenFought(all[all.length - 1])) + 3 - x0, 30 * k) };
  };
  // the months of the campaign that is being looked at, through every row
  const chosen = shown.find(({ plan }) => plan.id === picked && plan.id !== WAR)?.plan;
  if (chosen) {
    const { x0, bw } = span(chosen);
    g.fillStyle(0xffd84a, 0.28).fillRect(x0, y + head, bw, inner);
    g.lineStyle(2, 0x8a5a00, 0.9).lineBetween(x0, y + head, x0, y + head + inner).lineBetween(x0 + bw, y + head, x0 + bw, y + head + inner);
  }
  g.lineStyle(1, 0x8a97bd, 0.8);
  const years = YEARS.map((year) => text(0, y + 2, year, 16, '#55607f', 'bold'));
  const named = namedYears(YEARS, 12 * month, Math.max(...years.map((t) => t.width)) + 10 * k);
  years.forEach((t, i) => {
    const line = left + i * 12 * month;
    if (!named.includes(i)) return t.destroy();
    g.lineBetween(line, y, line, y + h - foot);
    if (line + 5 * k + t.width > x + w) t.destroy();
    else t.setX(line + 5 * k);
  });

  // every battle, between the two sides' rows: a line from the one to the other, and its name on the first line of names that has room
  const fought = battlesOnTimeline(shown.map((s) => s.plan));
  const least = 15 * k;
  if (lane.h >= least + 6 * k) {
    const labels = fought.map((f) => {
      const mine = !!chosen && f.plans.includes(chosen.id);
      const label = scene.add.text(0, 0, f.battle.title, { ...lettering(12 * k, mine ? 'bold' : ''), color: mine ? INK : '#55607f' });
      return { f, mine, label };
    });
    // a name that would run past the right edge stands on the left of its line
    const nameX = (f: { when: number }, label: Phaser.GameObjects.Text) => (at(f.when) + 4 * k + label.width > x + w - 2 ? at(f.when) - 4 * k - label.width : at(f.when) + 4 * k);
    const lines = nameLines(labels.map(({ f, label }) => ({ at: nameX(f, label), wide: label.width })), Math.floor((lane.h - 6 * k) / least));
    // the lines of names as far apart as there is room for, up to half as far again, and in the middle of what is left
    const used = Math.max(...lines) + 1;
    const step = Math.min(least * 1.5, (lane.h - 6 * k) / Math.max(1, used));
    const first = lane.y + (lane.h - used * step) / 2;
    labels.forEach(({ f, mine, label }, i) => {
      const lx = at(f.when);
      g.lineStyle(mine ? 2 : 1, INK_NUM, mine ? 0.75 : 0.3).lineBetween(lx, lane.y, lx, lane.y + lane.h);
      if (lines[i] < 0) {
        label.destroy();
        return;
      }
      // (on paper of its own, so that the lines of later battles do not run through it)
      const ly = first + lines[i] * step + (step - label.height) / 2;
      const nx = nameX(f, label);
      box.add([scene.add.rectangle(nx - 2 * k, ly - 1, label.width + 4 * k, label.height + 2, PAPER, 0.92).setOrigin(0), label.setPosition(nx, ly).setName(`battle ${f.battle.id}`)]);
    });
    const zone = scene.add.zone(left, lane.y, w - names, lane.h).setOrigin(0).setInteractive();
    const marks = fought.map((f) => ({ at: at(f.when), says: `${f.battle.title}, ${f.battle.date}` }));
    zone.on('pointermove', (p: Phaser.Input.Pointer) => name(marks, p.worldX, lane.y)).on('pointerout', () => tip.setVisible(false));
    box.add(zone);
  }

  rows.forEach((row) => {
    const cy = rowY(row) + rowH / 2;
    // whose army it is, by a shape as well as a color: each side has its own
    const dot = 11 * k;
    if (row.side && SIDE[row.side].square) box.add(scene.add.rectangle(x + 6 * k, cy, dot, dot, SIDE_COLORS[row.side].main).setOrigin(0, 0.5).setStrokeStyle(1.5, INK_NUM));
    else if (row.side) box.add(scene.add.circle(x + 6 * k + dot / 2, cy, dot / 2 + 0.5, SIDE_COLORS[row.side].main).setStrokeStyle(1.5, INK_NUM));
    const nx = x + 6 * k + (row.side ? dot + 6 * k : 0);
    const t = text(nx, cy, row.army, 15, INK, 'bold').setOrigin(0, 0.5);
    t.setScale(Math.min(1, (x + names - 6 * k - nx) / t.width));
    for (const { plan, own } of shown.filter((s) => s.own === row.own && s.plan.army === row.army)) {
      const all = battlesIn(plan.id);
      const when = (b: (typeof all)[number]) => at(whenFought(b));
      const { x0, bw } = span(plan);
      const bh = Math.min(rowH - 8, 30 * k);
      const locked = !!lockedBy(plan.id);
      const whose = plan.side ?? side;
      const c = plan.id === WAR ? warSoFar(side) : campaignOf(plan.id);
      const bar = scene.add.rectangle(x0, cy - bh / 2, bw, bh, plan.id === picked ? 0xffd84a : locked ? 0xc3c8d6 : plan.aside || !own ? 0xc9d7f5 : 0x9fb3d1).setOrigin(0).setStrokeStyle(plan.id === picked ? 3 : 2, INK_NUM, locked ? 0.4 : 1).setInteractive({ useHandCursor: true });
      onTap(bar, () => {
        sfx.play((s, t2) => s.beep(t2));
        pick(plan.id);
      });
      box.add(bar);
      // a notch at the edge that faces the names for each battle of the campaign, a line at the foot of the bar for each one fought, and a flag where the player is
      const next = c ? nextBattle(c) : undefined;
      const mine = c ? battlesOf(c) : plan.id === WAR ? [] : all;
      const marks = mine.map((b) => ({ at: when(b), says: `${b.title}, ${b.date}${c?.results[b.id] ? `: ${c.results[b.id].winner === whose ? 'won' : 'lost'}` : b === next ? ': next' : ''}` }));
      bar.on('pointermove', (p: Phaser.Input.Pointer) => name(marks, p.worldX, cy - bh / 2)).on('pointerout', () => tip.setVisible(false));
      const edge = own ? cy + bh / 2 : cy - bh / 2;
      for (const b of mine) box.add(scene.add.rectangle(when(b), edge, 1.5 * k, 5 * k, INK_NUM, 0.55).setOrigin(0.5, own ? 1 : 0));
      if (c) {
        for (const b of battlesOf(c)) if (c.results[b.id]) box.add(scene.add.rectangle(when(b), cy + bh / 2, 3 * k, 8 * k, INK_NUM).setOrigin(0.5, 1).setName(`mark ${b.id}`));
        if (next) box.add(scene.add.triangle(when(next), cy - bh / 2 - 1, -6 * k, -9 * k, 6 * k, -9 * k, 0, 0, 0xffc21a).setOrigin(0, 0).setStrokeStyle(2, INK_NUM));
      }
      const label = text(x0 + bw / 2, cy - (c ? 2 * k : 0), [plan.numeral, mark(plan, whose)].filter(Boolean).join(' '), 14, locked ? '#55607f' : INK, 'bold').setOrigin(0.5);
      label.setScale(Math.min(1, (bw - 4) / Math.max(1, label.width)));
    }
  });
  g.lineStyle(2, 0x101c44, 1).strokeRect(x, y, w, h - foot);
  // the key
  const ky = y + h - foot / 2 + 3;
  const key = scene.add.container(0, 0);
  const said = (kx: number, says: string) => {
    const t = scene.add.text(kx, ky, says, { ...lettering(13 * k), color: INK }).setOrigin(0, 0.5);
    key.add(t);
    return t.getBounds().right + 22 * k;
  };
  key.add(scene.add.rectangle(x + 4 * k, ky, 16 * k, 11 * k, 0xffd84a).setOrigin(0, 0.5).setStrokeStyle(2, INK_NUM));
  let kx = said(x + 26 * k, 'The campaign you are looking at');
  key.add(scene.add.triangle(kx + 6 * k, ky + 5 * k, -6 * k, -9 * k, 6 * k, -9 * k, 0, 0, 0xffc21a).setOrigin(0, 0).setStrokeStyle(2, INK_NUM));
  kx = said(kx + 20 * k, 'You are here');
  key.add(scene.add.rectangle(kx, ky, 3 * k, 10 * k, INK_NUM));
  kx = said(kx + 10 * k, 'A battle fought');
  kx = said(kx, '★ Finished');
  // (all of it in the width of the box)
  const over = (kx - 22 * k - x) / w;
  if (over > 1) key.setScale(1 / over).setPosition(x - x / over, ky - ky / over);
  box.add(key);
  box.add(tip); // over everything else
  return box;
}
