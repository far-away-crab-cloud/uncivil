// The arena: two commanders and the same few units each on a plain field, set up by the player and fought by the computer, as often as they
// like. It is no battle of any war: it is on no list, wins no medal, and is neither saved nor kept as a replay. The side panel has a page of its
// own for it (src/ui/arenaPage.ts), and games without pictures are played by src/war/arenaWorker.ts.

import { MANNERS } from '@setting/scenario/manners';
import { BATTLES } from '@setting/scenario/index';
import { FOOT, ROSTER_ORDER, UNIT_STATS } from '@setting/units';
import { offeredBattles } from './campaigns';
import { ERAS, eraOf } from './eras';
import { kindsIn } from './kindsIn';
import { wearersOf } from './peoples';
import { type Ending, playOut } from './arenaPlay';
import { CAPTURE_POINTS, wholeOf } from '../engine/data';
import { can, canAny, kindsThat } from '../engine/kinds';
import { type Level, type Levels, TRAIT_IDS } from '../engine/manner';
import { designAs } from '../engine/ai';
import type { Replay } from '../replay';
import { fitting, NO_STRATEGY, STRATEGIES } from '../engine/strategies';
import { createGame, rand, STANDARD_RULES } from '../engine/rules';
import { otherSide, type Side, sideIn, SIDES } from '../engine/sides';
import type { Character, Design, GameState, Objective, Point, Scenario, UnitSpec, UnitType } from '../engine/types';

export const ARENA = 'arena';
export const [WIDE, HIGH] = [22, 13];
const MIDDLE = (HIGH - 1) / 2;
/** Where the line stands, counted from an army's own edge, and where its flag is. */
const [LINE, FLAG] = [4, 1];

/** What an army has to do to win, besides destroying the other, which always wins. */
export type Goal = 'destroy' | 'flag' | 'unit';
export const GOALS: Record<Goal, { name: string; help: string }> = {
  destroy: { name: 'Destroy them all', help: 'He wins only when no unit of the other army is left. With this on both sides they go straight at each other, and what the two commanders are like hardly counts.' },
  flag: { name: 'Take the flag', help: 'He wins by taking the flag behind the other army, or by destroying that army.' },
  unit: { name: 'Beat one unit', help: 'He wins by destroying one marked unit, which may move, or the whole of the other army.' },
};

/** The same from both ends. */
export const GROUNDS: Record<string, { name: string; at: (x: number, y: number) => string }> = {
  plain: { name: 'Plain', at: () => '.' },
  hills: { name: 'Hills and woods', at: (x, y) => ((x === 7 || x === WIDE - 8) && y >= 4 && y <= 8 ? 'h' : (x === 10 || x === 11) && (y < 3 || y > 9) ? 'f' : '.') },
  river: { name: 'River', at: (x, y) => (x !== 10 && x !== 11 ? '.' : y === MIDDLE ? 'B' : [1, 2, 10, 11].includes(y) ? 'F' : '~') },
};

/** Where somebody stands: how far in front of the line, and how far below the middle of the field. */
type Spot = { ahead: number; down: number };
/** Those of the first kind (`line`) or the second (`second`): number `i` of `n`, in an army with `foot` of the first kind. */
type Shape = (i: number, n: number, foot: number) => Spot;
const across = (i: number, n: number): number => i - (n - 1) / 2;
const spread: Shape = (i, n) => ({ ahead: -1, down: n === 1 ? 0 : across(i, n) * Math.min(3, (HIGH - 1) / (n - 1)) });
const abreast: Shape = (i, n) => ({ ahead: 0, down: across(i, n) });
const edge = (foot: number): number => (foot - 1) / 2 + 1;
/** One above the line, the next below it, and so on. */
const onWings: Shape = (i, _, foot) => ({ ahead: 0, down: (i % 2 ? 1 : -1) * (edge(foot) + Math.floor(i / 2)) });
/** How far this one of `n` is from the top of the line, 0 to 1. */
const along = (i: number, n: number): number => (n > 1 ? i / (n - 1) : 0.5);
const STEP = 3;
/** The tiles around a square of four by four, and those inside. */
const RING = Array.from({ length: 16 }, (_, k): Spot => ({ ahead: 1 - Math.floor(k / 4), down: (k % 4) - 1.5 })).filter((p) => p.ahead === 1 || p.ahead === -2 || Math.abs(p.down) > 1);
const INSIDE: Spot[] = [{ ahead: 0, down: -0.5 }, { ahead: 0, down: 0.5 }, { ahead: -1, down: -0.5 }, { ahead: -1, down: 0.5 }];

/**
 * How an army can be drawn up. What is said of them is from Vegetius, De re militari 3 (Clarke's translation: The Disposition of the Cavalry,
 * Reserves, Maneuvers in Action, Various Formations for Battle), who counts seven orders of battle, and from Asclepiodotus, Tactics 7, 10 and 11
 * (the Loeb translation). Vegetius's fifth needs light troops for a screen, his sixth is his second with the rest in a file, and his seventh leans on a river or a
 * town: those three are left out. All of it on a few units is the game's own doing: both write of men, and of thousands of them.
 */
