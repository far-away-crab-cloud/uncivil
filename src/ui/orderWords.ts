// The words of Show commander orders (commanderOrders.ts).

import { hasFallen, holdsAll } from '../engine/rules';
import { oneOrManyIn, otherSide, sideIn } from '../engine/sides';
import { nextSpots, standingOrder } from '../engine/ai';
import { hasPart, isLed, spotOf } from '../engine/commander';
import { expects, HUNCHES } from '../engine/hunch';
import { STRATEGIES } from '../engine/strategies';
import type { Design, GameState, Point, Side, Task, Unit } from '../engine/types';
import { STRATEGY_TIPS } from './strategyTips';
import { GAME_H, MAP_Y, TILE } from './theme';

/** Those who come up and wait for the others. */
export const ASSEMBLE = 'Assemble';
/** What stands under one that has come up, and stays where it is until the army goes in. */
export const WAITING = 'Waiting';

/** Whether he has laid a trap that has not closed yet. */
const isTrap = (design: Design): boolean => !design.strategy?.go && !!STRATEGIES.find((s) => s.id === design.strategy?.id)?.trap;

/** Those who only go up to a spot, by the strategy: some of them are no bait. */
const BAIT_WORDS: Record<string, string> = { recon: 'Scout', behind: 'Go around', anvil: 'Block', help: 'Ambush', guard: 'Gather', divert: 'Threaten', converge: 'Flank', shifts: 'Rest' };

/** The strategies in which a unit is sent to a spot to stand there, not to get away. */
const HOLDS = ['narrows', 'crest', 'shifts', 'hook', 'hollow', 'wings', 'refuse', 'lightly', 'ground', 'inside', 'guard', 'heights', 'battery', 'ring'];

/** What it says on a unit. Those who are to take the main place wait until the army goes in. */
export const orderWord = (design: Design, task: Task, unit?: string): string =>
  task.as === 'keep' ? 'Hold' : task.as === 'reserve' ? 'Reserve' : task.as === 'help' ? 'Help' : task.as === 'strike' ? 'Strike' : task.as === 'bait' ? (design.strategy?.id === 'crossing' && design.strategy.go && !design.strategy.who?.includes(unit ?? '') ? 'Cross' : BAIT_WORDS[design.strategy?.id ?? ''] ?? 'Bait') : task.as === 'back' ? (HOLDS.includes(design.strategy?.id ?? '') ? 'Hold' : 'Fall back') : task.as === 'flank' ? (!design.strategy?.go ? ASSEMBLE : design.strategy.id === 'middle' ? 'Break through' : 'Flank') : task.as === 'fight' ? (design.go ? 'Attack' : ASSEMBLE) : task.place === design.main && !design.go ? ASSEMBLE : 'Take';

export type LineKind = 'goes' | 'waits' | 'next' | 'attacks' | 'guess';

/** What the key (ordersKey.ts) says of the lines. */
export const LINES_KEY: readonly { kind: LineKind; says: string }[] = [
  { kind: 'goes', says: 'Pale line: the place the order is about. The unit goes there now.' },
  { kind: 'waits', says: 'Dashed pale line: the same, but the unit waits or stays near its post.' },
  { kind: 'next', says: 'Blue line and ring: about where a unit that assembles moves next turn.' },
  { kind: 'attacks', says: 'Red arrow: the enemy that the unit attacks this turn.' },
  { kind: 'guess', says: 'Dotted violet: where he thinks an enemy goes. One dot: that it stays.' },
];

/** What can be shown of the orders on the map, besides the line about the whole army: a tick box each, under Show commander orders. */
export type OrderPart = LineKind | 'words';

export const ORDER_PARTS: readonly { part: OrderPart; name: string; help: string }[] = [
  { part: 'goes', name: 'Objective lines', help: 'A pale line from each unit to the place its order is about: an objective, a spot on the map or another unit. Only for units that go there now.' },
  { part: 'waits', name: 'Waiting lines', help: 'A dashed pale line from each unit that waits or stays near its post (Assemble, Hold and Reserve) to the place its order is about.' },
  { part: 'next', name: 'Next moves', help: 'A blue line and a ring: about where each unit that assembles moves next turn.' },
  { part: 'attacks', name: 'Attack arrows', help: 'A red arrow from each unit to the enemy it attacks this turn.' },
  { part: 'guess', name: 'Guessed enemy moves', help: 'A dotted violet arrow from each enemy unit to where the commander thinks it will go. One dot on a unit: he thinks that it stays where it is. He can be wrong, and there is nothing when he has no idea.' },
  { part: 'words', name: 'Order on each unit', help: 'The order of each unit in a word or two under it, such as Take, Hold or Flank. Key, on the page of his orders, says what each word means.' },
];

