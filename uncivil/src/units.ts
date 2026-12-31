// The kinds of unit of this war: what each is called and can do, what it does to each of the others, and what ground costs it.
// The rules (src/engine) ask for what a kind can do, never for a kind by its name: another war brings a file like this one.

import type { TerrainInfo, UnitStats } from '@core/engine/data';
import type { Hit } from '@core/engine/hits';
import type { Terrain } from '@core/engine/types';

/** For replays from before HITS. */
export { BASE_DAMAGE } from './oldDamage';

/** Every kind of unit. A new one also goes on the Unit types screen, with its notes in ui/unitNotes.ts, how it sounds in ui/unitLooks.ts and its pictures in ui/unitPictures.ts, even if it cannot fight. */
export type UnitType = 'infantry' | 'cavalry' | 'dismounted' | 'artillery' | 'horse' | 'sharpshooter' | 'civilian' | 'wagon' | 'engineer' | 'signal' | 'ambulance' | 'ordnance' | 'ironclad' | 'gunboat' | 'mortar';

/** The kind that stands for men on foot: the computer measures the way to a place as they would walk it, and it is the line that presses an attack home. */
export const FOOT: UnitType = 'infantry';

export const UNIT_STATS: Record<UnitType, UnitStats> = {
  infantry: {
    label: 'Infantry',
    move: 4,
    moveBefore: 3,
    minRange: 1,
    maxRange: 2,
    rangeBefore: 1,
    indirect: false,
    guns: false,
    canCapture: true,
    value: 10,
    nerve: 6,
    can: ['digs', 'burns'],
    description: 'The backbone of the army. Muskets for an enemy 2 tiles away, and the bayonet for one beside it. Slow, sturdy, and the arm that seizes objectives.',
  },
  cavalry: {
    label: 'Cavalry',
    move: 7,
    moveBefore: 6,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: false,
    value: 11,
    nerve: 6,
    can: ['rides'],
    afoot: 'dismounted',
    description: 'Fast, and deadly against guns. At the side of a unit and behind it, it does twice the extra damage that others do. From 2 tiles away or more it charges, for 25% more in the open.',
  },
  // cavalry on foot, under the Dismounted cavalry rule: one man in four is holding the horses
  dismounted: {
    label: 'Dismounted Cavalry',
    move: 4,
    moveBefore: 3,
    minRange: 1,
    maxRange: 2,
    rangeBefore: 1,
    indirect: false,
    guns: false,
    canCapture: true,
    value: 10,
    nerve: 6,
    mounted: 'cavalry',
    description: 'Cavalry fighting on foot. They walk like infantry and can seize objectives, but hit less hard: one man in four is behind the line, holding the horses.',
  },
  artillery: {
    label: 'Artillery',
    move: 4,
    minRange: 2,
    maxRange: 3,
    indirect: true,
    guns: true,
    canCapture: false,
    value: 12,
    nerve: 7,
    can: ['battery', 'overWalls', 'powder', 'cannonade'],
    description: 'Fires at range 2-3 (2-4 from a hill or fort), over earthworks but not through woods, hills or buildings. Cannot move and fire in one turn. Helpless if caught at close range.',
  },
  horse: {
    label: 'Horse Artillery',
    move: 5,
    minRange: 2,
    maxRange: 2,
    indirect: false,
    guns: true,
    canCapture: false,
    value: 11,
    nerve: 7,
    can: ['battery', 'overWalls', 'cannonade'],
    description: 'Light guns with every gunner mounted, to keep up with the cavalry. Can move and fire, and fires back at range 2. Helpless up close.',
  },
  mortar: {
    label: 'Mortars',
    move: 2,
    minRange: 3,
    maxRange: 5,
    indirect: true,
    guns: true,
    canCapture: false,
    value: 12,
    nerve: 7,
    can: ['battery', 'lobs'],
    description: 'Lob heavy shells high over walls and trees: cover counts for 2 stars less against them. Range 3-5, the same from any ground. Cannot move and fire in one turn, or hit anything near.',
  },
  sharpshooter: {
    label: 'Sharpshooters',
    move: 4,
    moveBefore: 3,
    minRange: 1,
    maxRange: 3,
    rangeBefore: 2,
    indirect: true,
    guns: false,
    canCapture: false,
    value: 9,
    nerve: 7,
    can: ['hides'],
    description: 'Picked riflemen who pick off gun crews from 3 tiles, if no cover is in between. Cannot move and fire in one turn, and fire back only at an enemy beside them. An extra star of cover in woods, farms and towns.',
  },
  civilian: {
    label: 'Civilians',
    move: 4,
    moveBefore: 3,
    minRange: 1,
    maxRange: 0,
    indirect: true,
    guns: false,
    canCapture: false,
    value: 8,
    nerve: 0,
    can: ['noncombatant', 'inCare'],
    description: 'Families and their wagons, caught between the armies. They cannot fight, and are scattered by any attack.',
  },
  wagon: {
    label: 'Wagons',
    move: 4,
    minRange: 1,
    maxRange: 0,
    indirect: true,
    guns: false,
    canCapture: false,
    value: 8,
    nerve: 5,
    can: ['noncombatant', 'inCare', 'train'],
    description: "An army's food and ammunition on wheels. They cannot fight, and are taken by any attack.",
  },
  engineer: {
    label: 'Engineers',
    move: 4,
    moveBefore: 3,
    minRange: 1,
    maxRange: 2,
    rangeBefore: 1,
    indirect: false,
    guns: false,
    canCapture: false,
    value: 9,
    nerve: 6,
    can: ['builds', 'burns'],
    description: 'Pioneers with few rifles. Without moving, they lay a bridge, burn one, or dig earthworks.',
  },
  signal: {
    label: 'Signal Corps',
    move: 4,
    moveBefore: 3,
    minRange: 1,
    maxRange: 0,
    indirect: true,
    guns: false,
    canCapture: false,
    value: 8,
    nerve: 5,
    can: ['signals', 'train'],
    description: 'Flagmen who watch from high ground. On a hill, they watch 4 tiles around: friendly guns hit anything there 15% harder. They cannot fight.',
  },
  ambulance: {
    label: 'Ambulances',
    move: 4,
    minRange: 1,
    maxRange: 0,
    indirect: true,
    guns: false,
    canCapture: false,
    value: 4,
    nerve: 5,
    can: ['heals', 'noncombatant', 'train'],
    description: 'Stretcher-bearers and their wagons. They can move, then tend a unit beside them that has not attacked: it gets back up to 20 health. They cannot fight, and are easily taken.',
  },
  ordnance: {
    label: 'Ordnance Wagons',
    move: 4,
    minRange: 1,
    maxRange: 0,
    indirect: true,
    guns: false,
    canCapture: false,
    value: 8,
    nerve: 5,
    can: ['supplies', 'noncombatant', 'train'],
    description: 'Ammunition by the box. Under the Ammunition rule, a unit that starts its turn beside them is supplied in full. They cannot fight, and are easily taken.',
  },
  ironclad: {
    label: 'Ironclads',
    move: 3,
    minRange: 1,
    maxRange: 3,
    indirect: false,
    guns: true,
    canCapture: false,
    value: 16,
    nerve: 8,
    can: ['sails', 'overWalls', 'armored'],
    description: 'River warships in iron casemates. They keep to deep water, shell anything within 3 tiles, and shrug off rifle fire. Guns on land can hurt them.',
  },
  gunboat: {
    label: 'Gunboats',
    move: 5,
    minRange: 1,
    maxRange: 3,
    indirect: false,
    guns: true,
    canCapture: false,
    value: 12,
    nerve: 7,
    can: ['sails', 'overWalls'],
    description: 'Wooden "timberclad" steamers with heavy guns. Faster than the ironclads but far easier to hurt. They keep to deep water.',
  },
};

