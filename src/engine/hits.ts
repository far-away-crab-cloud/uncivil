// How hard a kind of unit hits another, before anything about the battle counts: both at full health, on open ground.
//
// A war says it in one of two ways (@setting/units). With HITS every kind has a few numbers of its own, and a hit is worked out from
// them: damage, less the armor of whoever is hit, less 10% for each point of toughness, times what the attacker does more or less to
// that class of unit. Without, a table has a number for every pair of kinds.
import { BASE_DAMAGE, HITS, UNIT_STATS } from '@setting/units';
import { DAMAGE_SCALE } from './data';
import type { GameState, Unit, UnitType } from './types';

export interface Hit {
  /** What it takes off a unit in the next tile, at full health, of 100, that has no armor and no toughness. 0: it cannot fight hand to hand. */
  damage: number;
  /** The same from farther away, for a kind that throws or shoots. `throws`: how often in a battle, where it carries only so many. */
  far?: { damage: number; versus?: Record<string, number>; throws?: number };
  /** Taken off every hit on it: stops much of a weak blow and little of a strong one. */
  armor: number;
  /** Each point takes TOUGH off what gets through the armor. */
  toughness: number;
  /** Its armor or toughness in a replay from before 2.77.0 (Scenario.oldGrit), if it was another. */
  before?: { armor?: number; toughness?: number };
  /** The class of unit it is, in words: 'foot', 'ships'. */
  class: string;
  /** What its damage hand to hand is multiplied by against a class (`far` has its own): 0.5 is half, 0 is nothing at all. Classes that are not named take it as it is. */
  versus?: Record<string, number>;
  /** Neither armor nor toughness helps against it: stones. */
  crushes?: boolean;
  /** How much more it does hand to hand when it has come far enough in the same turn (chargeBonus in rules.ts): 0.3 is 30% more. */
  charge?: number;
  /** What it takes off a single kind, whatever that wears: what a ram does to the men on the wall. */
  exactly?: Partial<Record<UnitType, number>>;
}

/** What a point of toughness takes off a hit. */
export const TOUGH = 0.1;
/** The most that luck adds to a hit worked out from HITS, or takes off it. */
export const HIT_LUCK = 0.1;

/** The numbers of a kind, where this war has them. */
export const hitOf = (type: UnitType): Hit | null => HITS?.[type] ?? null;
/** The same in this battle: with the armor and toughness of then in an old replay. */
export const hitIn = (scenario: { oldGrit?: boolean }, type: UnitType): Hit | null => {
  const hit = hitOf(type);
  return hit && scenario.oldGrit ? { ...hit, ...hit.before } : hit;
};

/**
 * What a hit takes off, not rounded. `luck` is 0 to 9: the table's way adds it to the number in the table, and the other
 * goes from HIT_LUCK less to HIT_LUCK more. `old`: a replay from before this war had HITS. `far`: from beyond the next tile.
 * `oldGrit`: with the armor and toughness that the defender had before 2.77.0.
 */
export function openHit(attacker: UnitType, defender: UnitType, luck: number, { old = false, far = false, oldGrit = false } = {}): number {
  const by = hitOf(attacker);
  const on = hitIn({ oldGrit }, defender);
  if (!by || !on || old) {
    const base = BASE_DAMAGE[attacker][defender];
    return base > 0 ? (base + luck) * DAMAGE_SCALE : 0;
  }
  // (a stone that goes wide may come down in the next tile: it is a stone all the same)
  const { damage, versus } = by.far && (far || !by.damage) ? by.far : by;
  if (!damage) return 0;
  const through = by.exactly?.[defender] ?? (by.crushes ? damage : Math.max(1, damage - on.armor) * (1 - on.toughness * TOUGH)) * (versus?.[on.class] ?? 1);
  return through * (1 - HIT_LUCK + (luck * 2 * HIT_LUCK) / 9);
}

/** Whether an attack is shot or thrown: all from beyond the next tile, and there the guns', which have no other. */
export const shoots = (type: UnitType, far: boolean): boolean => far || !hitOf(type)?.damage;

/** A unit with numbers of its own loses its attack power in so many steps, each for as much of its health. */
export const POWER_STEPS = 5;
/**
 * How much of its attack power a unit with `hp` of 100 health has, 0.2 to 1. In a war with HITS it goes down by a fifth with each fifth of
 * its health that is gone: 1 to 81, 0.8 to 61, and so on. In the other by a tenth with each tenth.
 */
export const powerOf = ({ scenario }: { scenario: { oldHits?: boolean; oldPower?: boolean } }, hp: number): number => {
  const steps = HITS && !scenario.oldHits && !scenario.oldPower ? POWER_STEPS : 10;
  return Math.ceil((hp * steps) / 100) / steps;
};

/** To whole points: the table's way has always rounded down. */
export const wholeHit = (n: number, old = false): number => (HITS && !old ? Math.round(n) : Math.floor(n));

/** How many throws it has left in this battle; null for a kind that does not run out, or does not throw. */
export const throwsLeft = (state: GameState, u: Unit): number | null => {
  const throws = state.scenario.oldHits ? undefined : hitOf(u.type)?.far?.throws;
  return throws === undefined ? null : Math.max(0, throws - (u.thrown ?? 0));
};

/** Whether it fights from a distance by trade. Not one that throws before it closes in, and does more hand to hand. */
export const isShooter = (type: UnitType): boolean => {
  const hit = hitOf(type);
  return UNIT_STATS[type].maxRange > 1 && (!hit?.far || hit.far.damage >= hit.damage);
};

/** Its two ways to fight, in words: 'melee damage 21, ranged damage 14 (2 times in a battle)'. */
export const damageSaid = ({ damage, far }: Hit): string =>
  [...(damage ? [`melee damage ${damage}`] : []), ...(far ? [`ranged damage ${far.damage}${far.throws ? ` (${far.throws} times in a battle)` : ''}`] : [])].join(', ');

const words = (versus: Record<string, number> = {}): string[] => Object.entries(versus).map(([to, n]) => (n ? `${to} ×${n}` : `${to}: none`));
/** What it does more or less of, class by class, in words: 'ships ×0.5'. What holds only for one of its two ways to fight says which. */
export const versusSaid = (type: UnitType): string[] => {
  const hit = hitOf(type);
  if (!hit) return [];
  const [near, far] = [words(hit.versus), hit.far ? words(hit.far.versus) : []];
  const both = hit.far ? near.filter((w) => far.includes(w)) : near;
  const only = (all: string[], way: string) => all.filter((w) => !both.includes(w)).map((w) => `${way}: ${w.replace(':', '')}`);
  return [...both, ...only(near, 'melee'), ...only(far, 'ranged'), ...(hit.charge ? [`a charge +${Math.round(hit.charge * 100)}%`] : []), ...(hit.crushes ? ['ignores armor and toughness'] : [])];
};
