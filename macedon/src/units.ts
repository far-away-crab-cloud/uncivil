// The kinds of unit of this war: what each is called and can do, what it does to each of the others, and what ground costs it.
// The rules (src/engine) ask for what a kind can do, never for a kind by its name.

import type { TerrainInfo, UnitStats } from '@core/engine/data';
import type { Hit } from '@core/engine/hits';
import type { Terrain } from '@core/engine/types';

/** For replays from before HITS. */
export { BASE_DAMAGE } from './oldDamage';

/** Every kind of unit. A new one also needs its notes (ui/unitNotes.ts), how it sounds (ui/unitLooks.ts) and its pictures (ui/unitPictures.ts). */
export type UnitType = 'pike' | 'guard' | 'hoplite' | 'levy' | 'lancer' | 'lighthorse' | 'horsearcher' | 'javelin' | 'archer' | 'chariot' | 'bowchariot' | 'elephant' | 'galley' | 'ramship' | 'transport' | 'garrison' | 'engine' | 'hero' | 'legion' | 'cohort' | 'triarii' | 'warband' | 'slinger' | 'trooper';

/** The kind that stands for men on foot: the computer measures the way to a place as they would walk it. */
export const FOOT: UnitType = 'hoplite';

/**
 * Men on foot move 4 tiles and horses 7, and armor of 3 or more (HITS below) costs them 1. The phalanx is the one exception: it is
 * slow for its pikes. Chariots, elephants, ships and engines have numbers of their own.
 */