/** What rain does, in the words of the card, and whether it weakens an answer hand to hand too: a bayonet is as sharp wet. */
export const WET: { name: string; close: boolean } = { name: 'Wet powder', close: false };
/** The first rules by which the units of a commander who falls make a nerve check (src/engine/fall.ts, and `fires` in src/replay.ts). */
export const FALLS_SINCE = 59;

const [SHIPS_LESS, SHIPS_MORE] = [{ ships: 0.6 }, { ships: 1.5 }];
/** Round shot and shell are for men and ships. A gun is a small thing to hit. */
const GUNS_AT = { guns: 0.8, ...SHIPS_MORE };

/**
 * What each kind does and withstands (src/engine/hits.ts). `damage` is hand to hand, with bayonets, clubbed muskets and sabers, and `far`
 * is with muskets, rifles and guns. Nobody wore armor but the ships. Toughness is how hard a unit is to beat apart from that: a brigade
 * in line has 2, a crew at its guns or a few men on their own 1, and a ship 3 or 4.
 */
export const HITS: Record<UnitType, Hit> = {
  infantry: { class: 'foot', damage: 35, far: { damage: 25 }, armor: 0, toughness: 2, versus: SHIPS_LESS },
  // the saber: for guns whose crews have nothing to answer it with, for men on their own, and for wagons
  // 900 men, and each of them a larger target than a man on foot
  cavalry: { class: 'horse', damage: 27, charge: 0.25, armor: 0, toughness: 1, before: { toughness: 2 }, versus: { horse: 1.25, guns: 1.5, 'light troops': 1.5, wagons: 1.5, ships: 0 } },
  // carbines, and a quarter of the men with the horses
  dismounted: { class: 'foot', damage: 24, far: { damage: 19 }, armor: 0, toughness: 2, versus: SHIPS_LESS },
  artillery: { class: 'guns', damage: 0, far: { damage: 37, versus: GUNS_AT }, armor: 0, toughness: 1 },
  // lighter guns than the field batteries
  horse: { class: 'guns', damage: 0, far: { damage: 32, versus: GUNS_AT }, armor: 0, toughness: 1 },
  mortar: { class: 'guns', damage: 0, far: { damage: 32 }, armor: 0, toughness: 1 },
  // few rifles, but aimed: deadly to gun crews, a nuisance to a line of battle
  sharpshooter: { class: 'light troops', damage: 12, far: { damage: 22, versus: { guns: 1.8 } }, armor: 0, toughness: 1, versus: SHIPS_LESS },
  // a few rifles among the shovels
  engineer: { class: 'light troops', damage: 18, far: { damage: 12 }, armor: 0, toughness: 1, versus: SHIPS_LESS },
  ironclad: { class: 'ships', damage: 0, far: { damage: 30, versus: SHIPS_MORE }, armor: 10, toughness: 4 },
  gunboat: { class: 'ships', damage: 0, far: { damage: 24, versus: SHIPS_MORE }, armor: 2, toughness: 3 },
  // they cannot fight
  civilian: { class: 'civilians', damage: 0, armor: 0, toughness: 1 },
  wagon: { class: 'wagons', damage: 0, armor: 0, toughness: 1 },
  ordnance: { class: 'wagons', damage: 0, armor: 0, toughness: 1 },
  ambulance: { class: 'wagons', damage: 0, armor: 0, toughness: 1 },
  signal: { class: 'light troops', damage: 0, armor: 0, toughness: 1 },
};
/** The rules number of a replay (`fires` in src/replay.ts) from which HITS counts here. */
export const HITS_SINCE = 58;