export const FORMATIONS: Record<string, { name: string; help: string; line: Shape; second: Shape }> = {
  balanced: { name: 'Balanced', help: 'The first kind in line, and the second spread out behind it, ready to go to either wing or the middle.', line: abreast, second: spread },
  wings: { name: 'Cavalry on both wings', help: 'A straight line with the second kind at both ends. The usual order: Vegetius posts the cavalry on the wings, to cover the flanks of the infantry and get around those of the enemy.', line: abreast, second: onWings },
  left: { name: 'Cavalry on the left', help: 'All of the second kind at the upper end of the line, to win there before the rest is lost.', line: abreast, second: (i, _, foot) => ({ ahead: 0, down: -edge(foot) - i }) },
  right: { name: 'Cavalry on the right', help: 'All of the second kind at the lower end of the line, to win there before the rest is lost.', line: abreast, second: (i, _, foot) => ({ ahead: 0, down: edge(foot) + i }) },
  oblique: { name: 'Oblique, right first', help: 'The right wing goes ahead with the cavalry, and the left is held back. The second of the seven orders of Vegetius, and the best in his opinion, also for a smaller army.', line: (i, n) => ({ ahead: Math.round(along(i, n) * STEP), down: across(i, n) }), second: (i, _, foot) => ({ ahead: STEP, down: edge(foot) + i }) },
  obliqueLeft: { name: 'Oblique, left first', help: 'The left wing goes ahead with the cavalry, and the right is held back, as with the Thebans at Leuctra. The third order of Vegetius, who likes it less than the one with the right first.', line: (i, n) => ({ ahead: Math.round((1 - along(i, n)) * STEP), down: across(i, n) }), second: (i, _, foot) => ({ ahead: STEP, down: -edge(foot) - i }) },
  crescent: { name: 'Both wings forward', help: 'A crescent, open to the enemy. Both wings strike at once, as in the fourth order of Vegetius. He calls it dangerous: the middle is left bare.', line: (i, n) => ({ ahead: Math.round(Math.abs(along(i, n) - 0.5) * 2 * STEP), down: across(i, n) }), second: (i, n, foot) => ({ ...onWings(i, n, foot), ahead: STEP }) },
  wedge: { name: 'Wedge', help: 'A point that is to break through the enemy line. Soldiers called it the pig\'s head, according to Vegetius. The Macedonians rode in wedges, which Asclepiodotus says came from the Scythians and Thracians.', line: (i, n) => ({ ahead: Math.round((1 - Math.abs(along(i, n) - 0.5) * 2) * STEP), down: across(i, n) }), second: spread },
  reserve: { name: 'Line and reserve', help: 'Half of the first kind in front and half behind, with the second kind on the wings. Vegetius would rather have a short line with reserves than a long one without.', line: (i, n) => (i < Math.ceil(n / 2) ? abreast(i, Math.ceil(n / 2), n) : { ahead: -2, down: across(i - Math.ceil(n / 2), Math.floor(n / 2)) }), second: (i, n, foot) => onWings(i, n, Math.ceil(foot / 2)) },
  deep: { name: 'Deep column', help: 'Three abreast and as deep as there are units. Asclepiodotus sets a phalanx with more depth than front against one with more front than depth.', line: (i) => ({ ahead: 1 - Math.floor(i / 3), down: (i % 3) - 1 }), second: (i, n) => onWings(i, n, 3) },
  square: { name: 'Square', help: 'A front on every side, with the second kind inside. Asclepiodotus has it for an army on the march that may be attacked from anywhere.', line: (i, n) => RING[Math.floor((i * RING.length) / Math.max(n, RING.length) * (n < RING.length ? RING.length / n : 1)) % RING.length], second: (i) => INSIDE[i % INSIDE.length] },
};

export interface Group {
  kind: UnitType;
  n: number;
}
export interface Army {
  chief: string;
  /** What the player made of the commander, for the arena only. Missing: as the game has them. */
  levels?: Levels;
  goal: Goal;
  /** How much he has to take off the flag he wants, and how much health the unit has that he wants to beat. */
  points: number;
  health: number;
  /** The strategy he is to begin with. Missing: whichever he picks. */
  opening?: string;
  /** And whether he keeps to it, whoever picked it. */
  only?: boolean;
  /** He goes through every strategy that can be done here, one after the other: as many games with each as the setup has (`seriesOf`). */
  all?: boolean;
  /** And not by name, but in an order that the luck of the run decides. */
  mixed?: boolean;
  /** One of FORMATIONS. */
  formation: string;
  groups: Group[];
  /** Whose army it is (`peoples`): its kinds of unit were put in, and those it really had look like its own. Missing: the arena's own era. */
  people?: string;
  /** Units that the player put somewhere else, by their name in `lineUp`, as seen from the left end. */
  places: Record<string, Point>;
  /** Where its flag was put, seen the same way. */
  flag?: Point;
}
export interface Setup {
  armies: [Army, Army];
  /** The second army has the units of the first, in the same places, and its flag too. */
  mirror: boolean;
  /** Without `mirror`: each line of the second army fights as the same line of the first, and only looks like what it is. */
  same?: boolean;
  ground: string;
  /** Who moves first: each in turn, or always the first army or the second. */
  first: 'turns' | 0 | 1;
  /** They change ends after every game. */
  swap: boolean;
  turns: number;
  /** An army breaks when less than a fifth of it is left, as in any battle. If not, it fights to the last unit. */
  breaks: boolean;
  /** 0: other luck each time. Any other number: the same run again, blow for blow. */
  seed: number;
  games: number;
  speed: 'watch' | 'fast' | 'hidden';
  /** What the order of the strategies is mixed by, for a run that has begun (`newRun`). */
  order?: number;
}

export const MOST_OF_A_KIND = 12;
/** What a flag can have for capture points, and a marked unit for health. */
export const POINTS = [50, 100, 150, 200, 300, 400, 600];
export const HEALTHS = [25, 50, 75, 100];
/** How many kinds of unit an army can have. */
export const GROUPS = 3;

export interface Chief {
  id: string;
  name: string;
}
/** Three who never lived, to measure the others by. Strong is a guess at what does best in the arena, not the highest level of everything. */
export const PLAIN_CHIEFS: Record<string, { name: string; levels: Levels }> = {
  weak: { name: 'Weak', levels: { sees: 1, timing: 1, courage: 1, tenacity: 1, odds: 1, patience: 1, losses: 1, reserve: 1, confidence: 5 } },
  medium: { name: 'Medium', levels: { sees: 3, timing: 3, courage: 3, tenacity: 3, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 1 } },
  strong: { name: 'Strong', levels: { sees: 5, timing: 5, courage: 5, tenacity: 5, odds: 3, patience: 3, losses: 4, reserve: 2, confidence: 1 } },
};
/** What the game has for this commander. */
export const ratedAs = (id: string): Levels => PLAIN_CHIEFS[id]?.levels ?? MANNERS[id];
/** And what he has in this army. */
export const levelsOf = (army: Army): Levels => army.levels ?? ratedAs(army.chief);
/** One trait a level up or down, for the arena only. */
export function withLevel(army: Army, trait: keyof Levels, by: 1 | -1): Army {
  const levels = { ...levelsOf(army) };
  levels[trait] = Math.max(1, Math.min(5, levels[trait] + by)) as Level;
  const real = ratedAs(army.chief);
  return { ...army, levels: TRAIT_IDS.every((t) => levels[t] === real[t]) ? undefined : levels };
}

