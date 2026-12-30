// The kinds of unit of Napoleon's wars: what each is called and can do, what it does to each of the others, and what ground costs it.
// The rules (src/engine) ask for what a kind can do, never for a kind by its name. No kind has the name of one of another war,
// so that all of them can be in one game.
//
// The numbers are this game's judgment, set beside those of the Civil War: the musket is a smoothbore, so it does less at 2 tiles
// than a rifle, and the horse, which could still ride a line down, does more.

import type { TerrainInfo, UnitStats } from '@core/engine/data';
import type { Hit } from '@core/engine/hits';
import type { Terrain } from '@core/engine/types';

/** Every kind of unit. A new one also goes on the Unit types screen, with its notes in ui/unitNotes.ts, how it sounds in ui/unitLooks.ts and its pictures (animated) in art/build_art.py. */
export type UnitType = 'fusilier' | 'voltigeur' | 'guardsman' | 'cuirassier' | 'dragoon' | 'footdragoon' | 'hussar' | 'cossack' | 'fieldgun' | 'horsegun';

/** The kind that stands for men on foot: the computer measures the way to a place as they would walk it, and it is the line that presses an attack home. */
export const FOOT: UnitType = 'fusilier';

const FOOTMEN = { minRange: 1, maxRange: 2, indirect: false, guns: false, canCapture: true } as const;
const RIDERS = { minRange: 1, maxRange: 1, indirect: false, guns: false, canCapture: false } as const;

export const UNIT_STATS: Record<UnitType, UnitStats> = {
  fusilier: {
    ...FOOTMEN, label: 'Line Infantry', move: 4, value: 10, nerve: 6, can: ['burns'],
    description: 'Most of every army. Smoothbore muskets for an enemy 2 tiles away, and the bayonet for one beside it. The arm that takes objectives.',
  },
  voltigeur: {
    ...FOOTMEN, label: 'Light Infantry', move: 5, value: 10, nerve: 6, can: ['burns', 'hides'],
    description: 'Quick men who fight spread out and aim. They go 1 tile farther than the line and hit harder from 2 tiles away, but less with the bayonet.',
  },
  guardsman: {
    ...FOOTMEN, label: 'Guards and Grenadiers', move: 4, value: 14, nerve: 8, can: ['burns'],
    description: 'Picked old soldiers with tall caps, kept for the moment that decides the day. They hit harder than the line, and hardly ever give way.',
  },
  cuirassier: {
    ...RIDERS, label: 'Cuirassiers', move: 6, value: 14, nerve: 7, can: ['rides'],
    description: 'Big men in steel breastplates on big horses. Slower than other cavalry. From 2 tiles away or more they charge, for 35% more in the open, and the steel turns some of what hits them.',
  },
  dragoon: {
    ...RIDERS, label: 'Dragoons', move: 7, value: 11, nerve: 6, can: ['rides'], afoot: 'footdragoon',
    description: 'Cavalry with a sword and a long musket. They charge like the others, and can get down and fight on foot, where they can take an objective.',
  },
  footdragoon: {
    ...FOOTMEN, label: 'Dragoons on Foot', move: 4, value: 10, nerve: 6, mounted: 'dragoon',
    description: 'Dragoons who have left their horses behind the line. They walk like infantry and can take objectives, but hit less hard: one man in four is holding the horses.',
  },
  hussar: {
    ...RIDERS, label: 'Light Cavalry', move: 8, value: 10, nerve: 6, can: ['rides'],
    description: 'Hussars, chasseurs and lancers on small fast horses. At the side of a unit and behind it they do twice the extra damage that others do. Weak against the front of a line.',
  },
  cossack: {
    ...RIDERS, label: 'Cossacks', move: 8, value: 8, nerve: 5, can: ['rides'],
    description: 'Horsemen of the Don with long lances. Nobody is faster, or better at riding around behind an army. They do not stand long against anybody who stands.',
  },
  fieldgun: {
    label: 'Foot Artillery', move: 4, minRange: 2, maxRange: 3, indirect: true, guns: true, canCapture: false, value: 12, nerve: 7, can: ['battery', 'overWalls', 'cannonade'],
    description: 'Heavy guns that fire at range 2-3 (2-4 from a hill), but not through woods, hills or buildings. They cannot move and fire in one turn. Helpless if caught at close range.',
  },
  horsegun: {
    label: 'Horse Artillery', move: 5, minRange: 2, maxRange: 2, indirect: false, guns: true, canCapture: false, value: 11, nerve: 7, can: ['battery', 'overWalls', 'cannonade'],
    description: 'Lighter guns with every gunner on a horse. They can move and fire in one turn, and fire back at range 2. Helpless up close.',
  },
};