const I = Infinity;

export const TERRAIN: Record<Terrain, TerrainInfo> = {
  plain: { label: 'Fields', defense: 1, cost: { infantry: 1, cavalry: 1, dismounted: 1, artillery: 1, horse: 1, sharpshooter: 1, civilian: 1, wagon: 1, ordnance: 1, engineer: 1, signal: 1, ambulance: 1, ironclad: I, gunboat: I, mortar: 1 } },
  road: { label: 'Road', defense: 0, cost: { infantry: 1, cavalry: 1, dismounted: 1, artillery: 1, horse: 1, sharpshooter: 1, civilian: 1, wagon: 1, ordnance: 1, engineer: 1, signal: 1, ambulance: 1, ironclad: I, gunboat: I, mortar: 1 } },
  rail: { label: 'Railroad', defense: 0, cost: { infantry: 1, cavalry: 1, dismounted: 1, artillery: 1, horse: 1, sharpshooter: 1, civilian: 1, wagon: 1, ordnance: 1, engineer: 1, signal: 1, ambulance: 1, ironclad: I, gunboat: I, mortar: 1 } },
  woods: { label: 'Woods', burns: 'burnt', defense: 2, cost: { infantry: 1, cavalry: 2, dismounted: 1, artillery: 2, horse: 2, sharpshooter: 1, civilian: 1, wagon: 2, ordnance: 2, engineer: 1, signal: 1, ambulance: 2, ironclad: I, gunboat: I, mortar: 2 } },
  hill: { label: 'Hill', defense: 3, cost: { infantry: 2, cavalry: 2, dismounted: 2, artillery: 2, horse: 2, sharpshooter: 2, civilian: 2, wagon: 2, ordnance: 2, engineer: 2, signal: 2, ambulance: 2, ironclad: I, gunboat: I, mortar: 2 } },
  river: { label: 'Creek', defense: 0, cost: { infantry: I, cavalry: I, dismounted: I, artillery: I, horse: I, sharpshooter: I, civilian: I, wagon: I, ordnance: I, engineer: I, signal: I, ambulance: I, ironclad: I, gunboat: I, mortar: I } },
  water: { label: 'Deep water', defense: 0, cost: { infantry: I, cavalry: I, dismounted: I, artillery: I, horse: I, sharpshooter: I, civilian: I, wagon: I, ordnance: I, engineer: I, signal: I, ambulance: I, ironclad: 1, gunboat: 1, mortar: I } },
  // only ships go there, slowly; see strikeMine in rules.ts
  mines: { label: 'Torpedoes', defense: 0, cost: { infantry: I, cavalry: I, dismounted: I, artillery: I, horse: I, sharpshooter: I, civilian: I, wagon: I, ordnance: I, engineer: I, signal: I, ambulance: I, ironclad: 2, gunboat: 2, mortar: I } },
  // a ship can shove through between the hulks, but it takes nearly all of her turn
  chain: { label: 'Chain of hulks', note: 'Old ships anchored in a row, holding up a heavy chain across the river to keep ships out. A gunboat can shove through, an ironclad cannot.', defense: 0, cost: { infantry: I, cavalry: I, dismounted: I, artillery: I, horse: I, sharpshooter: I, civilian: I, wagon: I, ordnance: I, engineer: I, signal: I, ambulance: I, ironclad: I, gunboat: 4, mortar: I } },
  ford: { label: 'Ford', defense: 0, cost: { infantry: 2, cavalry: 2, dismounted: 2, artillery: 3, horse: 3, sharpshooter: 2, civilian: 2, wagon: 3, ordnance: 3, engineer: 2, signal: 2, ambulance: 3, ironclad: I, gunboat: I, mortar: 2 } },
  bridge: { label: 'Bridge', defense: 0, cost: { infantry: 1, cavalry: 1, dismounted: 1, artillery: 1, horse: 1, sharpshooter: 1, civilian: 1, wagon: 1, ordnance: 1, engineer: 1, signal: 1, ambulance: 1, ironclad: I, gunboat: I, mortar: 1 } },
  house: { label: 'Farmhouse', burns: 'ruins', defense: 2, steadies: 1, cost: { infantry: 1, cavalry: 1, dismounted: 1, artillery: 1, horse: 1, sharpshooter: 1, civilian: 1, wagon: 1, ordnance: 1, engineer: 1, signal: 1, ambulance: 1, ironclad: I, gunboat: I, mortar: 1 } },
  town: { label: 'Village', burns: 'ruins', defense: 3, steadies: 1, cost: { infantry: 1, cavalry: 1, dismounted: 1, artillery: 1, horse: 1, sharpshooter: 1, civilian: 1, wagon: 1, ordnance: 1, engineer: 1, signal: 1, ambulance: 1, ironclad: I, gunboat: I, mortar: 1 } },
  lane: { label: 'Sunken road', defense: 3, cost: { infantry: 1, cavalry: 1, dismounted: 1, artillery: 1, horse: 1, sharpshooter: 1, civilian: 1, wagon: 1, ordnance: 1, engineer: 1, signal: 1, ambulance: 1, ironclad: I, gunboat: I, mortar: 1 } },
  fort: { label: 'Fort wall', defense: 3, cost: { infantry: 1, cavalry: 1, dismounted: 1, artillery: 1, horse: 1, sharpshooter: 1, civilian: 1, wagon: 1, ordnance: 1, engineer: 1, signal: 1, ambulance: 1, ironclad: I, gunboat: I, mortar: 1 } },
  works: { label: 'Earthworks', defense: 3, cost: { infantry: 1, cavalry: 2, dismounted: 1, artillery: 2, horse: 2, sharpshooter: 1, civilian: 1, wagon: 2, ordnance: 2, engineer: 1, signal: 1, ambulance: 2, ironclad: I, gunboat: I, mortar: 2 } },
  crater: { label: 'Crater', trap: 3, note: 'A trap, not cover: whoever is down in it is hit 30% harder from outside.', defense: 0, cost: { infantry: 3, cavalry: I, dismounted: 3, artillery: I, horse: I, sharpshooter: 3, civilian: I, wagon: I, ordnance: I, engineer: 3, signal: 3, ambulance: I, ironclad: I, gunboat: I, mortar: I } },
  ditch: { label: 'Ditch', trap: 3, note: 'Dug in front of a fort to trap attackers, not to fight from like earthworks: whoever is down in it is hit 30% harder from outside.', defense: 0, cost: { infantry: 2, cavalry: I, dismounted: 2, artillery: I, horse: I, sharpshooter: 2, civilian: I, wagon: I, ordnance: I, engineer: 2, signal: 2, ambulance: I, ironclad: I, gunboat: I, mortar: I } },
  corn: { label: 'Standing corn', note: 'Higher than a man. It hides whoever is in it, until somebody is hit there: then the bullets have cut it down, and it gives no more cover.', defense: 2, cost: { infantry: 1, cavalry: 2, dismounted: 1, artillery: 2, horse: 2, sharpshooter: 1, civilian: 1, wagon: 2, ordnance: 2, engineer: 1, signal: 1, ambulance: 2, ironclad: I, gunboat: I, mortar: 2 } },
  stubble: { label: 'Trampled corn', note: 'Bullets have cut the corn down, and it hides nobody.', defense: 0, cost: { infantry: 1, cavalry: 1, dismounted: 1, artillery: 1, horse: 1, sharpshooter: 1, civilian: 1, wagon: 1, ordnance: 1, engineer: 1, signal: 1, ambulance: 1, ironclad: I, gunboat: I, mortar: 1 } },
  burnt: { label: 'Burnt woods', note: 'The woods that stood here have burnt down. The black trunks hide nobody.', defense: 0, cost: { infantry: 1, cavalry: 1, dismounted: 1, artillery: 1, horse: 1, sharpshooter: 1, civilian: 1, wagon: 1, ordnance: 1, engineer: 1, signal: 1, ambulance: 1, ironclad: I, gunboat: I, mortar: 1 } },
  ruins: { label: 'Ruins', note: 'The buildings that stood here have burnt down, and give no cover.', defense: 0, cost: { infantry: 1, cavalry: 1, dismounted: 1, artillery: 1, horse: 1, sharpshooter: 1, civilian: 1, wagon: 1, ordnance: 1, engineer: 1, signal: 1, ambulance: 1, ironclad: I, gunboat: I, mortar: 1 } },
  spikes: { label: 'Spiked logs', burns: 'plain', trap: 2, note: 'Logs with sharpened stakes, to stop a charge. Men on foot push through slowly, and are hit 20% harder from outside. Horses, guns and wagons cannot cross. Engineers can clear them.', defense: 0, cost: { infantry: 2, cavalry: I, dismounted: 2, artillery: I, horse: I, sharpshooter: 2, civilian: 2, wagon: I, ordnance: I, engineer: 1, signal: 2, ambulance: I, ironclad: I, gunboat: I, mortar: I } },
  wire: { label: 'Stumps and wire', trap: 1, note: 'Wire tied from stump to stump, stakes or a palisade, to hold up a charge. Men on foot push through slowly, and are hit 10% harder from outside. Guns and wagons cannot cross.', defense: 0, cost: { infantry: 2, cavalry: 3, dismounted: 2, artillery: I, horse: I, sharpshooter: 2, civilian: 2, wagon: I, ordnance: I, engineer: 1, signal: 2, ambulance: I, ironclad: I, gunboat: I, mortar: I } },
  mud: { label: 'Deep mud', defense: 0, cost: { infantry: 2, cavalry: 3, dismounted: 2, artillery: 3, horse: 3, sharpshooter: 2, civilian: 2, wagon: I, ordnance: I, engineer: 2, signal: 2, ambulance: 3, ironclad: I, gunboat: I, mortar: 3 } },
  rock: { label: 'Cliff', note: 'Rock too steep to climb. Nobody can cross it, but units can fire over it.', defense: 0, cost: { infantry: I, cavalry: I, dismounted: I, artillery: I, horse: I, sharpshooter: I, civilian: I, wagon: I, ordnance: I, engineer: I, signal: I, ambulance: I, ironclad: I, gunboat: I, mortar: I } },
  mountain: { label: 'Mountain', note: 'Nobody can cross it or fire over it.', defense: 0, cost: { infantry: I, cavalry: I, dismounted: I, artillery: I, horse: I, sharpshooter: I, civilian: I, wagon: I, ordnance: I, engineer: I, signal: I, ambulance: I, ironclad: I, gunboat: I, mortar: I } },
  boulders: { label: 'Boulders', note: 'Only units on foot can climb in among them.', defense: 3, cost: { infantry: 2, cavalry: I, dismounted: 2, artillery: I, horse: I, sharpshooter: 2, civilian: 2, wagon: I, ordnance: I, engineer: 2, signal: 2, ambulance: I, ironclad: I, gunboat: I, mortar: I } },
  ravine: { label: 'Ravine', note: 'Only units on foot can climb down into it and out again.', defense: 2, cost: { infantry: 2, cavalry: I, dismounted: 2, artillery: I, horse: I, sharpshooter: 2, civilian: 2, wagon: I, ordnance: I, engineer: 2, signal: 2, ambulance: I, ironclad: I, gunboat: I, mortar: I } },
  swamp: { label: 'Swamp', note: 'Units on foot wade through it slowly, without cover. Nobody else can cross.', defense: 0, cost: { infantry: 3, cavalry: I, dismounted: 3, artillery: I, horse: I, sharpshooter: 3, civilian: 3, wagon: I, ordnance: I, engineer: 3, signal: 3, ambulance: I, ironclad: I, gunboat: I, mortar: I } },
  wall: { label: 'City wall', note: 'A wall of stone that nobody can cross until it is battered down.', defense: 0, cost: { infantry: I, cavalry: I, dismounted: I, artillery: I, horse: I, sharpshooter: I, civilian: I, wagon: I, ordnance: I, engineer: I, signal: I, ambulance: I, ironclad: I, gunboat: I, mortar: I } },
  breach: { label: 'Breach', note: 'A wall battered down to rubble.', defense: 0, cost: { infantry: I, cavalry: I, dismounted: I, artillery: I, horse: I, sharpshooter: I, civilian: I, wagon: I, ordnance: I, engineer: I, signal: I, ambulance: I, ironclad: I, gunboat: I, mortar: I } },
  objective: { label: 'Objective', defense: 3, cost: { infantry: 1, cavalry: 1, dismounted: 1, artillery: 1, horse: 1, sharpshooter: 1, civilian: 1, wagon: 1, ordnance: 1, engineer: 1, signal: 1, ambulance: 1, ironclad: I, gunboat: I, mortar: 1 } },
};