let chiefs: Chief[] | null = null;
/** The three plain ones, and then everybody who has traits, by name, in the order of the wars. */
export function arenaChiefs(): Chief[] {
  if (chiefs) return chiefs;
  const named = new Map(BATTLES.flatMap((b) => b.characters).map((c) => [c.id, c.name]));
  return (chiefs = [...Object.entries(PLAIN_CHIEFS).map(([id, { name }]) => ({ id, name })), ...Object.keys(MANNERS).map((id) => ({ id, name: named.get(id) ?? id }))]);
}
const nameOfChief = (id: string): string => arenaChiefs().find((c) => c.id === id)?.name ?? id;

/** A name as a list by name has it, what he is known by first: "Grant, Ulysses S.". One that has no such part stays as it is. */
export function listedAs(name: string): string {
  const short = name.replace(/^The .* of /, '');
  if (short !== name) return `${short}, ${name.slice(0, -short.length - 1)}`;
  if (/ (?:of|the) /.test(name) || name.endsWith(' Bey')) return name;
  const [, first, last] = /^(.*?) ((?:Van )?\S+)$/.exec(name) ?? [];
  return last ? `${last}, ${first}` : name;
}

/** The commanders to pick from: by name, the plain ones first, or by how much they have of a trait, the most first. */
export function chiefsBy(trait?: keyof Levels): { id: string; name: string; tag?: string }[] {
  const plain = (id: string) => (id in PLAIN_CHIEFS ? 0 : 1);
  const all = arenaChiefs().map(({ id, name }) => ({ id, name: listedAs(name), level: trait && ratedAs(id)[trait] }));
  return all
    .sort((a, b) => (trait ? b.level! - a.level! : plain(a.id) - plain(b.id)) || (plain(a.id) + plain(b.id) ? a.name.localeCompare(b.name) : 0))
    .map(({ id, name, level }) => ({ id, name, ...(level ? { tag: `${level}` } : {}) }));
}

let kinds: { era: string; types: UnitType[] }[] | null = null;
/** The kinds that can fight in the arena, with every era all that its battles have, so that one that was there in several is under each: whoever fights on land, but no heroes, no siege engines and nobody with other work to do. */
export function kindsByEra(): { era: string; types: UnitType[] }[] {
  if (kinds) return kinds;
  return (kinds = (ERAS.length ? ERAS : [{ id: null, short: '' }])
    .map(({ id, short }) => ({
      era: short,
      types: kindsIn(id).filter((k) => UNIT_STATS[k].move > 1 && !canAny(k, 'sails', 'noncombatant', 'inspires', 'batters', 'builds', 'signals', 'heals', 'supplies')),
    }))
    .filter((e) => e.types.length));
}
/** Each of them once. */
export const arenaKinds = (): UnitType[] => [...new Set(kindsByEra().flatMap((e) => e.types))];

export interface People {
  id: string;
  name: string;
  era: string;
  /** What fills the three lines of an army: what it had most of on foot, on horseback, and of those who shoot or throw. */
  kinds: [UnitType, UnitType, UnitType];
  /** Every kind it had, what it had most of first, and whose soldiers they are shown as. */
  had: Set<UnitType>;
  looks: string;
  /** The side it fought on, whose color it has. */
  side: Side;
}
let armies: People[] | null = null;
/** The armies there have been, those of each era together, from who fought in its battles. */
export function peoples(): People[] {
  if (armies) return armies;
  const fit = new Set(arenaKinds());
  const all = new Map<string, { name: string; era: string; looks: string; side: Side; n: Map<UnitType, number> }>();
  for (const { id: era, short } of ERAS.length ? ERAS : [{ id: null, short: '' }])
    for (const b of offeredBattles().filter((o) => eraOf(o.id) === era))
      for (const side of [b.firstSide, otherSide(b.firstSide)]) {
        const { name, people } = sideIn(b, side);
        const id = `${era ?? ''}/${name}`;
        const one = all.get(id) ?? { name, era: short, looks: people ?? side, side, n: new Map<UnitType, number>() };
        for (const u of [...b.units, ...b.reinforcements.flatMap((r) => r.units)]) if (u.side === side && fit.has(u.type)) one.n.set(u.type, (one.n.get(u.type) ?? 0) + 1);
        all.set(id, one);
      }
  return (armies = [...all].flatMap(([id, { n, ...one }]) => {
    const most = [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k]) => k);
    const mounted = (k: UnitType) => canAny(k, 'rides', 'horses');
    const foot = most.find((k) => !mounted(k) && !UNIT_STATS[k].guns && !can(k, 'frightensHorses'));
    if (!foot) return [];
    const others = most.filter((k) => k !== foot);
    const rider = others.find((k) => canAny(k, 'rides')) ?? others.find((k) => !UNIT_STATS[k].guns) ?? foot;
    const far = others.filter((k) => k !== rider && !canAny(k, 'rides') && UNIT_STATS[k].maxRange > 1)[0] ?? others.find((k) => k !== rider) ?? foot;
    return [{ id, ...one, kinds: [foot, rider, far] as People['kinds'], had: new Set(most) }];
  }));
}
/** This army with the units of another people in its lines, as many of each as before. */
export const asPeople = (army: Army, id: string): Army => {
  const one = peoples().find((p) => p.id === id);
  return one ? { ...army, people: id, groups: army.groups.map((g, k) => ({ ...g, kind: one.kinds[k] })), places: {} } : army;
};
/** Whose army it is, and whether the player has changed its kinds since. Without one, the army of the first era that has these kinds, if there is one. */
export function peopleIn(army: Army): { name: string; mixed: boolean } {
  const same = (p: People) => p.kinds.every((k, i) => army.groups[i].kind === k || !army.groups[i].n);
  const one = peoples().find((p) => p.id === army.people) ?? peoples().find((p) => p.era === peoples()[0].era && same(p));
  return one ? { name: one.name, mixed: !same(one) } : { name: 'Mixed', mixed: false };
}

