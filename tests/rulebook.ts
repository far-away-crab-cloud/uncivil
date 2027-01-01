// The tables and the numbers of RULES.md, made from the code. rulebook.test.ts compares the two.

import { BAYONET } from '../src/engine/ammo';
import { ATTACK_BONUS, BONUS_EFFECT, BONUSES, DEFEND_BONUS, LEAD, LEAD_MOST } from '../src/engine/bonus';
import { AID_SHARE, AID_STRENGTH, BLAST_DAMAGE, BLAST_EDGE_DAMAGE, BLAST_REACH, CAPTURE_POINTS, MINE_CHANCE, MINE_DAMAGE, MORTAR_RANGE, NIGHT_CUT, PITS_STEADY, PLUNGING, SIMULTANEOUS_FIRE, TERRAIN, trapped, UNIT_STATS } from '../src/engine/data';
import { DIFFICULTIES, difficultyName, HITS as DIFFICULTY } from '../src/engine/difficulty';
import { HIT_LUCK, hitOf, openHit, powerOf, TOUGH, versusSaid } from '../src/engine/hits';
import { EAGER } from '../src/engine/attackMove';
import { CONTACT } from '../src/engine/march';
import { CAVALRY_ANGLE, FAR_REAR_NERVE, FRONT_CUT, REAR_DAMAGE, REAR_NERVE, SIDE_DAMAGE, SIDE_NERVE, SIGHT } from '../src/engine/facing';
import { GIVE_CUT, CORNERED, holdChance, HORSES_FEAR, NERVE_LEAST, NERVE_MOST, REPLY_TIRES, REPLY_WORKS, MORALE_HARD, MORALE_LEAST, RALLY_REACH, RIDES_DOWN, ROUT_AT, STAMPEDE } from '../src/engine/morale';
import { PICKETS_SEE, RIDERS_SEE } from '../src/engine/plans';
import { CHARGE_RUN, CHARGE_SPENT, DOWNHILL, DRIFT, FLANK_BONUS, FLANK_MAX, RAM_BONUS, SIGNAL_REACH, SPOTTED_BONUS, STUN_LEAST } from '../src/engine/rules';
import type { Scenario, Side, Terrain, UnitType } from '../src/engine/types';
import { GREEN_CUT, MAX_STARS, QUALITY_MOST, qualityAtFirst, STAR_DAMAGE, VETERAN_BONUS, VETERAN_COVER, VETERAN_REPLY } from '../src/engine/veterans';
import { LOSS_POINTS, WIN_POINTS } from '../src/campaign';
import { CHANGE, NEXT, WEATHER, WEATHERS } from '../src/engine/weather';
import { withClimate } from '@setting/scenario/climate';
import { outlookOf } from '../src/war/conditions';
import { BATTLES } from '@setting/scenario/index';
import { turnsInWords } from '../src/war/nights';
import { everyone } from '@setting/scenario/people';

/** Without the ordnance wagons, which are only there for old replays. */
const TYPES = (Object.keys(UNIT_STATS) as UnitType[]).filter((t) => t !== 'ordnance');
const pct = (n: number) => `${Math.round(n * 100)}%`;
const table = (rows: (string | number)[][]): string => rows.flatMap((r, i) => [`| ${r.join(' | ')} |`, ...(i ? [] : [`|${' --- |'.repeat(r.length)}`])]).join('\n');
const label = (t: UnitType) => UNIT_STATS[t].label;

function units(): string {
  const reach = (t: UnitType) => {
    const { minRange, maxRange } = UNIT_STATS[t];
    return maxRange < minRange ? '–' : minRange === maxRange ? minRange : `${minRange}–${maxRange}`;
  };
  return table([
    ['Unit', 'Move', 'Range', 'Moves and attacks', 'Takes objectives', 'Nerve'],
    ...TYPES.map((t) => {
      const s = UNIT_STATS[t];
      const armed = s.maxRange >= s.minRange;
      return [s.label, s.move, reach(t), !armed ? '–' : s.indirect ? 'no' : 'yes', s.canCapture ? 'yes' : 'no', s.nerve || '–'];
    }),
  ]);
}