export const UNIT_STATS: Record<UnitType, UnitStats> = {
  pike: {
    label: 'Phalanx',
    move: 3,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: true,
    value: 12,
    nerve: 7,
    can: ['frontStrong'],
    description: 'Men in deep ranks with pikes twice the length of a spear. Nothing breaks it from the front. Its sides and its back are another matter.',
  },
  guard: {
    label: 'Guards',
    move: 3,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: true,
    value: 12,
    nerve: 8,
    description: 'The picked men on foot: the shield bearers of Alexander, the apple bearers of the Great King. Steadier than anyone, and quicker to turn than a phalanx.',
  },
  hoplite: {
    label: 'Hoplites',
    move: 3,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: true,
    value: 10,
    nerve: 6,
    description: 'Greek heavy infantry with spear and great round shield. Both armies have them: allies with Alexander, hired men with Darius.',
  },
  levy: {
    label: 'Levies',
    move: 4,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: true,
    value: 6,
    nerve: 4,
    description: 'Men called up from the provinces of the empire, with little armor and less training. There are a great many of them.',
  },
  lancer: {
    label: 'Heavy cavalry',
    move: 6,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: false,
    value: 13,
    nerve: 7,
    can: ['rides', 'horses'],
    afoot: 'trooper',
    description: 'Armored horsemen who charge home with the lance: the Companions and the Thessalians, the Bactrians and the Great King\'s kinsmen. They decide the battle on the wings.',
  },
  // Heavy cavalry that has got down. At Cannae the horsemen of both sides did (Polybius 3.115), and Alexander had half of his Companions
  // ready to fight on foot among the others at Pelium (Arrian 1.6). For the horse of Persia there is no such account: it has this as the kind it is.
  // Light horse and horse archers stay in the saddle.
  trooper: {
    label: 'Horsemen on foot',
    move: 3,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: true,
    value: 11,
    nerve: 7,
    mounted: 'lancer',
    description: 'Heavy cavalry that has got down to fight. They can seize a place that they have ridden to, and hold it until the infantry comes. Some of them stay behind with the horses.',
  },
  lighthorse: {
    label: 'Light cavalry',
    move: 7,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: false,
    value: 9,
    nerve: 5,
    can: ['rides', 'horses'],
    description: 'Scouts and lancers without armor. Fast enough to get around a flank, and to get away again.',
  },
  horsearcher: {
    label: 'Horse archers',
    move: 7,
    minRange: 1,
    maxRange: 2,
    indirect: false,
    guns: false,
    canCapture: false,
    value: 10,
    nerve: 5,
    can: ['horses'],
    description: 'Riders of the steppe who shoot from the saddle, close in when a line wavers, and are gone when it turns on them.',
  },
  javelin: {
    label: 'Javelineers',
    move: 4,
    minRange: 1,
    maxRange: 2,
    indirect: false,
    guns: false,
    canCapture: false,
    value: 8,
    nerve: 5,
    description: 'Light men on foot who throw and fall back. They are the answer to chariots and elephants, whose drivers they bring down.',
  },
  archer: {
    label: 'Archers',
    move: 4,
    minRange: 1,
    maxRange: 3,
    indirect: true,
    guns: false,
    canCapture: false,
    value: 8,
    nerve: 5,
    description: 'Bowmen. They wear a line down from a distance, and do not stand when it reaches them.',
  },
  chariot: {
    label: 'Scythed chariots',
    move: 6,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: false,
    value: 8,
    nerve: 0,
    can: ['oneCharge', 'horses'],
    description: 'Four horses and blades on the wheels. One charge, straight ahead, and then they are spent. A line that opens lets them through unharmed.',
  },
  bowchariot: {
    label: 'Indian chariots',
    move: 5,
    minRange: 1,
    maxRange: 2,
    indirect: false,
    guns: false,
    canCapture: false,
    value: 10,
    nerve: 5,
    can: ['horses'],
    description: 'Four horses and six men to a chariot: two archers, two men with shields, and two drivers who throw javelins. It has no blades on its wheels. It rides up, shoots, and rides away.',
  },
  elephant: {
    label: 'Elephants',
    move: 3,
    minRange: 1,
    maxRange: 2,
    rangeBefore: 1,
    indirect: false,
    guns: false,
    canCapture: false,
    value: 14,
    nerve: 6,
    can: ['frightensHorses'],
    description: 'A driver, and riders with bows and javelins on its back. Horses that have never met one will not go near it. Hit hard, it may turn and run through its own side.',
  },
  galley: {
    label: 'War galleys',
    move: 5,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: false,
    value: 10,
    nerve: 6,
    can: ['sails'],
    description: 'Ships of three banks of oars with a bronze ram at the bow, and archers on deck. They sink other ships, and keep them away from the ones that carry the rams and the troops.',
  },
  ramship: {
    label: 'Siege ships',
    move: 3,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: false,
    value: 12,
    nerve: 6,
    can: ['sails', 'batters', 'stuns'],
    description: 'Two ships lashed side by side, with a ram or a tower built across them. Slow, and helpless against a galley, but they batter down a wall from the sea.',
  },
  transport: {
    label: 'Troop ships',
    move: 4,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: false,
    value: 12,
    nerve: 6,
    can: ['sails'],
    description: 'Ships with soldiers aboard and gangways at the bow. They put them ashore where the wall is down or a quay is free. If the ship is sunk, the soldiers go with it.',
  },
  garrison: {
    label: 'Wall guards',
    move: 4,
    minRange: 1,
    maxRange: 3,
    rangeBefore: 2,
    indirect: false,
    guns: false,
    canCapture: true,
    value: 9,
    nerve: 6,
    description: 'The men of a city on its wall, with bows, stones and whatever else can be thrown down. Only they can stand on the wall, and they are hard to hurt there.',
  },
  engine: {
    label: 'Siege engines',
    move: 1,
    minRange: 2,
    maxRange: 6,
    indirect: true,
    guns: false,
    canCapture: false,
    value: 12,
    nerve: 6,
    can: ['batters', 'overWalls', 'lobs', 'scatters', 'stuns'],
    description: 'Stone throwers and a ram under a shed of hides, pushed forward a few paces at a time. They throw over a wall at the men on it, and at the wall itself, to batter it.',
  },
  legion: {
    label: 'Legionaries',
    move: 3,
    minRange: 1,
    maxRange: 2,
    rangeBefore: 1,
    indirect: false,
    guns: false,
    canCapture: true,
    value: 11,
    nerve: 6,
    can: ['relieves'],
    description: 'Roman citizens with a long shield, two heavy javelins and a short sword. They stand in lines, one behind the other: when the first is tired, the second goes through and takes its place.',
  },
  // Caesar's, a century and a half later: every man is armed alike, and paid. The one who fought beside him against horsemen kept his javelin in his hand (Plutarch, Caesar 45)
  cohort: {
    label: "Caesar's legionaries",
    move: 3,
    minRange: 1,
    maxRange: 2,
    rangeBefore: 1,
    indirect: false,
    guns: false,
    canCapture: true,
    value: 12,
    nerve: 7,
    can: ['relieves'],
    description: 'Soldiers for a living: every man with the same mail, helmet and long shield, two heavy javelins and a short sword. They can build a camp, a bridge or a wall nineteen miles long, and carry the stakes for it on their backs.',
  },
  triarii: {
    label: 'Triarii',
    move: 3,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: true,
    value: 11,
    nerve: 8,
    can: ['relieves'],
    description: 'The oldest soldiers of a legion, with long spears, in the last line. They kneel until they are needed. "It has come to the triarii" is what a Roman says when things are bad.',
  },
  warband: {
    label: 'Warriors',
    move: 4,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: true,
    value: 8,
    nerve: 5,
    can: ['givesGround'],
    description: 'Celts, Spaniards and Ligurians with swords and tall shields, who fight for whoever pays, or for their own fields. The first rush is the best of them. The second best is going back slowly.',
  },
  slinger: {
    label: 'Slingers',
    move: 4,
    minRange: 1,
    maxRange: 3,
    indirect: true,
    guns: false,
    canCapture: false,
    value: 8,
    nerve: 5,
    description: 'Men of the Balearic Islands, who learn it as boys: their mothers put their bread up as the target. They throw as far as a bow of these armies shoots.',
  },
  // one person, and the guard around him: Alexander with the Royal Squadron, the Great King with his Kinsmen
  hero: {
    label: 'Hero',
    move: 6,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: false,
    value: 18,
    nerve: 8,
    can: ['rides', 'horses', 'inspires'],
    description: 'A king in the thick of it, with his own guard around him. He can fight a unit of infantry alone, and the men beside him stand firmer for seeing him there.',
  },
};