/** Whose soldiers a kind is shown as, for one that is not of the era the arena is in: those of its commander, if he fought with them, or else one people's for each side. */
function wears(kind: UnitType, i: 0 | 1, chief: string, army: string | undefined, mirror: boolean): { people?: string } {
  const own = peoples().find((p) => p.id === army);
  // (mirrored, the second army has the same units in the looks of somebody they fought, or of its own side, or nobody could tell one from the other)
  const other = mirror && i === 1 && own && peoples().find((p) => p.era === own.era && p.looks !== own.looks && p.had.has(kind));
  if (own?.had.has(kind) && (other || !mirror || i === 0)) return { people: (other || own).looks };
  if (kindsByEra()[0].types.includes(kind)) return {};
  let who = WEARERS.get(kind);
  if (!who) WEARERS.set(kind, (who = wearersOf(BATTLES, kind)));
  const his = BATTLES.flatMap((b) => Object.entries(b.chief ?? {})).find(([, c]) => c === chief)?.[0];
  const one = who.find((w) => w.side === his) ?? who[i] ?? who[0];
  return one ? { people: one.people ?? one.side } : {};
}

/** Who wore what in all the battles there are: looked up once for each kind, as every game of a tournament asks again. */
const WEARERS = new Map<UnitType, ReturnType<typeof wearersOf>>();

/** The kind on foot that shoots farthest in the arena's own era, and of two the one that more battles have. */
function shooter(): UnitType {
  const there = (k: UnitType) => BATTLES.filter((b) => b.units.some((u) => u.type === k)).length;
  const able = kindsByEra()[0].types.filter((k) => !canAny(k, 'rides', 'horses') && UNIT_STATS[k].maxRange > 1);
  return able.sort((a, b) => UNIT_STATS[b].maxRange - UNIT_STATS[a].maxRange || there(b) - there(a))[0] ?? FOOT;
}

/** Five on foot and three on horseback a side, a flag behind each army, and no breaking. */
export function usualSetup(): Setup {
  const rider = kindsThat('rides').find((k) => ROSTER_ORDER.includes(k)) ?? FOOT;
  const led = BATTLES.find((b) => b.chief && Object.values(b.chief).length === 2 && Object.values(b.chief).every((c) => c && MANNERS[c]));
  const two = Object.values(led?.chief ?? {}).filter((c) => c !== undefined).concat(Object.keys(MANNERS)); // (by themselves: that battle is of another era than the one the game is in)
  const army = (i: number): Army => asPeople({ chief: two[i], goal: 'flag', points: CAPTURE_POINTS, health: 100, formation: 'balanced', groups: [{ kind: FOOT, n: 5 }, { kind: rider, n: 3 }, { kind: shooter(), n: 0 }], places: {} }, peoples()[0].id);
  return { armies: [army(0), army(1)], mirror: true, ground: 'plain', first: 'turns', swap: true, turns: 30, breaks: false, seed: 0, games: 10, speed: 'watch' };
}

/** The one of these that it is, or undefined. */
const among = <T>(all: readonly T[], it: unknown): T | undefined => all.find((x) => x === it);
const whole = (n: unknown, least: number, most: number): number | undefined => (typeof n === 'number' && Number.isInteger(n) && n >= least && n <= most ? n : undefined);
const isSpot = (p: unknown): p is Point => !!p && typeof p === 'object' && whole((p as Point).x, 0, WIDE / 2 - 1) !== undefined && whole((p as Point).y, 0, HIGH - 1) !== undefined;

/** An army as it was kept, or null where it has something that the game does not know. */
function readArmy(a: Partial<Army> | null | undefined): Army | null {
  if (!a || typeof a !== 'object' || !Array.isArray(a.groups) || a.groups.length !== GROUPS) return null;
  const chief = arenaChiefs().find((c) => c.id === a.chief)?.id;
  const goal = among(Object.keys(GOALS) as Goal[], a.goal);
  const [points, health, formation] = [among(POINTS, a.points), among(HEALTHS, a.health), among(Object.keys(FORMATIONS), a.formation)];
  const groups = a.groups.flatMap((g): Group[] => {
    const [kind, n] = [among(arenaKinds(), g?.kind), whole(g?.n, 0, MOST_OF_A_KIND)];
    return kind && n !== undefined ? [{ kind, n }] : [];
  });
  const opening = a.opening === NO_STRATEGY ? NO_STRATEGY : STRATEGIES.find((s) => s.id === a.opening)?.id;
  const levels = a.levels && TRAIT_IDS.map((t) => [t, whole(a.levels![t], 1, 5)] as const);
  if (!chief || !goal || !points || !health || !formation || groups.length !== GROUPS || (a.opening !== undefined && !opening) || levels?.some(([, n]) => !n)) return null;
  const places = Object.fromEntries(groups.flatMap(({ n }, k) => Array.from({ length: n }, (_, i) => `${k}-${i}`)).flatMap((id) => { const p = a.places?.[id]; return isSpot(p) ? [[id, { x: p.x, y: p.y }]] : []; }));
  return {
    chief, goal, points, health, formation, groups, places,
    ...(levels && { levels: Object.fromEntries(levels) as Levels }),
    ...(peoples().some((p) => p.id === a.people) && { people: a.people }),
    ...(opening && { opening }),
    ...(a.only === true && { only: true }),
    ...(a.all === true && { all: true }),
    ...(a.all === true && a.mixed === true && { mixed: true }),
    ...(isSpot(a.flag) && { flag: { x: a.flag.x, y: a.flag.y } }),
  };
}

/**
 * What was kept from another time, or came with a link from who knows where: only what the game knows is taken from it, and the usual is put for
 * whatever else there is or is missing. An army that does not make sense makes all of it the usual.
 */