/** Short headings, for a table fifteen columns wide. */
const SHORT: Record<UnitType, string> = {
  infantry: 'Inf', cavalry: 'Cav', dismounted: 'Dis', artillery: 'Art', horse: 'HA', mortar: 'Mor', sharpshooter: 'SS', civilian: 'Civ', wagon: 'Wag', engineer: 'Eng', signal: 'Sig', ambulance: 'Amb', ordnance: 'Ord', ironclad: 'Iron', gunboat: 'Gun',
};

const hits = (): string =>
  table([
    ['Unit', 'Class', 'Melee', 'Ranged', 'Armor', 'Toughness', 'Its damage to others'],
    ...TYPES.map((t) => {
      const h = hitOf(t)!;
      return [label(t), h.class, h.damage || '–', h.far?.damage ?? '–', h.armor, h.toughness, versusSaid(t).join(', ') || '–'];
    }),
  ]);

/** With average luck. */
const damage = (far: boolean): string => {
  const attackers = TYPES.filter((t) => (far ? hitOf(t)!.far : hitOf(t)!.damage));
  return table([['Attacker', ...TYPES.map((t) => SHORT[t])], ...attackers.map((a) => [`${label(a)} (${SHORT[a]})`, ...TYPES.map((d) => Math.round(openHit(a, d, 4.5, { far })) || '–')])]);
};

const times = (n: number) => `× ${Math.round(n * 1000) / 1000}`;
const less = (n?: number) => times(1 - (n ?? 0));

/** Everything beside health, cover and luck that a hit is multiplied by, with its number. What only some ancient units have is in the book of that game. */
const factors = (): string =>
  table([
    ['Factor', 'When', 'Number'],
    ...TYPES.filter((t) => hitOf(t)!.charge).map((t) => ['Charge', `${label(t).toLowerCase()}, attacking the next tile from ${CHARGE_RUN} tiles or more away, at a target in the open`, times(1 + hitOf(t)!.charge!)]),
    ['Charge', 'a bayonet charge that belongs to a battle ([conditions](#conditions-of-single-battles)), against the next tile', '× 1.25'],
    ['Direction', 'cavalry on horseback, at the side of the target', times(1 + SIDE_DAMAGE * CAVALRY_ANGLE)],
    ['Direction', 'the same, from behind it', times(1 + REAR_DAMAGE * CAVALRY_ANGLE)],
    ['Direction', 'anyone else, at the side of the target', times(1 + SIDE_DAMAGE)],
    ['Direction', 'anyone else, from behind it', times(1 + REAR_DAMAGE)],
    ['Downhill', 'from a hill, attacking the next tile, at a target that is not on a hill, in a fort or on a wall', times(1 + DOWNHILL)],
    ['Commanders', 'the attacker is led by one known for attack', times(ATTACK_BONUS)],
    ['Commanders', 'the target is led by one known for defense', times(DEFEND_BONUS)],
    ['Quality', 'the attacker is a veteran, +1 or more', times(1 + VETERAN_BONUS)],
    ['Quality', 'it is +2 or more, and is answering an attack', `${times(1 + VETERAN_REPLY)} more`],
    ['Quality', 'the attacker is green, −1 or less', less(GREEN_CUT)],
    ['Quality', 'the target is +3', less(VETERAN_COVER)],
    ['Weather', 'ranged, in rain or a thunderstorm', less(WEATHER.rain.wet)],
    ['Weather', 'ranged, in torrential rain', less(WEATHER.downpour.wet)],
    ['Weather', 'ranged, in fog or at night', less(NIGHT_CUT)],
    ['Weather', 'ranged, in snowfall', less(WEATHER.snow.haze)],
    ['Special rules', 'guns, at a target that a [Signal Corps](#signal-corps) unit watches', times(SPOTTED_BONUS)],
    ['Special rules', 'the target is in ground with 💀, and the attacker is not', '× 1.1 for one 💀, × 1.2 for two, × 1.3 for three'],
    ['Special rules', `the Flanking rule, if it is turned on: friends of the attacker beside the target, up to ${FLANK_MAX}`, `${times(1 + FLANK_BONUS)} for one, ${times(1 + FLANK_BONUS * 2)} for two, ${times(1 + FLANK_BONUS * 3)} for three`],
    ['Special rules', 'a ram, on its own turn, at a ship right beside it', times(RAM_BONUS)],
    ['Special rules', 'men who throw rocks, at Second Bull Run', times(BAYONET)],
    ['Special rules', 'a ship with extra armor in [some battles](#conditions-of-single-battles)', 'as the battle says'],
    ['Difficulty', 'Easy: hits by the computer, and hits on it', `${times(DIFFICULTY.easy.dealt)}, and ${times(DIFFICULTY.easy.taken)}`],
    ['Difficulty', 'Hard: hits by the computer', times(DIFFICULTY.hard.dealt)],
  ]);

