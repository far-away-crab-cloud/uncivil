// The strategies that a commander can pick from when he goes for a place (commander.ts). Each says for itself how well it fits the
// ground, his army and the enemy in front of it, so that any army of any era has it where it would work, and no battle has to name it.
// Without one that fits, everybody goes for the place together.

import { AROUND, inLine, mannerOf, sum, USUAL } from './commander';
import { can } from './kinds';
import { manhattan } from './rules';
import type { Design, GameState, Objective, Side, Unit } from './types';

/** What a commander looks at. */
export interface Look {
  state: GameState;
  side: Side;
  place: Objective;
  /** His units that go for the place, and the enemies who fight in the line. */
  force: Unit[];
  foes: Unit[];
  /** How much more careful than most he is, from the odds he wants (Manner): 1 is the usual. */
  care: number;
  /** The strategy he has already: one that is under way takes fewer units to go on with. */
  has?: string;
}

interface Strategy {
  id: string;
  /** As the commander's orders say it. */
  name: string;
  /** How well it fits, from 0: not at all, to 1. */
  fits: (look: Look) => number;
  /** Whether its second part begins. Once it has, it goes on. */
  begins: (look: Look) => boolean;
  /** Who does the second part. */
  second: (look: Look) => Unit[];
}

const riders = (list: Unit[]) => list.filter((u) => can(u.type, 'rides'));
const onFoot = (list: Unit[]) => list.filter((u) => !can(u.type, 'rides') && !can(u.type, 'horses'));

/** How many riders, and how many on foot, it takes to pin and flank. */
const RIDERS = 3;
const PINNERS = 4;
/** The share of the enemy's line that has to be pinned, or to have gone past our foot, before the riders go round it. */
const PINNED = 1 / 3;

/** Whether an enemy on foot stands beside this unit: it cannot turn to anybody else without giving him its side. */
export const isPinned = (state: GameState, e: Unit): boolean =>
  state.units.some((u) => u.side !== e.side && inLine(u) && !can(u.type, 'rides') && !can(u.type, 'horses') && manhattan(u, e) <= 1);

export const STRATEGIES: Strategy[] = [
  {
    // Pin and flank: the foot goes at the enemy's line, and the riders, who wait behind it, then go round him together to the place
    id: 'flank',
    name: 'pin and flank',
    fits: ({ place, force, foes, has }) => {
      const less = has === 'flank' ? 1 : 0;
      if (riders(force).length < RIDERS - less || onFoot(force).length < PINNERS - less || !foes.some((e) => manhattan(e, place) <= AROUND)) return 0;
      // the more of his line stands away from the place, the more there is to go round
      return 0.5 + 0.5 * (sum(foes.filter((e) => manhattan(e, place) > AROUND)) / sum(foes));
    },
    begins: ({ state, place, force, foes, care }) => {
      const foot = onFoot(force);
      const line = foot.reduce((n, u) => n + manhattan(u, place), 0) / foot.length;
      return sum(foes.filter((e) => isPinned(state, e) || manhattan(e, place) > line)) >= sum(foes) * PINNED * care;
    },
    second: ({ force }) => riders(force),
  },
];

/** How many turns more than he waits for his army (Manner) a general waits for the moment of the second part. Then it begins anyway: better late than never. */
const LONGER = 1;

/** Picks what fits best, or goes on with what has begun, and gives those who do its second part their task. */
export function pickStrategy(state: GameState, side: Side, design: Design, place: Objective, force: Unit[]): void {
  const was = state.designs?.[side];
  const before = was?.main === place.id ? was.strategy : undefined;
  const look: Look = { state, side, place, force, foes: state.units.filter((e) => e.side !== side && inLine(e)), care: mannerOf(state, side).odds / USUAL.odds, has: before?.id };
  const [best] = STRATEGIES.map((s) => ({ s, fit: s.fits(look) + (s.id === before?.id ? 0.5 : 0) }))
    .filter((x) => x.fit > (x.s.id === before?.id ? 0.5 : 0))
    .sort((a, b) => b.fit - a.fit);
  if (!best) return;
  const kept = best.s.id === before?.id ? before : undefined;
  const since = kept?.since ?? state.turn;
  design.strategy = { id: best.s.id, since, go: !!kept?.go || state.turn - since >= mannerOf(state, side).patience + LONGER || best.s.begins(look) };
  for (const u of best.s.second(look)) design.tasks[u.id] = { place: place.id, as: 'flank' };
}