export function readSetup(kept: unknown): Setup {
  const usual = usualSetup();
  const was = kept as Partial<Setup> | null;
  if (!was || typeof was !== 'object' || !Array.isArray(was.armies) || was.armies.length !== 2) return usual;
  const [one, two] = was.armies.map(readArmy);
  if (!one || !two) return usual;
  const yes = (b: unknown, other: boolean) => (typeof b === 'boolean' ? b : other);
  return {
    armies: [one, two],
    mirror: yes(was.mirror, usual.mirror),
    ...(was.same === true && { same: true }),
    ground: among(Object.keys(GROUNDS), was.ground) ?? usual.ground,
    first: among(['turns', 0, 1] as const, was.first) ?? usual.first,
    swap: yes(was.swap, usual.swap),
    turns: whole(was.turns, 1, 60) ?? usual.turns,
    breaks: yes(was.breaks, usual.breaks),
    seed: whole(was.seed, 0, Number.MAX_SAFE_INTEGER) ?? usual.seed,
    games: whole(was.games, 1, 1000) ?? usual.games,
    speed: among(['watch', 'fast', 'hidden'] as const, was.speed) ?? usual.speed,
  };
}

export const unitsOf = (setup: Setup, i: 0 | 1): Army => (setup.mirror ? { ...setup.armies[i], people: setup.armies[0].people, groups: setup.armies[0].groups, formation: setup.armies[0].formation, places: setup.armies[0].places, flag: setup.armies[0].flag } : setup.armies[i]);

export interface Placed extends Point {
  id: string;
  kind: UnitType;
  /** What it looks like, where that is another kind (`Setup.same`). */
  dress?: UnitType;
  /** The one that the enemy has to beat. */
  marked?: true;
}
/** An army at the left end: the first kind and the second as its formation has them, the third behind those, and a marked unit in the rear. */
export function lineUp(setup: Setup, i: 0 | 1): Placed[] {
  const army = unitsOf(setup, i);
  const marks = setup.armies[i === 0 ? 1 : 0].goal === 'unit';
  const fights = (k: number) => (i === 1 && setup.same && !setup.mirror ? (setup.armies[0].groups[k] ?? setup.armies[0].groups[0]).kind : army.groups[k].kind);
  const out: Placed[] = [];
  const taken = new Set<string>();
  const open = (p: Point) => p.x >= 0 && p.x < WIDE / 2 && p.y >= 0 && p.y < HIGH && GROUNDS[setup.ground].at(p.x, p.y) !== '~' && !taken.has(`${p.x},${p.y}`);
  const put = (u: Placed) => {
    // where there is no room, the nearest tile that has some, and behind rather than in front
    if (!open(u)) {
      const free = Array.from({ length: (WIDE / 2) * HIGH }, (_, n) => ({ x: n % (WIDE / 2), y: Math.floor(n / (WIDE / 2)) })).filter(open);
      const far = (p: Point) => Math.abs(p.x - u.x) + Math.abs(p.y - u.y) + (p.x > u.x ? 0.5 : 0);
      const near = free.sort((a, b) => far(a) - far(b))[0];
      if (near) Object.assign(u, near);
    }
    taken.add(`${u.x},${u.y}`);
    out.push(u);
  };
  const units = army.groups.flatMap((g, k) => Array.from({ length: g.n }, (_, n) => ({ id: `${k}-${n}`, kind: fights(k), dress: g.kind, k, n, of: g.n })));
  const marked = marks ? units.find((u) => u.k === units[0].k && u.n === Math.floor(u.of / 2))?.id : undefined;
  // those the player has placed come first: the others make room for them
  const own = (id: string) => army.places[id];
  for (const u of [...units].sort((a, b) => Number(!!own(b.id)) - Number(!!own(a.id)))) {
    const shape = FORMATIONS[army.formation];
    const spot = u.k === 2 ? { ...spread(u.n, u.of, 0), ahead: -2 } : (u.k ? shape.second : shape.line)(u.n, u.of, army.groups[0].n);
    const at = own(u.id) ?? (u.id === marked ? { x: LINE - 2, y: MIDDLE } : { x: LINE + spot.ahead, y: Math.floor(MIDDLE + spot.down) });
    put({ id: u.id, kind: u.kind, ...(u.dress !== u.kind && { dress: u.dress }), x: at.x, y: at.y, ...(u.id === marked ? { marked: true as const } : {}) });
  }
  return out.sort((a, b) => (a.id < b.id ? -1 : 1));
}

/** What is put somewhere else before the first game: a unit, by its name in `lineUp`, or the flag. */
export const THE_FLAG = 'flag';
/** Put it on another tile of its own half, as it stands on the map before the first game. Nothing if it cannot stand there. */
export function place(setup: Setup, i: 0 | 1, what: string, to: Point): Setup | null {
  const at = { x: i === 0 ? to.x : WIDE - 1 - to.x, y: to.y };
  if (at.x < 0 || at.x >= WIDE / 2 || at.y < 0 || at.y >= HIGH || GROUNDS[setup.ground].at(at.x, at.y) === '~') return null;
  if (what !== THE_FLAG && lineUp(setup, i).some((u) => u.id !== what && u.x === at.x && u.y === at.y)) return null;
  const whose = setup.mirror ? 0 : i;
  const moved = (a: Army): Army => (what === THE_FLAG ? { ...a, flag: at } : { ...a, places: { ...a.places, [what]: at } });
  return { ...setup, armies: setup.armies.map((a, n) => (n === whose ? moved(a) : a)) as [Army, Army] };
}
/** Everything back where it is put by itself. */
export const tidy = (setup: Setup): Setup => ({ ...setup, armies: setup.armies.map((a) => ({ ...a, places: {}, flag: undefined })) as [Army, Army] });
export const isMoved = (setup: Setup): boolean => setup.armies.some((a) => !!a.flag || Object.keys(a.places).length > 0);

/** Which end the first army has in this game of a run, and who moves first. */
export function turnsIn(setup: Setup, which: number): { left: 0 | 1; first: 0 | 1 } {
  const game = roundOf(setup, which);
  const left = setup.swap ? game % 2 : 0;
  const rest = setup.swap ? Math.floor(game / 2) : game;
  return { left: left as 0 | 1, first: setup.first === 'turns' ? ((rest % 2) as 0 | 1) : setup.first };
}

/** What a commander who can't switch and was told nothing keeps to in every game of a setup: what he would begin the first one with. Otherwise he would pick anew in each. */
const KEPT = new WeakMap<Setup, (string | undefined)[]>();
function keptTo(setup: Setup): (string | undefined)[] {
  let kept = KEPT.get(setup);
  if (!kept) {
    const his = setup.armies.some((a) => a.only && !a.opening && !a.all) ? openingsOf(setup) : [];
    KEPT.set(setup, (kept = setup.armies.map((a, i) => a.opening ?? (a.only ? his[i]?.id : undefined))));
  }
  return kept;
}

