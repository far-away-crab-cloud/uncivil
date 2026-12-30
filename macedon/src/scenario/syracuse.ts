// Syracuse, in Sicily, 213 BC: the assault by land and sea
//
// One tile is roughly 100 yards. Syracuse was the largest Greek city of the west, and had gone over to Carthage after the death of its old king,
// Hiero, a friend of Rome for fifty years. Consul Marcellus had just stormed Leontini, and came on with an army and a fleet.
//
// The Romans come from the left, as in the other battles of this war. That is the north side of the city, so the map is turned: NORTH IS ON THE LEFT, and
// the open sea, to the east, is at the top.
//
// What is told, and by whom (Polybius 8.3 to 8.7; Livy 24.33 and 24.34; Plutarch, Marcellus 14 to 17):
//   - Two attacks at once: Appius Claudius Pulcher by land at the Hexapylon, the gate on the north side, and Marcellus with sixty
//     quinqueremes at the sea wall of Achradina.
//   - The ships. Eight of the quinqueremes were lashed together in pairs, with the oars on the inner side taken off, and carried ladders four feet wide with
//     a roof over them, which were called sambucae, after a harp (Polybius 8.4). Livy has towers and machines for shaking walls on them (24.34).
//   - The engines. Archimedes had them ready for every distance: large stones for ships far off, lighter ones for those that had come closer, loopholes in the wall
//     for small ones, and beams that swung out over the wall, dropped stones or lead on the ladders, or caught a prow with an iron
//     hand, stood the ship on its stern and let go (8.5 and 8.6).
//   - It failed on both sides. The Romans became so frightened that they ran when they saw a rope or a piece of wood over the wall (Plutarch 17). They sat
//     down to starve the city out, and took it, by night, on a feast day, more than a year later (Livy 25.23 and 25.24).
//
// What is not agreed, or not known:
//   - The year: spring 213 BC as most have it now; Livy has it under 214. The month is the game's, for the weather.
//   - The burning mirrors. No writer near to the time has them. They turn up centuries later, and are not in the game.
//   - How many men were on either side.
//   - Archimedes wrote nothing about the engines: he thought that kind of thing beneath him, says Plutarch (17). A soldier killed him when the city
//     fell, against the orders of Marcellus, and how is told in several ways (Plutarch 19, Livy 25.31).
//
// The rules of a siege are the engine's (src/engine/works.ts), as at Tyre. The strength of each stretch of wall is the game's.
// What is invented: that Rome can win here, by the middle of the city, before the end of turn 14.
//
// Dialog is dramatized. The joke about the ships and the harp-players is Marcellus's own (Polybius 8.6.6, Plutarch 17), and so is what he called Archimedes.
//
// Map legend:  .=open ground  t=the houses of Syracuse  w=the sea  M=the wall  h=the heights of Epipolae  *=the market of Achradina

import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Side } from '@core/engine/types';
import { ZAMA } from './zama';

// ships with no troops aboard are no part of an army's strength
const SHIP_KINDS = ['galley', 'ramship', 'transport'];
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd && (u.carries || !SHIP_KINDS.includes(u.type))).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const guard = (x: number, y: number, radius = 1): AIOrder => ({ kind: 'defend', x, y, radius });

const HARPS = ['m_harps1', 'm_harps2'];
const ENGINES = ['p_engines1', 'p_engines2'];
/** The ships with troops aboard, as long as they are aboard. */
const SHIPS = ['m_landing1', 'm_landing2', 'm_landing3'];
const LAST = 14;