/** Attacks as they come in a battle: `hp` is out of 100, and `more` is whatever else counts. rulebook.test.ts has the game itself do each of them. */
export const EXAMPLES: { a: UnitType; d: UnitType; far?: true; hp: number; on: Terrain; stars: number; more?: number; why: string }[] = [
  { a: 'infantry', d: 'infantry', hp: 100, on: 'road', stars: 0, why: 'With the bayonet, on a road, without cover' },
  { a: 'infantry', d: 'infantry', far: true, hp: 100, on: 'plain', stars: 1, why: 'With muskets, 2 tiles away, in open fields (1 star)' },
  { a: 'infantry', d: 'infantry', far: true, hp: 55, on: 'woods', stars: 2, why: 'The attacker has 55 health left: 60% power. The target is in woods (2 stars)' },
  { a: 'artillery', d: 'infantry', far: true, hp: 100, on: 'plain', stars: 1, why: 'In open fields (1 star)' },
  { a: 'cavalry', d: 'artillery', hp: 100, on: 'plain', stars: 0, more: 1.25, why: 'A charge (+25%), in open fields, whose star is no use against sabers' },
  { a: 'sharpshooter', d: 'artillery', far: true, hp: 100, on: 'hill', stars: 3, why: 'The guns are on a hill (3 stars)' },
  { a: 'infantry', d: 'ironclad', far: true, hp: 100, on: 'river', stars: 0, why: 'Rifles against iron' },
];
const one = (n: number) => String(Math.round(n * 100) / 100);
export const example = (e: (typeof EXAMPLES)[number]): number => openHit(e.a, e.d, 4.5, { far: e.far }) * powerOf({ scenario: {} }, e.hp) * (1 - e.stars / 10) * (e.more ?? 1);
const examples = (): string =>
  table([
    ['Attack', 'What counts', 'Calculation', 'Damage'],
    ...EXAMPLES.map((e) => {
      const [by, on] = [hitOf(e.a)!, hitOf(e.d)!];
      const { damage: base, versus } = e.far ? by.far! : by;
      const cls = versus?.[on.class] ?? 1;
      const power = powerOf({ scenario: {} }, e.hp);
      const sum = [`(${base} - ${on.armor}) × (1 - ${on.toughness} / 10)`, ...(cls === 1 ? [] : [cls]), ...(power === 1 ? [] : [power]), ...(e.stars ? [`(1 - ${e.stars} / 10)`] : []), ...(e.more ? [e.more] : [])].join(' × ');
      return [`${label(e.a)} on ${label(e.d).toLowerCase()}`, e.why, `${sum} = ${one(example(e))}`, Math.round(example(e))];
    }),
  ]);

function terrain(): string {
  const kinds = Object.keys(TERRAIN) as Terrain[];
  const costs = (t: UnitType) => kinds.map((k) => (isFinite(TERRAIN[k].cost[t]) ? String(TERRAIN[k].cost[t]) : '–'));
  // units that move alike share a column
  const groups = new Map<string, UnitType[]>();
  for (const t of TYPES) groups.set(costs(t).join(), [...(groups.get(costs(t).join()) ?? []), t]);
  const columns = [...groups.values()];
  return table([['Terrain', 'Cover', 'Nerve', ...columns.map((c) => c.map((t) => SHORT[t]).join(', '))], ...kinds.map((k, i) => [TERRAIN[k].label, TERRAIN[k].trap ? `-${'💀'.repeat(TERRAIN[k].trap)}` : ('★'.repeat(TERRAIN[k].defense) || '–') + (TERRAIN[k].shots ? ' shots' : ''), TERRAIN[k].steadies ? `+${TERRAIN[k].steadies}` : '–', ...columns.map((c) => costs(c[0])[i])])]);
}

function commanders(): string {
  const people = new Map(everyone().map((p) => [p.character.id, p.character]));
  return table([
    ['Commander', 'Side', 'Known for', 'Their units', 'Stand firm'],
    ...Object.entries(BONUSES).map(([id, b]) => [people.get(id)?.name ?? id, people.get(id)?.side === 'union' ? 'Union' : 'Confederate', b.name, BONUS_EFFECT[b.kind], b.firm ? 'yes' : '–']),
  ]);
}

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

