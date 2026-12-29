// The tables of macedon/RULES.md, made from the code. rulebook.test.ts compares the two. With
// UPDATE_RULES=1 the test puts the code's tables into the file.

import { ATTACK_BONUS, BONUS_EFFECT, DEFEND_BONUS } from '@core/engine/bonus';
import { GIVE_CUT, NIGHT_CUT, TERRAIN, UNIT_STATS } from '@core/engine/data';
import { HIT_LUCK, hitOf, openHit, powerOf, versusSaid } from '@core/engine/hits';
import { CAVALRY_ANGLE, FRONT_CUT, REAR_DAMAGE, SIDE_DAMAGE } from '@core/engine/facing';
import { HITS as DIFFICULTY } from '@core/engine/difficulty';
import { CHARGE_RUN, CHARGE_SPENT, FLANK_BONUS, FLANK_MAX, parseMap } from '@core/engine/rules';
import { VETERAN_BONUS, VETERAN_COVER, VETERAN_REPLY } from '@core/engine/veterans';
import { WEATHER } from '@core/engine/weather';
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

const power = (hp: number): number => powerOf({ scenario: {} }, hp);
/** Attacks as they come in a battle: `hp` is out of 100, and `more` is whatever else counts. rulebook.test.ts has the game itself do each of them. */
export const IN_BATTLE: { a: UnitType; d: UnitType; far?: true; hp: number; stars: number; more?: number; why: string }[] = [
  { a: 'legion', d: 'warband', hp: 100, stars: 0, why: 'Full power, in the open' },
  { a: 'legion', d: 'warband', hp: 55, stars: 0, why: 'The legionaries have 6 health left: 60% power' },
  { a: 'legion', d: 'warband', hp: 100, stars: 2, why: 'The warriors stand in woods (2 stars)' },
  { a: 'lancer', d: 'legion', hp: 100, stars: 0, more: 1.3, why: 'A charge (+30%)' },
  { a: 'lancer', d: 'legion', hp: 45, stars: 0, more: 1.3, why: 'A charge, with 5 health left: 60% power' },
  { a: 'archer', d: 'levy', far: true, hp: 75, stars: 2, why: 'Archers with 8 health left, 80% power, at levies in woods' },
];
export const inBattle = (e: (typeof IN_BATTLE)[number]): number => openHit(e.a, e.d, 4.5, { far: e.far }) * power(e.hp) * (1 - e.stars / 10) * (e.more ?? 1);
const battleSums = (): string =>
  table([
    ['Attack', 'What counts', 'Calculation', 'Damage'],
    ...IN_BATTLE.map((e) => {
      const sum = [worked(e.a, e.d, !!e.far)[1].split(' = ')[0], ...(e.hp < 100 ? [String(power(e.hp))] : []), ...(e.stars ? [`(1 - ${e.stars} / 10)`] : []), ...(e.more ? [String(e.more)] : [])].join(' × ');
      return [`${UNIT_STATS[e.a].label} on ${UNIT_STATS[e.d].label.toLowerCase()}`, e.why, `${sum} = ${one(inBattle(e))}`, String(Math.round(inBattle(e)))];
    }),
  ]);