/** Whether the line from a unit to its place is dashed. */
export const waits = (word: string): boolean => [ASSEMBLE, 'Hold', 'Reserve'].includes(word);

/** What is drawn for a unit when only some parts are on: `line` is the kind of line to its place. */
export function shownOf({ word, to, target, next }: Mark, on: (part: OrderPart) => boolean): { line?: 'goes' | 'waits'; next?: Point; target?: Point; word: boolean } {
  const line = waits(word) ? 'waits' : 'goes';
  return { ...(to && on(line) ? { line } : {}), ...(next && on('next') ? { next } : {}), ...(target && on('attacks') ? { target } : {}), word: on('words') };
}

/** How many rows of these heights fit in `room` when a list is scrolled to its end: what its scrollbar has to count with, so that the last one can be seen. */
export function fitAtEnd(heights: readonly number[], room: number): number {
  let n = 0;
  let left = room;
  for (const h of [...heights].reverse()) {
    left -= h;
    if (left < 0) break;
    n++;
  }
  return Math.max(1, n);
}

/** And of the words under the units: every one there is. */
export const WORDS_KEY: readonly (readonly [word: string, says: string])[] = [
  [ASSEMBLE, 'Comes up, and waits for the others out of the enemy\'s reach.'],
  [WAITING, 'Is in place, and goes in when the commander gives the word.'],
  ['Take', 'Goes for an objective.'],
  ['Attack', 'Goes for the enemy, wherever he is.'],
  ['Strike', 'Goes for one enemy, picked by the commander.'],
  ['Flank', 'Goes around the enemy to the objective.'],
  ['Break through', 'Rides through a gap in the enemy\'s line to the objective.'],
  ['Scout', 'Goes up to the enemy to find out what he is up to.'],
  ['Go around', 'Goes far around the enemy, to attack him from behind.'],
  ['Block', 'Stands across the enemy\'s way out.'],
  ['Ambush', 'Waits on the way that the enemy\'s help will take.'],
  ['Gather', 'Goes to where the army comes together before it attacks.'],
  ['Threaten', 'Shows itself near another objective, so that the enemy sends help there.'],
  ['Cross', 'Goes over the river, and holds the ground beyond it for the others.'],
  ['Bait', 'Draws enemies away from their line.'],
  ['Fall back', 'Goes back, out of the enemy\'s reach.'],
  ['Rest', 'Leaves its place on the wall to a fresher unit.'],
  ['Hold', 'Keeps its place.'],
  ['Help', 'Goes to a place or a unit in danger.'],
  ['Reserve', 'Stays back until it is needed.'],
  ['Leave', 'Goes for the way out of the battle.'],
];

/** What a side is about that sells ground for time, or keeps away. */
const HOLDING: Record<string, string> = { delay: 'sell ground for time', being: 'play for time', spoil: 'attack before the enemy is ready' };

/** One part of the line about the army, such as "3 to flank", and the units it speaks of. */
export interface OrderGroup { says: string; who: string[] }

const NOTHING_LEFT = 'nothing left to take';

/** A strategy, by its id and its name. */
export type Named = { id: string; name: string };

/** What the army is about (`aim`, and `about` with the strategy after it), and how many do what. `foe` when the one who reads it fights against that army: a trap has no name until it closes. */
export function orderParts(state: GameState, design: Design, foe = false): { about: string; aim: string; strategy?: Named; groups: OrderGroup[] } {
  const strategy = STRATEGIES.find((s) => s.id === design.strategy?.id);
  const named = strategy && !(foe && isTrap(design)) && ['take', 'keep', 'fight'].includes(design.plan) ? { id: strategy.id, name: strategy.name } : undefined;
  const { about: aim, groups } = partsOf(state, design);
  // (an army with nothing left to take has no use for one)
  const shown = aim === NOTHING_LEFT ? undefined : named;
  return { about: `${aim}${shown ? `. Strategy: ${shown.name}` : ''}`, aim, ...(shown ? { strategy: shown } : {}), groups };
}

