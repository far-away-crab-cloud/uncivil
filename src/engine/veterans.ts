// How good a unit is for its kind: green, regular or veteran, one number from -3 to 3. A battle says where a unit starts, by what history
// says of it: `quality` and `raw` in its file, and QUALITY for brigades known in many battles. In a campaign (a rule of it) a brigade that keeps
// turning up earns stars by coming through a battle in which it dealt real damage, and each moves it up by one. The campaign keeps them
// (campaign.ts) and gives them to each battle as Scenario.veterans.

import type { GameState, Scenario, Side, Unit, UnitSpec, UnitType } from './types';
import { can } from './kinds';
import { UNIT_STATS } from './data';
import { QUALITY } from '@setting/scenario/knownBrigades';

/** From this much below a regular unit to as much above it. */
export const QUALITY_MOST = 3;
/** What each step is worth to a commander who counts what he has against his enemy: a tenth of what the kind is worth. */
export const QUALITY_WORTH = 0.1;
/** What a green unit deals less, however green it is. */
export const GREEN_CUT = 0.05;
/** The first step above a regular unit: extra damage dealt. */
export const VETERAN_BONUS = 0.05;
/** The second: extra damage when it fires back. One more tile of movement was tried, and decided battles by itself. */
export const VETERAN_REPLY = 0.1;
/** The third: less damage taken. */
export const VETERAN_COVER = 0.05;
export const MAX_STARS = 3;
/** What each step up adds besides Nerve, the first one first. */
export const STAR_GIVES = [`+${Math.round(VETERAN_BONUS * 100)}% damage`, `fires back ${Math.round(VETERAN_REPLY * 100)}% harder`, `takes ${Math.round(VETERAN_COVER * 100)}% less damage`];
/** Strength (0-100) a brigade must take off the enemy in a battle to earn a star. */
export const STAR_DAMAGE = 20;

type Named = { side: Side; name: string; type: UnitType };

/** Names that say only where a unit stood in the order of battle, so mean a different unit in each battle. */
const GENERIC = /^\d+(st|nd|rd|th) (Brigade|Division|Corps|Demi-Brigade)$/;

/**
 * The same brigade in every battle it fights: its side and name without its commander, e.g.
 * the side, a colon and "Iron Brigade" for both "Iron Brigade (Meredith)" and "Iron Brigade (Gibbon)". Null for a unit that
 * can't be a veteran.
 */
export function lineageOf(u: Named): string | null {
  if (can(u.type, 'noncombatant')) return null;
  const name = u.name.replace(/\s*\([^)]*\)\s*$/, '').trim();
  return GENERIC.test(name) ? null : `${u.side}:${name}`;
}

/** The brigade's name in a lineage, without its side. */
export const lineageName = (k: string): string => k.slice(k.indexOf(':') + 1);

/** The stars it has earned in a campaign. */
export function veteranStars(state: { scenario: Scenario }, u: Named): number {
  const k = lineageOf(u);
  return (k && state.scenario.veterans?.[k]) || 0;
}

const within = (n: number): number => Math.max(-QUALITY_MOST, Math.min(QUALITY_MOST, n));

/** Where a unit starts in this battle, before what it earned in a campaign. A raw army says nothing of its ships. */
export function qualityAtFirst(scenario: Scenario, u: Pick<UnitSpec, 'id' | 'side' | 'name' | 'type'>): number {
  const k = lineageOf(u);
  return within(scenario.quality?.[u.id] ?? (k ? QUALITY[k] : undefined) ?? (can(u.type, 'sails') ? 0 : -(scenario.raw ?? 0)));
}

/** The same with its stars: what it goes into the battle with. In a replay from before they were one, the stars count by themselves (moraleMods in morale.ts). */
export const qualityWith = (scenario: Scenario, u: UnitSpec): number => within(qualityAtFirst(scenario, u) + (scenario.oldQuality ? 0 : veteranStars({ scenario }, u)));

/** How good a unit on the field is: below 0 green, 0 regular, above 0 veteran. */
export const qualityOf = (u: Pick<Unit, 'quality'>): number => u.quality ?? 0;

/** What a unit's kind and its quality are worth together, as a commander counts it. */
export const worthOf = (u: Pick<Unit, 'type' | 'quality'>): number => UNIT_STATS[u.type].value * (1 + QUALITY_WORTH * qualityOf(u));

/** "Veteran +2", "Green −1", or "Regular". */
export const qualityName = (q: number): string => (q > 0 ? `Veteran +${q}` : q < 0 ? `Green −${-q}` : 'Regular');

/** What it does, in a few words each. */
export const qualityGives = (q: number): string[] =>
  q > 0 ? [`+${q} Nerve`, ...STAR_GIVES.slice(0, q), 'rallies sooner'] : q < 0 ? [`−${-q} Nerve`, `−${Math.round(GREEN_CUT * 100)}% damage`, 'rallies later'] : [];

/** What the step up to this quality gave: "+5% damage". */
export const stepGives = (q: number): string => (q > 0 ? STAR_GIVES[q - 1] : q === 0 ? 'green no longer' : '+1 Nerve');

/** What a hit is multiplied by for the quality of whoever deals it and whoever takes it. */
export function veteranFactor(state: GameState, attacker: Unit, defender: Unit): number {
  const of = (u: Unit) => (state.scenario.oldQuality ? veteranStars(state, u) : qualityOf(u));
  const by = of(attacker);
  return (
    (by >= 1 ? 1 + VETERAN_BONUS : by < 0 ? 1 - GREEN_CUT : 1) *
    (attacker.side !== state.active && by >= 2 ? 1 + VETERAN_REPLY : 1) *
    (of(defender) >= 3 ? 1 - VETERAN_COVER : 1)
  );
}