/** Everything beside health, cover and luck that a hit is multiplied by, with its number. */
const factors = (): string => {
  const x = (n: number) => times(Math.round(n * 1000) / 1000);
  const by = new Map<number, string[]>();
  for (const t of TYPES) if (hitOf(t)?.charge) by.set(hitOf(t)!.charge!, [...(by.get(hitOf(t)!.charge!) ?? []), UNIT_STATS[t].label.toLowerCase()]);
  const less = (n?: number) => x(1 - (n ?? 0));
  return table([
    ['Factor', 'When', 'Number'],
    ...[...by].map(([n, who]) => ['Charge', `${who.join(' or ')}, attacking the next tile from ${CHARGE_RUN} tiles or more away, at a target in the open and not into the front of a phalanx`, x(1 + n)]),
    ['Direction', 'heavy or light cavalry or a hero, at the side of the target', x(1 + SIDE_DAMAGE * CAVALRY_ANGLE)],
    ['Direction', 'the same, from behind it', x(1 + REAR_DAMAGE * CAVALRY_ANGLE)],
    ['Direction', 'anyone else, at the side of the target', x(1 + SIDE_DAMAGE)],
    ['Direction', 'anyone else, from behind it', x(1 + REAR_DAMAGE)],
    ['Direction', 'anyone else, at the side of a phalanx, or from behind it', `${x(1 + SIDE_DAMAGE * 2)}, or ${x(1 + REAR_DAMAGE * 2)}`],
    ['Direction', 'heavy or light cavalry or a hero, at the side of a phalanx, or from behind it', `${x(1 + SIDE_DAMAGE * (CAVALRY_ANGLE + 1))}, or ${x(1 + REAR_DAMAGE * (CAVALRY_ANGLE + 1))}`],
    ['Direction', 'into the front of a phalanx, from the next tile', less(FRONT_CUT)],
    ['Commanders', 'the attacker is led by one known for attack', x(ATTACK_BONUS)],
    ['Commanders', 'the target is led by one known for defense', x(DEFEND_BONUS)],
    ['Veteran stars', 'the attacker has 1 or more', x(1 + VETERAN_BONUS)],
    ['Veteran stars', 'it has 2 or more, and is answering an attack', `${x(1 + VETERAN_REPLY)} more`],
    ['Veteran stars', 'the target has 3', less(VETERAN_COVER)],
    ['Weather', 'ranged, in rain or a thunderstorm', less(WEATHER.rain.wet)],
    ['Weather', 'ranged, in torrential rain', less(WEATHER.downpour.wet)],
    ['Weather', 'ranged, in fog or at night', less(NIGHT_CUT)],
    ['Weather', 'ranged, in snowfall', less(WEATHER.snow.haze)],
    ['Special rules', 'scythed chariots after their first attack, or answering one', x(CHARGE_SPENT)],
    ['Special rules', 'at the front of warriors who give ground, from the next tile', less(GIVE_CUT)],
    ['Special rules', 'the target is in ground with 💀, and the attacker is not', '× 1.1 for one 💀, × 1.2 for two, × 1.3 for three'],
    ['Special rules', `the Flanking rule, if it is turned on: friends of the attacker beside the target, up to ${FLANK_MAX}`, `${x(1 + FLANK_BONUS)} for one, ${x(1 + FLANK_BONUS * 2)} for two, ${x(1 + FLANK_BONUS * 3)} for three`],
    ['Difficulty', 'Easy: hits by the computer, and hits on it', `${x(DIFFICULTY.easy.dealt)}, and ${x(DIFFICULTY.easy.taken)}`],
    ['Difficulty', 'Hard: hits by the computer', x(DIFFICULTY.hard.dealt)],
  ]);
};

/**
 * Two attacks with every number of the equation, and where each comes from: what counts in the one does not in the other. `hp` is out of 100, and `luck` goes from 0, the worst, to 9. rulebook.test.ts has the game do both.
 */