/** What rain does, in the words of the card, and whether it weakens an answer hand to hand too: a bayonet is as sharp wet. */
export const WET: { name: string; close: boolean } = { name: 'Wet powder', close: false };
/** The first rules by which the units of a commander who falls make a nerve check, and from which HITS counts (`fires` in src/replay.ts): this war began after both. */
export const FALLS_SINCE = 0;
export const HITS_SINCE = 0;
/** For replays from before HITS, of which this war has none. */
export const BASE_DAMAGE = {} as Record<UnitType, Record<UnitType, number>>;

/** Round shot and shell are for men. A gun is a small thing to hit. */
const GUNS_AT = { guns: 0.8 };

/**
 * What each kind does and withstands (src/engine/hits.ts). `damage` is hand to hand, and `far` is with muskets and guns. Only the French
 * cuirassiers and the Austrian ones wore steel in 1805, the Austrians on the chest alone. The Russian heavy cavalry had laid theirs aside
 * in 1801, and got it back in 1812: until then its regiments are dragoons here.
 */
export const HITS: Record<UnitType, Hit> = {
  fusilier: { class: 'foot', damage: 35, far: { damage: 22 }, armor: 0, toughness: 2 },
  // a man who aims, from behind something
  voltigeur: { class: 'foot', damage: 29, far: { damage: 26, versus: { guns: 1.3 } }, armor: 0, toughness: 2 },
  guardsman: { class: 'foot', damage: 42, far: { damage: 25 }, armor: 0, toughness: 3 },
  cuirassier: { class: 'horse', damage: 34, charge: 0.35, armor: 4, toughness: 2, versus: { horse: 1.25, guns: 1.5 } },
  dragoon: { class: 'horse', damage: 29, charge: 0.25, armor: 0, toughness: 2, versus: { horse: 1.25, guns: 1.5 } },
  footdragoon: { class: 'foot', damage: 25, far: { damage: 17 }, armor: 0, toughness: 2 },
  hussar: { class: 'horse', damage: 25, charge: 0.25, armor: 0, toughness: 2, versus: { horse: 1.25, guns: 1.6 } },
  cossack: { class: 'horse', damage: 21, charge: 0.25, armor: 0, toughness: 1, versus: { horse: 1.1, guns: 1.6 } },
  // twelve-pounders and what goes with them
  fieldgun: { class: 'guns', damage: 0, far: { damage: 36, versus: GUNS_AT }, armor: 0, toughness: 1 },
  horsegun: { class: 'guns', damage: 0, far: { damage: 31, versus: GUNS_AT }, armor: 0, toughness: 1 },
};

const I = Infinity;