/** In a series, a commander who is left to himself. */
export const OWN_CHOICE = '';
type Series = (string[] | null)[];
const SERIES = new Map<string, Series>();
/** The list in an order that this number decides. */
function mixed<T>(list: T[], by: number): T[] {
  const [out, luck] = [[...list], { rngState: by } as GameState];
  for (let i = out.length - 1; i > 0; i--) {
    const k = Math.floor(rand(luck) * (i + 1));
    [out[i], out[k]] = [out[k], out[i]];
  }
  return out;
}
/** What each commander goes through who is to try all strategies, and null for one who is not: his own choice, none at all, and then by name those that can be begun as the armies stand. */
export function seriesOf(setup: Setup): Series {
  if (!setup.armies.some((a) => a.all)) return [null, null];
  const { armies, mirror, same, ground, first, swap, turns, breaks, order } = setup;
  const key = JSON.stringify([SIDES, armies, mirror, same, ground, first, swap, turns, breaks, order]);
  let series = SERIES.get(key);
  if (!series) {
    const alone = { ...setup, armies: armies.map((a) => ({ ...a, all: undefined, mixed: undefined })) as [Army, Army] };
    series = ([0, 1] as const).map((i) => {
      if (!armies[i].all) return null;
      const free = { ...alone, armies: alone.armies.map((a, n) => (n === i ? { ...a, opening: undefined, only: undefined } : a)) as [Army, Army] };
      const { plan } = choiceIn(createGame(arenaBattle(free, 0), luckOf(1, 0)), i);
      const list = [...new Map([...strategiesFor(plan), ...defencesFor(setup, i)].map((s) => [s.id, s])).values()];
      const can = list.filter(({ id }) => {
        const told = { ...alone, armies: alone.armies.map((a, n) => (n === i ? { ...a, opening: id, only: true } : a)) as [Army, Army] };
        const his = designAs(createGame(arenaBattle(told, 0), luckOf(1, 0)), SIDES[i])?.strategy;
        return his?.id === id && !his.idle;
      });
      const names = [OWN_CHOICE, NO_STRATEGY, ...can.sort((a, b) => a.name.localeCompare(b.name)).map((s) => s.id)];
      return armies[i].mixed && order !== undefined ? mixed(names, order + i) : names;
    });
    if (SERIES.size > 20) SERIES.clear();
    SERIES.set(key, series);
  }
  return series;
}
/** How many games there are in all: as many as the setup has, with each strategy of whoever goes through all of them, and if both do, each against each. */
export const gamesOf = (setup: Setup): number => seriesOf(setup).reduce((n, s) => n * (s?.length ?? 1), setup.games);
/** Which one it is of the games with the same strategies. They have the same luck, ends and first moves with every strategy. */
export const roundOf = (setup: Setup, game: number): number => (setup.armies.some((a) => a.all) ? game % setup.games : game);
/** What each commander who goes through all strategies has in this game, and undefined for one who does not. */
export function triesIn(setup: Setup, game: number, [one, two] = seriesOf(setup)): (string | undefined)[] {
  const part = Math.floor(game / setup.games);
  const many = two?.length ?? 1;
  return [one?.[Math.floor(part / many) % one.length], two?.[part % many]];
}

const nth = (n: number): string => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`;
/** Which one of its kind in its army it is, line by line. */
const nthOf = (up: readonly Placed[], u: Placed): number => {
  const at = ({ id }: { id: string }) => id.split('-').reduce((n, d) => n * 100 + Number(d), 0);
  return up.filter((o) => (o.dress ?? o.kind) === (u.dress ?? u.kind) && at(o) <= at(u)).length;
};

/** The battle of this game. The first army is always the first side, so that it keeps its color and its flag. */
export function arenaBattle(setup: Setup, game: number, told?: (string | undefined)[]): Scenario {
  const tries = triesIn(setup, game);
  const openings = told ?? keptTo(setup).map((o, i) => (setup.armies[i].all ? tries[i] || undefined : o));
  const { left, first } = turnsIn(setup, game);
  const atLeft = (i: number) => i === left;
  const x = (i: number, from: number) => (atLeft(i) ? from : WIDE - 1 - from);
  const two = [0, 1] as const;
  const names = two.map((i) => nameOfChief(setup.armies[i].chief));
  if (names[0] === names[1]) names[1] += ' II';
  const blank = () => Object.fromEntries(SIDES.map((s) => [s, []])) as unknown as Scenario['briefing'];
  const ups = two.map((i) => lineUp(setup, i));
  const units = two.flatMap((i) => ups[i].map((u): UnitSpec => ({ id: `${i}-${u.id}`, side: SIDES[i], type: u.kind, ...(u.dress && { dress: u.dress }), ...wears(u.dress ?? u.kind, i, setup.armies[i].chief, unitsOf(setup, i).people, setup.mirror), x: x(i, u.x), y: u.y, hp: u.marked ? setup.armies[i === 0 ? 1 : 0].health : 100, name: `${names[i]}'s ${nth(nthOf(ups[i], u))} ${UNIT_STATS[u.dress ?? u.kind].label}`, leader: '', ...(u.marked ? { order: { kind: 'hold', radius: 1 } } : {}) })));
  const objectives = two.flatMap((i): Objective[] => {
    const { goal, points } = setup.armies[i === 0 ? 1 : 0];
    const of = { owner: SIDES[i], capturedBy: otherSide(SIDES[i]) };
    const marked = ups[i].find((u) => u.marked);
    const flag = unitsOf(setup, i).flag ?? { x: FLAG, y: MIDDLE };
    if (goal === 'flag') return [{ id: `flag-${i}`, name: `${names[i]}'s flag`, x: x(i, flag.x), y: flag.y, whole: points, ...of } as Objective];
    return goal === 'unit' && marked ? [{ id: `unit-${i}`, name: `${names[i]}'s marked unit`, unit: `${i}-${marked.id}`, x: x(i, marked.x), y: marked.y, ...of } as Objective] : [];
  });
  return {
    id: ARENA, title: 'The arena', date: BATTLES[0].date, blurb: '', width: WIDE, height: HIGH,
    map: Array.from({ length: HIGH }, (_, y) => Array.from({ length: WIDE }, (_, c) => GROUNDS[setup.ground].at(c, y)).join('')),
    labels: [], units, reinforcements: [], objectives, firstSide: SIDES[first], turnLimit: setup.turns, turnLimitWinner: otherSide(SIDES[first]), draws: true, turnLimitText: '',
    routThreshold: Object.fromEntries(SIDES.map((s) => [s, setup.breaks ? 0.2 : 0])),
    characters: two.map((i): Character => ({ id: setup.armies[i].chief, name: nameOfChief(setup.armies[i].chief), title: '', side: SIDES[i], units: [] })),
    chief: Object.fromEntries(two.map((i) => [SIDES[i], setup.armies[i].chief])),
    opening: Object.fromEntries(two.flatMap((i) => (openings[i] ? [[SIDES[i], openings[i]]] : []))),
    oneStrategy: Object.fromEntries(two.map((i) => [SIDES[i], setup.armies[i].all ? !!tries[i] : !!setup.armies[i].only])),
    manners: Object.fromEntries(two.map((i) => [SIDES[i], levelsOf(setup.armies[i])])),
    sides: Object.fromEntries(two.map((i) => [SIDES[i], { name: names[i], they: names[i], many: false, theirs: `${names[i]}'s`, heads: names[i], brief: names[i] }])),
    events: [], briefing: blank(), outro: blank(), advanced: [...STANDARD_RULES],
    ...(objectives.length ? {} : { annihilation: { ordersEnd: 0 } }),
  } as unknown as Scenario;
}

