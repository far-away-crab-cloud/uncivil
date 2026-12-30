// The words of Show commander orders (commanderOrders.ts).

import { sideIn } from '../engine/sides';
import { nextSpots, standingOrder } from '../engine/ai';
import { hasPart, isLed, spotOf } from '../engine/commander';
import { STRATEGIES } from '../engine/strategies';
import type { Design, GameState, Point, Side, Task, Unit } from '../engine/types';

/** Those who come up and wait for the others. */
export const ASSEMBLE = 'Assemble';

/** Whether he has laid a trap that has not closed yet. */
const isTrap = (design: Design): boolean => !design.strategy?.go && !!STRATEGIES.find((s) => s.id === design.strategy?.id)?.trap;

/** Those who only go up to a spot, by the strategy: some of them are no bait. */
const BAIT_WORDS: Record<string, string> = { recon: 'Scout', converge: 'Flank', shifts: 'Rest' };

/** The strategies in which a unit is sent to a spot to stand there, not to get away. */
const HOLDS = ['narrows', 'crest', 'shifts', 'hook', 'hollow', 'heights', 'battery', 'ring'];

/** What it says on a unit. Those who are to take the main place wait until the army goes in. */
export const orderWord = (design: Design, task: Task, unit?: string): string =>
  task.as === 'keep' ? 'Hold' : task.as === 'reserve' ? 'Reserve' : task.as === 'help' ? 'Help' : task.as === 'strike' ? 'Strike' : task.as === 'bait' ? (design.strategy?.id === 'crossing' && design.strategy.go && !design.strategy.who?.includes(unit ?? '') ? 'Cross' : BAIT_WORDS[design.strategy?.id ?? ''] ?? 'Bait') : task.as === 'back' ? (HOLDS.includes(design.strategy?.id ?? '') ? 'Hold' : 'Fall back') : task.as === 'flank' ? (!design.strategy?.go ? ASSEMBLE : design.strategy.id === 'middle' ? 'Break through' : 'Flank') : task.as === 'fight' ? (design.go ? 'Attack' : ASSEMBLE) : task.place === design.main && !design.go ? ASSEMBLE : 'Take';

export type LineKind = 'goes' | 'waits' | 'next' | 'attacks';

/** What the key (ordersKey.ts) says of the lines. */
export const LINES_KEY: readonly { kind: LineKind; says: string }[] = [
  { kind: 'goes', says: 'Pale line: the place the order is about. The unit goes there now.' },
  { kind: 'waits', says: 'Dashed pale line: the same, but the unit waits or stays near its post.' },
  { kind: 'next', says: 'Blue line and ring: about where a unit that assembles moves next turn.' },
  { kind: 'attacks', says: 'Red arrow: the enemy that the unit attacks this turn.' },
];

/** What can be shown of the orders on the map, besides the line at the top: a tick box each, under Show commander orders. */
export type OrderPart = LineKind | 'words';

export const ORDER_PARTS: readonly { part: OrderPart; name: string; help: string }[] = [
  { part: 'goes', name: 'Objective lines', help: 'A pale line from each unit to the place its order is about: an objective, a spot on the map or another unit. Only for units that go there now.' },
  { part: 'waits', name: 'Waiting lines', help: 'A dashed pale line from each unit that waits or stays near its post (Assemble, Hold and Reserve) to the place its order is about.' },
  { part: 'next', name: 'Next moves', help: 'A blue line and a ring: about where each unit that assembles moves next turn.' },
  { part: 'attacks', name: 'Attack arrows', help: 'A red arrow from each unit to the enemy it attacks this turn.' },
  { part: 'words', name: 'Order on each unit', help: 'The order of each unit in a word or two under it, such as Take, Hold or Flank. Key, at the top left of the map, says what each word means.' },
];

/** Whether the line from a unit to its place is dashed. */
export const waits = (word: string): boolean => [ASSEMBLE, 'Hold', 'Reserve'].includes(word);

/** What is drawn for a unit when only some parts are on: `line` is the kind of line to its place. */
export function shownOf({ word, to, target, next }: Mark, on: (part: OrderPart) => boolean): { line?: 'goes' | 'waits'; next?: Point; target?: Point; word: boolean } {
  const line = waits(word) ? 'waits' : 'goes';
  return { ...(to && on(line) ? { line } : {}), ...(next && on('next') ? { next } : {}), ...(target && on('attacks') ? { target } : {}), word: on('words') };
}

