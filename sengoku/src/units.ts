// The kinds of unit of Japan's Warring States: what each is called and can do, what it does to each of the others, and what ground costs it.
// The rules (src/engine) ask for what a kind can do, never for a kind by its name. No kind has the name of one of another war,
// so that all of them can be in one game.
//
// The numbers are this game's judgment, on the scale of the Crusades (crusades/src/units.ts): men on foot move 4 tiles and horses 6.

import type { TerrainInfo, UnitStats } from '@core/engine/data';
import type { Hit } from '@core/engine/hits';
import type { Terrain } from '@core/engine/types';

/** Every kind of unit. A new one also goes on the Unit types screen, with its notes in ui/unitNotes.ts, how it sounds in ui/unitLooks.ts and its pictures (animated) in art/build_art.py. */
export type UnitType = 'yari' | 'yumi' | 'teppo' | 'samurai' | 'kiba' | 'hatamoto' | 'umajirushi';

/** The kind that stands for men on foot: the computer measures the way to a place as they would walk it, and it is the line that presses an attack home. */
export const FOOT: UnitType = 'yari';

const FOOTMEN = { minRange: 1, maxRange: 1, indirect: false, guns: false, canCapture: true } as const;

export const UNIT_STATS: Record<UnitType, UnitStats> = {
  yari: {
    ...FOOTMEN, label: 'Ashigaru Spearmen', move: 4, value: 9, nerve: 5,
    description: "Farmers' sons in a lord's pay, with a lacquered breastplate, a hat like a pot lid, and a spear three times as long as a man. In a row they are a fence with points on it.",
  },
  yumi: {
    ...FOOTMEN, label: 'Ashigaru Archers', move: 4, maxRange: 3, indirect: true, canCapture: false, value: 8, nerve: 5,
    description: 'Their bow is taller than they are. They shoot over the heads of the men in front, at up to 3 tiles, and do not like to be visited.',
  },
  teppo: {
    ...FOOTMEN, label: 'Matchlock Gunners', move: 4, maxRange: 2, canCapture: false, value: 11, nerve: 5,
    description: 'Shipwrecked Portuguese brought the first matchlock in 1543, and within a few years Japan was making its own. From 2 tiles away nothing on this field hits harder. In the rain it is a stick.',
  },
  samurai: {
    ...FOOTMEN, label: 'Samurai on Foot', move: 4, value: 13, nerve: 7, mounted: 'kiba',
    description: 'Men who were born to this and are proud of it. Armor of small plates laced with silk, a spear, and two swords. They go in first, and announce themselves.',
  },
  kiba: {
    ...FOOTMEN, label: 'Mounted Samurai', move: 6, canCapture: false, value: 13, nerve: 7, can: ['rides', 'horses'], afoot: 'samurai',
    description: 'Samurai on small, strong and bad-tempered horses. Quick, and hard to stop in the open. Often they got down to fight.',
  },
  hatamoto: {
    ...FOOTMEN, label: 'Household Guard', move: 4, value: 16, nerve: 9,
    description: "The men at the foot of the lord's own flag. Some wear a horo, a cloak of silk that the wind blows up like a sail, so that everybody can see where it is worst. They do not leave.",
  },
  umajirushi: {
    ...FOOTMEN, label: 'Great Standard', move: 4, canCapture: false, value: 14, nerve: 8, can: ['inspires'],
    description: 'A golden umbrella, a ball of feathers, a gourd: something very large on a very long pole, to show where the lord is. Units beside it are far steadier. One strong man carries it, and is not envied.',
  },
};

/** What rain does, in the words of the card, and whether it weakens an answer hand to hand too: a spear is as sharp wet. */
export const WET: { name: string; close: boolean } = { name: 'Wet match and bowstrings', close: false };
/** The first rules by which the units of a commander who falls make a nerve check, and from which HITS counts (`fires` in src/replay.ts): this war began after both. */
export const FALLS_SINCE = 0;
export const HITS_SINCE = 0;
/** For replays from before HITS, of which this war has none. */
export const BASE_DAMAGE = {} as Record<UnitType, Record<UnitType, number>>;

/** What each kind does and withstands (src/engine/hits.ts). `damage` is hand to hand, and `far` is with bows and matchlocks. A ball goes through armor that turns an arrow. */
export const HITS: Record<UnitType, Hit> = {
  yari: { class: 'foot', damage: 18, armor: 2, toughness: 2, versus: { horse: 1.3 } },
  yumi: { class: 'light troops', damage: 9, far: { damage: 13 }, armor: 1, toughness: 1 },
  teppo: { class: 'light troops', damage: 9, far: { damage: 20 }, armor: 1, toughness: 1 },
  samurai: { class: 'foot', damage: 22, armor: 3, toughness: 2 },
  kiba: { class: 'horse', damage: 21, charge: 0.25, armor: 3, toughness: 2 },
  hatamoto: { class: 'foot', damage: 23, armor: 4, toughness: 2 },
  umajirushi: { class: 'foot', damage: 14, armor: 3, toughness: 3 },
};