export const TERRAIN: Record<Terrain, TerrainInfo> = {
  plain: { label: 'Fields', defense: 1, cost: { fusilier: 1, voltigeur: 1, guardsman: 1, cuirassier: 1, dragoon: 1, footdragoon: 1, hussar: 1, cossack: 1, fieldgun: 1, horsegun: 1 } },
  road: { label: 'Road', defense: 0, cost: { fusilier: 1, voltigeur: 1, guardsman: 1, cuirassier: 1, dragoon: 1, footdragoon: 1, hussar: 1, cossack: 1, fieldgun: 1, horsegun: 1 } },
  rail: { label: 'Causeway', defense: 0, cost: { fusilier: 1, voltigeur: 1, guardsman: 1, cuirassier: 1, dragoon: 1, footdragoon: 1, hussar: 1, cossack: 1, fieldgun: 1, horsegun: 1 } },
  woods: { label: 'Woods', burns: 'burnt', defense: 2, cost: { fusilier: 1, voltigeur: 1, guardsman: 1, cuirassier: 2, dragoon: 2, footdragoon: 1, hussar: 2, cossack: 2, fieldgun: 2, horsegun: 2 } },
  hill: { label: 'Hill', defense: 3, cost: { fusilier: 2, voltigeur: 2, guardsman: 2, cuirassier: 2, dragoon: 2, footdragoon: 2, hussar: 2, cossack: 2, fieldgun: 2, horsegun: 2 } },
  river: { label: 'Brook', defense: 0, cost: { fusilier: I, voltigeur: I, guardsman: I, cuirassier: I, dragoon: I, footdragoon: I, hussar: I, cossack: I, fieldgun: I, horsegun: I } },
  water: { label: 'Deep water', defense: 0, cost: { fusilier: I, voltigeur: I, guardsman: I, cuirassier: I, dragoon: I, footdragoon: I, hussar: I, cossack: I, fieldgun: I, horsegun: I } },
  mines: { label: 'Deep water', defense: 0, cost: { fusilier: I, voltigeur: I, guardsman: I, cuirassier: I, dragoon: I, footdragoon: I, hussar: I, cossack: I, fieldgun: I, horsegun: I } },
  chain: { label: 'Chain of hulks', defense: 0, cost: { fusilier: I, voltigeur: I, guardsman: I, cuirassier: I, dragoon: I, footdragoon: I, hussar: I, cossack: I, fieldgun: I, horsegun: I } },
  ford: { label: 'Ford', defense: 0, cost: { fusilier: 2, voltigeur: 2, guardsman: 2, cuirassier: 2, dragoon: 2, footdragoon: 2, hussar: 2, cossack: 2, fieldgun: 3, horsegun: 3 } },
  bridge: { label: 'Bridge', defense: 0, cost: { fusilier: 1, voltigeur: 1, guardsman: 1, cuirassier: 1, dragoon: 1, footdragoon: 1, hussar: 1, cossack: 1, fieldgun: 1, horsegun: 1 } },
  house: { label: 'Farmhouse', burns: 'ruins', defense: 2, steadies: 1, cost: { fusilier: 1, voltigeur: 1, guardsman: 1, cuirassier: 1, dragoon: 1, footdragoon: 1, hussar: 1, cossack: 1, fieldgun: 1, horsegun: 1 } },
  town: { label: 'Village', burns: 'ruins', defense: 3, steadies: 1, cost: { fusilier: 1, voltigeur: 1, guardsman: 1, cuirassier: 1, dragoon: 1, footdragoon: 1, hussar: 1, cossack: 1, fieldgun: 1, horsegun: 1 } },
  lane: { label: 'Sunken road', defense: 3, cost: { fusilier: 1, voltigeur: 1, guardsman: 1, cuirassier: 1, dragoon: 1, footdragoon: 1, hussar: 1, cossack: 1, fieldgun: 1, horsegun: 1 } },
  fort: { label: 'Fort wall', defense: 3, cost: { fusilier: 1, voltigeur: 1, guardsman: 1, cuirassier: 1, dragoon: 1, footdragoon: 1, hussar: 1, cossack: 1, fieldgun: 1, horsegun: 1 } },
  works: { label: 'Earthworks', defense: 3, cost: { fusilier: 1, voltigeur: 1, guardsman: 1, cuirassier: 2, dragoon: 2, footdragoon: 1, hussar: 2, cossack: 2, fieldgun: 2, horsegun: 2 } },
  crater: { label: 'Crater', trap: 3, note: 'A trap, not cover: whoever is down in it is hit 30% harder from outside.', defense: 0, cost: { fusilier: 3, voltigeur: 3, guardsman: 3, cuirassier: I, dragoon: I, footdragoon: 3, hussar: I, cossack: I, fieldgun: I, horsegun: I } },
  ditch: { label: 'Ditch', trap: 3, note: 'Dug in front of a fort to trap attackers, not to fight from like earthworks: whoever is down in it is hit 30% harder from outside.', defense: 0, cost: { fusilier: 2, voltigeur: 2, guardsman: 2, cuirassier: I, dragoon: I, footdragoon: 2, hussar: I, cossack: I, fieldgun: I, horsegun: I } },
  corn: { label: 'Standing corn', note: 'Higher than a man. It hides whoever is in it, until somebody is hit there: then the balls have cut it down, and it gives no more cover.', defense: 2, cost: { fusilier: 1, voltigeur: 1, guardsman: 1, cuirassier: 2, dragoon: 2, footdragoon: 1, hussar: 2, cossack: 2, fieldgun: 2, horsegun: 2 } },
  stubble: { label: 'Trampled corn', note: 'Musket balls have cut the corn down, and it hides nobody.', defense: 0, cost: { fusilier: 1, voltigeur: 1, guardsman: 1, cuirassier: 1, dragoon: 1, footdragoon: 1, hussar: 1, cossack: 1, fieldgun: 1, horsegun: 1 } },
  burnt: { label: 'Burnt woods', note: 'The woods that stood here have burnt down. The black trunks hide nobody.', defense: 0, cost: { fusilier: 1, voltigeur: 1, guardsman: 1, cuirassier: 1, dragoon: 1, footdragoon: 1, hussar: 1, cossack: 1, fieldgun: 1, horsegun: 1 } },
  ruins: { label: 'Ruins', note: 'The buildings that stood here have burnt down, and give no cover.', defense: 0, cost: { fusilier: 1, voltigeur: 1, guardsman: 1, cuirassier: 1, dragoon: 1, footdragoon: 1, hussar: 1, cossack: 1, fieldgun: 1, horsegun: 1 } },
  spikes: { label: 'Spiked logs', burns: 'plain', trap: 2, note: 'Logs with sharpened stakes, to stop a charge. Men on foot push through slowly, and are hit 20% harder from outside. Horses, guns and wagons cannot cross.', defense: 0, cost: { fusilier: 2, voltigeur: 2, guardsman: 2, cuirassier: I, dragoon: I, footdragoon: 2, hussar: I, cossack: I, fieldgun: I, horsegun: I } },
  wire: { label: 'Stumps and wire', trap: 1, note: 'Wire tied from stump to stump, stakes or a palisade, to hold up a charge. Men on foot push through slowly, and are hit 10% harder from outside. Guns and wagons cannot cross.', defense: 0, cost: { fusilier: 2, voltigeur: 2, guardsman: 2, cuirassier: 3, dragoon: 3, footdragoon: 2, hussar: 3, cossack: 3, fieldgun: I, horsegun: I } },
  mud: { label: 'Deep mud', defense: 0, cost: { fusilier: 2, voltigeur: 2, guardsman: 2, cuirassier: 3, dragoon: 3, footdragoon: 2, hussar: 3, cossack: 3, fieldgun: 3, horsegun: 3 } },
  rock: { label: 'Cliff', note: 'Rock too steep to climb. Nobody can cross it, but units can fire over it.', defense: 0, cost: { fusilier: I, voltigeur: I, guardsman: I, cuirassier: I, dragoon: I, footdragoon: I, hussar: I, cossack: I, fieldgun: I, horsegun: I } },
  mountain: { label: 'Mountain', note: 'Nobody can cross it or fire over it.', defense: 0, cost: { fusilier: I, voltigeur: I, guardsman: I, cuirassier: I, dragoon: I, footdragoon: I, hussar: I, cossack: I, fieldgun: I, horsegun: I } },
  boulders: { label: 'Boulders', note: 'Only units on foot can climb in among them.', defense: 3, cost: { fusilier: 2, voltigeur: 2, guardsman: 2, cuirassier: I, dragoon: I, footdragoon: 2, hussar: I, cossack: I, fieldgun: I, horsegun: I } },
  ravine: { label: 'Ravine', note: 'Only units on foot can climb down into it and out again.', defense: 2, cost: { fusilier: 2, voltigeur: 2, guardsman: 2, cuirassier: I, dragoon: I, footdragoon: 2, hussar: I, cossack: I, fieldgun: I, horsegun: I } },
  swamp: { label: 'Swamp', note: 'Units on foot wade through it slowly, without cover. Nobody else can cross.', defense: 0, cost: { fusilier: 3, voltigeur: 3, guardsman: 3, cuirassier: I, dragoon: I, footdragoon: 3, hussar: I, cossack: I, fieldgun: I, horsegun: I } },
  wall: { label: 'City wall', note: 'A wall of stone that nobody can cross until it is battered down.', defense: 0, cost: { fusilier: I, voltigeur: I, guardsman: I, cuirassier: I, dragoon: I, footdragoon: I, hussar: I, cossack: I, fieldgun: I, horsegun: I } },
  breach: { label: 'Breach', note: 'A wall battered down to rubble.', defense: 0, cost: { fusilier: I, voltigeur: I, guardsman: I, cuirassier: I, dragoon: I, footdragoon: I, hussar: I, cossack: I, fieldgun: I, horsegun: I } },
  objective: { label: 'Objective', defense: 3, cost: { fusilier: 1, voltigeur: 1, guardsman: 1, cuirassier: 1, dragoon: 1, footdragoon: 1, hussar: 1, cossack: 1, fieldgun: 1, horsegun: 1 } },
};

