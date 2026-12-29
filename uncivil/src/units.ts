// The kinds of unit of this war: what each is called and can do, what it does to each of the others, and what ground costs it.
// The rules (src/engine) ask for what a kind can do, never for a kind by its name: another war brings a file like this one.

import type { TerrainInfo, UnitStats } from '@core/engine/data';
import type { Hit } from '@core/engine/hits';
import type { Terrain } from '@core/engine/types';

/** Every kind of unit. A new one also goes on the Unit types screen, with its notes in ui/unitNotes.ts, how it sounds in ui/unitLooks.ts and its pictures in ui/unitPictures.ts, even if it cannot fight. */
export type UnitType = 'infantry' | 'cavalry' | 'dismounted' | 'artillery' | 'horse' | 'sharpshooter' | 'civilian' | 'wagon' | 'engineer' | 'signal' | 'ambulance' | 'ordnance' | 'ironclad' | 'gunboat' | 'mortar';

/** The kind that stands for men on foot: the computer measures the way to a place as they would walk it, and it is the line that presses an attack home. */
export const FOOT: UnitType = 'infantry';

export const UNIT_STATS: Record<UnitType, UnitStats> = {
  infantry: {
    label: 'Infantry',
    move: 3,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: true,
    value: 10,
    nerve: 6,
    can: ['digs', 'burns'],
    description: 'The backbone of the army. Slow, sturdy, and the arm that seizes objectives.',
  },
  cavalry: {
    label: 'Cavalry',
    move: 6,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: false,
    value: 11,
    nerve: 6,
    can: ['rides'],
    afoot: 'dismounted',
    description: 'Fast, and deadly against guns. At the side of a unit and behind it, it does twice the extra damage that others do. Suffers charging formed infantry from the front.',
  },
  // cavalry on foot, under the Dismounted cavalry rule: one man in four is holding the horses
  dismounted: {
    label: 'Dismounted Cavalry',
    move: 3,
    minRange: 1,
    maxRange: 1,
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
    move: 3,
    minRange: 1,
    maxRange: 2,
    indirect: true,
    guns: false,
    canCapture: false,
    value: 9,
    nerve: 7,
    can: ['hides'],
    description: 'Picked riflemen who pick off gun crews from 2 tiles, if no cover is in between. Cannot move and fire in one turn and never fire back. An extra star of cover in woods, farms and towns.',
  },
  civilian: {
    label: 'Civilians',
    move: 3,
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
    move: 3,
    minRange: 1,
    maxRange: 1,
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
    move: 3,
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
    description: 'Stretcher-bearers and their wagons. They can move, then tend a unit beside them that has not attacked: it gets back up to 2 health. They cannot fight, and are easily taken.',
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

/** What rain does, in the words of the card, and whether it weakens an answer hand to hand too. */
export const WET: { name: string; close: boolean } = { name: 'Wet powder', close: true };
/** Whether the units of a commander who falls make a nerve check (src/engine/fall.ts). */
export const COMMANDER_FALLS: boolean = false;

/** A damage, an armor and a toughness for each kind (src/engine/hits.ts). This war has the table below instead. */
export const HITS: Record<UnitType, Hit> | null = null;

/**
 * Base damage (% of a full-strength defender) a full-strength attacker deals
 * on open ground. Rows are attackers, columns are defenders.
 */
export const BASE_DAMAGE: Record<UnitType, Record<UnitType, number>> = {
  infantry: { infantry: 40, cavalry: 45, dismounted: 40, artillery: 55, horse: 55, sharpshooter: 45, civilian: 60, wagon: 60, ordnance: 60, engineer: 50, signal: 60, ambulance: 60, ironclad: 12, gunboat: 30, mortar: 55 },
  cavalry: { infantry: 30, cavalry: 40, dismounted: 30, artillery: 60, horse: 60, sharpshooter: 60, civilian: 70, wagon: 70, ordnance: 70, engineer: 55, signal: 65, ambulance: 70, ironclad: 6, gunboat: 20, mortar: 60 },
  // carbines, and a quarter of the men with the horses
  dismounted: { infantry: 30, cavalry: 36, dismounted: 30, artillery: 42, horse: 42, sharpshooter: 36, civilian: 60, wagon: 60, ordnance: 60, engineer: 42, signal: 60, ambulance: 60, ironclad: 8, gunboat: 20, mortar: 42 },
  artillery: { infantry: 45, cavalry: 45, dismounted: 45, artillery: 40, horse: 40, sharpshooter: 35, civilian: 60, wagon: 60, ordnance: 60, engineer: 50, signal: 60, ambulance: 60, ironclad: 30, gunboat: 55, mortar: 40 },
  // lighter guns than the field batteries
  horse: { infantry: 38, cavalry: 40, dismounted: 38, artillery: 35, horse: 35, sharpshooter: 35, civilian: 55, wagon: 55, ordnance: 55, engineer: 45, signal: 55, ambulance: 55, ironclad: 22, gunboat: 45, mortar: 35 },
  // few rifles, but aimed: deadly to gun crews, a nuisance to a line of battle
  sharpshooter: { infantry: 25, cavalry: 25, dismounted: 25, artillery: 55, horse: 55, sharpshooter: 30, civilian: 45, wagon: 45, ordnance: 45, engineer: 50, signal: 60, ambulance: 45, ironclad: 10, gunboat: 30, mortar: 55 },
  // civilians cannot fight
  civilian: { infantry: 0, cavalry: 0, dismounted: 0, artillery: 0, horse: 0, sharpshooter: 0, civilian: 0, wagon: 0, ordnance: 0, engineer: 0, signal: 0, ambulance: 0, ironclad: 0, gunboat: 0, mortar: 0 },
  wagon: { infantry: 0, cavalry: 0, dismounted: 0, artillery: 0, horse: 0, sharpshooter: 0, civilian: 0, wagon: 0, ordnance: 0, engineer: 0, signal: 0, ambulance: 0, ironclad: 0, gunboat: 0, mortar: 0 },
  signal: { infantry: 0, cavalry: 0, dismounted: 0, artillery: 0, horse: 0, sharpshooter: 0, civilian: 0, wagon: 0, ordnance: 0, engineer: 0, signal: 0, ambulance: 0, ironclad: 0, gunboat: 0, mortar: 0 },
  ambulance: { infantry: 0, cavalry: 0, dismounted: 0, artillery: 0, horse: 0, sharpshooter: 0, civilian: 0, wagon: 0, ordnance: 0, engineer: 0, signal: 0, ambulance: 0, ironclad: 0, gunboat: 0, mortar: 0 },
  ordnance: { infantry: 0, cavalry: 0, dismounted: 0, artillery: 0, horse: 0, sharpshooter: 0, civilian: 0, wagon: 0, ordnance: 0, engineer: 0, signal: 0, ambulance: 0, ironclad: 0, gunboat: 0, mortar: 0 },
  // heavy naval guns
  ironclad: { infantry: 36, cavalry: 36, dismounted: 36, artillery: 38, horse: 38, sharpshooter: 32, civilian: 60, wagon: 60, ordnance: 60, engineer: 45, signal: 55, ambulance: 60, ironclad: 25, gunboat: 45, mortar: 38 },
  gunboat: { infantry: 28, cavalry: 28, dismounted: 28, artillery: 30, horse: 30, sharpshooter: 25, civilian: 50, wagon: 50, ordnance: 50, engineer: 36, signal: 45, ambulance: 50, ironclad: 12, gunboat: 32, mortar: 30 },
  // heavy shells dropped from above; a ship under way is hard to hit with one
  mortar: { infantry: 38, cavalry: 30, dismounted: 38, artillery: 45, horse: 40, sharpshooter: 35, civilian: 55, wagon: 55, ordnance: 55, engineer: 45, signal: 55, ambulance: 55, ironclad: 20, gunboat: 25, mortar: 42 },
  // a few rifles among the shovels
  engineer: { infantry: 20, cavalry: 22, dismounted: 20, artillery: 30, horse: 30, sharpshooter: 22, civilian: 40, wagon: 40, ordnance: 40, engineer: 25, signal: 35, ambulance: 40, ironclad: 6, gunboat: 15, mortar: 30 },
};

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
  rock: { label: 'Cliff', note: 'Rock too steep to climb. Nobody can cross it.', defense: 0, cost: { infantry: I, cavalry: I, dismounted: I, artillery: I, horse: I, sharpshooter: I, civilian: I, wagon: I, ordnance: I, engineer: I, signal: I, ambulance: I, ironclad: I, gunboat: I, mortar: I } },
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
 * the army's real size; a random battle uses them as they are.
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