function partsOf(state: GameState, design: Design): { about: string; groups: OrderGroup[] } {
  const goal = state.objectives.find((o) => o.id === design.main);
  const place = goal?.name;
  const those = (as: Task['as']): string[] => Object.keys(design.tasks).filter((id) => design.tasks[id].as === as);
  /** "3 to flank", or nothing if there is nobody. */
  const group = (who: string[], does: string, always = false): OrderGroup[] => (who.length || always ? [{ says: `${who.length} ${does}`, who }] : []);
  const out = design.breaks?.who.filter((id) => design.tasks[id]?.as === 'strike') ?? [];
  const more = [...group(those('help'), 'sent to help'), ...group(out, 'to break out'), ...group(those('strike').filter((id) => !out.includes(id)), `to strike${design.plan === 'take' ? '' : ' back'}`)];
  if (design.plan === 'keep') return { about: design.strategy?.id === 'spoil' && design.strategy.go ? 'go back to the posts' : design.strategy?.go ? 'counterattack' : (HOLDING[design.strategy?.id ?? ''] ?? 'hold the ground'), groups: more };
  if (design.plan === 'leave') return { about: 'get away', groups: more };
  if (design.plan === 'siege') return { about: place ? `break in and take ${place}` : 'break in', groups: more };
  if (design.plan === 'fight') return { about: design.go ? 'attack' : design.strategy?.id === 'heights' || design.strategy?.id === 'guard' ? 'take the high ground' : 'assemble to attack', groups: more };
  if (!place) return { about: NOTHING_LEFT, groups: more };
  if (design.strategy?.id === 'stop') return { about: `hold what is taken`, groups: [...group(those('take'), 'to attack'), ...group(those('keep'), 'to hold', true), ...more] };
  if (goal && hasFallen(state, goal) && holdsAll(state) === goal.capturedBy) return { about: `hold ${place}, which wins the battle`, groups: [...group(those('keep'), 'to hold', true), ...more] };
  const bait = { recon: 'to scout', converge: 'on the way round', crossing: design.strategy?.go ? 'at the river' : 'at the other crossing' }[design.strategy?.id ?? ''] ?? 'as bait';
  return {
    about: goal?.unit ? `${design.go ? 'go for' : 'assemble to go for'} ${place}` : `${design.go ? 'take' : 'assemble for'} ${place}`,
    groups: [
      ...group(those('take'), 'to attack', true),
      ...group(those('flank'), `to ${design.strategy?.id === 'middle' ? 'ride through' : 'flank'}${design.strategy?.go ? '' : ' later'}`),
      ...group(those('bait'), bait),
      ...group(those('keep'), 'to hold'),
      ...group(those('reserve'), 'in reserve'),
      ...more,
    ],
  };
}

/** The same in one line. */
export function orderLine(state: GameState, side: Side, design: Design, foe = false): string {
  const { about, groups } = orderParts(state, design, foe);
  return `${sideIn(state.scenario, side).name} commander: ${about}${groups.length ? ` (${groups.map((g) => g.says).join(', ')})` : ''}`;
}

/** What an army that a player leads looks like it is doing, by its units alone, and how sure that is: both unset while there is nothing to tell it by. */
export interface Look { side: Side; says?: string; sure?: string }

const confidence = (sure: number): string => `confidence ${Math.round(sure * 100)}%`;
const placeOf = (state: GameState, id: string | undefined): string => state.objectives.find((o) => o.id === id)?.name ?? 'the place';

export function lookOf(state: GameState, side: Side): Look {
  const seen = state.looks?.[side];
  const says = HUNCHES[seen?.id ?? '']?.says;
  if (!seen || !says) return { side };
  // (said of a general's own men elsewhere: here nobody is "him")
  return { side, says: says.replace('{place}', placeOf(state, seen.at)).replace('his wing', "the enemy's wing").replace(/\bhim\b/, 'the enemy').replace('their', 'its'), sure: confidence(seen.sure) };
}

/** What the other side is really about, where a computer leads it and it is not the reader's own. */
const reallyOf = (state: GameState, side: Side, reader: boolean): { aim: string; strategy?: Named } | undefined => {
  const theirs = reader ? undefined : state.designs?.[otherSide(side)];
  return theirs && orderParts(state, theirs);
};