export const SYRACUSE = dressed({
  id: 'syracuse-213bc',
  title: 'Syracuse',
  date: 'April, 213 BC',
  blurb:
    'Syracuse has the longest walls in the Greek world and one old man who is good at geometry. Marcellus has sixty warships, an army and a plan that needs five days. ' +
    'He has counted the walls.',
  sides: {
    ...ZAMA.sides,
    persia: { name: 'Syracusan', they: 'the Syracusans', many: true, theirs: "the Syracusans'", heads: 'Syracusans', cause: 'city of Syracuse', brief: 'Syr.', letter: 'S', home: 'In Syracuse' },
  },
  terrainNames: { water: 'the sea', town: 'houses of Syracuse', plain: 'open ground', hill: 'the heights of Epipolae', objective: 'objective' },
  width: 22,
  height: 14,
  map: [
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    '.wwwwwwwwwwwwwwwwwwwww',
    '..wwwwwwwwwwwwwwwwwwww',
    '...wwwwwMMMMMMMMMMMMMM',
    '........Mt..t..tt..t.t',
    '........M.....t......t',
    '........M..........t..',
    '........M.....*.....t.',
    '........M..........t..',
    '........M.t..t........',
    '........Mt..t...t..t.t',
    '.......hMhh..tt...t.tt',
    '......hhMhhh...hhthhhh',
  ],
  walls: {
    side: 'persia',
    strength: 20,
    parts: [{ name: 'the Hexapylon', area: [8, 7, 8, 9], strength: 15 }],
  },
  labels: [
    { text: 'The sea wall', aka: ['the sea wall of Achradina'], x: 14.5, y: 3.6, area: [[8, 4, 21, 4, 'M']] },
    { text: 'The Hexapylon', aka: ['the gate'], x: 6.4, y: 8, area: [[8, 7, 8, 9]] },
    { text: 'Epipolae', aka: ['the heights'], x: 9.5, y: 12.6, area: [[6, 12, 11, 13, 'h']] },
    { text: 'The market', aka: ['the market of Achradina', 'the middle of the city'], x: 14.5, y: 8.7, area: [[14, 8, 14, 8]] },
  ],
  firstSide: 'macedon',
  chief: { macedon: 'marcellus' },
  turnLimit: LAST,
  clock: { from: 7, each: 0.75 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [{ id: 'market', name: 'The market of Achradina', x: 14, y: 8, owner: 'persia', capturedBy: 'macedon' }],
  nightfall: 'The sun goes down, and Syracuse is still behind its walls. Marcellus gives orders to dig a ditch round it, and to wait until everybody inside is hungry.',

  units: [
    // ---- Appius Claudius, by land, at the Hexapylon ----
    { id: 'm_engines', side: 'macedon', type: 'engine', name: "Appius's Engines", leader: 'Appius Claudius', x: 3, y: 8 },
    { id: 'm_velites', side: 'macedon', type: 'javelin', name: 'Velites', leader: 'Appius Claudius', x: 4, y: 7 },
    { id: 'm_appius1', side: 'macedon', type: 'legion', name: "Appius's Hastati, First", leader: 'Centurion', x: 3, y: 7 },
    { id: 'm_appius2', side: 'macedon', type: 'legion', name: "Appius's Hastati, Second", leader: 'Centurion', x: 3, y: 9 },
    { id: 'm_appius3', side: 'macedon', type: 'legion', name: "Appius's Principes", leader: 'Centurion', x: 2, y: 8 },
    // ---- Marcellus, by sea, at Achradina ----
    { id: 'm_harps1', side: 'macedon', type: 'ramship', name: 'Harps, First', leader: 'Officers of the fleet', x: 10, y: 1 },
    { id: 'm_harps2', side: 'macedon', type: 'ramship', name: 'Harps, Second', leader: 'Officers of the fleet', x: 13, y: 1 },
    { id: 'm_landing1', side: 'macedon', type: 'transport', carries: 'legion', name: "Marcellus's Legion, First", leader: 'Marcellus', x: 11, y: 0 },
    { id: 'm_landing2', side: 'macedon', type: 'transport', carries: 'legion', name: "Marcellus's Legion, Second", leader: 'Marcellus', x: 13, y: 0 },
    { id: 'm_landing3', side: 'macedon', type: 'transport', carries: 'triarii', name: "Marcellus's Triarii", leader: 'Marcellus', x: 9, y: 0 },
    { id: 'm_fleet1', side: 'macedon', type: 'galley', name: 'Quinqueremes, First', leader: 'Officers of the fleet', x: 8, y: 1 },
    { id: 'm_fleet2', side: 'macedon', type: 'galley', name: 'Quinqueremes, Second', leader: 'Officers of the fleet', x: 15, y: 1 },

    // ---- the engines of Archimedes, inside the walls ----
    { id: 'p_engines1', side: 'persia', type: 'engine', name: 'Engines of Archimedes, Seaward', leader: 'Archimedes', x: 11, y: 6, order: guard(11, 6, 0) },
    { id: 'p_engines2', side: 'persia', type: 'engine', name: 'Engines of Archimedes, by the Gate', leader: 'Archimedes', x: 10, y: 8, order: guard(10, 8, 0) },
    // ---- the men on the wall ----
    { id: 'p_gate1', side: 'persia', type: 'garrison', name: 'Hexapylon, Seaward', leader: 'Officers of the Syracusans', x: 8, y: 7, order: guard(8, 7, 1) },
    { id: 'p_gate2', side: 'persia', type: 'garrison', name: 'Hexapylon, Landward', leader: 'Officers of the Syracusans', x: 8, y: 9, order: guard(8, 9, 1) },
    { id: 'p_sea1', side: 'persia', type: 'garrison', name: 'Sea Wall, First', leader: 'Officers of the Syracusans', x: 10, y: 4, order: guard(10, 4, 2) },
    { id: 'p_sea2', side: 'persia', type: 'garrison', name: 'Sea Wall, Second', leader: 'Officers of the Syracusans', x: 14, y: 4, order: guard(14, 4, 2) },
    // ---- inside ----
    { id: 'p_epicydes', side: 'persia', type: 'guard', name: "Epicydes's Guard", leader: 'Epicydes', x: 14, y: 8, order: guard(14, 8, 0) },
    { id: 'p_hired', side: 'persia', type: 'hoplite', name: 'Hired Greeks', leader: 'Officers of the Syracusans', x: 12, y: 8, order: guard(13, 8, 3) },
    { id: 'p_citizens1', side: 'persia', type: 'levy', name: 'Citizens of Achradina', leader: 'Officers of the Syracusans', x: 14, y: 6, order: guard(14, 7, 3) },
    { id: 'p_citizens2', side: 'persia', type: 'levy', name: 'Citizens of Tyche', leader: 'Officers of the Syracusans', x: 12, y: 10, order: guard(13, 9, 3) },
  ],
  reinforcements: [],

  characters: [
    { id: 'marcellus', name: 'Marcellus', title: 'Commander of the Romans in Sicily', side: 'macedon', face: 'marcellus', units: SHIPS, inPerson: true, bonus: { kind: 'attack', name: 'The Sword of Rome' } },
    { id: 'centurion', name: 'Centurion', title: 'With Appius Claudius, at the gate', side: 'macedon', face: 'centurion', units: ['m_appius1', 'm_appius2', 'm_appius3'] },
    { id: 'archimedes', name: 'Archimedes', title: 'Geometer', side: 'persia', face: 'archimedes', units: ENGINES, inPerson: true, bonus: { kind: 'attack', name: 'Has worked it out' } },
    { id: 'epicydes', name: 'Epicydes', title: 'General of the Syracusans, sent by Hannibal', side: 'persia', face: 'epicydes', units: ['p_epicydes', 'p_hired', 'p_citizens1', 'p_citizens2'], inPerson: true, bonus: { kind: 'defend', name: 'Behind a good wall' } },
    { id: 'polybius', name: 'Polybius', title: 'Historian, of Megalopolis', side: 'neutral', face: 'polybius' },
    { id: 'livy', name: 'Livy', title: 'Historian, of Padua', side: 'neutral', face: 'livy' },
    { id: 'narrator', name: '213 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Marcus Claudius Marcellus. Syracuse is on the right of the map, behind its walls. Your fleet is at the top, in front of the sea wall. Appius Claudius is on the left with the army, in front of the gate called the Hexapylon.',
      'Nobody but the wall guards of Syracuse can stand on the wall, and nobody can cross it. It has to be battered down. Point at a tile of wall to see its strength: 20 for most of it, and 15 at the Hexapylon.',
      "Your two Harps are warships lashed together in pairs, with machines on them. They batter a wall that they are next to, diagonally too: up to 5 off its strength each turn, less when they are hurt. Appius's Engines do the same from up to 6 tiles away.",
      'Your three troop ships carry legionaries and Triarii. Next to a breach a ship can put its troops ashore. If a troop ship is sunk the troops are lost with it.',
      'Archimedes has engines inside the city that throw over the wall, 2 to 6 tiles far. A hit does huge damage, but most stones land on a tile beside the one that was aimed at. Do not keep your ships close together, and do not keep them waiting.',
      `VICTORY: If your infantry captures the market of Achradina, in the middle of the city (it takes two or more turns), or if you reduce the Syracusans below 20% of their strength, then you have won.`,
      `DEFEAT: If the Syracusans still hold the market at the end of turn ${LAST}, or if your army falls below 20% of its strength, then you will lose. Galleys and Harps do not count toward the strength of an army. The troops aboard a troop ship do.`,
    ],
    persia: [
      'You are Epicydes, and you command in Syracuse. The city is on the right of the map, behind its walls. Marcellus is at the top with a fleet, in front of the sea wall, and Appius Claudius on the left with an army, in front of the gate called the Hexapylon.',
      'You have Archimedes. His engines stand inside the city and throw over the wall, 2 to 6 tiles far. A hit does huge damage, and most stones land on a tile beside the one that was aimed at, so aim where the Romans stand close together.',
      'Only your wall guards can stand on the wall. There they have 3 stars of cover and reach 3 tiles, so they can hit ships before these are under it. Its strength is 20 for most of it, and 15 at the Hexapylon.',
      "The two Harps, warships lashed together in pairs, and Appius's Engines on the left batter the wall: up to 5 off its strength each turn, less when they are hurt. Whoever stands on that part of the wall is badly hurt by the same blow. Hurt them first.",
      'When a tile of wall reaches 0 it is a breach, and troop ships come to it. A troop ship that is sunk takes its troops down with it.',
      `VICTORY: If you still hold the market of Achradina at the end of turn ${LAST}, or if you reduce the Roman army below 20% of its strength, then you have won. Galleys and Harps do not count. The troops aboard the troop ships do.`,
      'DEFEAT: If Roman infantry captures the market, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'polybius', text: 'Syracuse, in Sicily. The Romans had their ladders and their sheds ready, and thought that it would take five days. They had not reckoned with one old man.' },
        { speaker: 'marcellus', text: 'We have sixty warships here and Appius has an army at the gate. We go in on both sides at once. The big ones with the ladders are called Harps, for the look of them.', places: ['The sea wall', 'The Hexapylon'], units: HARPS },
        { speaker: 'epicydes', text: 'Archimedes, the Romans are here! All of them! What do we do?', to: 'archimedes' },
        { speaker: 'archimedes', text: 'One moment. I have nearly finished this circle.', to: 'epicydes' },
      ],
    },
    {
      id: 'first_stones',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 1,
      lines: [
        { speaker: 'archimedes', text: 'There are large stones for the ships that are far away, and smaller ones for the ships that come closer. Please do not mix them up.' },
        { speaker: 'livy', text: 'He could look at the sky better than any man alive, and could undo with one finger what the enemy had built with great labor.', to: 'polybius' },
        { speaker: 'polybius', text: 'I called it one mind against a whole armament. I was rather pleased with that.', to: 'livy' },
      ],
    },
    {
      id: 'harps_hurt',
      trigger: 'afterAction',
      when: (s) => HARPS.some((id) => { const u = at(s, id); return !u || u.hp < 60; }),
      lines: [
        { speaker: 'polybius', text: 'An iron hand came over the wall on a chain, took a ship by the prow, stood it on its stern and let go.', to: 'livy' },
        { speaker: 'marcellus', text: 'Archimedes is using my ships to ladle the sea into his cups! And my Harps have been thrown out of the party!' },
      ],
    },
    {
      id: 'breach',
      trigger: 'afterAction',
      when: (s) => !!s.works?.some((w) => w.terrain === 'breach'),
      lines: [
        { speaker: 'epicydes', text: 'Archimedes! There is a hole in the wall!', to: 'archimedes' },
        { speaker: 'archimedes', text: 'I see it. It is not at all a regular one.', to: 'epicydes' },
      ],
    },
    {
      id: 'inside',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'macedon' && !SHIP_KINDS.includes(u.type) && u.x >= 9 && u.y >= 5),
      lines: [
        { speaker: 'marcellus', text: 'We are in! Make for the market, and nobody is to touch the old man. I want to talk to him.', places: ['The market'] },
      ],
    },
    {
      id: 'rome_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.5,
      lines: [
        { speaker: 'centurion', text: 'Sir, they put a piece of rope over the wall just now, and my whole century ran.' },
        { speaker: 'marcellus', text: 'Then we are fighting a geometer with a hundred hands, centurion. What was the rope for?', to: 'centurion' },
        { speaker: 'centurion', text: 'We did not wait to see.', to: 'marcellus' },
      ],
    },
    {
      id: 'syracuse_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5,
      lines: [
        { speaker: 'epicydes', text: 'Half of our men are gone, Archimedes. Have you anything else?', to: 'archimedes' },
        { speaker: 'archimedes', text: 'I have a very good result about spheres and cylinders.', to: 'epicydes' },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'marcellus', text: 'Put a guard on the house of Archimedes, and on the temples. And bring me one of those engines. I want to see how it works.' },
      { speaker: 'polybius', text: 'In the real assault the Romans were beaten off by land and by sea, and they never tried it that way again. They sat down outside, and waited.' },
      { speaker: 'livy', text: 'It took more than a year. They got in at night over a low piece of wall, while the city was sleeping off a feast of Diana. Marcellus looked down on it from the heights, and wept.', places: ['Epipolae'] },
    ],
    persia: [
      { speaker: 'epicydes', text: 'They are rowing away! Archimedes, the whole city wants to thank you!', to: 'archimedes' },
      { speaker: 'archimedes', text: 'It was nothing but some geometry at play. I do not mean to write it down.', to: 'epicydes' },
      { speaker: 'polybius', text: 'In the real assault the Romans were beaten off by land and by sea, just like this. They sat down outside, and waited.' },
      { speaker: 'livy', text: 'It took more than a year. They got in at night over a low piece of wall, while the city was sleeping off a feast of Diana. Marcellus looked down on it from the heights, and wept.', places: ['Epipolae'] },
    ],
  },
});
