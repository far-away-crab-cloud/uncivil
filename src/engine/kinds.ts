// The kinds of unit. Which there are, and what each can do, belongs to the war that is played (@setting/units): the rules
// ask here whether a kind can do a thing, and name no kind themselves.

import { FOOT, UNIT_STATS, type UnitType } from '@setting/units';

export { FOOT };
export type { UnitType };

/**
 * What a kind of unit can do that not every kind can. A war gives each of its kinds the ones that fit (`can` in its table).
 * - digs: digs rifle pits where it stands, and earthworks when the battle lets everybody dig
 * - burns: sets fire to buildings the battle marks for it
 * - rides: does more at a unit's side and behind it, and can attack a unit in the turn it was routed
 * - battery: field guns and mortars, which a wet day or the old fire rules treat apart
 * - cannonade: takes part in a battle's cannonade
 * - powder: draws on a fort's powder
 * - overWalls: fires over walls and other cover in the way
 * - lobs: drops its shells from above: no clear shot needed, no reach gained from high ground, less stopped by cover
 * - scatters: what it throws at a unit may come down on any tile around it instead, on whoever is there (rules.ts, strayTile)
 * - hides: is not seen in woods and the like
 * - builds: bridges, earthworks, spiked logs, rafts
 * - signals: sees far from high ground, and passes it on
 * - heals: tends the wounded
 * - supplies: brings ammunition to the units beside it
 * - sails: a ship
 * - armored: a ship with iron on her sides
 * - noncombatant: cannot fight, and does not count toward an army's strength
 * - inCare: what some battles are about keeping safe, or getting away
 * - train: the wagons behind the army, which check their nerve only where the battle says so
 * - batters: rams and the like: it can batter down a city wall next to it (works.ts)
 * - stuns: no gun, but a hit by it can stun as a gun's does (rules.ts)
 * - corners: a unit at the corner of its tile is beside it too: it attacks it hand to hand, and answers it (rules.ts)
 * - frontStrong: a hedge of pikes: an attack out of the tile before it does less, and one at its side or from behind does more yet (facing.ts)
 * - oneCharge: its first attack is its charge; after it, and when it is attacked itself, it does a fraction of that (rules.ts)
 * - frightensHorses: an enemy kind on horses that stands beside it is less steady, and when it is routed it tramples its own side's units beside it (morale.ts)
 * - inspires: a hero: a friendly unit beside it is steadier than beside anybody else (morale.ts)
 * - relieves: it fights in lines that change places: a fresh unit goes up to a worn one of such a kind and takes its place (works.ts)
 * - givesGround: it can be told to step back before the next attack on its front, and draws the attacker after it (morale.ts)
 * - ridesOff: after shooting at an enemy more than a tile away it goes back to where it started the turn, if it came no farther than half of what it can move (rules.ts, ridesBack)
 * - horses: it rides horses or is drawn by them, and so is afraid of what frightens them
 */
export type Trait = 'digs' | 'burns' | 'rides' | 'battery' | 'cannonade' | 'powder' | 'overWalls' | 'corners' | 'lobs' | 'hides' | 'builds' | 'signals' | 'heals' | 'supplies' | 'sails' | 'armored' | 'noncombatant' | 'inCare' | 'train' | 'frontStrong' | 'oneCharge' | 'frightensHorses' | 'horses' | 'batters' | 'stuns' | 'inspires' | 'scatters' | 'relieves' | 'givesGround' | 'ridesOff';

/** Whether a kind can do it. A kind the war does not have can do nothing. */
export const can = (type: string, what: Trait): boolean => (UNIT_STATS as Record<string, { can?: Trait[] }>)[type]?.can?.includes(what) ?? false;

/** Whether it can do any of these. */
export const canAny = (type: string, ...what: Trait[]): boolean => what.some((w) => can(type, w));

/** The kinds that can, in the order of the war's table. */
export const kindsThat = (what: Trait): UnitType[] => (Object.keys(UNIT_STATS) as UnitType[]).filter((t) => can(t, what));
