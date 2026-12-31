// Gergovia, in the country of the Arverni in the middle of Gaul, in the early summer of 52 BC
//
// One tile is roughly 200 yards, and the top of the map is north. The town is on a high flat mountain at the top, with a wall along its edge. Below it the
// ground falls to the plain, and halfway down the Gauls had built a wall of big stones, six feet high. The small Roman camp is on a steep hill at the bottom left,
// and the great camp is on the right, off the map; a double trench joins the two. In the top left is a hill that the town could be shut in from.
//
// The battle is Caesar's own (Gallic War 7.36 to 7.53), and he lost it. He says that the hill in the west was suddenly empty, and that deserters told him why: the Gauls were
// afraid of losing it, and everybody had been called away to fortify it. So he helped them to worry. In the night he sent horsemen there, who were to be noisy. At daybreak he had the
// packs taken off the mules, put helmets on the mule drivers, and had them ride round the hills like cavalry, with a few real horsemen among them. He sent a legion the same way, and hid it in
// the woods. The Gauls took everybody they had to that hill. Then his men went over from the great camp to the small one, a few at a time and with their standards covered, and up the
// mountain. They were over the stone wall at once, and had three camps, in one of which King Teutomatus had been asleep. Caesar had the recall sounded. The Tenth, which was with him,
// stopped. The others ran on to the wall and the gates of the town, and he says that they had not heard. Lucius Fabius, a centurion of the Eighth, got up on the wall. Then the Gauls came back
// from the hill, on horseback first. The Aedui, who were on Caesar's side, came up on the right with one shoulder bare, as agreed, and the Romans took them for the enemy.
// Marcus Petronius, a centurion of the same legion, held a gate alone until his men were away. The Tenth and part of the Thirteenth, from the small camp, covered them down to the plain.
//
// The game begins at the signal. The mule drivers have been riding about since dawn, and the Gauls are on their way to the hill.
//
// What is not agreed, or not known:
//   - Whether Caesar meant to stop at the camps, as he says, or meant to take the town and says so because he didn't. In the game he wants the town.
//   - The day. The grass was up and the rivers were high, and it was some weeks after Avaricum had fallen, which was at the end of the winter. June is a guess.
//   - Which legions. There were six (7.34). Caesar names the Eighth, the Tenth and the Thirteenth. The Fifth, the Sixth and the Eleventh are from the list in the English Wikipedia, and
//     which of them hid in the woods nobody knows.
//   - How many Gauls. Caesar does not say. The 30,000 that are often given are a guess, and a few months later Vercingetorix had 80,000 on foot in Alesia (7.71). The game has some 40,000.
//   - The three camps. The Latin has three (7.46); some translations leave the number out.
//
// What is invented: the low place in the wall, and that there are two gates (he says gates, and not how many); the exact place of every unit, which peoples of those who had joined him (7.4) stood where, a name for nobody, and all of what is said. The women on the wall did throw down clothes and silver
// and call to the Romans to spare them, since at Avaricum they had not spared the women and children (7.47), and called to their own men when those came back (7.48). Fabius had said that he would let nobody get
// up before him, for the rewards (7.47). Petronius did send his men away and stay (7.50). Teutomatus did ride off half dressed on a wounded horse (7.46). Caesar did make a speech the next day (7.52).
//
// Sources: Caesar, Gallic War 7.34 to 7.53, in the translation of McDevitte and Bohn, and 7.45 to 7.51 in Latin; and the articles of the English and French Wikipedia on the
// battle, for the place, what has been dug up, the numbers and what is doubted.
//
// Map legend:  .=the open hillside, and the plain  h=steep ground  f=woods  M=the wall of the town  b=a low place in it  t=houses  x=the stone wall  s=the double trench  ==a track, and the gates  *=objective

import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Point, Side } from '@core/engine/types';
import { BIBRACTE } from './bibracte';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const stay = (radius: number): AIOrder => ({ kind: 'hold', radius });
const own = 'Officers of Caesar';
const theirs = 'Officers of Vercingetorix';