export interface Result {
  game: number;
  /** Which army won, or null for a draw: time ran out. */
  winner: 0 | 1 | null;
  /** Who moved first. */
  first: 0 | 1;
  turns: number;
  how: string;
  /** What each army went by, and on how many turns. */
  used?: [Record<string, number>, Record<string, number>];
}
export const resultOf = (setup: Setup, game: number, { winner, turns, how, used }: Ending): Result => ({
  game,
  winner: winner === null ? null : (SIDES.indexOf(winner) as 0 | 1),
  first: turnsIn(setup, game).first,
  turns,
  how,
  used: [used[SIDES[0]] ?? {}, used[SIDES[1]] ?? {}],
});

/** What each army must not lose, and how much of it is left: its flag's points, or its marked unit's health. Null where all of it has to be beaten: how strong it still is says that already. */
export const goalsLeft = (state: GameState): ({ what: string; left: number; whole: number } | null)[] =>
  SIDES.map((side, i) => {
    const flag = state.objectives.find((o) => o.id === `flag-${i}`);
    if (flag) return { what: 'Flag', left: flag.owner === side ? flag.capturePoints : 0, whole: wholeOf(flag) };
    const marked = state.scenario.objectives.find((o) => o.id === `unit-${i}`);
    return marked ? { what: 'Marked unit', left: state.units.find((u) => u.id === marked.unit)?.hp ?? 0, whole: wholeOf(marked) } : null;
  });

/** The luck of one game of a run. */
export const luckOf = (seed: number, game: number): number => seed + game;
export const arenaGame = (setup: Setup, seed: number, game: number): GameState => createGame(arenaBattle(setup, game), luckOf(seed, roundOf(setup, game)));

/** One game from its first turn to its last, without showing it. */
export const playHidden = (setup: Setup, seed: number, game: number): Result => resultOf(setup, game, playOut(arenaBattle(setup, game), luckOf(seed, roundOf(setup, game))));

/** What both commanders begin with as the armies stand now: what they are about, and the strategy. Whoever moves second may think again once he has seen the other move. */
export const openingsOf = (setup: Setup): { plan: Design['plan'] | undefined; id: string | undefined }[] =>
  SIDES.map((side) => {
    const design = designAs(createGame(arenaBattle(setup, 0, setup.armies.map((a) => a.opening)), luckOf(1, 0)), side);
    return { plan: design?.plan, id: design?.strategy?.idle ? undefined : design?.strategy?.id };
  });
/** In the middle of a battle: this army's commander goes by what the setup has for him now, and makes his plan anew. */
export function tellAnew(state: GameState, setup: Setup, army: 0 | 1): void {
  const side = SIDES[army];
  const { opening, only } = setup.armies[army];
  state.scenario = { ...state.scenario, opening: { ...state.scenario.opening, [side]: opening }, oneStrategy: { ...state.scenario.oneStrategy, [side]: !!only } };
  if (state.designs) state.designs = { ...state.designs, [side]: undefined };
}
/** Those he could pick himself as this battle stands, and what he is about. */
export function choiceIn(state: GameState, army: 0 | 1): { plan: Design['plan'] | undefined; might: Set<string> } {
  const side = SIDES[army];
  const free = { ...state, scenario: { ...state.scenario, opening: {}, oneStrategy: {} }, designs: { ...state.designs, [side]: undefined } } as GameState;
  let plan: Design['plan'] | undefined;
  const might = fitting(() => { plan = designAs(free, side)?.plan; });
  return { plan, might };
}
/** What a strategy is for. */
export const useOf = (id: string): string => ({ take: 'attack', keep: 'defense', fight: 'both' })[STRATEGIES.find((s) => s.id === id)!.plan];
/** Those an army can be told to keep to, though it has something else to do: one that wants a place but has one of its own can defend that. */
export const defencesFor = (setup: Setup, army: 0 | 1): { id: string; name: string }[] =>
  setup.armies[army].goal !== 'destroy' && setup.armies[army === 0 ? 1 : 0].goal !== 'destroy' ? strategiesFor('keep') : [];
/** Those an army can be told to begin with that is about this. */
export const strategiesFor = (plan: Design['plan'] | undefined): { id: string; name: string }[] =>
  STRATEGIES.filter((s) => s.plan === plan || (plan === 'fight' && s.meets)).map(({ id, name }) => ({ id, name: name[0].toUpperCase() + name.slice(1) }));