/**
 * What he thinks the other side is doing, right or wrong, and how sure he is of it, and after it what that side is really about, where a computer leads it.
 * That is for whoever reads it: the general himself never learns it (hunch.ts goes by the signs on the map). Nothing if he has no idea.
 */
export function hunchParts(state: GameState, side: Side, design: Design, reader = false): { says: string; sure: string; really?: { aim: string; strategy?: Named } } | undefined {
  const says = HUNCHES[design.hunch?.id ?? '']?.says.replace('{place}', placeOf(state, design.hunch?.at));
  if (!says) return undefined;
  const [other, { sure }] = [otherSide(side), design.hunch!];
  const are = oneOrManyIn(state.scenario, other, 'is', 'are');
  const really = reallyOf(state, side, reader);
  return {
    says: `${sideIn(state.scenario, other).they} ${are} ${are === 'is' ? says.replace('their', 'its') : says}`,
    sure: confidence(sure),
    ...(really ? { really: { aim: really.aim, strategy: really.strategy } } : {}),
  };
}

/** The same in one line. */
export function hunchLine(state: GameState, side: Side, design: Design, reader = false): string | undefined {
  const h = hunchParts(state, side, design, reader);
  return h && `Thinks ${h.says} (${h.sure})${h.really ? ` : really - ${h.really.strategy?.name ?? `${h.really.aim}, no strategy`}` : ''}`;
}

/** The word on a unit, the place it is about, if it is to be anywhere but where it is, where the enemy is whom it attacks this turn, and for one who assembles, about where it moves next. */
export interface Mark { unit: Unit; word: string; to?: Point; target?: Point; next?: Point }

/** What stands under the unit: its order, and that it attacks, where that is not the order itself. One that is to assemble and is in its place already only waits. */
export const underUnit = ({ word, target, next }: Mark): string => (target && word !== 'Attack' ? `${word},\nattacking` : word === ASSEMBLE && !target && !next ? WAITING : word);

export interface Orders { line: string; thinks?: string; /** the same in parts, for the page of his orders beside the map; missing before his first turn */ parts?: ReturnType<typeof orderParts>; hunch?: ReturnType<typeof hunchParts>; really?: ReturnType<typeof reallyOf>; lost?: string; /** what each army that no computer leads looks like it is doing */ looks?: Look[]; groups: OrderGroup[]; marks: Mark[]; guesses: { unit: Unit; to: Point }[] }

/** The orders of a side as they are drawn: from its commander, and for whoever keeps the post the battle gave it, that. */
export function marksOf(state: GameState, side: Side, foe = false): Orders | null {
  const design = isLed(state) ? state.designs?.[side] : undefined;
  // before his first turn he has given no orders; whoever plays against him is told so
  if (!design) return foe && isLed(state) ? { line: `${sideIn(state.scenario, side).name} commander: no orders yet`, groups: [], marks: [], guesses: [] } : null;
  const marks: Mark[] = [];
  for (const unit of state.units) {
    if (unit.side !== side || unit.routed) continue;
    const task = design.tasks[unit.id];
    if (hasPart(task) && !(foe && task.as === 'bait' && isTrap(design))) {
      const to = spotOf(state, task.place);
      marks.push({ unit, word: orderWord(design, task, unit.id), ...(to ? { to } : {}) });
      continue;
    }
    if (hasPart(task)) continue;
    const { as, at } = standingOrder(state, unit);
    // under a commander, whoever has no task goes along with the main attack
    if (as === 'attack' && design.main) continue;
    marks.push({ unit, word: { attack: 'Attack', exit: 'Leave', post: 'Hold', help: 'Help' }[as], ...(at && (at.x !== unit.x || at.y !== unit.y) ? { to: at } : {}) });
  }
  const next = nextSpots(state, marks.filter((m) => m.word === ASSEMBLE).map((m) => m.unit));
  for (const m of marks) {
    const spot = next.get(m.unit.id);
    if (spot) m.next = spot;
    const foe = state.units.find((e) => e.id === design.targets?.[m.unit.id]);
    if (foe) m.target = { x: foe.x, y: foe.y };
  }
  const they = otherSide(side);
  const lost = foe ? `Can't tell what ${sideIn(state.scenario, they).they} ${oneOrManyIn(state.scenario, they, 'is', 'are')} doing` : undefined;
  const parts = orderParts(state, design, foe);
  return { line: orderLine(state, side, design, foe), thinks: hunchLine(state, side, design, foe) ?? lost, parts, hunch: hunchParts(state, side, design, foe), really: reallyOf(state, side, foe), lost, groups: parts.groups, marks, guesses: expects(state, side, design.hunch?.id, design.hunch?.at) };
}

