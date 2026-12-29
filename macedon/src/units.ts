// The kinds of unit of this war: what each is called and can do, what it does to each of the others, and what ground costs it.
// The rules (src/engine) ask for what a kind can do, never for a kind by its name.

import type { TerrainInfo, UnitStats } from '@core/engine/data';
import type { Terrain } from '@core/engine/types';

/** Every kind of unit. A new one also needs its notes (ui/unitNotes.ts), how it sounds (ui/unitLooks.ts) and its pictures (ui/unitPictures.ts). */
export type UnitType = 'pike' | 'guard' | 'hoplite' | 'levy' | 'lancer' | 'lighthorse' | 'horsearcher' | 'javelin' | 'archer' | 'chariot' | 'elephant' | 'galley' | 'ramship' | 'transport' | 'garrison' | 'engine' | 'hero' | 'legion' | 'triarii' | 'warband' | 'slinger';

/** The kind that stands for men on foot: the computer measures the way to a place as they would walk it. */
export const FOOT: UnitType = 'hoplite';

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
    move: 3,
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
    description: 'Armored horsemen who charge home with the lance: the Companions and the Thessalians, the Bactrians and the Great King\'s kinsmen. They decide the battle on the wings.',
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
    move: 3,
    minRange: 1,
    maxRange: 2,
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
  elephant: {
    label: 'Elephants',
    move: 3,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: false,
    value: 14,
    nerve: 6,
    can: ['frightensHorses'],
    description: 'Horses that have never met one will not go near it. Hit hard, it may turn and run through its own side.',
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
    can: ['sails', 'batters'],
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
    move: 3,
    minRange: 1,
    maxRange: 2,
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
    can: ['batters', 'overWalls', 'lobs', 'scatters'],
    description: 'Stone throwers and a ram under a shed of hides, pushed forward a few paces at a time. They throw over a wall at the men on it, and at the wall itself, to batter it.',
  },
  legion: {
    label: 'Legionaries',
    move: 3,
    minRange: 1,
    maxRange: 1,
    indirect: false,
    guns: false,
    canCapture: true,
    value: 11,
    nerve: 6,
    can: ['relieves'],
    description: 'Roman citizens with a long shield, two heavy javelins and a short sword. They stand in lines, one behind the other: when the first is tired, the second goes through and takes its place.',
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
    description: 'Celts, Spaniards and Ligurians with swords and tall shields, who fight for whoever pays. The first rush is the best of them. The second best is going back slowly.',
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
    description: 'Men of the Balearic Islands, who learn it as boys: their mothers put their bread up as the target. They throw farther than a bow of these armies shoots.',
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

/**
 * What every number in the table below is multiplied by. Men with shields, fighting hand to hand, wear each other down more slowly
 * than the table's first numbers had it: with those, half of both armies was gone in four turns. With half of them a battle lasts the day.
 */
export const HAND_TO_HAND = 0.5;

/** A hero is as well mounted as heavy cavalry, and has his guard to take the blows: he takes this much of what it would. */
const HERO_HARDY = 0.75;

const row = (pike: number, guard: number, hoplite: number, levy: number, lancer: number, lighthorse: number, horsearcher: number, javelin: number, archer: number, chariot: number, elephant: number, ship = 0, garrison = javelin, engine = archer, hero = lancer * HERO_HARDY, legion = guard, triarii = hoplite, warband = (hoplite + levy) / 2, slinger = archer): Record<UnitType, number> => {
  // a ship is hit the same whatever she carries, unless a row of its own says otherwise below
  const all = { pike, guard, hoplite, levy, lancer, lighthorse, horsearcher, javelin, archer, chariot, elephant, galley: ship, ramship: ship, transport: ship, garrison, engine, hero, legion, triarii, warband, slinger };
  for (const k of Object.keys(all) as UnitType[]) all[k] = Math.round(all[k] * HAND_TO_HAND);
  return all;
};

/**
 * Base damage (% of a full-strength defender) a full-strength attacker deals on open ground, before what each kind can do
 * is counted. Rows are attackers, columns are defenders, in the order of UnitType, as far as the elephants:
 * after them come what a ship takes, what the men on a wall take, and what siege engines take. Men on a wall are hit like javelineers and engines like
 * archers where a row does not say, and a hero takes three quarters of what heavy cavalry does. Legionaries are hurt as guards are, behind the
 * same kind of shield, triarii as hoplites, warriors halfway between hoplites and levies, and slingers as archers. Horses, chariots and elephants do nothing to a ship.
 */
export const BASE_DAMAGE: Record<UnitType, Record<UnitType, number>> = {
  pike: row(40, 40, 42, 55, 40, 40, 30, 40, 50, 45, 25, 10),
  guard: row(38, 40, 42, 55, 38, 42, 32, 45, 52, 45, 25, 10),
  hoplite: row(34, 36, 40, 52, 34, 38, 28, 42, 50, 40, 22, 10),
  levy: row(18, 18, 22, 35, 18, 22, 15, 28, 35, 25, 10, 6),
  // a charge of lances breaks light troops, and does little to a hedge of pikes
  lancer: row(25, 35, 36, 60, 40, 50, 50, 60, 65, 50, 15),
  // Alexander at the Granicus: whatever he rides at, he rides through, the hedge of pikes excepted
  hero: row(32, 46, 48, 70, 48, 58, 58, 68, 72, 55, 24),
  lighthorse: row(15, 20, 22, 40, 28, 38, 42, 50, 55, 45, 10),
  horsearcher: row(15, 15, 18, 28, 20, 25, 25, 25, 28, 30, 25),
  // javelins bring down the drivers of chariots and elephants
  javelin: row(18, 18, 20, 30, 22, 26, 22, 28, 30, 50, 40, 20),
  archer: row(18, 18, 20, 32, 22, 26, 24, 28, 30, 45, 35, 22),
  chariot: row(30, 35, 40, 60, 25, 25, 20, 20, 30, 30, 10),
  elephant: row(35, 35, 40, 55, 50, 50, 30, 25, 30, 40, 35),
  // two javelins, and then the sword: as good as anybody face to face, and better than most against elephants, whom it opens its ranks for
  legion: row(36, 40, 42, 55, 36, 40, 30, 45, 52, 45, 32, 10),
  triarii: row(36, 38, 42, 54, 44, 48, 34, 42, 50, 45, 30, 10),
  warband: row(28, 32, 36, 48, 28, 34, 26, 44, 50, 36, 18, 8),
  // a lead bullet goes through nobody's shield: men in armor are bruised, and everybody else is hurt
  slinger: row(14, 14, 16, 28, 18, 24, 22, 26, 28, 34, 24, 14),
  // the ram at the bow for other ships, and the archers on deck for everybody else
  galley: { ...row(14, 14, 14, 20, 14, 16, 14, 18, 20, 16, 10, 40, 16, 16), ramship: 25, transport: 28 },
  // it does nothing to men on land but shoot at them, and a great deal to those on the wall that it rams from under them
  ramship: { ...row(6, 6, 6, 10, 6, 6, 6, 8, 10, 8, 4, 10, 8, 8), garrison: 120 },
  transport: row(8, 8, 8, 12, 8, 8, 8, 10, 12, 10, 5, 10, 10, 10),
  // arrows, stones and hot sand from the wall: worst for the ships that must lie under it, and least for armored men who have got up to them
  garrison: { ...row(14, 14, 16, 26, 24, 28, 24, 28, 30, 40, 25, 22, 30, 34), ramship: 15, transport: 15 },
  // a stone of half a hundredweight: whoever it comes down on is as good as gone, but it seldom comes down where it was aimed
  // (halved like the rest of the table, though this is no fighting hand to hand: about two thirds of a whole unit in the open)
  engine: row(220, 220, 220, 230, 220, 230, 220, 230, 230, 220, 200, 210, 230, 220),
};

const I = Infinity;
/** What a tile costs men on foot, horses, chariots (and siege engines) and elephants; then ships, and the men of a city's wall, who go where men on foot do unless it says otherwise. */
const cost = (foot: number, horse: number, wheels: number, elephant: number, ship = I, onWall = foot): Record<UnitType, number> => ({ galley: ship, ramship: ship, transport: ship, garrison: onWall, engine: wheels, legion: foot, triarii: foot, warband: foot, slinger: foot, pike: foot, guard: foot, hoplite: foot, levy: foot, javelin: foot, archer: foot, lancer: horse, hero: horse, lighthorse: horse, horsearcher: horse, chariot: wheels, elephant });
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
  lane: { label: 'Sunken road', defense: 2, cost: cost(1, 1, 2, 1) },
  fort: { label: 'Wall', defense: 3, cost: cost(1, 2, I, I) },
  works: { label: 'Camp wall', note: 'The ditch and the stakes around a camp.', defense: 2, steadies: 1, cost: cost(1, 2, I, 2) },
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
  rock: { label: 'Cliff', note: 'Rock too steep to climb. Nobody can cross it.', defense: 0, cost: NONE },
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

export const MEN: Record<UnitType, number> = { pike: 1500, guard: 1000, hoplite: 1500, levy: 3000, lancer: 600, lighthorse: 600, horsearcher: 800, javelin: 500, archer: 500, chariot: 150, elephant: 60, galley: 2000, ramship: 600, transport: 1000, garrison: 1500, engine: 300, hero: 600, legion: 1200, triarii: 1200, warband: 1500, slinger: 500 };

/** The chance that an attack by each kind of unit starts a fire. None does. */
export const FIRE_CHANCE: Partial<Record<UnitType, number>> = {};

/** What each kind of unit takes off the crab at full strength. */
export const CRAB_HURTS: Record<UnitType, number> = { pike: 44, guard: 40, hoplite: 38, levy: 20, lancer: 40, lighthorse: 28, horsearcher: 24, javelin: 26, archer: 24, chariot: 36, elephant: 60, galley: 30, ramship: 30, transport: 10, garrison: 26, engine: 40, hero: 60, legion: 40, triarii: 40, warband: 34, slinger: 20 };

/** The order of the kinds in a list of an army's units: the few that are easily lost come before the many. */
export const ROSTER_ORDER: UnitType[] = ['hero', 'engine', 'ramship', 'transport', 'galley', 'elephant', 'chariot', 'lancer', 'lighthorse', 'horsearcher', 'guard', 'triarii', 'javelin', 'slinger', 'archer', 'garrison', 'pike', 'legion', 'hoplite', 'warband', 'levy'];
