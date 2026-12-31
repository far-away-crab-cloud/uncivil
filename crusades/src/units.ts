// The kinds of unit of the Crusades: what each is called and can do, what it does to each of the others, and what ground costs it.
// The rules (src/engine) ask for what a kind can do, never for a kind by its name. No kind has the name of one of another war,
// so that all of them can be in one game.
//
// The numbers are this game's judgment, on the scale of the ancient eras (macedon/src/units.ts): men on foot move 4 tiles and horses 7, and armor
// of 3 or more costs them 1.

import type { TerrainInfo, UnitStats } from '@core/engine/data';
import type { Hit } from '@core/engine/hits';
import type { Terrain } from '@core/engine/types';

/** Every kind of unit. A new one also goes on the Unit types screen, with its notes in ui/unitNotes.ts, how it sounds in ui/unitLooks.ts and its pictures (animated) in art/build_art.py. */
export type UnitType = 'spearman' | 'crossbow' | 'bowman' | 'footknight' | 'knight' | 'brother' | 'mountedbow' | 'mamluk' | 'raider' | 'standard' | 'wallguard' | 'miner' | 'mangonel';

/** The kind that stands for men on foot: the computer measures the way to a place as they would walk it, and it is the line that presses an attack home. */
export const FOOT: UnitType = 'spearman';

const FOOTMEN = { minRange: 1, maxRange: 1, indirect: false, guns: false, canCapture: true } as const;
const RIDERS = { minRange: 1, maxRange: 1, indirect: false, guns: false, canCapture: false } as const;

export const UNIT_STATS: Record<UnitType, UnitStats> = {
  spearman: {
    ...FOOTMEN, label: 'Spearmen', move: 4, value: 10, nerve: 6,
    description: 'Men on foot in felt and mail, with a long spear and a shield. They are the wall that everybody else stands behind, and horses do not like the look of it.',
  },
  crossbow: {
    ...FOOTMEN, label: 'Crossbowmen', move: 4, maxRange: 2, canCapture: false, value: 10, nerve: 6,
    description: 'They hit harder from 2 tiles away than anybody else on foot. A bolt goes through mail, and through a horse. The answer to archers on horses.',
  },
  bowman: {
    ...FOOTMEN, label: 'Foot bowmen', move: 4, maxRange: 3, indirect: true, canCapture: false, value: 8, nerve: 5,
    description: 'They shoot over the heads of the men in front, at up to 3 tiles. They wear nothing that would stop anything, and do not stand when somebody reaches them.',
  },
  footknight: {
    ...FOOTMEN, label: 'Knights on foot', move: 3, value: 12, nerve: 8, mounted: 'knight',
    description: 'Knights who have got down, or whose horses have been shot. Slow, in mail from head to foot, and very hard to move from a place.',
  },
  knight: {
    ...RIDERS, label: 'Knights', move: 6, value: 14, nerve: 7, can: ['rides', 'horses'], afoot: 'footknight',
    description: 'Mailed men on great horses, with a lance held under the arm. Their charge is the hardest blow in this war. They have to pick the moment for it, because there is only one first charge.',
  },
  brother: {
    ...RIDERS, label: 'Brother knights', move: 6, value: 16, nerve: 9, can: ['rides', 'horses'],
    description: 'The knights of the Temple and of the Hospital, who have sworn never to leave the field while a banner of theirs is up. They charge like other knights, and hardly ever give way.',
  },
  mountedbow: {
    ...RIDERS, label: 'Mounted bowmen', move: 7, maxRange: 2, value: 10, nerve: 5, can: ['horses', 'ridesOff'],
    description: 'Turkoman riders, and those whom the Crusaders hired to do the same. They ride up, shoot from 2 tiles away, and are back where they came from before anybody can catch them.',
  },
  mamluk: {
    ...RIDERS, label: 'Mamluks', move: 6, maxRange: 2, value: 14, nerve: 7, can: ['rides', 'horses'],
    description: 'Soldiers bought as boys and trained for nothing else, and the emirs who ride with them. They have mail, a lance, a sword and a bow, and are good with all of them.',
  },
  raider: {
    ...RIDERS, label: 'Raiders', move: 8, value: 9, nerve: 5, can: ['rides', 'horses'],
    description: 'Kurds and Bedouin on light, fast horses. They go around a line, and go for whatever is behind it.',
  },
  standard: {
    ...RIDERS, label: 'Great Standard', move: 3, value: 16, nerve: 9, can: ['inspires'],
    description: "An army's banner, where everybody can see it, and the men who would die there. Units beside it are far steadier. Richard's was on a wagon, Saladin's beside his drums.",
  },
  wallguard: {
    ...FOOTMEN, label: 'Wall guards', move: 4, maxRange: 2, value: 9, nerve: 6,
    description: 'The men of a city on its wall, with stones, crossbows and whatever else can be let fall on somebody. Nobody else can stand on the wall, and they are hard to hurt there.',
  },
  miner: {
    ...FOOTMEN, label: 'Miners', move: 4, canCapture: false, value: 11, nerve: 6, can: ['batters'],
    description: 'Men with picks, who dig out the foot of a wall under a roof of planks, prop it up with beams, and set fire to the beams. Those of Aleppo were famous for it.',
  },
  mangonel: {
    ...RIDERS, label: 'Mangonels', move: 1, minRange: 2, maxRange: 5, indirect: true, value: 12, nerve: 6, can: ['batters', 'overWalls', 'lobs', 'scatters', 'stuns'],
    description: 'A long arm on a wooden frame, with a stone at one end and a team of men on ropes at the other. It throws over a wall at whoever is behind it, and at the wall itself, to batter it.',
  },
};