export const EVERY = {
  melee: { a: 'lighthorse', d: 'legion', hp: 76, luck: 9 },
  ranged: { a: 'archer', d: 'elephant', hp: 55, luck: 0 },
} as const;
type Row = [string, number, string];
export function every(way: keyof typeof EVERY, luck: number = EVERY[way].luck): { rows: Row[]; damage: number } {
  const { a, d, hp } = EVERY[way];
  const far = way === 'ranged';
  const [by, on] = [hitOf(a)!, hitOf(d)!];
  const { damage: base, versus } = far ? by.far! : by;
  const [who, whom] = [UNIT_STATS[a].label.toLowerCase(), UNIT_STATS[d].label.toLowerCase()];
  const list = '[the table of units](#damage-armor-and-toughness)';
  const card = `${list}, and the card`;
  const stars = TERRAIN.woods.defense;
  const rest: Row[] = [
    ['Toughness', 1 - on.toughness / 10, `the ${whom} have ${on.toughness}: 1 - ${on.toughness} / 10. From ${card}`],
    ['Class multiplier', versus![on.class]!, `${who} against ${on.class}. From ${list}`],
    ['Power', power(hp), `the ${who} have ${hp} of 100 health left: ${Math.ceil(hp / 10)} on the card`],
    ['Cover', far ? 1 - stars / 10 : 1, far ? `the ${whom} are in woods, with ${stars} stars: 1 - ${stars} / 10. From [the terrain table](#terrain-table)` : 'none: they are in the open, or there would be no charge'],
    ['Luck', 1 - HIT_LUCK + (luck * 2 * HIT_LUCK) / 9, `drawn by the game for each attack, from 0.9 to 1.1: this is the ${luck ? 'best' : 'worst'} there is`],
    ['Charge', far ? 1 : 1 + by.charge!, far ? 'none: only for an attack on the next tile' : `${who}, from ${CHARGE_RUN} tiles or more away`],
    ['Direction', far ? 1 : 1 + SIDE_DAMAGE * CAVALRY_ANGLE, far ? 'none: only for an attack on the next tile' : `cavalry at the side of the ${whom}, who have turned to another enemy`],
    ['Commanders', far ? DEFEND_BONUS : ATTACK_BONUS, far ? `the commander of the ${whom} is known for defense` : `the commander of the ${who} is known for attack`],
    ['Veteran stars', far ? 1 - VETERAN_COVER : 1 + VETERAN_BONUS, far ? `the ${whom} have 3 stars from earlier battles of a campaign` : `the ${who} have 1 star from an earlier battle of a campaign`],
    ['Weather', far ? 1 - WEATHER.rain.wet! : 1, far ? 'it rains' : 'none: it counts only for ranged attacks'],
    ['Special rules', far ? 1 : 1 + FLANK_BONUS, far ? 'none applies' : `the Flanking rule is turned on, and one friend of the ${who} is beside the ${whom}`],
    ['Difficulty', far ? DIFFICULTY.easy.dealt : DIFFICULTY.easy.taken, far ? 'Easy, and the computer attacks' : 'Easy, and the player attacks the computer'],
  ];
  return {
    rows: [[`${far ? 'Ranged' : 'Melee'} damage`, base, `the ${who}. From ${list}`], ['Armor', on.armor, `the ${whom}. From ${card}`], ...rest],
    damage: rest.reduce((n, [, k]) => n * k, base - on.armor),
  };
}
const everyTable = (way: keyof typeof EVERY): string => {
  const { rows, damage } = every(way);
  let n = 0;
  const lines = rows.map(([what, k, why], i) => {
    n = i === 0 ? k : i === 1 ? n - k : n * k;
    return [what, i === 0 ? String(k) : i === 1 ? `- ${k}` : times(Math.round(k * 1000) / 1000), why, String(Math.round(n * 1000) / 1000)];
  });
  return table([['Factor', 'Number', 'Where it comes from', 'So far'], ...lines, ['Damage', '', 'rounded, only here', `**${Math.round(damage)}**`]]);
};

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

export const TABLES: Record<string, () => string> = { 'The units': units, 'Damage, armor and toughness': hits, 'The factors': factors, 'Every number: a melee attack': () => everyTable('melee'), 'Every number: a ranged attack': () => everyTable('ranged'), 'Damage table: melee': () => damage(TYPES.filter((t) => hitOf(t)!.damage), false), 'Damage table: ranged': () => damage(TYPES.filter((t) => hitOf(t)!.far), true), 'Worked examples: melee': melee, 'Worked examples: ranged': ranged, 'Worked examples: power, cover and a charge': battleSums, 'Terrain table': terrain, 'Famous commanders': commanders, 'The battles': battles };
