// The tables of the Crusades in RULES.md, made from the code. rulebook.test.ts compares the two. With UPDATE_RULES=1 the test puts the
// code's tables into the file.

import { BONUS_EFFECT } from '@core/engine/bonus';
import { TERRAIN } from '@core/engine/data';
import { hitOf, openHit, versusSaid } from '@core/engine/hits';
import { parseMap } from '@core/engine/rules';
import { sideIn } from '@core/engine/sides';
import type { Side, Terrain } from '@core/engine/types';
import { qualityAtFirst } from '@core/engine/veterans';
import { BATTLES } from '../src/scenario/index';
import { SIDES } from '../src/sides';
import { UNIT_STATS, type UnitType } from '../src/units';

const TYPES = Object.keys(UNIT_STATS) as UnitType[];
const table = (rows: (string | number)[][]): string => rows.flatMap((r, i) => [`| ${r.join(' | ')} |`, ...(i ? [] : [`|${' --- |'.repeat(r.length)}`])]).join('\n');
const SHORT: Record<UnitType, string> = { spearman: 'Spear', crossbow: 'XBow', bowman: 'Bow', footknight: 'KnF', knight: 'Kn', brother: 'Bro', mountedbow: 'MBow', mamluk: 'Mam', raider: 'Raid', standard: 'Std', wallguard: 'Wall', miner: 'Min', mangonel: 'Mang' };

const units = (): string =>
  table([
    ['Unit', 'Move', 'Range', 'Moves and attacks', 'Takes objectives', 'Nerve'],
    ...TYPES.map((t) => {
      const { label, move, minRange, maxRange, indirect, canCapture, nerve } = UNIT_STATS[t];
      return [`${label} (${SHORT[t]})`, move, minRange === maxRange ? minRange : `${minRange}–${maxRange}`, indirect ? 'no' : 'yes', canCapture ? 'yes' : 'no', nerve];
    }),
  ]);

const hits = (): string =>
  table([
    ['Unit', 'Class', 'Melee', 'Ranged', 'Armor', 'Toughness', 'Its damage to others'],
    ...TYPES.map((t) => {
      const h = hitOf(t)!;
      return [UNIT_STATS[t].label, h.class, h.damage || '–', h.far?.damage ?? '–', h.armor, h.toughness, versusSaid(t).join(', ') || '–'];
    }),
  ]);

/** With average luck. */
const damage = (far: boolean) => (): string =>
  table([['Attacker', ...TYPES.map((t) => SHORT[t])], ...TYPES.filter((a) => (far ? hitOf(a)!.far : hitOf(a)!.damage)).map((a) => [UNIT_STATS[a].label, ...TYPES.map((d) => Math.round(openHit(a, d, 4.5, { far })) || '–')])]);

function ground(): string {
  const used = new Set(BATTLES.flatMap((b) => parseMap(b).flat()));
  const kinds = (Object.keys(TERRAIN) as Terrain[]).filter((k) => used.has(k));
  const costs = (t: UnitType) => kinds.map((k) => (isFinite(TERRAIN[k].cost[t]) ? String(TERRAIN[k].cost[t]) : '–'));
  const groups = new Map<string, UnitType[]>();
  for (const t of TYPES) groups.set(costs(t).join(), [...(groups.get(costs(t).join()) ?? []), t]);
  const columns = [...groups.values()];
  return table([
    ['Terrain', 'Cover', 'Nerve', ...columns.map((c) => c.map((t) => SHORT[t]).join(', '))],
    ...kinds.map((k, i) => [TERRAIN[k].label, ('★'.repeat(TERRAIN[k].defense) || '–') + (TERRAIN[k].shots ? ' shots' : ''), TERRAIN[k].steadies ? `+${TERRAIN[k].steadies}` : '–', ...columns.map((c) => costs(c[0])[i])]),
  ]);
}

const commanders = (): string =>
  table([['Commander', 'Known for', 'Their units', 'At'], ...BATTLES.flatMap((b) => b.characters.flatMap((c) => (c.bonus ? [[c.name, c.bonus.name, BONUS_EFFECT[c.bonus.kind], b.title]] : [])))]);

const battles = (): string =>
  table([
    ['Battle', 'First', 'Turns', 'Time runs out', 'Goals', 'Breaks below'],
    ...BATTLES.map((b) => {
      const name = (s: Side) => sideIn(b, s).name;
      const goals = SIDES.map((side) => {
        const takes = b.objectives.filter((o) => o.capturedBy === side && o.owner !== side).map((o) => `${o.name}${o.whole ? ` (${o.whole} points)` : ''}`);
        return `${name(side)}: ${b.needsAll?.includes(side) ? `hold ${takes.join(' and ')}` : `take ${takes.join(' or ')}`}`;
      });
      return [b.title, name(b.firstSide), b.turnLimit, name(b.turnLimitWinner), goals.join('; '), SIDES.map((s) => `${name(s)} ${Math.round(b.routThreshold[s] * 100)}%`).join(', ')];
    }),
  ]);

/** Who is green and who is a veteran in each battle that has any (src/engine/veterans.ts). */
function qualities(): string {
  const say = (q: number) => (q > 0 ? `+${q}` : `−${-q}`);
  const rows = BATTLES.filter((b) => !b.tutorial).flatMap((b) => {
    const all = [...b.units, ...b.reinforcements.flatMap((r) => r.units)];
    const own = all.map((u) => ({ name: u.name, q: qualityAtFirst({ ...b, raw: undefined }, u) }));
    const list = (green: boolean) => own.filter((u) => (green ? u.q < 0 : u.q > 0)).map((u) => `${u.name} (${say(u.q)})`).join('; ');
    const green = [list(true), ...(b.raw ? [`everybody else (${say(-b.raw)})`] : [])].filter(Boolean).join('; ');
    return list(false) || green ? [[b.title, list(false) || '–', green || '–']] : [];
  });
  return table([['Battle', 'Veterans', 'Green'], ...rows]);
}

export const TABLES: Record<string, () => string> = {
  'The units of the Crusades': units,
  'Damage, armor and toughness in the Crusades': hits,
  'Damage table of the Crusades: melee': damage(false),
  'Damage table of the Crusades: ranged': damage(true),
  'The ground of the Crusades': ground,
  'The commanders of the Crusades': commanders,
  'The battles of the Crusades': battles,
  'Green and veteran units of the Crusades': qualities,
};