/** What rain does, in the words of the card, and whether it weakens an answer hand to hand too: a sword is as sharp wet. */
export const WET: { name: string; close: boolean } = { name: 'Rain', close: false };
/** The first rules by which the units of a commander who falls make a nerve check, and from which HITS counts (`fires` in src/replay.ts): this war began after both. */
export const FALLS_SINCE = 0;
export const HITS_SINCE = 0;
/** For replays from before HITS, of which this war has none. */
export const BASE_DAMAGE = {} as Record<UnitType, Record<UnitType, number>>;

/**
 * What each kind does and withstands (src/engine/hits.ts). `damage` is hand to hand, and `far` is with bows and crossbows. Baha ad-Din, who was there on
 * Saladin's side, saw men on foot in thick felt and mail march on with ten arrows sticking out of them: that is their armor.
 */
export const HITS: Record<UnitType, Hit> = {
  spearman: { class: 'foot', damage: 19, armor: 2, toughness: 2, versus: { horse: 1.25 } },
  crossbow: { class: 'foot', damage: 11, far: { damage: 18 }, armor: 2, toughness: 1 },
  bowman: { class: 'light troops', damage: 8, far: { damage: 14 }, armor: 0, toughness: 1 },
  footknight: { class: 'foot', damage: 21, armor: 4, toughness: 2 },
  knight: { class: 'horse', damage: 23, charge: 0.35, armor: 4, toughness: 2 },
  brother: { class: 'horse', damage: 23, charge: 0.35, armor: 4, toughness: 2 },
  mountedbow: { class: 'horse', damage: 10, far: { damage: 14 }, armor: 0, toughness: 2 },
  mamluk: { class: 'horse', damage: 20, far: { damage: 13 }, charge: 0.2, armor: 3, toughness: 2 },
  raider: { class: 'horse', damage: 18, charge: 0.15, armor: 0, toughness: 2, versus: { foot: 0.75 } },
  standard: { class: 'foot', damage: 18, armor: 3, toughness: 4 },
  wallguard: { class: 'foot', damage: 14, far: { damage: 14 }, armor: 2, toughness: 1 },
  // the roof of planks counts as armor
  miner: { class: 'foot', damage: 12, armor: 3, toughness: 1 },
  mangonel: { class: 'engines', damage: 0, far: { damage: 60 }, armor: 3, toughness: 3, crushes: true },
};

const I = Infinity;
/** What a tile costs men on foot, horses, and what is pulled or carried: a banner on its wagon, and mangonels. Wall guards go where men on foot do, unless it says otherwise. */
const cost = (foot: number, horse: number, banner: number, onWall = foot): Record<UnitType, number> => ({ spearman: foot, crossbow: foot, bowman: foot, footknight: foot, knight: horse, brother: horse, mountedbow: horse, mamluk: horse, raider: horse, standard: banner, wallguard: onWall, miner: foot, mangonel: banner });
const NONE = cost(I, I, I);