/** Who gives the orders, by name, or as the commander of that side where the battle names nobody as the head of its army. */
export const chiefOf = (state: GameState, side: Side) => state.scenario.characters.find((c) => c.id === state.scenario.chief?.[side]);
export function headOf(state: GameState, side: Side): string {
  const who = chiefOf(state, side);
  return who ? `${who.name}${unitOfHead(state, side) ? '' : ' (off map)'}` : `${sideIn(state.scenario, side).name} commander`;
}

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** The unit that he is with, which lights up while his name is pointed at: nothing where he is not on the map. */
export function unitOfHead(state: GameState, side: Side): Unit | undefined {
  const who = chiefOf(state, side);
  return who && state.units.find((u) => u.side === side && (u.id === who.units?.[0] || u.id === who.at));
}

/** Whose orders are shown, of the sides that a computer's commander leads: the one the player picked, or else the side to move, as soon as it has orders (`has`), or the other. */
export function ordersOf(active: Side, led: readonly Side[], has: (side: Side) => boolean, picked?: Side): Side | undefined {
  if (picked && led.includes(picked)) return picked;
  const turn = [active, otherSide(active)].filter((s) => led.includes(s));
  return turn.find(has) ?? turn[0];
}

/** What the page says, from the top: a heading, a line of text, a strategy with its note, or a part of the army that lights up when it is pointed at. */
export type PageLine = { kind: 'head' | 'text' | 'quiet' | 'group'; says: string } | { kind: 'strategy'; id: string; says: string; tip: string };

export function pageLines(state: GameState, side: Side, orders: Orders | null): PageLine[] {
  const other = otherSide(side);
  const strategy = (s: Named | undefined): PageLine => (s ? { kind: 'strategy', id: s.id, says: capital(s.name), tip: STRATEGY_TIPS[s.id] } : { kind: 'quiet', says: 'No strategy' });
  const head: PageLine = { kind: 'head', says: headOf(state, side) };
  const looks = (orders?.looks ?? []).flatMap((l): PageLine[] => [
    { kind: 'head', says: `What ${sideIn(state.scenario, l.side).they} ${oneOrManyIn(state.scenario, l.side, 'seems', 'seem')} to be doing` },
    l.says ? { kind: 'text', says: `${capital(l.says)} (${l.sure}).` } : { kind: 'quiet', says: "Can't tell yet." },
  ]);
  // two players, and no commander to read the orders of
  if (looks.length > 2) return [...looks, { kind: 'quiet', says: 'Guessed at the end of each turn, from where the units stand and how they move.' }];
  if (!orders?.parts) return [head, { kind: 'quiet', says: `No orders yet. They come on the turn of the ${sideIn(state.scenario, side).name} army.` }, ...looks];
  const { parts, hunch, really } = orders;
  return [
    head,
    { kind: 'text', says: `${capital(parts.aim)}.` },
    strategy(parts.strategy),
    ...parts.groups.map((g): PageLine => ({ kind: 'group', says: g.says })),
    { kind: 'head', says: 'What he thinks the enemy is doing' },
    hunch ? { kind: 'text', says: `${capital(hunch.says)} (${hunch.sure}).` } : { kind: 'quiet', says: `${orders.lost ?? `No idea what the ${sideIn(state.scenario, other).name} army is doing`}.` },
    ...(really ? [{ kind: 'head', says: 'What the enemy is really doing' } as PageLine, { kind: 'text', says: `${capital(really.aim)}.` } as PageLine, strategy(really.strategy)] : []),
    ...looks,
  ];
}

/**
 * Where the bar under a map of this many rows begins, for the line and what he thinks, as a video has them: null if they go at the top of the map,
 * which is where they are on a map that goes down to the edge of the screen, as most do.
 */
export const barUnder = (rows: number): number | null => {
  const foot = MAP_Y + rows * TILE;
  return GAME_H - foot >= 50 ? foot : null;
};