const difficulty = (): string => table([['Level', "The computer's hits", "The player's hits"], ...DIFFICULTIES.map((d) => [difficultyName(d), pct(DIFFICULTY[d].dealt), pct(DIFFICULTY[d].taken)])]);

const NAME: Record<Side, string> = { union: 'Union', confederate: 'Confederates' };

/** How else a battle can be won than by breaking the enemy, and what is peculiar to it. */
function goals(b: Scenario): string {
  const out: string[] = [];
  for (const side of ['union', 'confederate'] as const) {
    const takes = b.objectives.filter((o) => o.capturedBy === side && o.owner !== side).map((o) => `${o.name}${o.whole ? ` (${o.whole} points)` : ''}`);
    if (takes.length) out.push(`${NAME[side]}: ${b.needsAll?.includes(side) ? `hold ${takes.join(' and ')}` : `take ${takes.join(' or ')}`}`);
  }
  if (b.exit) out.push(`${NAME[b.exit.side]}: get ${b.exit.need} ${b.exit.units ? `of ${b.exit.units.length} ` : ''}units off the map (${b.exit.what})`);
  if (b.protect) out.push(`${NAME[b.protect.side]}: lose fewer than ${b.protect.lose} ${b.protect.wagons ? 'wagons' : 'civilians'}`);
  if (b.flagship) out.push(`${NAME[b.flagship.side]}: keep ${b.flagship.name}`);
  if (b.barracks) out.push(`${NAME[b.barracks.side]}: keep fewer than ${b.barracks.lose} fires burning`);
  if (b.contest) out.push(`Both: hold ${b.contest.name} at the end`);
  return out.join('; ') || 'Break the enemy army';
}

const battles = (): string =>
  table([
    ['Battle', 'First', 'Turns', 'Time runs out', 'Union breaks below', 'Confederates break below', 'Goals'],
    ...BATTLES.map((b) => [b.title, b.firstSide === 'union' ? 'U' : 'C', b.turnLimit, b.contest ? 'whoever holds it' : NAME[b.turnLimitWinner], pct(b.routThreshold.union || 0).replace(/^0%$/, 'never'), pct(b.routThreshold.confederate || 0).replace(/^0%$/, 'never'), goals(b)]),
  ]);