/** Attacks a unit can make before it runs out. The kinds that are missing here never do: ships carry their own magazine. */
export const VOLLEYS: Partial<Record<UnitType, number>> = { infantry: 4, cavalry: 4, dismounted: 4, sharpshooter: 4, engineer: 4, artillery: 3, horse: 3 };

/** The wagons the Ammunition rule gives each part of a line that has none. */
export const SUPPLY_WAGON: { type: UnitType; id: string; name: string; leader: string } = { type: 'ordnance', id: 'ordnance', name: 'Ordnance Wagons', leader: 'Ammunition for the line' };

/**
 * Roughly how many men one unit at full strength stands for, by kind: an infantry brigade, a cavalry
 * brigade, a battalion of guns. Only the proportions matter in a real battle, where they are scaled to
 * the army's real size.
 */
/** The same in a sentence, for the battle summary of a battle with no real one beside it. */
export const MEN_NOTE = 'an infantry brigade is about 1,500 men, a cavalry brigade 900 and a battalion of guns 300.';

export const MEN: Record<UnitType, number> = {
  infantry: 1500,
  cavalry: 900,
  dismounted: 900,
  artillery: 300,
  horse: 250,
  sharpshooter: 500,
  civilian: 0,
  wagon: 0,
  ordnance: 0,
  engineer: 600,
  signal: 100,
  ambulance: 0,
  ironclad: 200,
  gunboat: 150,
  mortar: 250,
};