/** The turns on which the Gauls march to the hill in the west, and the turn on which the Aedui come. */
export const FOOLED = 2;
export const AEDUI_COME = 3;
/** Everybody who was called to the hill, and where each is to dig. */
export const TO_THE_HILL: Record<string, Point> = {
  g_arverni1: { x: 2, y: 2 }, g_arverni2: { x: 3, y: 1 }, g_arverni3: { x: 3, y: 3 }, g_arverni4: { x: 4, y: 2 }, g_arverni5: { x: 4, y: 4 },
  g_cadurci1: { x: 3, y: 4 }, g_cadurci2: { x: 5, y: 3 }, g_lemovices1: { x: 5, y: 1 }, g_lemovices2: { x: 5, y: 4 },
  g_pictones: { x: 5, y: 0 }, g_turones: { x: 2, y: 4 }, g_andi: { x: 6, y: 2 }, g_aulerci: { x: 6, y: 3 }, g_carnutes: { x: 1, y: 3 },
  g_vercingetorix: { x: 4, y: 3 }, g_horse1: { x: 3, y: 2 }, g_horse2: { x: 5, y: 2 }, g_javelins: { x: 2, y: 3 },
};
/** They dig in on the hill, until there is shouting from the town (7.48). */
const UNTIL_THE_SHOUTING: AIOrder = { kind: 'hold', radius: 3, reserveFor: 'town', alarm: 7 };
/** Those who ran on when the recall was sounded. */
const ON_THEY_RAN = ['m_eighth1', 'm_eighth2', 'm_sixth1', 'm_sixth2', 'm_eleventh1', 'm_eleventh2'];