// (the engine lists every kind of ground it knows; the ones this war has no use for cost what the nearest of its own does)
export const TERRAIN: Record<Terrain, TerrainInfo> = {
  plain: { label: 'Plain', defense: 0, cost: cost(1, 1, 1) },
  road: { label: 'Road', defense: 0, cost: cost(1, 1, 1) },
  rail: { label: 'Track', defense: 0, cost: cost(1, 1, 1) },
  woods: { label: 'Woods', burns: 'burnt', defense: 2, cost: cost(1, 2, 3) },
  hill: { label: 'Hillock', defense: 2, cost: cost(2, 2, 2) },
  river: { label: 'Stream', defense: 0, cost: NONE },
  water: { label: 'Sea', defense: 0, cost: NONE },
  mines: { label: 'Sea', defense: 0, cost: NONE },
  chain: { label: 'Sea', defense: 0, cost: NONE },
  ford: { label: 'Ford', defense: 0, cost: cost(2, 2, 3) },
  bridge: { label: 'Bridge', defense: 0, cost: cost(1, 1, 1) },
  house: { label: 'Farm', burns: 'ruins', defense: 2, steadies: 1, cost: cost(1, 1, 1) },
  town: { label: 'Town', burns: 'ruins', defense: 3, steadies: 1, cost: cost(1, 1, 1) },
  lane: { label: 'Sunken road', defense: 3, cost: cost(1, 1, 1) },
  fort: { label: 'Wall', defense: 3, cost: cost(1, 2, I) },
  works: { label: 'Camp ditch', defense: 3, steadies: 1, cost: cost(1, 2, 2) },
  crater: { label: 'Pit', trap: 3, defense: 0, cost: cost(3, I, I) },
  ditch: { label: 'Ditch', trap: 3, defense: 0, cost: cost(2, I, I) },
  corn: { label: 'Orchard', note: 'Fruit trees, vines and thorn hedges.', defense: 1, cost: cost(1, 2, 2) },
  stubble: { label: 'Trampled orchard', defense: 0, cost: cost(1, 1, 1) },
  burnt: { label: 'Burnt woods', defense: 0, cost: cost(1, 1, 1) },
  ruins: { label: 'Ruins', defense: 0, cost: cost(1, 1, 1) },
  spikes: { label: 'Iron spikes', trap: 2, note: 'Spikes sown in the ground against horses. Men on foot pick their way through slowly, and are hit 20% harder from outside. Horses cannot cross.', defense: 0, cost: cost(2, I, I) },
  wire: { label: 'Stakes', trap: 1, defense: 0, cost: cost(2, I, I) },
  mud: { label: 'Deep sand', defense: 0, cost: cost(2, 3, 3) },
  rock: { label: 'Cliff', note: 'Rock too steep to climb. Nobody can cross it, but units can shoot over it.', defense: 0, cost: NONE },
  mountain: { label: 'Mountain', note: 'Nobody can cross it or shoot over it.', defense: 0, cost: NONE },
  boulders: { label: 'Boulders', note: 'Only units on foot can climb in among them.', defense: 2, cost: cost(2, I, I) },
  ravine: { label: 'Ravine', note: 'Only units on foot can climb down into it and out again.', defense: 1, cost: cost(2, I, I) },
  swamp: { label: 'Marsh', note: 'Units on foot wade through it slowly, without cover. Nobody else can cross.', defense: 0, cost: cost(3, I, I) },
  wall: { label: 'City wall', note: 'Only the wall guards of the city can stand on it. Mangonels and miners bring it down, a tile at a time.', defense: 3, steadies: 1, cost: cost(I, I, I, 1) },
  breach: { label: 'Breach', note: 'A wall battered down to a slope of rubble. Men on foot can climb it. Horses cannot.', defense: 1, cost: cost(2, I, I) },
  objective: { label: 'Objective', defense: 2, cost: cost(1, 1, 1) },
};

/** Attacks a unit can make before it runs out. Nobody runs out in this war: Saladin's archers were sent arrows by the camel load. */
export const VOLLEYS: Partial<Record<UnitType, number>> = {};
/** The wagons the Ammunition rule gives each part of a line that has none. This war has neither. */
export const SUPPLY_WAGON: { type: UnitType; id: string; name: string; leader: string } | null = null;

/** Roughly how many men one unit at full strength stands for, by kind. */
export const MEN: Record<UnitType, number> = { spearman: 1000, crossbow: 700, bowman: 700, footknight: 200, knight: 200, brother: 200, mountedbow: 1000, mamluk: 700, raider: 800, standard: 300, wallguard: 800, miner: 300, mangonel: 200 };
/** The same in a sentence, for the battle summary of a battle with no real one beside it. */
export const MEN_NOTE = 'a unit of spearmen is about 1,000 men, of knights 200 and of mounted bowmen 1,000.';

/** The chance that an attack by each kind of unit starts a fire. None does. */
export const FIRE_CHANCE: Partial<Record<UnitType, number>> = {};

/** What each kind of unit takes off the crab at full strength. */
export const CRAB_HURTS: Record<UnitType, number> = { spearman: 38, crossbow: 36, bowman: 24, footknight: 42, knight: 44, brother: 46, mountedbow: 24, mamluk: 38, raider: 28, standard: 40, wallguard: 26, miner: 28, mangonel: 40 };

/** The order of the kinds in a list of an army's units: the few that are easily lost come before the many. */
export const ROSTER_ORDER: UnitType[] = ['standard', 'mangonel', 'miner', 'brother', 'knight', 'footknight', 'mamluk', 'raider', 'mountedbow', 'crossbow', 'bowman', 'wallguard', 'spearman'];