const FOOT_AT_SHIPS = { ships: 0.5 };
/** Javelins and arrows bring down the drivers of chariots and elephants. */
const AT_DRIVERS = { elephants: 1.5, chariots: 1.5 };
/** What rain does, in the words of the card, and whether it weakens an answer hand to hand too: a sword is as sharp wet. */
export const WET: { name: string; close: boolean } = { name: 'Rain', close: false };
/** The first rules by which the units of a commander who falls make a nerve check (src/engine/fall.ts, and `fires` in src/replay.ts). Armies here were one man's, and went when he did. */
export const FALLS_SINCE = 54;

/**
 * What each kind does and withstands (src/engine/hits.ts). Armor is what they wear and carry: 4 is a great shield, a helmet and
 * a body of bronze or mail, 0 is a tunic. Toughness is how hard they are to beat apart from that: depth of ranks, size, a guard who
 * takes the blows. 1 is the least. Foot against foot has no multiplier: the three numbers settle it.
 */
export const HITS: Record<UnitType, Hit> = {
  // its pikes keep the enemy off; its shield is small
  pike: { class: 'foot', damage: 20, armor: 2, toughness: 3, versus: FOOT_AT_SHIPS },
  guard: { class: 'foot', damage: 21, armor: 3, toughness: 2, versus: FOOT_AT_SHIPS },
  hoplite: { class: 'foot', damage: 20, armor: 4, toughness: 1, versus: FOOT_AT_SHIPS },
  // little on them, but 3,000 men take long to wear down. That they run early is their Nerve
  levy: { class: 'foot', damage: 14, armor: 1, toughness: 2, before: { toughness: 1 }, versus: FOOT_AT_SHIPS },
  // each man carries two pila to throw, and then there is the sword (Polybius 6.23); and it opens its ranks for elephants
  legion: { class: 'foot', damage: 21, far: { damage: 14, versus: FOOT_AT_SHIPS, throws: 2 }, armor: 4, toughness: 2, versus: { elephants: 1.25, ...FOOT_AT_SHIPS } },
  // the same two pila and the same sword, and mail for every man; and against horsemen he keeps the pilum in his hand (Plutarch, Caesar 45, of Pharsalus)
  cohort: { class: 'foot', damage: 21, far: { damage: 14, versus: FOOT_AT_SHIPS, throws: 2 }, armor: 5, toughness: 2, before: { armor: 4 }, versus: { horse: 1.25, ...FOOT_AT_SHIPS } },
  // long spears, for whoever comes on a horse
  triarii: { class: 'foot', damage: 21, armor: 4, toughness: 2, before: { toughness: 1 }, versus: { horse: 1.25, ...FOOT_AT_SHIPS } },
  // Gauls and Iberians: as hard to beat as a phalanx, and with nothing on that would stop a sword
  warband: { class: 'foot', damage: 18, charge: 0.25, armor: 0, toughness: 3, versus: FOOT_AT_SHIPS },
  // arrows, stones and hot sand from the wall: worst for the ships that must lie under it
  garrison: { class: 'foot', damage: 14, far: { damage: 14, versus: { ships: 1.5 } }, armor: 2, toughness: 1, versus: { ships: 1.5 } },
  // they throw and shoot for their living, and have a knife for the rest
  javelin: { class: 'light troops', damage: 10, far: { damage: 14, versus: AT_DRIVERS }, armor: 0, toughness: 2 },
  archer: { class: 'light troops', damage: 8, far: { damage: 14, versus: AT_DRIVERS }, armor: 0, toughness: 1 },
  slinger: { class: 'light troops', damage: 8, far: { damage: 13 }, armor: 0, toughness: 1 },
  // horses will not go near an elephant, or into the sea
  lancer: { class: 'horse', damage: 22, charge: 0.3, armor: 3, toughness: 2, versus: { elephants: 0.5, ships: 0 } },
  // in armor made for the saddle, without the large shield of men who always fight on foot
  trooper: { class: 'foot', damage: 17, armor: 3, toughness: 1, versus: FOOT_AT_SHIPS },
  lighthorse: { class: 'horse', damage: 18, charge: 0.15, armor: 0, toughness: 2, versus: { foot: 0.75, elephants: 0.5, ships: 0 } },
  horsearcher: { class: 'horse', damage: 10, far: { damage: 14, versus: { ships: 0 } }, armor: 0, toughness: 2, versus: { ships: 0 } },
  // Alexander at the Granicus: whatever he rides at, he rides through, the hedge of pikes excepted
  hero: { class: 'horse', damage: 25, charge: 0.3, armor: 4, toughness: 3, versus: { elephants: 0.75, ships: 0 } },
  // riders with bows and javelins are well known of the Indian ones. Whether Carthage's smaller ones carried more than a driver is disputed
  // few men, and one horse down stops a chariot
  chariot: { class: 'chariots', damage: 14, armor: 0, toughness: 1, before: { toughness: 2 }, versus: { foot: 1.5, ships: 0 } },
  // two shields for six men, and no scythes: it is made to shoot from, and not to ride into a line (Curtius 8.14.2 to 8.14.3)
  bowchariot: { class: 'chariots', damage: 10, far: { damage: 14, versus: { ships: 0 } }, armor: 0, toughness: 3, versus: { ships: 0 } },
  // light troops get out of its way
  elephant: { class: 'elephants', damage: 18, far: { damage: 10, versus: { ships: 0 } }, armor: 0, toughness: 4, versus: { horse: 1.5, 'light troops': 0.75, ships: 0 } },
  // the ram at the bow for other ships, and the archers on deck for everybody else
  galley: { class: 'ships', damage: 12, armor: 0, toughness: 4, versus: { ships: 2 } },
  // the men on the wall go down with it
  ramship: { class: 'ships', damage: 8, armor: 0, toughness: 4, versus: { ships: 1.5 }, exactly: { garrison: 75 } },
  transport: { class: 'ships', damage: 9, armor: 0, toughness: 4 },
  // a stone of half a hundredweight; and the engine itself is built of beams
  engine: { class: 'engines', damage: 0, far: { damage: 70 }, armor: 3, toughness: 3, crushes: true },
};