export const GERGOVIA = dressed({
  id: 'gergovia-52bc',
  title: 'Gergovia',
  date: 'June, 52 BC',
  blurb:
    'All of Gaul has risen, behind a young man of the Arverni named Vercingetorix. Caesar has followed him to a town on top of a mountain, and does not have enough men to surround it. ' +
    'He does have a great many mules, and some spare helmets.',
  sides: {
    macedon: BIBRACTE.sides!.macedon!,
    persia: { name: 'Gallic', they: 'the Gauls', many: true, theirs: "the Gauls'", heads: 'Gauls', cause: 'Gallic army', brief: 'Gauls', letter: 'G', home: 'In the middle of Gaul', people: 'gaul' },
  },
  terrainNames: { hill: 'the steep slope', woods: 'the woods', wall: 'the wall of the town', breach: 'the low place in the wall', wire: 'the stone wall', lane: 'the double trench', town: 'the houses', road: 'the track', objective: 'objective' },
  stoneWalls: true,
  width: 22,
  height: 15,
  map: [
    'fffhhhhM.tt.tt.tt.Mhff',
    'ffhhhhh=..tt.*.tt.Mhhf',
    'ffhhhhhM.t.....t..Mhhf',
    'fhhhhhhMMMMM=MMbMMMhhf',
    'hhhhh.hh.h..=.h..h.hhh',
    'hhfhh......h=.......hh',
    'fhffh.h.....=..h...hhh',
    'fffhh.xxxxxxxxxxxxxxhh',
    'ffffh..h....=....h..hh',
    'ffff..h....==..h.....h',
    'fff..h....==..h....h..',
    'f...h.....=......h....',
    '....hhh..==...........',
    '....h.hsssssssssssssss',
    '....hhh..=............',
  ],
  labels: [
    { text: 'Gergovia', aka: ['the town'], x: 12, y: 0.3, area: [[7, 0, 18, 3]] },
    { text: 'The hill in the west', aka: ['the western hill'], x: 3.4, y: 0.6, area: [[1, 0, 6, 5, 'h']] },
    { text: 'The three camps', aka: ['the camps', 'their camps'], x: 13.5, y: 5.4, area: [[8, 4, 18, 6]] },
    { text: 'The stone wall', x: 9.5, y: 7.6, area: [[6, 7, 19, 7]] },
    { text: 'The small camp', x: 4.8, y: 14.2, area: [[4, 12, 6, 14]] },
    { text: 'The double trench', aka: ['the trench'], x: 15, y: 13.6, area: [[7, 13, 21, 13]] },
  ],
  firstSide: 'macedon',
  quality: {
    // Caesar's best, and he said so (1.40 to 1.42, and here 7.47 and 7.51); the Eighth was as old, and the Eleventh had been with him for six years
    m_tenth1: 2, m_tenth2: 2, m_eighth1: 1, m_eighth2: 1, m_eleventh1: 1, m_eleventh2: 1, m_thirteenth1: 1, m_thirteenth2: 1,
    // had not been asked whether they could fight
    m_mules1: -3, m_mules2: -3,
  },
  chief: { macedon: 'caesar', persia: 'vercingetorix' },
  errand: { side: 'persia', units: TO_THE_HILL, from: 1, until: FOOLED, why: 'Called to the hill in the west: takes no orders', goes: 'marches off to dig in on the hill in the west' },
  // it was noon, and hot (7.46)
  unready: { units: ['g_nitiobriges'], from: 1, until: 2, why: 'Asleep in the camp: not ready for an attack' },
  turnLimit: 11,
  // the signal was given late in the morning: the camps were taken at noon (7.46)
  clock: { from: 11, each: 0.5 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [
    { id: 'town', name: 'Gergovia', x: 13, y: 1, owner: 'persia', capturedBy: 'macedon' },
  ],
  nightfall: 'Gergovia is still in the hands of the Gauls, and all of them are back from the hill. Caesar takes his men down to the plain, and forms them up there, in case anybody was watching.',

  units: [
    // ---- at the foot of the mountain, with the standards covered (7.45). Which legion stood where is a guess ----
    { id: 'm_sixth1', side: 'macedon', type: 'cohort', name: 'Sixth Legion, Left', leader: own, x: 7, y: 10 },
    { id: 'm_sixth2', side: 'macedon', type: 'cohort', name: 'Sixth Legion, Right', leader: own, x: 8, y: 10 },
    { id: 'm_eighth1', side: 'macedon', type: 'cohort', name: 'Eighth Legion, Left', leader: 'Lucius Fabius', x: 11, y: 10 },
    { id: 'm_eighth2', side: 'macedon', type: 'cohort', name: 'Eighth Legion, Right', leader: 'Marcus Petronius', x: 12, y: 10 },
    { id: 'm_eleventh1', side: 'macedon', type: 'cohort', name: 'Eleventh Legion, Left', leader: own, x: 14, y: 10 },
    { id: 'm_eleventh2', side: 'macedon', type: 'cohort', name: 'Eleventh Legion, Right', leader: own, x: 16, y: 10 },
    { id: 'm_tenth1', side: 'macedon', type: 'cohort', name: 'Tenth Legion, Left', leader: 'Caesar', x: 9, y: 11 },
    { id: 'm_tenth2', side: 'macedon', type: 'cohort', name: 'Tenth Legion, Right', leader: 'Caesar', x: 11, y: 11 },
    { id: 'm_caesar', side: 'macedon', type: 'guard', name: "Caesar's Guard", leader: 'Caesar', x: 10, y: 11 },
    { id: 'm_archers', side: 'macedon', type: 'archer', name: 'Cretan Archers', leader: own, x: 10, y: 10 },
    // ---- in the small camp, under Titus Sextius (7.49, 7.51) ----
    { id: 'm_thirteenth1', side: 'macedon', type: 'cohort', name: 'Thirteenth Legion, Left', leader: 'Titus Sextius', x: 5, y: 12, order: stay(3) },
    { id: 'm_thirteenth2', side: 'macedon', type: 'cohort', name: 'Thirteenth Legion, Right', leader: 'Titus Sextius', x: 6, y: 13, order: stay(3) },
    // ---- sent to be seen, and then not to be (7.45) ----
    { id: 'm_fifth1', side: 'macedon', type: 'cohort', name: 'Fifth Legion, Left', leader: own, x: 3, y: 8 },
    { id: 'm_fifth2', side: 'macedon', type: 'cohort', name: 'Fifth Legion, Right', leader: own, x: 3, y: 9 },
    { id: 'm_mules1', side: 'macedon', type: 'lighthorse', name: 'Mule Drivers in Helmets, First', leader: 'Mule driver', x: 1, y: 11, hp: 40, under: 'men on mules, with helmets', order: stay(3) },
    { id: 'm_mules2', side: 'macedon', type: 'lighthorse', name: 'Mule Drivers in Helmets, Second', leader: 'Mule driver', x: 2, y: 12, hp: 40, under: 'men on mules, with helmets', order: stay(3) },
    { id: 'm_horse', side: 'macedon', type: 'lancer', name: 'Horsemen of the Gauls', leader: own, x: 3, y: 11 },

    // ---- on the way to the hill, and half of them in the tents an hour ago (7.44, 7.45) ----
    { id: 'g_arverni1', side: 'persia', type: 'warband', name: 'Arverni, First', leader: 'Vercingetorix', x: 6, y: 4, order: UNTIL_THE_SHOUTING },
    { id: 'g_arverni2', side: 'persia', type: 'warband', name: 'Arverni, Second', leader: 'Vercingetorix', x: 7, y: 5, order: UNTIL_THE_SHOUTING },
    { id: 'g_arverni3', side: 'persia', type: 'warband', name: 'Arverni, Third', leader: 'Vercingetorix', x: 7, y: 6, order: UNTIL_THE_SHOUTING },
    { id: 'g_arverni4', side: 'persia', type: 'warband', name: 'Arverni, Fourth', leader: 'Vercingetorix', x: 8, y: 5, order: UNTIL_THE_SHOUTING },
    { id: 'g_arverni5', side: 'persia', type: 'warband', name: 'Arverni, Fifth', leader: 'Vercingetorix', x: 8, y: 6, order: UNTIL_THE_SHOUTING },
    { id: 'g_cadurci1', side: 'persia', type: 'warband', name: 'Cadurci, First', leader: theirs, x: 5, y: 6, order: UNTIL_THE_SHOUTING },
    { id: 'g_cadurci2', side: 'persia', type: 'warband', name: 'Cadurci, Second', leader: theirs, x: 9, y: 4, order: UNTIL_THE_SHOUTING },
    { id: 'g_lemovices1', side: 'persia', type: 'warband', name: 'Lemovices, First', leader: theirs, x: 6, y: 1, order: UNTIL_THE_SHOUTING },
    { id: 'g_lemovices2', side: 'persia', type: 'warband', name: 'Lemovices, Second', leader: theirs, x: 10, y: 5, order: UNTIL_THE_SHOUTING },
    { id: 'g_pictones', side: 'persia', type: 'warband', name: 'Pictones', leader: theirs, x: 8, y: 1, order: UNTIL_THE_SHOUTING },
    { id: 'g_turones', side: 'persia', type: 'warband', name: 'Turones', leader: theirs, x: 4, y: 6, order: UNTIL_THE_SHOUTING },
    { id: 'g_andi', side: 'persia', type: 'warband', name: 'Andi', leader: theirs, x: 11, y: 5, order: UNTIL_THE_SHOUTING },
    { id: 'g_aulerci', side: 'persia', type: 'warband', name: 'Aulerci', leader: theirs, x: 10, y: 6, order: UNTIL_THE_SHOUTING },
    { id: 'g_carnutes', side: 'persia', type: 'warband', name: 'Carnutes', leader: theirs, x: 4, y: 5, order: UNTIL_THE_SHOUTING },
    { id: 'g_vercingetorix', side: 'persia', type: 'hero', name: "Vercingetorix's Escort", leader: 'Vercingetorix', x: 6, y: 5, order: UNTIL_THE_SHOUTING },
    { id: 'g_horse1', side: 'persia', type: 'lancer', name: 'Horsemen of the Arverni', leader: 'Vercingetorix', x: 5, y: 5, order: UNTIL_THE_SHOUTING },
    { id: 'g_horse2', side: 'persia', type: 'lighthorse', name: 'Horsemen of the Allies', leader: theirs, x: 8, y: 4, order: UNTIL_THE_SHOUTING },
    { id: 'g_javelins', side: 'persia', type: 'javelin', name: 'Young Men of the Arverni', leader: theirs, x: 5, y: 4, order: UNTIL_THE_SHOUTING },
    // ---- who stayed ----
    { id: 'g_nitiobriges', side: 'persia', type: 'warband', name: 'Nitiobriges', leader: 'Teutomatus', x: 13, y: 5, hp: 70, under: 'asleep in the camp' },
    { id: 'g_archers', side: 'persia', type: 'archer', name: 'Archers of Gergovia', leader: theirs, x: 11, y: 2, order: stay(2) },
    { id: 'g_town1', side: 'persia', type: 'levy', name: 'People of Gergovia, First', leader: 'Woman of Gergovia', x: 13, y: 1, order: stay(1) },
    { id: 'g_town2', side: 'persia', type: 'levy', name: 'People of Gergovia, Second', leader: 'Woman of Gergovia', x: 12, y: 3, order: stay(1) },
  ],
  reinforcements: [
    {
      turn: AEDUI_COME,
      side: 'macedon',
      from: 'east',
      eventId: 'bare_shoulders',
      units: [
        { id: 'm_aedui1', side: 'macedon', type: 'warband', people: 'gaul', name: 'Aedui, First', leader: own, x: 21, y: 8 },
        { id: 'm_aedui2', side: 'macedon', type: 'warband', people: 'gaul', name: 'Aedui, Second', leader: own, x: 21, y: 9 },
        { id: 'm_aedui3', side: 'macedon', type: 'warband', people: 'gaul', name: 'Aedui, Third', leader: own, x: 21, y: 10 },
      ],
    },
  ],

  characters: [
    { id: 'caesar', name: 'Caesar', title: 'Has a plan, and mules', side: 'macedon', units: ['m_caesar', 'm_tenth1', 'm_tenth2'], inPerson: true, bonus: { kind: 'defend', name: 'Knows when to stop' } },
    { id: 'muleteer', name: 'Mule driver', title: 'Has been made cavalry', side: 'macedon', units: ['m_mules1', 'm_mules2'] },
    { id: 'lucius-fabius', name: 'Lucius Fabius', title: 'Centurion of the Eighth. Means to be first into the town', side: 'macedon', units: ['m_eighth1'], bonus: { kind: 'attack', name: 'First into the town' } },
    { id: 'petronius', name: 'Marcus Petronius', title: 'Centurion of the Eighth', side: 'macedon', units: ['m_eighth2'] },
    { id: 'vercingetorix', name: 'Vercingetorix', title: 'Leads all of Gaul, or most of it', side: 'persia', units: ['g_vercingetorix', ...Object.keys(TO_THE_HILL).filter((id) => id !== 'g_vercingetorix')], inPerson: true, bonus: { kind: 'attack', name: 'All of Gaul' } },
    { id: 'teutomatus', name: 'Teutomatus', title: 'King of the Nitiobriges. Is having a lie-down', side: 'persia', units: ['g_nitiobriges'] },
    { id: 'gergovia-woman', name: 'Woman of Gergovia', title: 'Lives here', side: 'persia', units: ['g_town1', 'g_town2'] },
    { id: 'pollio', name: 'Asinius Pollio', title: "Historian. Has read Caesar's book", side: 'neutral' },
    { id: 'cicero', name: 'Cicero', title: "Has also read Caesar's book, and liked it", side: 'neutral' },
    { id: 'narrator', name: '52 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Gaius Julius Caesar, and in your seventh year in Gaul all of it has risen against you. Vercingetorix of the Arverni leads the rising. You have followed him to Gergovia, the town of his people, on the mountain at the top of the map. You have six legions here, which is not enough to surround it.',
      'So you have put helmets on your mule drivers, and had them ride round the bottom left of the map since dawn, like cavalry. The Fifth Legion is in the woods beside them. The Gauls believe that you want the hill in the top left.',
      `Until the end of turn ${FOOLED} their army marches to that hill, and nobody can call it back. After that they will all come to the town, as fast as they can.`,
      'The other legions are at the foot of the mountain. The stone wall halfway up slows men on foot, and no horse can cross it. King Teutomatus is asleep in the camps above it: his men cannot do anything until turn 3, or fight back. The town has a real wall: go in by the gate in the middle, by the gate on the left, or on foot over the low place in the wall, right of the middle.',
      `The Aedui, who are Gauls and on your side, come up on the right of the map on turn ${AEDUI_COME}. The Thirteenth waits in the small camp, in case you need somebody to come back to.`,
      'VICTORY: Take Gergovia and hold it (this takes two or more turns). You also win if you reduce the Gallic army below 20% of its strength, but it cannot break until you have begun to take Gergovia.',
      'DEFEAT: If you do not hold Gergovia by the end of turn 11, or if your army falls below 20% of its strength, then you will lose.',
    ],
    persia: [
      'You are Vercingetorix. Your own uncle threw you out of this town for wanting to fight Rome, and now you lead most of Gaul. You have burned your own barns so that Caesar finds nothing to eat, and have camped below the wall of Gergovia, at the top of the map, where he cannot get at you.',
      'Since dawn a great many Roman horsemen have been riding about in the bottom left. If Caesar takes the hill in the top left, the town has no water and no grass. You have called everybody there, to dig.',
      `They are on the way, and take no orders until the end of turn ${FOOLED}. By then you will have had a better look at the horsemen, and at what is coming up the mountain.`,
      'King Teutomatus and his Nitiobriges are asleep in the camps, and cannot do anything until turn 3, or fight back. In the town are a few archers, and the people who live there. They have to hold out until you are back.',
      'Come back to the town with everybody on turn 3. By then the Romans will be over the stone wall and spread out. They can only get into the town by its two gates, in the middle and on the left, and on foot over the low place in the wall, right of the middle. Close those, and stand in the town yourself.',
      'VICTORY: Hold Gergovia until the end of turn 11, or reduce the Roman army below 20% of its strength.',
      'DEFEAT: If the Romans take Gergovia and hold it, then you will lose. You also lose if your army falls below 20% of its strength, but it cannot break until the Romans have begun to take Gergovia.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'cicero', text: 'Gergovia, in the seventh year of the war. All of Gaul has risen, and its leader is up there with his army. Caesar has six legions, and cannot get at him.', places: ['Gergovia'] },
        { speaker: 'caesar', text: 'Caesar needs a great many cavalry for this morning. How many mules have we?', to: 'muleteer' },
        { speaker: 'muleteer', text: 'About two thousand, sir. But they are mules.', to: 'caesar' },
        { speaker: 'caesar', text: 'Not from up there. Take off the packs, put on these helmets, and ride round the hills until somebody is alarmed.', to: 'muleteer', places: ['The hill in the west'] },
        { speaker: 'vercingetorix', text: 'Look at all that cavalry. They are after the hill in the west, and with it our water. Everybody over there, and bring a spade!', places: ['The hill in the west'] },
        { speaker: 'teutomatus', text: 'Everybody? It is nearly noon. I always lie down at noon.', to: 'vercingetorix', places: ['The three camps'] },
        { speaker: 'caesar', text: 'Cover the standards, and go up quietly. This is to be quick. Nobody is to go too far, and nobody is to stop for silver.', to: 'lucius-fabius' },
        { speaker: 'lucius-fabius', text: 'What silver, sir?', to: 'caesar' },
      ],
    },
    {
      id: 'mules_seen',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === FOOLED && !!at(s, 'g_vercingetorix') && (!!at(s, 'm_mules1') || !!at(s, 'm_mules2')),
      lines: [
        { speaker: 'vercingetorix', text: 'Their cavalry has stopped to eat a hedge.' },
        { speaker: 'pollio', text: 'I am told that the mules enjoyed it. Nobody had ever saluted them before.', to: 'cicero' },
      ],
    },
    {
      id: 'king_awake',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 'g_nitiobriges'); return !!u && s.units.some((e) => e.side === 'macedon' && Math.abs(e.x - u.x) + Math.abs(e.y - u.y) <= 2); },
      lines: [
        { speaker: 'teutomatus', text: 'I said that nobody was to wake me unless there were Romans in the camp.', units: ['g_nitiobriges'] },
        { speaker: 'cicero', text: 'In the real battle King Teutomatus was surprised in his tent, where he had lain down at noon. He got away on a wounded horse, with nothing on above the waist.' },
      ],
    },
    {
      id: 'recall',
      trigger: 'afterAction',
      when: (s) => s.active === 'macedon' && !!at(s, 'm_caesar') && ON_THEY_RAN.some((id) => { const u = at(s, id); return !!u && u.y <= 5 && u.y > 3; }),
      lines: [
        { speaker: 'caesar', text: 'We have their camps. That will do nicely. Sound the recall.', places: ['The three camps'] },
        { speaker: 'cicero', text: 'In the real battle the Tenth Legion, which was with him, stopped at once. The others were across a wide valley, and did not hear the trumpet.' },
        { speaker: 'lucius-fabius', text: 'Did you hear a trumpet?', to: 'petronius', units: ['m_eighth1'] },
        { speaker: 'petronius', text: 'Yes.', to: 'lucius-fabius', units: ['m_eighth2'] },
        { speaker: 'lucius-fabius', text: 'Neither did I. Come on!', to: 'petronius', places: ['Gergovia'] },
        { speaker: 'pollio', text: 'We have only his own word for the trumpet. If you want the town, go on. He did, I think.', to: 'cicero' },
      ],
    },
    {
      id: 'over_the_wall',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 'm_eighth1'); return !!u && u.y <= 3 && u.x >= 7 && u.x <= 18; },
      lines: [
        { speaker: 'lucius-fabius', text: 'First into the town! Three of you, stand here and remember it. There is a reward, and I may be asked for witnesses.', units: ['m_eighth1'], places: ['Gergovia'] },
        { speaker: 'cicero', text: 'In the real battle three men of his company lifted him up onto the wall, and he pulled each of them up after him. He had said that morning that nobody would be there before him.' },
      ],
    },
    {
      id: 'women_on_the_wall',
      trigger: 'afterAction',
      when: (s) => (!!at(s, 'g_town1') || !!at(s, 'g_town2')) && s.units.some((u) => u.side === 'macedon' && u.y <= 4 && u.x >= 7 && u.x <= 18),
      lines: [
        { speaker: 'gergovia-woman', text: 'Romans! Here is my silver, and my good cloak. Take them, and leave the children alone.', units: ['g_town1', 'g_town2'], places: ['Gergovia'] },
        { speaker: 'pollio', text: 'They had heard what his men did at Avaricum that spring. Of forty thousand people there, he writes, not eight hundred got away.', to: 'cicero' },
      ],
    },
    {
      id: 'they_come_back',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === FOOLED + 1 && !!at(s, 'g_vercingetorix'),
      lines: [
        { speaker: 'vercingetorix', text: 'Those are mules! Back to the town, all of you! Horsemen first!', places: ['Gergovia'] },
        { speaker: 'gergovia-woman', text: 'Here come our own at last. I should like my cloak back.', units: ['g_town1', 'g_town2'] },
      ],
    },
    {
      id: 'bare_shoulders',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'petronius', text: 'Gauls, on our right! A great many!', to: 'caesar', units: ['m_aedui1', 'm_aedui2', 'm_aedui3'] },
        { speaker: 'caesar', text: 'Those are ours. They are the Aedui. Friends have the right shoulder bare: it was all arranged.', to: 'petronius' },
        { speaker: 'petronius', text: 'Has anybody told the men?', to: 'caesar' },
        { speaker: 'cicero', text: 'In the real battle nobody had, or nobody believed it. The Romans saw the bare shoulders, and took them for a trick.' },
      ],
    },
    {
      id: 'petronius_stays',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 'm_eighth2'); return !!u && u.hp < 45; },
      lines: [
        { speaker: 'petronius', text: 'I cannot save myself as well as you, and I am the one who brought you here. Go, while I keep them busy. That is an order.', units: ['m_eighth2'] },
        { speaker: 'cicero', text: 'In the real battle Marcus Petronius held a gate alone, sent his men back to their legion, and was killed there. They got away.' },
      ],
    },
    {
      id: 'rome_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.65 && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'pollio', text: 'What does he say went wrong?', to: 'cicero' },
        { speaker: 'cicero', text: 'That the soldiers were too brave.', to: 'pollio' },
        { speaker: 'pollio', text: 'It is the best thing that a general can lose by.', to: 'cicero' },
      ],
    },
    {
      id: 'gauls_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5 && !!at(s, 'g_vercingetorix'),
      lines: [
        { speaker: 'vercingetorix', text: 'Stand by the wall! If we lose this town, then we have burned our own barns for nothing.', places: ['Gergovia'] },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'muleteer', text: 'They want the helmets back, sir. The mules would like to keep theirs.', to: 'caesar' },
      { speaker: 'cicero', text: 'It was not so in the real battle. The Gauls came back from the hill before the Romans were over the wall, and drove them down the mountain.', places: ['The hill in the west', 'Gergovia'] },
      { speaker: 'cicero', text: 'Caesar lost nearly seven hundred men, and forty-six centurions. The Tenth and the Thirteenth stopped the Gauls at the foot of the slope.' },
      { speaker: 'pollio', text: 'The next day he told the soldiers that he admired their courage, and that they were not to do it again. Then he left. Soon afterward the Aedui changed sides.', to: 'cicero' },
    ],
    persia: [
      { speaker: 'vercingetorix', text: 'Let them go, and nobody is to follow them down. We only have to be here longer than he is. Has somebody caught those mules?', to: 'teutomatus' },
      { speaker: 'teutomatus', text: 'Has somebody seen my shirt?', to: 'vercingetorix', places: ['The three camps'] },
      { speaker: 'cicero', text: 'So it was in the real battle. Caesar lost nearly seven hundred men, and forty-six centurions. The Tenth and the Thirteenth stopped the Gauls at the foot of the slope.' },
      { speaker: 'pollio', text: 'The next day he told the soldiers that he admired their courage, and that they were not to do it again. Then he left. Soon afterward the Aedui changed sides.', to: 'cicero' },
    ],
  },
});
