// What a commander is like: the same few traits for everybody, each from 1 to 5, and what each level is in the numbers the computer plays by.
// The generals of a war have theirs in its scenario/manners.ts, and their pages on the People screen show the same levels. TRAITS.md,
// says what each one does.

import { MANNERS } from '@setting/scenario/manners';
import type { Scenario, Side } from './types';

export type Level = 1 | 2 | 3 | 4 | 5;

/** How an army is led. */
export interface Manner {
  /** How many times the strength of whoever holds a place it wants to have there before it goes in. */
  odds: number;
  /** How many turns it waits for them at most, and never more than a sixth of the turns that are left. */
  patience: number;
  /** The share of those who went in that may be lost before the rest are drawn off to gather again. 1: they never are. */
  losses: number;
  /** What share of his army he can send back to defend on top of those his judgment sends. 0: none. */
  reserve: number;
  /** How sure he is of his own numbers: the more he outnumbers the enemy, the lower the odds he asks for, and the more of his riders go after whoever rides off to draw them. 0: not at all. */
  confidence: number;
  /** How well he sees through what is meant to deceive him (belief.ts), 0 to 1. 0: he takes everything for what it looks like. 1: he is never deceived. */
  sees: number;
  /** How well he picks the moment to strike, 0 to 1: the chance that he sees it on a turn (`isMoment`), and goes in at once when the time has come (`late`). From GOOD_TIMING he also keeps to a breakthrough once his men are in it. */
  timing: number;
  /** What danger to the unit he fights with himself counts for when he goes in with a strike: 1 as for anybody, less for a brave one. */
  courage: number;
  /** How many times as strong as those by him the enemies near him have to be before he draws back (tenacity.ts). Infinity: he never does. */
  tenacity: number;
}
/** What a trait of its own is not, but comes with stubbornness: how much better another strategy has to fit before he leaves the one he has begun. */
export interface Way extends Manner {
  keeps: number;
}
const KEEPS = [0.1, 0.25, 0.4, 0.6, 0.8];

export interface TraitOf {
  /** As the page of a commander has it. */
  name: string;
  /** What it means there, for the tooltip. */
  tip: string;
  /** What each level is, from 1 to 5. */
  levels: [number, number, number, number, number];
}

/** Every trait there is, in the order the pages have them. */
export const TRAITS: Record<keyof Manner, TraitOf> = {
  sees: { name: 'Judgment', tip: 'How well he sees through tricks and traps, and how soon he sees what the enemy is after and sends enough men back to hold it. At 5 no trick deceives him.', levels: [0, 0.3, 0.6, 0.8, 1] },
  timing: { name: 'Timing', tip: 'How well he sees the right moment to strike, and how soon he acts on it. At 5 he goes in on that very turn, at 1 often a turn or more too late.', levels: [0, 0.25, 0.5, 0.75, 1] },
  courage: { name: 'Courage', tip: 'How much danger he accepts for himself when he leads an attack. It counts in battles where he has a unit of his own on the map.', levels: [2, 1.5, 1, 0.75, 0.5] },
  tenacity: { name: 'Tenacity', tip: 'How well he holds when the enemy gets close to him in person. At 1 he soon pulls back, and those beside him with him; at 5 he never does, unless losing his unit loses the battle: then he minds the danger less than others do. It counts in battles where he has a unit of his own on the map.', levels: [0.8, 1.2, 2, 3, Infinity] },
  odds: { name: 'Caution', tip: 'How much stronger than the enemy he wants to be before he attacks. At 1 he attacks an equal, at 5 he wants two to one.', levels: [1, 1.2, 1.5, 1.7, 2] },
  patience: { name: 'Patience', tip: 'How long he waits for all of his units to come up before he attacks.', levels: [0, 1, 2, 3, 4] },
  losses: { name: 'Stubbornness', tip: 'How much he sticks to his plan: how many losses he takes before he calls off an attack, and how much better another strategy has to look before he changes to it.', levels: [0.3, 0.4, 0.5, 0.7, 1] },
  reserve: { name: 'Reserve', tip: 'How many men he has in hand when something goes wrong: the part of his army that he can send back to defend his own objectives, on top of those his judgment sends. At 1 he has none.', levels: [0, 0.07, 0.13, 0.19, 0.25] },
  confidence: { name: 'Overconfidence', tip: 'How much he relies on having the bigger army. It makes him attack too soon, send cavalry after a decoy, leave his post to fight in person, and think little of an enemy who comes for his objectives.', levels: [0, 0.25, 0.5, 0.8, 1] },
};
export const TRAIT_IDS = Object.keys(TRAITS) as (keyof Manner)[];

/** A commander's levels: all of them, or he has none. */
export type Levels = Record<keyof Manner, Level>;

/** From here a commander's timing is good. */
export const GOOD_TIMING = 0.75;

/** An army whose general has no way of his own. */
export const USUAL: Way = { odds: 1.5, patience: 2, losses: 1, reserve: 0, confidence: 0, sees: 0, timing: 0, courage: 1, tenacity: Infinity, keeps: 0.5 };

const known = new Map<string, Way>();
/** What somebody with these levels is like in numbers. */
function wayWith(levels: Levels): Way {
  const key = TRAIT_IDS.map((t) => levels[t]).join('');
  let way = known.get(key);
  if (!way) known.set(key, (way = { ...(Object.fromEntries(TRAIT_IDS.map((t) => [t, TRAITS[t].levels[levels[t] - 1]])) as unknown as Manner), keeps: KEEPS[levels.losses - 1] }));
  return way;
}
/** What this person is like in numbers, or the usual for somebody nobody has rated. */
export function mannerFor(id: string | undefined): Way {
  const levels = id ? MANNERS[id] : undefined;
  return levels ? wayWith(levels) : USUAL;
}
/** What whoever leads this side is like: as the battle itself has it, if it does (the arena), and otherwise as they are in every battle. */
export const mannerIn = (scenario: Pick<Scenario, 'chief' | 'manners'>, side: Side): Way => {
  const own = scenario.manners?.[side];
  return own ? wayWith(own) : mannerFor(scenario.chief?.[side]);
};