/** The rules number of a replay (`fires` in src/replay.ts) from which HITS counts here. */
export const HITS_SINCE = 52;

const I = Infinity;
/** What a tile costs men on foot, horses, chariots (and siege engines) and elephants; then ships, and the men of a city's wall, who go where men on foot do unless it says otherwise. */
const cost = (foot: number, horse: number, wheels: number, elephant: number, ship = I, onWall = foot): Record<UnitType, number> => ({ galley: ship, ramship: ship, transport: ship, garrison: onWall, engine: wheels, legion: foot, cohort: foot, triarii: foot, warband: foot, slinger: foot, trooper: foot, pike: foot, guard: foot, hoplite: foot, levy: foot, javelin: foot, archer: foot, lancer: horse, hero: horse, lighthorse: horse, horsearcher: horse, chariot: wheels, bowchariot: wheels, elephant });
const NONE = cost(I, I, I, I);

// (the engine lists every kind of ground it knows; the ones this war has no use for cost what the nearest of its own does)
export const TERRAIN: Record<Terrain, TerrainInfo> = {
  plain: { label: 'Plain', defense: 0, cost: cost(1, 1, 1, 1) },
  road: { label: 'Road', defense: 0, cost: cost(1, 1, 1, 1) },
  rail: { label: 'Track', defense: 0, cost: cost(1, 1, 1, 1) },
  woods: { label: 'Woods', burns: 'burnt', defense: 2, cost: cost(1, 2, I, 2) },
  hill: { label: 'Hill', defense: 2, cost: cost(2, 2, 3, 2) },
  river: { label: 'Stream', defense: 0, cost: NONE },
  water: { label: 'Deep water', defense: 0, cost: cost(I, I, I, I, 1, I) },
  mines: { label: 'Deep water', defense: 0, cost: NONE },
  chain: { label: 'Deep water', defense: 0, cost: NONE },
  ford: { label: 'Ford', defense: 0, cost: cost(2, 2, 3, 2) },
  bridge: { label: 'Bridge', defense: 0, cost: cost(1, 1, 1, 1) },
  house: { label: 'Farm', burns: 'ruins', defense: 2, steadies: 1, cost: cost(1, 1, 2, 1) },
  town: { label: 'Village', burns: 'ruins', defense: 3, steadies: 1, cost: cost(1, 1, 2, 1) },
  lane: { label: 'Sunken road', defense: 3, cost: cost(1, 1, 2, 1) },
  fort: { label: 'Wall', defense: 3, cost: cost(1, 2, I, I) },
  works: { label: 'Camp wall', note: 'The ditch and the stakes around a camp.', defense: 3, steadies: 1, cost: cost(1, 2, I, 2) },
  crater: { label: 'Pit', trap: 3, defense: 0, cost: cost(3, I, I, I) },
  ditch: { label: 'Ditch', trap: 3, defense: 0, cost: cost(2, I, I, I) },
  corn: { label: 'Standing grain', defense: 1, cost: cost(1, 1, 2, 1) },
  stubble: { label: 'Trampled grain', defense: 0, cost: cost(1, 1, 1, 1) },
  burnt: { label: 'Burnt woods', defense: 0, cost: cost(1, 1, 2, 1) },
  ruins: { label: 'Ruins', defense: 0, cost: cost(1, 1, 2, 1) },
  // Curtius has Darius sow the ground with iron spikes against the cavalry; Arrian does not
  spikes: { label: 'Iron spikes', trap: 2, note: 'Spikes sown in the ground against horses. Men on foot pick their way through slowly, and are hit 20% harder from outside. Horses, chariots and elephants cannot cross.', defense: 0, cost: cost(2, I, I, I) },
  wire: { label: 'Stakes', trap: 1, defense: 0, cost: cost(2, I, I, I) },
  mud: { label: 'Soft ground', defense: 0, cost: cost(2, 3, I, 3) },
  rock: { label: 'Cliff', note: 'Rock too steep to climb. Nobody can cross it, but units can fire over it.', defense: 0, cost: NONE },
  mountain: { label: 'Mountain', note: 'Nobody can cross it or fire over it.', defense: 0, cost: NONE },
  boulders: { label: 'Boulders', note: 'Only units on foot can climb in among them.', defense: 2, cost: cost(2, I, I, I) },
  ravine: { label: 'Ravine', note: 'Only units on foot can climb down into it and out again.', defense: 1, cost: cost(2, I, I, I) },
  swamp: { label: 'Swamp', note: 'Units on foot wade through it slowly, without cover. Nobody else can cross.', defense: 0, cost: cost(3, I, I, I) },
  wall: { label: 'City wall', note: 'Only the wall guards of the city can stand on it. Rams batter it down, a tile at a time.', defense: 3, steadies: 1, cost: cost(I, I, I, I, I, 1) },
  breach: { label: 'Breach', note: 'A wall battered down to a slope of rubble. Men on foot can climb it. Horses, chariots and engines cannot.', defense: 1, cost: cost(2, I, I, I) },
  objective: { label: 'Objective', defense: 0, cost: cost(1, 1, 1, 1) },
};