/** A number of games with one setup, and how far it has come. */
export interface Run {
  setup: Setup;
  seed: number;
  results: Result[];
  /** Start battle was pressed, and it has not come to its end or been taken back. */
  going: boolean;
  /** The game on the map that was over last, as it was played. */
  last?: Replay;
  /** In which games (from 0) a commander was told something else while a battle waited: the score is then not that of one strategy. */
  retold?: number[];
}
export function newRun(setup: Setup, going = false): Run {
  const seed = setup.seed ? setup.seed * 1000 : 1 + Math.floor(Math.random() * 1e9);
  return { setup: setup.armies.some((a) => a.mixed) ? { ...setup, order: seed } : setup, seed, results: [], going };
}
/** The next game to play. */
export const nextGame = (run: Run): number => run.results.length;

export interface Score {
  games: number;
  won: [number, number];
  draws: number;
  /** Points of 1 for a win and a half for a draw, out of 100. */
  share: [number, number];
  turns: number;
  /** Of the games that somebody won: how many whoever moved first did. */
  firstWon: number;
  how: Record<string, number>;
}
export function scoreOf(results: readonly Result[]): Score {
  const n = results.length;
  const won = [0, 1].map((i) => results.filter((r) => r.winner === i).length) as [number, number];
  const draws = n - won[0] - won[1];
  const how: Record<string, number> = {};
  for (const r of results) how[r.how] = (how[r.how] ?? 0) + 1;
  return { games: n, won, draws, share: won.map((w) => (n ? (100 * (w + draws / 2)) / n : 50)) as [number, number], turns: n ? results.reduce((s, r) => s + r.turns, 0) / n : 0, firstWon: results.filter((r) => r.winner === r.first).length, how };
}

/** A strategy that somebody went by, in how many of so many games, and how many of those he won: a draw is a half. */
export type Uses = Map<string, { games: number; won: number }>;
export function addUse(uses: Uses, used: Record<string, number>, points: number): void {
  for (const id of Object.keys(used)) {
    const was = uses.get(id) ?? { games: 0, won: 0 };
    uses.set(id, { games: was.games + 1, won: was.won + points });
  }
}
/** What an army went by in these games. */
export function usesOf(results: readonly Result[], army: 0 | 1): Uses {
  const uses: Uses = new Map();
  for (const r of results) if (r.used) addUse(uses, r.used[army], r.winner === null ? 0.5 : Number(r.winner === army));
  return uses;
}
/** The same in words, the most used first, and nothing before the first game. One game can have several: he may change his mind. */
export function usesText(uses: Uses, games: number, most = 12): string {
  const list = [...uses].sort(([, a], [, b]) => b.games - a.games || b.won - a.won);
  if (!games || !list.length) return '';
  const lines = list.slice(0, most).map(([id, u]) => `${nameOfTry(id)}: ${Math.round((100 * u.games) / games)}%, won ${Math.round((100 * u.won) / u.games)}%`);
  return ['What he went by, in how many of his games, and how many of those he won:', ...lines, ...(list.length > most ? [`and ${list.length - most} more`] : [])].join('\n');
}

/** How one strategy did for a commander who goes through all of them. */
export interface Tried {
  id: string;
  name: string;
  won: number;
  lost: number;
  drawn: number;
  /** Points of 1 for a win and a half for a draw, out of 100, and null before its first game. */
  share: number | null;
}
const newTry = (id: string): Tried => ({ id, name: nameOfTry(id), won: 0, lost: 0, drawn: 0, share: null });
export const nameOfTry = (id: string): string => {
  const name = id === OWN_CHOICE ? 'own choice' : id === NO_STRATEGY ? 'no strategy' : (STRATEGIES.find((s) => s.id === id)?.name ?? id);
  return name[0].toUpperCase() + name.slice(1);
};
/** What came of a run in which somebody goes through all strategies: each list with the best first and those not yet tried last, and if both do, how each did against each, as the first army sees it. */
export interface Table {
  lists: (Tried[] | null)[];
  pairs: Map<string, Tried>;
}
export const pairOf = (one: string, two: string): string => `${one} v ${two}`;
export function tableOf(run: Run): Table {
  const series = seriesOf(run.setup);
  const rows = series.map((s) => s && new Map(s.map((id) => [id, newTry(id)])));
  const pairs = new Map<string, Tried>();
  const count = (row: Tried, winner: Result['winner'], army: number) => { row[winner === null ? 'drawn' : winner === army ? 'won' : 'lost']++; };
  for (const r of run.results) {
    const tries = triesIn(run.setup, r.game, series);
    rows.forEach((all, i) => { if (all) count(all.get(tries[i]!)!, r.winner, i); });
    if (!series[0] || !series[1]) continue;
    const key = pairOf(tries[0]!, tries[1]!);
    if (!pairs.has(key)) pairs.set(key, newTry(tries[0]!));
    count(pairs.get(key)!, r.winner, 0);
  }
  for (const row of [...pairs.values(), ...rows.flatMap((all) => [...(all?.values() ?? [])])]) {
    const n = row.won + row.lost + row.drawn;
    if (n) row.share = (100 * (row.won + row.drawn / 2)) / n;
  }
  return { lists: rows.map((all) => all && [...all.values()].sort((a, b) => (b.share ?? -1) - (a.share ?? -1))), pairs };
}
/** The same to paste into a spreadsheet: a line for each strategy, or one for each pair if both go through all. */
export function tableText(run: Run | Table, names: readonly string[]): string {
  const { lists: [one, two], pairs } = 'lists' in run ? run : tableOf(run);
  const numbers = (r?: Tried) => (r ? [r.won, r.lost, r.drawn, r.share?.toFixed(1) ?? ''] : ['', '', '', '']);
  const head = ['Won', 'Lost', 'Drawn', '%'];
  const lines = one && two
    ? [[...names, ...head], ...one.flatMap((a) => two.map((b) => [a.name, b.name, ...numbers(pairs.get(pairOf(a.id, b.id)))]))]
    : [[names[one ? 0 : 1], ...head], ...(one ?? two ?? []).map((r) => [r.name, ...numbers(r)])];
  return lines.map((l) => l.join('\t')).join('\n');
}