const I = Infinity;
/** What a tile costs men on foot, and horses. */
const cost = (foot: number, horse: number): Record<UnitType, number> => ({ yari: foot, yumi: foot, teppo: foot, samurai: foot, kiba: horse, hatamoto: foot, umajirushi: foot });
const NONE = cost(I, I);

// (the engine lists every kind of ground it knows; the ones this war has no use for cost what the nearest of its own does)
export const TERRAIN: Record<Terrain, TerrainInfo> = {
  plain: { label: 'Grass', defense: 0, cost: cost(1, 1) },
  road: { label: 'Road', defense: 0, cost: cost(1, 1) },
  rail: { label: 'Track', defense: 0, cost: cost(1, 1) },
  woods: { label: 'Pine woods', burns: 'burnt', defense: 2, cost: cost(1, 3) },
  hill: { label: 'Hill', defense: 2, cost: cost(2, 2) },
  river: { label: 'River', defense: 0, cost: NONE },
  water: { label: 'Sea', defense: 0, cost: NONE },
  mines: { label: 'Sea', defense: 0, cost: NONE },
  chain: { label: 'Sea', defense: 0, cost: NONE },
  ford: { label: 'Ford', defense: 0, cost: cost(2, 2) },
  bridge: { label: 'Bridge', defense: 0, cost: cost(1, 1) },
  house: { label: 'Farm', burns: 'ruins', defense: 2, steadies: 1, cost: cost(1, 1) },
  town: { label: 'Village', burns: 'ruins', defense: 2, steadies: 1, cost: cost(1, 1) },
  lane: { label: 'Sunken road', defense: 3, cost: cost(1, 1) },
  fort: { label: 'Palisade', defense: 3, cost: cost(1, 2) },
  works: { label: 'Earth bank', defense: 3, steadies: 1, cost: cost(1, 2) },
  crater: { label: 'Pit', trap: 3, defense: 0, cost: cost(3, I) },
  ditch: { label: 'Ditch', trap: 3, defense: 0, cost: cost(2, I) },
  corn: { label: 'Bamboo', note: 'Stems as thick as an arm, and close together.', defense: 1, cost: cost(1, 3) },
  stubble: { label: 'Cut bamboo', defense: 0, cost: cost(1, 1) },
  burnt: { label: 'Burnt woods', defense: 0, cost: cost(1, 1) },
  ruins: { label: 'Ruins', defense: 0, cost: cost(1, 1) },
  spikes: { label: 'Caltrops', trap: 2, defense: 0, cost: cost(2, I) },
  wire: { label: 'Horse fence', trap: 1, note: 'Posts and rails tied together with rope. No horse can cross it.', defense: 0, cost: cost(2, I) },
  mud: { label: 'Rice paddy', paddy: true, note: 'A field under water, in early summer. Everybody wades, and horses hate it.', defense: 0, cost: cost(2, 3) },
  rock: { label: 'Cliff', note: 'Rock too steep to climb. Nobody can cross it, but units can shoot over it.', defense: 0, cost: NONE },
  mountain: { label: 'Mountain', note: 'Nobody can cross it or shoot over it.', defense: 0, cost: NONE },
  boulders: { label: 'Boulders', note: 'Only units on foot can climb in among them.', defense: 2, cost: cost(2, I) },
  ravine: { label: 'Ravine', note: 'Only units on foot can climb down into it and out again.', defense: 1, cost: cost(2, I) },
  swamp: { label: 'Bog', note: 'Units on foot wade through it slowly, without cover. Horses cannot cross.', defense: 0, cost: cost(3, I) },
  wall: { label: 'Castle wall', defense: 3, steadies: 1, cost: NONE },
  breach: { label: 'Breach', defense: 1, cost: cost(2, I) },
  objective: { label: 'Objective', defense: 2, cost: cost(1, 1) },
};

/** Attacks a unit can make before it runs out. Nobody runs out in this war. */
export const VOLLEYS: Partial<Record<UnitType, number>> = {};
/** The wagons the Ammunition rule gives each part of a line that has none. This war has neither. */
export const SUPPLY_WAGON: { type: UnitType; id: string; name: string; leader: string } | null = null;

/** Roughly how many men one unit at full strength stands for, by kind. */
export const MEN: Record<UnitType, number> = { yari: 300, yumi: 200, teppo: 150, samurai: 200, kiba: 150, hatamoto: 200, umajirushi: 100 };
/** The same in a sentence, for the battle summary of a battle with no real one beside it. */
export const MEN_NOTE = 'a unit of spearmen is about 300 men, of samurai 200 and of gunners 150.';

/** The chance that an attack by each kind of unit starts a fire. None does. */
export const FIRE_CHANCE: Partial<Record<UnitType, number>> = {};

/** What each kind of unit takes off the crab at full strength. */
export const CRAB_HURTS: Record<UnitType, number> = { yari: 34, yumi: 24, teppo: 40, samurai: 42, kiba: 38, hatamoto: 46, umajirushi: 36 };

/** The order of the kinds in a list of an army's units: the few that are easily lost come before the many. */
export const ROSTER_ORDER: UnitType[] = ['umajirushi', 'hatamoto', 'kiba', 'samurai', 'teppo', 'yumi', 'yari'];
