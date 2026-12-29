// The tables of macedon/RULES.md, made from the code. rulebook.test.ts compares the two. With
// UPDATE_RULES=1 the test puts the code's tables into the file.

import { BONUS_EFFECT } from '@core/engine/bonus';
import { TERRAIN, UNIT_STATS } from '@core/engine/data';
import { hitOf, openHit, versusSaid } from '@core/engine/hits';
import { parseMap } from '@core/engine/rules';
import { sideIn } from '@core/engine/sides';
import type { Scenario, Side, Terrain, UnitType } from '@core/engine/types';
import { BATTLES } from '@setting/scenario/index';

const TYPES = Object.keys(UNIT_STATS) as UnitType[];
const pct = (n: number) => `${Math.round(n * 100)}%`;
const table = (rows: (string | number)[][]): string => rows.flatMap((r, i) => [`| ${r.join(' | ')} |`, ...(i ? [] : [`|${' --- |'.repeat(r.length)}`])]).join('\n');

const SHORT: Record<UnitType, string> = {
  pike: 'Pha', guard: 'Gua', hoplite: 'Hop', levy: 'Lev', lancer: 'HC', lighthorse: 'LC', horsearcher: 'HAr', javelin: 'Jav', archer: 'Arc', chariot: 'Cha', bowchariot: 'ICh', elephant: 'Ele', galley: 'Gal', ramship: 'SSh', transport: 'TSh',
  garrison: 'WG', engine: 'Eng', hero: 'Hero', legion: 'Leg', triarii: 'Tri', warband: 'War', slinger: 'Sli',
};

/** What a trait means to whoever plays. Those that are only for the code are left out. */
const SAYS: Partial<Record<string, string>> = {
  frontStrong: 'Hedge of pikes', oneCharge: 'One charge', frightensHorses: 'Frightens horses', inspires: 'Hero', batters: 'Batters walls', scatters: 'Stones scatter', overWalls: 'Throws over cover', relieves: 'Line relief', givesGround: 'Gives ground',
};

function units(): string {
  return table([
    ['Unit', 'Move', 'Range', 'Moves and attacks', 'Takes objectives', 'Nerve', 'Special'],
    ...TYPES.map((t) => {
      const { label, move, minRange, maxRange, indirect, canCapture, nerve, can } = UNIT_STATS[t];
      const special = (can ?? []).flatMap((c) => SAYS[c] ?? []);
      if (t === 'garrison') special.push('Stands on a city wall');
      if (t === 'transport') special.push('Lands troops');
      return [`${label} (${SHORT[t]})`, move, minRange === maxRange ? minRange : `${minRange}–${maxRange}`, move && !indirect ? 'yes' : 'no', canCapture ? 'yes' : 'no', nerve || '–', special.join(', ') || '–'];
    }),
  ]);
}

const hits = (): string => table([['Unit', 'Class', 'Melee', 'Ranged', 'Armor', 'Toughness', 'Its damage to others'], ...TYPES.map((t) => { const h = hitOf(t)!; return [UNIT_STATS[t].label, h.class, h.damage || '–', h.far ? `${h.far.damage}${h.far.throws ? `, ${h.far.throws} times a battle` : ''}` : '–', h.armor, h.toughness, versusSaid(t).join(', ') || '–']; })]);

/** With average luck. */
const damage = (attackers: UnitType[], far: boolean): string => table([['Attacker', ...TYPES.map((t) => SHORT[t])], ...attackers.map((a) => [UNIT_STATS[a].label, ...TYPES.map((d) => Math.round(openHit(a, d, 4.5, { far })) || '–')])]);

const times = (n: number) => `× ${n}`;
const one = (n: number) => String(Math.round(n * 100) / 100);

/** One cell of a damage table, step by step. */
function worked(a: UnitType, d: UnitType, far: boolean): string[] {
  const [by, on] = [hitOf(a)!, hitOf(d)!];
  const { damage: base, versus } = far ? by.far! : by;
  const open = openHit(a, d, 4.5, { far });
  const cls = versus?.[on.class] ?? 1;
  const sum = by.crushes ? `${base}: armor and toughness are ignored` : `(${base} - ${on.armor}) × (1 - ${on.toughness} / 10)${cls === 1 ? '' : ` ${times(cls)}`} = ${one(open)}`;
  return [`${UNIT_STATS[a].label} on ${UNIT_STATS[d].label.toLowerCase()}`, sum, String(Math.round(open))];
}
const EXAMPLE = ['Attack', 'Calculation', 'In the table'];
const melee = (): string => table([EXAMPLE, ...([['legion', 'warband'], ['warband', 'legion'], ['lancer', 'legion'], ['elephant', 'lancer'], ['lighthorse', 'pike']] as const).map(([a, d]) => worked(a, d, false))]);
const ranged = (): string => table([EXAMPLE, ...([['archer', 'levy'], ['archer', 'legion'], ['legion', 'warband'], ['javelin', 'elephant'], ['engine', 'hoplite']] as const).map(([a, d]) => worked(a, d, true))]);