/** And of the words under the units: every one there is. */
export const WORDS_KEY: readonly (readonly [word: string, says: string])[] = [
  [ASSEMBLE, 'Comes up, and waits for the others out of the enemy\'s reach.'],
  ['Take', 'Goes for an objective.'],
  ['Attack', 'Goes for the enemy, wherever he is.'],
  ['Strike', 'Goes for one enemy, picked by the commander.'],
  ['Flank', 'Goes around the enemy to the objective.'],
  ['Break through', 'Rides through a gap in the enemy\'s line to the objective.'],
  ['Scout', 'Goes up to the enemy to find out what he is up to.'],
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

/** What the army is about, in one line. `foe` when the one who reads it fights against that army: a trap has no name until it closes. */
export function orderLine(state: GameState, side: Side, design: Design, foe = false): string {
  const place = state.objectives.find((o) => o.id === design.main)?.name;
  const count = (as: Task['as']) => Object.values(design.tasks).filter((t) => t.as === as).length;
  const out = design.breaks?.who.filter((id) => design.tasks[id]?.as === 'strike').length ?? 0;
  const more = [...(count('help') ? [`${count('help')} sent to help`] : []), ...(out ? [`${out} to break out`] : []), ...(count('strike') > out ? [`${count('strike') - out} to strike${design.plan === 'take' ? '' : ' back'}`] : [])];
  const said = (about: string, parts: string[]) => `${sideIn(state.scenario, side).name} commander: ${about}${parts.length ? ` (${parts.join(', ')})` : ''}`;
  const strategy = STRATEGIES.find((s) => s.id === design.strategy?.id);
  const by = strategy && !(foe && isTrap(design)) ? `. Strategy: ${strategy.name}` : '';
  if (design.plan === 'keep') return said(`${design.strategy?.id === 'spoil' && design.strategy.go ? 'go back to the posts' : design.strategy?.go ? 'counterattack' : (HOLDING[design.strategy?.id ?? ''] ?? 'hold the ground')}${by}`, more);
  if (design.plan === 'leave') return said('get away', more);
  if (design.plan === 'siege') return said(place ? `break in and take ${place}` : 'break in', more);
  if (design.plan === 'fight') return said(`${design.go ? 'attack' : design.strategy ? 'take the high ground' : 'assemble to attack'}${by}`, more);
  if (!place) return said('nothing left to take', more);
  const round = [
    ...(count('flank') ? [`${count('flank')} to ${design.strategy?.id === 'middle' ? 'ride through' : 'flank'}${design.strategy?.go ? '' : ' later'}`] : []),
    ...(count('bait') ? [`${count('bait')} ${{ recon: 'to scout', converge: 'on the way round', crossing: design.strategy?.go ? 'at the river' : 'at the other crossing' }[design.strategy?.id ?? ''] ?? 'as bait'}`] : []),
  ];
  if (design.strategy?.id === 'stop') return said(`hold what is taken${by}`, [...(count('take') ? [`${count('take')} to attack`] : []), `${count('keep')} to hold`, ...more]);
  return said(`${design.go ? 'take' : 'assemble for'} ${place}${by}`, [`${count('take')} to attack`, ...round, ...(count('keep') ? [`${count('keep')} to hold`] : []), ...(count('reserve') ? [`${count('reserve')} in reserve`] : []), ...more]);
}

/** The word on a unit, the place it is about, if it is to be anywhere but where it is, where the enemy is whom it attacks this turn, and for one who assembles, about where it moves next. */
export interface Mark { unit: Unit; word: string; to?: Point; target?: Point; next?: Point }

/** What stands under the unit: its order, and that it attacks, where that is not the order itself. */
export const underUnit = ({ word, target }: Mark): string => (target && word !== 'Attack' ? `${word},\nattacking` : word);

/** The orders of a side as they are drawn: from its commander, and for whoever keeps the post the battle gave it, that. */
export function marksOf(state: GameState, side: Side, foe = false): { line: string; marks: Mark[] } | null {
  const design = isLed(state) ? state.designs?.[side] : undefined;
  // he says nothing before his first turn
  if (!design) return null;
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
  return { line: orderLine(state, side, design, foe), marks };
}