function conditions(): string {
  const rows: string[][] = [];
  for (const b of BATTLES) {
    const says: string[] = [];
    if (b.dark) says.push(b.dark.dusk ? `Dusk until turn ${b.dark.until}: fire from more than 1 tile away does ${pct(b.dark.cut)} less` : `${b.dark.fog ? 'Fog' : 'Dark'} until turn ${b.dark.until}: fire from more than 1 tile away does ${pct(b.dark.cut)} less`);
    if (b.nights) says.push(`Night on ${turnsInWords(b.nights)}: fire from more than 1 tile away does ${pct(NIGHT_CUT)} less`);
    if (b.storm) says.push(`Rain from turn ${b.storm.from}: fire from more than 1 tile away does ${pct(b.storm.cut)} less`);
    if (b.rocks) says.push(`${b.rocks.units.length} ${b.units.find((u) => u.id === b.rocks!.units[0])!.side === 'union' ? 'Union' : 'Confederate'} units are out of cartridges on turns ${b.rocks.from} to ${b.rocks.until} and throw rocks: they fight only what is beside them, for ${pct(1 - BAYONET)} less`);
    if (b.leaderless) {
      const { side, people, from, until } = b.leaderless;
      says.push(`Nobody commands the ${side === 'union' ? 'Union' : 'Confederates'} on ${turnsInWords(Array.from({ length: until - from + 1 }, (_, i) => from + i))}: every unit of theirs goes 1 tile less, but at least 1, and ${people.map((id) => b.characters.find((c) => c.id === id)!.name).join(' and ')} give no advantage`);
    }
    if (b.raw) says.push(`Both armies are raw: every unit without a quality of its own is −${b.raw}`);
    if (b.allDig) says.push(`From turn ${b.allDig} infantry of both sides can dig earthworks where it stands, as engineers do`);
    if (b.pits) says.push(`Rifle pits are dug on ${b.pits.length} tiles before the battle`);
    if (b.unready) says.push(`${b.unready.units.map((id) => b.units.find((u) => u.id === id)!.name).join(', ')} take no orders before turn ${b.unready.from + 1}, and cannot fire back when attacked on ${turnsInWords(Array.from({ length: b.unready.until - b.unready.from + 1 }, (_, i) => b.unready!.from + i))}`);
    if (b.errand) {
      const e = b.errand;
      const names = Object.keys(e.units).map((id) => [...b.units, ...b.reinforcements.flatMap((r) => r.units)].find((u) => u.id === id)!.name);
      const when = e.after ? `on the turn the mine goes off${e.until > e.from ? ` and the ${e.until - e.from === 1 ? 'next' : `${e.until - e.from} after it`}` : ''}` : `on ${turnsInWords(Array.from({ length: e.until - e.from + 1 }, (_, i) => e.from + i))}`;
      says.push(`${e.why}, ${names.length > 2 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)!}` : names.join(' and ')} take no other orders ${when}, and march there by themselves when the ${e.side === 'union' ? 'Union' : 'Confederate'} turn ends, until they have arrived`);
    }
    if (b.hitched) says.push(`${b.hitched.units.map((id) => b.units.find((u) => u.id === id)!.name).join(' and ')} cannot fire on ${turnsInWords(Array.from({ length: b.hitched.until - b.hitched.from + 1 }, (_, i) => b.hitched!.from + i))}`);
    if (b.cannonade) says.push(`A great cannonade on ${turnsInWords(Array.from({ length: b.cannonade.until - b.cannonade.from + 1 }, (_, i) => b.cannonade!.from + i))}: ${b.cannonade.side === 'union' ? 'Union' : 'Confederate'} artillery and horse artillery reaches 1 tile farther, and every hit stuns`);
    for (const c of b.charges ?? []) says.push(`A bayonet charge on ${turnsInWords(Array.from({ length: c.until - c.from + 1 }, (_, i) => c.from + i))}, by ${c.units.map((id) => [...b.units, ...b.reinforcements.flatMap((r) => r.units)].find((u) => u.id === id)!.name).join(' and ')}: 1 tile farther, ${pct(c.more)} more damage to the next tile, and no return fire from there`);
    if (b.barracks?.rain) says.push(`The rain on turn ${b.barracks.rain} puts out the fires in the barracks`);
    if (b.skies) says.push(`The weather is settled: ${Object.entries(b.skies).map(([turn, w]) => `${WEATHER[w].name.toLowerCase()} on turn ${turn}`).join(', ')}`);
    if (b.upstream) says.push(`Current: a step ${b.upstream} costs ships 1 more`);
    if (b.raft) says.push(`A ferry takes ${b.raft.carries} unit${b.raft.carries > 1 ? 's' : ''} over, and is back ${b.raft.every} turns later`);
    if (b.falls) says.push(`The river falls on turn ${b.falls.turn}: ${b.falls.tiles.length} tiles of it become a ford`);
    if (b.torpedoes) says.push(`The ${NAME[b.torpedoes]} laid the torpedoes`);
    if (b.powder) says.push(`The guns of the ${NAME[b.powder.side]} have powder for ${b.powder.shots} shots between them`);
    if (b.blindFire) says.push(`${b.blindFire.units.length} ships can fire over the hill, ${b.blindFire.range} tiles far, for ${pct(b.blindFire.cut)} less`);
    if (b.dryWoods) says.push('The woods are dry, and can catch fire');
    for (const side of b.needsAll ?? []) says.push(`The ${NAME[side]} ${side === 'union' ? 'has' : 'have'} to hold all their places at once`);
    if (b.naval) says.push('A battle of ships: ships count toward when a side breaks');
    if (b.noRoutWhileWaiting?.length) says.push(`${b.noRoutWhileWaiting.length > 1 ? 'Neither side can' : `The ${NAME[b.noRoutWhileWaiting[0]]} cannot`} break while reinforcements are still to come`);
    for (const side of ['union', 'confederate'] as const) if (b.noRoutBefore?.[side]) says.push(`The ${NAME[side]} cannot break before turn ${b.noRoutBefore[side]}`);
    for (const side of b.breaksAnyway ?? []) says.push(`The ${NAME[side]} can break while every objective it has to keep is at 200/200`);
    if (says.length) rows.push([b.title, says.join('. ')]);
  }
  return table([['Battle', 'What is different'], ...rows]);
}

/** By the heading each stands under in RULES.md. */
const kinds = (): string =>
  table([
    ['Weather', 'Wet powder', 'Hard to see', 'Can turn into'],
    ...WEATHERS.map((w) => [WEATHER[w].name, WEATHER[w].wet ? `-${pct(WEATHER[w].wet)}` : '', WEATHER[w].haze ? `-${pct(WEATHER[w].haze)}` : '', NEXT[w].map((n) => WEATHER[n].name.toLowerCase()).join(', ')]),
  ]);

const weather = (): string =>
  table([
    ['Battle', 'Near', ...WEATHERS.map((w) => WEATHER[w].name)],
    ...BATTLES.map((b) => {
      const odds = outlookOf(b);
      // a chance under half a percent is not none
      const say = (x: number) => (x > 0 && x < 0.005 ? '<1%' : pct(x));
      return [b.title, withClimate(b).climate!.city, ...WEATHERS.map((w) => say(odds.find((o) => o.weather === w)!.chance))];
    }),
  ]);

export const TABLES: Record<string, () => string> = { 'The brigades, guns and ships': units, 'The factors': factors, 'Damage, armor and toughness': hits, 'Damage table: melee': () => damage(false), 'Damage table: ranged': () => damage(true), 'Worked examples': examples, 'Terrain table': terrain, 'Famous commanders': commanders, 'Green and veteran units': qualities, Difficulty: difficulty, 'The battles': battles, 'Conditions of single battles': conditions, Weather: kinds, 'Weather of the battles': weather };

/** Every number in the text that is a constant in the code, in the words it has there. */
export const FACTS: string[] = [
  `Each round there is a ${pct(CHANGE)} chance for each change that the table allows`,
  `Each point of toughness takes ${pct(TOUGH)} off`,
  `up to ${pct(HIT_LUCK)} more or less`,
  `fires back with ${pct(SIMULTANEOUS_FIRE)} of the health it had before the hit`,
  `takes at least ${pct(STUN_LEAST)} of the health the target had left can stun`,
  `Mortars ignore ${PLUNGING} stars of cover`,
  `loses at least ${pct(MORALE_LEAST)} of the health it had to one attack makes a **nerve check**`,
  `Nerve 6 holds ${pct(holdChance(6))} of the time, 7 ${pct(holdChance(7))} and 8 ${pct(holdChance(8))}`,
  `never less than ${NERVE_LEAST} nor more than ${NERVE_MOST}`,
  `**Nerve**, from ${NERVE_LEAST} to ${NERVE_MOST}`,
  `1 less if the attack took at least ${pct(MORALE_HARD)} of its health`,
  `as many more as its commander's number, from ${LEAD.named} to ${LEAD_MOST}, while the commander is on the field`,
  `${LEAD.named} for a named commander, ${LEAD.known} for one with an advantage in the table below, and ${LEAD.firm} for one whose units **stand firm**`,
  '1 less while nobody commands its side',
  `have a Nerve of ${UNIT_STATS.ambulance.nerve} and check it like anyone`,
  `has more than ${ROUT_AT} health left`,
  `if it has ${ROUT_AT} health or less left, is **routed**`,
  `In the turn it was routed, only ${RIDES_DOWN.join(' and ')} can attack it`,
  'These make no nerve checks when they are hit: ships, civilians, and troops in a fort, earthworks or a sunken road',
  `${PITS_STEADY} more in rifle pits, or on a farmhouse or village tile: cover that men dug or built. Woods and hills give none`,
  'of rifle pits and the ground under them only the greater counts',
  'it passes through one of them to the free tile straight behind him',
  'nobody can capture that objective before the turn ends',
  `${REPLY_TIRES} less for each time after the first that it has already fired back this turn: a unit with Nerve 6 fires back 6 times in 10 at the second attacker, ${6 - REPLY_TIRES} times in 10 at the third and ${6 - 2 * REPLY_TIRES} times in 10 at the fourth`,
  `${REPLY_WORKS} more in a fort, earthworks or a sunken road`,
  `it stays and loses ${CORNERED} more health`,
  `if no enemy that can fight is within ${RALLY_REACH} tiles`,
  `${RALLY_REACH - 1} tiles for a veteran, and ${RALLY_REACH + 1} for a green unit`,
  `${SIDE_NERVE} less if it is attacked at its side, ${REAR_NERVE} less if it is attacked from behind, and ${FAR_REAR_NERVE} less if it is fired on from behind at a distance`,
  `**beside the unit at its side** does ${pct(SIDE_DAMAGE)} more damage`,
  `**beside the unit behind it** does ${pct(REAR_DAMAGE)} more damage, and the unit does not fire back`,
  `**Cavalry on horseback does twice as much more**: ${pct(SIDE_DAMAGE * CAVALRY_ANGLE)} at the side and ${pct(REAR_DAMAGE * CAVALRY_ANGLE)} from behind`,
  `toward the nearest enemy that can fight within ${SIGHT} tiles`,
  `meets its front does ${pct(GIVE_CUT)} less damage`,
  `takes ${pct(FRONT_CUT)} less damage from an attack by an enemy in the tile before it`,
  `does the bonus of the Facing rule once more, ${pct(SIDE_DAMAGE * 2)} at the side and ${pct(REAR_DAMAGE * 2)} from behind, and for cavalry on horseback ${pct(SIDE_DAMAGE * (CAVALRY_ANGLE + 1))} and ${pct(REAR_DAMAGE * (CAVALRY_ANGLE + 1))}`,
  `whenever it answers an attack, it does ${pct(CHARGE_SPENT)} of it`,
  `has ${HORSES_FEAR} less Nerve while an enemy that frightens horses stands beside it`,
  `each loses ${STAMPEDE} health, but is never destroyed by it`,
  'On the enemy\'s turn a unit turns once: **to face the first enemy beside it that attacks it in that turn**',
  '**Fire from 2 or more tiles away turns nobody.**',
  'Cavalry on horseback that attacks an enemy beside it, 2 tiles or more from where it began its turn, does 25% more damage on top of that',
  'Each friendly unit on one of the 4 tiles beside the place that could take it itself takes off 20 points more.',
  'A unit that is stunned, **pinned**, or not ready for an attack, does not turn: it is taken as it stands',
  `or within ${SIGHT} tiles if that is more`,
  `is hit ${pct(trapped('crater'))} harder by anyone who is not in one too, among spiked logs ${pct(trapped('spikes'))}, and in stumps and wire ${pct(trapped('wire'))}`,
  `Guns hit a target ${pct(SPOTTED_BONUS - 1)} harder if it is within ${SIGNAL_REACH} tiles of a friendly`,
  `An objective has ${CAPTURE_POINTS} capture points`,
  `with nobody on it, it gets back ${DRIFT}`,
  `within its longest range and ${EAGER} tiles more`,
  `move no further with one within ${CONTACT} tiles`,
  `+${pct(ATTACK_BONUS - 1)} damage dealt, -${pct(1 - DEFEND_BONUS)} damage taken`,
  `gives back up to ${AID_STRENGTH} health`,
  `its supplies can give back ${pct(AID_SHARE)} of the health its army has brought to the field so far`,
  `Whoever stands on the mine loses ${BLAST_DAMAGE} health, whoever is beside it ${BLAST_EDGE_DAMAGE}`,
  `enemies within ${BLAST_REACH} tiles are stunned`,
  `1 chance in ${Math.round(1 / MINE_CHANCE)} of striking a torpedo, which costs it ${MINE_DAMAGE} health`,
  `A ram hits ${RAM_BONUS} times as hard`,
  `Mortar boats fire ${MORTAR_RANGE.min} to ${MORTAR_RANGE.max} tiles`,
  `adds ${pct(FLANK_BONUS)} to the damage, up to ${pct(FLANK_BONUS * FLANK_MAX)}`,
  `Cavalry sees ${RIDERS_SEE} tiles, Signal Corps on a hill or in a fort ${SIGNAL_REACH}, any other unit ${PICKETS_SEE}`,
  `after taking ${STAR_DAMAGE} health off the enemy, by ${MAX_STARS} steps at most, and never above +${QUALITY_MOST}`,
  `From +1 it deals ${pct(VETERAN_BONUS)} more damage`,
  `From +2 it also fires back ${pct(VETERAN_REPLY)} harder`,
  `At +3 it also takes ${pct(VETERAN_COVER)} less damage`,
  `A green unit deals ${pct(GREEN_CUT)} less damage`,
  `A win is worth ${WIN_POINTS} points and a defeat ${LOSS_POINTS}`,
];