/** Attacks a unit can make before it runs out. Nobody runs out in this war: the Ammunition rule is not in it. */
export const VOLLEYS: Partial<Record<UnitType, number>> = {};

/** The wagons the Ammunition rule gives each part of a line that has none. This war has neither. */
export const SUPPLY_WAGON: { type: UnitType; id: string; name: string; leader: string } | null = null;

/** Roughly how many men one unit at full strength stands for, by kind. A battle scales them to the army's real size. */
/** The same in a sentence, for the battle summary of a battle with no real one beside it. */
export const MEN_NOTE = 'a unit of the phalanx or of hoplites is about 1,500 men, of levies 3,000, of cavalry 600 and of javelineers or archers 500.';

export const MEN: Record<UnitType, number> = { pike: 1500, guard: 1000, hoplite: 1500, levy: 3000, lancer: 600, trooper: 450, lighthorse: 600, horsearcher: 800, javelin: 500, archer: 500, chariot: 150, bowchariot: 150, elephant: 60, galley: 2000, ramship: 600, transport: 1000, garrison: 1500, engine: 300, hero: 600, legion: 1200, cohort: 1300, triarii: 1200, warband: 1500, slinger: 500 };

/** The chance that an attack by each kind of unit starts a fire. None does. */
export const FIRE_CHANCE: Partial<Record<UnitType, number>> = {};

/** What each kind of unit takes off the crab at full strength. */
export const CRAB_HURTS: Record<UnitType, number> = { pike: 44, guard: 40, hoplite: 38, levy: 20, lancer: 40, trooper: 34, lighthorse: 28, horsearcher: 24, javelin: 26, archer: 24, chariot: 36, bowchariot: 26, elephant: 60, galley: 30, ramship: 30, transport: 10, garrison: 26, engine: 40, hero: 60, legion: 40, cohort: 42, triarii: 40, warband: 34, slinger: 20 };

/** The order of the kinds in a list of an army's units: the few that are easily lost come before the many. */
export const ROSTER_ORDER: UnitType[] = ['hero', 'engine', 'ramship', 'transport', 'galley', 'elephant', 'chariot', 'bowchariot', 'lancer', 'trooper', 'lighthorse', 'horsearcher', 'guard', 'triarii', 'javelin', 'slinger', 'archer', 'garrison', 'pike', 'legion', 'cohort', 'hoplite', 'warband', 'levy'];