/** Attacks as they come in a battle: health is 0-10, and `more` is whatever else counts. rulebook.test.ts has the game itself do each of them. */
export const IN_BATTLE: { a: UnitType; d: UnitType; far?: true; health: number; stars: number; more?: number; why: string }[] = [
  { a: 'legion', d: 'warband', health: 10, stars: 0, why: 'Both at full health, in the open' },
  { a: 'legion', d: 'warband', health: 6, stars: 0, why: 'The legionaries have 6 health left' },
  { a: 'legion', d: 'warband', health: 10, stars: 2, why: 'The warriors stand in woods (2 stars)' },
  { a: 'lancer', d: 'legion', health: 10, stars: 0, more: 1.3, why: 'A charge (+30%)' },
  { a: 'lancer', d: 'legion', health: 6, stars: 0, more: 1.3, why: 'A charge, with 6 health left' },
  { a: 'archer', d: 'levy', far: true, health: 8, stars: 2, why: 'Archers with 8 health left, at levies in woods' },
];
export const inBattle = (e: (typeof IN_BATTLE)[number]): number => openHit(e.a, e.d, 4.5, { far: e.far }) * (e.health / 10) * (1 - e.stars / 10) * (e.more ?? 1);
const battleSums = (): string =>
  table([
    ['Attack', 'What counts', 'Calculation', 'Damage'],
    ...IN_BATTLE.map((e) => {
      const sum = [one(openHit(e.a, e.d, 4.5, { far: e.far })), ...(e.health < 10 ? [`${e.health} / 10`] : []), ...(e.stars ? [`(1 - ${e.stars} × 10 / 100)`] : []), ...(e.more ? [String(e.more)] : [])].join(' × ');
      return [`${UNIT_STATS[e.a].label} on ${UNIT_STATS[e.d].label.toLowerCase()}`, e.why, `${sum}${sum.includes('×') ? ` = ${one(inBattle(e))}` : ''}`, String(Math.round(inBattle(e)))];
    }),
  ]);

function terrain(): string {
  // the ground that the battles have, not all that the engine knows
  const legend = new Set(BATTLES.flatMap((b) => used(b)));
  const kinds = (Object.keys(TERRAIN) as Terrain[]).filter((k) => legend.has(k) || k === 'breach');
  const costs = (t: UnitType) => kinds.map((k) => (isFinite(TERRAIN[k].cost[t]) ? String(TERRAIN[k].cost[t]) : '–'));
  const groups = new Map<string, UnitType[]>();
  for (const t of TYPES) groups.set(costs(t).join(), [...(groups.get(costs(t).join()) ?? []), t]);
  const columns = [...groups.values()];
  return table([
    ['Terrain', 'Cover', 'Nerve', ...columns.map((c) => c.map((t) => SHORT[t]).join(', '))],
    ...kinds.map((k, i) => [TERRAIN[k].label, TERRAIN[k].trap ? `-${'💀'.repeat(TERRAIN[k].trap)}` : '★'.repeat(TERRAIN[k].defense) || '–', TERRAIN[k].steadies ? `+${TERRAIN[k].steadies}` : '–', ...columns.map((c) => costs(c[0])[i])]),
  ]);
}

const used = (b: Scenario): Terrain[] => [...new Set(parseMap(b).flat())];

const commanders = (): string => {
  // each battle gives its own, and most give the same person the same
  const rows = new Map<string, { row: string[]; at: string[] }>();
  for (const b of BATTLES)
    for (const c of b.characters)
      if (c.bonus) {
        const row = [c.name, c.bonus.name, BONUS_EFFECT[c.bonus.kind], 'firm' in c.bonus && c.bonus.firm ? 'yes' : '–'];
        const known = rows.get(row.join()) ?? { row, at: [] };
        known.at.push(b.title);
        rows.set(row.join(), known);
      }
  return table([['Commander', 'Known for', 'Their units', 'Stand firm', 'At'], ...[...rows.values()].map(({ row, at }) => [...row, at.join(', ')])]);
};

const battles = (): string =>
  table([
    ['Battle', 'First', 'Turns', 'Time runs out', 'Goals', 'Breaks below'],
    ...BATTLES.map((b) => {
      const name = (s: Side) => sideIn(b, s).name;
      const goals: string[] = [];
      for (const side of ['macedon', 'persia'] as const) {
        const takes = b.objectives.filter((o) => o.capturedBy === side && o.owner !== side).map((o) => o.name);
        if (takes.length) goals.push(`${name(side)}: ${b.needsAll?.includes(side) ? `hold ${takes.join(' and ')}` : `take ${takes.join(' or ')}`}`);
        const heart = b.heart?.[side];
        if (heart) goals.push(`${name(side)}: do not lose ${[...b.units, ...b.reinforcements.flatMap((r) => r.units)].find((u) => u.id === (typeof heart === 'string' ? heart : heart.unit))!.name}`);
      }
      if (b.exit) goals.push(`${name(b.exit.side)}: get ${b.exit.need} units off the map`);
      const [m, p] = [b.routThreshold.macedon, b.routThreshold.persia].map((x) => (x ? pct(x) : 'never'));
      return [b.title, name(b.firstSide), b.turnLimit, name(b.turnLimitWinner), goals.join('; ') || 'Break the enemy army', m === p ? `${m} each` : `${name('macedon')} ${m}, ${name('persia')} ${p}`];
    }),
  ]);

export const TABLES: Record<string, () => string> = { 'The units': units, 'Damage, armor and toughness': hits, 'Damage table: melee': () => damage(TYPES.filter((t) => hitOf(t)!.damage), false), 'Damage table: ranged': () => damage(TYPES.filter((t) => hitOf(t)!.far), true), 'Worked examples: melee': melee, 'Worked examples: ranged': ranged, 'Worked examples: in a battle': battleSums, 'Terrain table': terrain, 'Famous commanders': commanders, 'The battles': battles };