/** Attacks a unit can make before it runs out. */
export const VOLLEYS: Partial<Record<UnitType, number>> = { fusilier: 4, voltigeur: 4, guardsman: 4, footdragoon: 4, fieldgun: 3, horsegun: 3 };

/** The wagons the Ammunition rule gives each part of a line that has none: this war has no such unit yet. */
export const SUPPLY_WAGON: { type: UnitType; id: string; name: string; leader: string } | null = null;

/** Roughly how many men one unit at full strength stands for, by kind: a brigade of two regiments, a brigade of horse, the guns of a corps. */
export const MEN: Record<UnitType, number> = { fusilier: 3000, voltigeur: 1800, guardsman: 2800, cuirassier: 1100, dragoon: 1200, footdragoon: 1200, hussar: 1000, cossack: 800, fieldgun: 500, horsegun: 300 };
/** The same in a sentence, for the battle summary of a battle with no real one beside it. */
export const MEN_NOTE = 'an infantry brigade is about 3,000 men, a cavalry brigade 1,100 and the guns of a corps 500.';

/** The chance that an attack by each kind of unit starts a fire: shells, muskets, and the pistols of men on horses. */
const [SHELL, MUSKET, PISTOL] = [0.3, 0.05, 0.02];
export const FIRE_CHANCE: Partial<Record<UnitType, number>> = {
  fieldgun: SHELL, horsegun: SHELL, fusilier: MUSKET, voltigeur: MUSKET, guardsman: MUSKET, footdragoon: MUSKET, cuirassier: PISTOL, dragoon: PISTOL, hussar: PISTOL,
};

/** What each kind of unit takes off the crab at full strength. */
export const CRAB_HURTS: Record<UnitType, number> = { fusilier: 38, voltigeur: 36, guardsman: 46, cuirassier: 40, dragoon: 34, footdragoon: 30, hussar: 30, cossack: 26, fieldgun: 60, horsegun: 44 };

/** The order of the kinds in a list of an army's units: the few that are easily lost come before the many. */
export const ROSTER_ORDER: UnitType[] = ['fieldgun', 'horsegun', 'cuirassier', 'dragoon', 'footdragoon', 'hussar', 'cossack', 'guardsman', 'voltigeur', 'fusilier'];