/** The chance that an attack by each kind of unit starts a fire: shells, ships' guns, muskets, and the carbines of men on horses. */
const [SHELL, SHIP, MUSKET, CARBINE] = [0.35, 0.1, 0.05, 0.03];
export const FIRE_CHANCE: Partial<Record<UnitType, number>> = {
  artillery: SHELL, horse: SHELL, mortar: SHELL, ironclad: SHIP, gunboat: SHIP, infantry: MUSKET, sharpshooter: MUSKET, engineer: MUSKET, dismounted: MUSKET, cavalry: CARBINE,
};

/** What each kind of unit takes off the crab at full strength. */
export const CRAB_HURTS: Record<UnitType, number> = { infantry: 40, cavalry: 34, dismounted: 30, artillery: 60, horse: 44, sharpshooter: 36, civilian: 0, wagon: 0, ordnance: 0, engineer: 20, signal: 0, ambulance: 0, ironclad: 60, gunboat: 50, mortar: 55 };

/** The order of the kinds in a list of an army's units: the few that are easily lost come before the many. */
export const ROSTER_ORDER: UnitType[] = ['artillery', 'horse', 'mortar', 'ironclad', 'gunboat', 'cavalry', 'dismounted', 'sharpshooter', 'engineer', 'signal', 'ambulance', 'ordnance', 'wagon', 'civilian', 'infantry'];
