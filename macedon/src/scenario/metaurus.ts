// The Metaurus, in Umbria, June 22, 207 BC
//
// One tile is roughly 150 yards. The Romans are on the left. Hasdrubal, the brother of Hannibal, is on the right with the river behind him: he had
// marched along it all night to find a ford, his guides had run away, and the banks only got higher (Livy 27.47).
//
// The lines are Livy's (27.48): Livius on the Roman left against Hasdrubal himself with his Spaniards, Porcius Licinus in the middle against the
// Ligurians with the elephants in front of them, and Nero on the right against the Gauls, whom he could not get at for the hill between them. Nero
// then took part of his men round behind the whole Roman army, and fell on the other end of Hasdrubal's line, from the side and the rear.
//
// What is not agreed, or not known:
//   - Where on the river it was. Nobody knows, and there are a dozen proposals.
//   - The losses. Livy has 56,000 of Hasdrubal's men killed and 8,000 Romans and allies (27.49). Polybius has 10,000 and 2,000 (11.3).
//   - The elephants. Polybius has ten, six of them killed and four taken (11.1 and 11.3). Livy says that more were killed by their own drivers, with a chisel
//     and a mallet, than by the enemy (27.49).
//   - The day. It is Ovid's (Fasti 6.770), by the Roman calendar.
//   - How many. Nero brought 6,000 foot and 1,000 horse from the south (Livy 27.43). The other numbers are guesses, today and then.
//
// Hasdrubal's foot starts at 95 of 100: they had marched all night without water or sleep (Livy 27.47 and 27.48). The Gauls in the camp were asleep in
// their straw, some of them drunk, when the Romans got there (Polybius 11.3.1).
//
// What is invented: that Hasdrubal wins if his camp stands at dusk. Nero had to be back in the south before Hannibal found out that he had gone, and the
// battle had to be won that day. The ten turns are this game's.
//
// Dialog is dramatized. What Polybius and Livy say happened is what each of them wrote; that they say it to each other is made up.
//
// Sources: Polybius, Histories 11.1 to 11.3; Livy 27.43 to 27.51, both read in translation.
//
// Map legend:  .=plain  h=hills  f=woods  w=the river Metaurus  R=steep banks nobody can climb  *=Hasdrubal's camp

import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Side } from '@core/engine/types';
import { ZAMA } from './zama';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);

const TIRED = { hp: 95, under: 'marched all night' };
/** What the computer's Nero does: round behind his own army to the other end of the line, and in. */
const round = (x: number, y: number): AIOrder => ({ kind: 'defend', x, y, radius: 1, untilTurn: 4, fixed: true });
const NERO = ['m_nero', 'm_nero1', 'm_nero2', 'm_nerohorse'];
const ELEPHANTS = ['p_elephants1', 'p_elephants2'];

export const METAURUS = dressed({
  id: 'metaurus-207bc',
  title: 'The Metaurus',
  date: 'June 22, 207 BC',
  blurb:
    'Hannibal has waited eleven years for his brother to bring him another army. Hasdrubal has brought it over the Alps, and written to say where they should meet. ' +
    'The Romans have read the letter. Hannibal has not.',
  sides: ZAMA.sides,
  terrainNames: { town: 'a camp', woods: 'woods', water: 'the river Metaurus', hill: 'hills', rock: 'a steep bank', objective: 'objective' },
  width: 22,
  height: 13,
  map: [
    '...f..............hwww',
    '..................hwww',
    '...................www',
    '...................www',
    '..................wwww',
    '..................wwww',
    '................*.wwww',
    '..................wwww',
    '...................www',
    '..........Rhh......www',
    '.........Rhhhhh...hwww',
    '.........Rhhhhhh..hwww',
    '..ff.....Rhhhhhhhhhwww',
  ],
  labels: [
    { text: 'The river Metaurus', aka: ['the river'], x: 20, y: 12.5, area: [[18, 0, 21, 12, 'w']] },
    { text: 'The hill of the Gauls', aka: ['the hill'], x: 13, y: 12.5, area: [[9, 9, 17, 12]] },
  ],
  firstSide: 'macedon',
  // how good these are for their kind, from -3 to 3 (src/engine/veterans.ts)
  quality: {
    // Nero took the best of his army along (Livy 27.43)
    m_nero1: 1, m_nero2: 1,
  },
  chief: { macedon: 'nero', persia: 'hasdrubal' },
  turnLimit: 10,
  clock: { from: 9, each: 1 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [{ id: 'camp', name: "Hasdrubal's camp", x: 16, y: 6, owner: 'persia', capturedBy: 'macedon' }],
  nightfall: "It is getting dark, and Hasdrubal still has his camp. Nero has to be back in the south before Hannibal misses him, and cannot wait for tomorrow.",

  units: [
    // ---- Livius, on the left ----
    { id: 'm_horse', side: 'macedon', type: 'lancer', name: 'Roman Horse', leader: 'Livius', x: 7, y: 1 },
    { id: 'm_livius1', side: 'macedon', type: 'legion', name: "Livius's Hastati, First", leader: 'Livius', x: 8, y: 2 },
    { id: 'm_livius2', side: 'macedon', type: 'legion', name: "Livius's Hastati, Second", leader: 'Livius', x: 8, y: 3 },
    { id: 'm_livius3', side: 'macedon', type: 'legion', name: "Livius's Principes", leader: 'Livius', x: 7, y: 2 },
    { id: 'm_livius4', side: 'macedon', type: 'triarii', name: "Livius's Triarii", leader: 'Livius', x: 7, y: 3 },
    // ---- Porcius Licinus, in the middle ----
    { id: 'm_velites', side: 'macedon', type: 'javelin', name: 'Velites', leader: 'Porcius Licinus', x: 9, y: 5 },
    { id: 'm_porcius1', side: 'macedon', type: 'legion', name: "Porcius's Hastati, First", leader: 'Porcius Licinus', x: 8, y: 5 },
    { id: 'm_porcius2', side: 'macedon', type: 'legion', name: "Porcius's Hastati, Second", leader: 'Porcius Licinus', x: 8, y: 6 },
    // ---- Nero, on the right, with the men from the south (27.43 and 27.48) ----
    { id: 'm_nero', side: 'macedon', type: 'hero', name: "Nero's Escort", leader: 'Nero', x: 5, y: 9, order: round(6, 1) },
    { id: 'm_nero1', side: 'macedon', type: 'legion', name: "Nero's Picked Men, First", leader: 'Nero', x: 7, y: 9, order: round(6, 0) },
    { id: 'm_nero2', side: 'macedon', type: 'legion', name: "Nero's Picked Men, Second", leader: 'Nero', x: 7, y: 10, order: round(7, 0) },
    { id: 'm_nerohorse', side: 'macedon', type: 'lancer', name: "Nero's Horse", leader: 'Nero', x: 6, y: 11, order: round(8, 0) },

    // ---- Hasdrubal and the Spaniards, on his right ----
    { id: 'p_hasdrubal', side: 'persia', type: 'hero', name: "Hasdrubal's Escort", leader: 'Hasdrubal', x: 14, y: 3 },
    { id: 'p_horse', side: 'persia', type: 'lancer', name: 'Spanish Horse', leader: 'Officers of Hasdrubal', x: 14, y: 1 },
    { id: 'p_spaniards1', side: 'persia', type: 'warband', name: 'Spaniards, First', leader: 'Officers of Hasdrubal', x: 13, y: 2, ...TIRED },
    { id: 'p_spaniards2', side: 'persia', type: 'warband', name: 'Spaniards, Second', leader: 'Officers of Hasdrubal', x: 13, y: 3, ...TIRED },
    { id: 'p_spaniards3', side: 'persia', type: 'warband', name: 'Spaniards, Third', leader: 'Officers of Hasdrubal', x: 13, y: 4, ...TIRED },
    { id: 'p_libyans', side: 'persia', type: 'hoplite', name: 'Libyans', leader: 'Officers of Hasdrubal', x: 14, y: 4, ...TIRED },
    // ---- the Ligurians, behind the elephants ----
    { id: 'p_elephants1', side: 'persia', type: 'elephant', name: 'Elephants, First', leader: 'Driver of the elephants', x: 12, y: 5 },
    { id: 'p_elephants2', side: 'persia', type: 'elephant', name: 'Elephants, Second', leader: 'Driver of the elephants', x: 12, y: 7 },
    { id: 'p_ligurians1', side: 'persia', type: 'warband', name: 'Ligurians, First', leader: 'Officers of the hired men', x: 13, y: 5, ...TIRED },
    { id: 'p_ligurians2', side: 'persia', type: 'warband', name: 'Ligurians, Second', leader: 'Officers of the hired men', x: 13, y: 6, ...TIRED },
    { id: 'p_ligurians3', side: 'persia', type: 'warband', name: 'Ligurians, Third', leader: 'Officers of the hired men', x: 13, y: 7, ...TIRED },
    { id: 'p_slingers', side: 'persia', type: 'slinger', name: 'Slingers', leader: 'Officers of the hired men', x: 14, y: 6 },
    // ---- the Gauls, on their hill, where nobody can get at them, and in the camp ----
    { id: 'p_gauls1', side: 'persia', type: 'warband', name: 'Gauls, First', leader: 'Celtic chief', x: 11, y: 10, ...TIRED, order: { kind: 'hold', radius: 2 } },
    { id: 'p_gauls2', side: 'persia', type: 'warband', name: 'Gauls, Second', leader: 'Celtic chief', x: 11, y: 11, ...TIRED, order: { kind: 'hold', radius: 2 } },
    { id: 'p_sleepers', side: 'persia', type: 'warband', name: 'Gauls in the Camp', leader: 'Nobody who is awake', x: 16, y: 6, hp: 50, under: 'asleep, and some of them drunk', order: { kind: 'hold', radius: 0 } },
  ],
  reinforcements: [],

  characters: [
    { id: 'nero', name: 'Nero', title: 'Consul, who ought to be in the south', side: 'macedon', face: 'nero', units: NERO, inPerson: true, bonus: { kind: 'attack', name: 'Has marched for a week' } },
    { id: 'livius', name: 'Livius', title: 'The other consul', side: 'macedon', face: 'livius', units: ['m_horse', 'm_livius1', 'm_livius2', 'm_livius3', 'm_livius4'], bonus: { kind: 'defend', name: 'Not in a hurry' } },
    { id: 'hasdrubal', name: 'Hasdrubal', title: "Hannibal's brother", side: 'persia', face: 'hasdrubal', units: ['p_hasdrubal'], inPerson: true, bonus: { kind: 'defend', name: 'Barca' } },
    { id: 'celtic-chief', name: 'Celtic chief', title: 'On the hill', side: 'persia', face: 'celtic-chief', units: ['p_gauls1', 'p_gauls2'] },
    { id: 'elephant-driver', name: 'Driver of the elephants', title: '', side: 'persia', face: 'elephant-driver', units: ELEPHANTS },
    { id: 'polybius', name: 'Polybius', title: 'Historian, of Megalopolis', side: 'neutral', face: 'polybius' },
    { id: 'livy', name: 'Livy', title: 'Historian, of Padua', side: 'neutral', face: 'livy' },
    { id: 'narrator', name: '207 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Gaius Claudius Nero, consul. You left your camp in the south at night with your 7,000 best men, and have marched the length of Italy in a week. Hannibal is watching the camp, and thinks that you are in it.',
      'The army is on the left of the map. Consul Livius has its left end, at the top, and Porcius Licinus the middle. You have the right end, at the bottom.',
      'In front of you are a steep bank and a hill with Gauls on it. You cannot get up there, and they are in no hurry to come down.',
      "You may stay where you are, or take your men round behind the army to the other end, and fall on Hasdrubal's right from the side. It takes about three turns.",
      "Hasdrubal's foot marched all night and starts at 95 health. The Gauls in his camp are asleep, and start at 50.",
      "VICTORY: If you take Hasdrubal's camp and hold it until it is yours, or reduce the Carthaginian army below 20% of its strength, then you have won.",
      "DEFEAT: If the camp is not yours at the end of turn 10, or if your army falls below 20% of its strength, then you will lose. Tomorrow is too late: Hannibal will have counted the fires in your camp.",
    ],
    persia: [
      'You are Hasdrubal, the brother of Hannibal. You have brought an army from Spain over the Alps to join him, and there are two consuls in the way where you expected one.',
      'You tried to get over the Metaurus in the night, but your guides ran away and there was no ford. Now the river is behind you, and the Romans are on the left of the map.',
      'Your foot has marched all night and starts at 95 health. Some of the Gauls have stayed in the camp, asleep, and start at 50.',
      'Your Gauls on the hill at the bottom of the map have a steep bank in front of them. The Romans there cannot get at them. Watch where those Romans go.',
      'Your elephants stand in front of the middle. An elephant that is hit hard may rout, and a routed elephant runs through the units of its own side beside it.',
      'VICTORY: If the Romans have not taken your camp by the end of turn 10, then you have won. You also win if you reduce the Roman army below 20% of its strength.',
      'DEFEAT: If the Romans take your camp, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'livy', text: "The river Metaurus, in Umbria. Consul Nero came into Consul Livius's camp at night, with 7,000 men, and they all shared tents, so that nobody would see new ones.", places: ['The river Metaurus'] },
        { speaker: 'hasdrubal', text: 'I counted the tents last night, and there were no more than before. But the trumpet sounded twice this morning. There are two consuls over there.' },
        { speaker: 'livius', text: 'Your men have marched for a week, Consul Nero. Let them rest for a day or two.', to: 'nero' },
        { speaker: 'nero', text: 'In a day or two Hannibal will know that I am gone. We fight now, Consul Livius, while two people are making the same mistake.', to: 'livius' },
        { speaker: 'polybius', text: 'The two consuls had not been on speaking terms for years.', to: 'livy' },
        { speaker: 'livy', text: 'Somebody told Livius that they ought to make it up. He said that they would both work harder if each was afraid of what the other would say.', to: 'polybius' },
      ],
    },
    {
      id: 'the_bank',
      trigger: 'turnStart',
      when: (s) => s.active === 'macedon' && s.turn === 2,
      lines: [
        { speaker: 'nero', text: 'We did not march all this way to stand and look at a hill! Can anybody see a way up?', places: ['The hill of the Gauls'], units: ['m_nero'] },
        { speaker: 'celtic-chief', text: 'Romans! It is very nice up here! There is a breeze!', places: ['The hill of the Gauls'], units: ['p_gauls1', 'p_gauls2'] },
      ],
    },
    {
      id: 'round',
      trigger: 'afterAction',
      when: (s) => NERO.filter((id) => (at(s, id)?.y ?? 99) <= 4).length >= 2,
      lines: [
        { speaker: 'livius', text: 'Consul Nero? You are supposed to be at the other end of the line.', to: 'nero' },
        { speaker: 'nero', text: 'There was nobody there to fight. I have come round to yours.', to: 'livius' },
        { speaker: 'polybius', text: 'It is the best thing that anybody did in the whole war, and he did it behind the backs of his own men.', to: 'livy' },
      ],
    },
    {
      id: 'elephants_turn',
      trigger: 'afterAction',
      when: (s) => ELEPHANTS.some((id) => { const u = at(s, id); return !u || !!u.routed || u.hp < 50; }),
      lines: [
        { speaker: 'elephant-driver', text: 'General Hasdrubal, they have stopped listening! They no longer care which side they are on!', to: 'hasdrubal' },
        { speaker: 'livy', text: 'Every driver had a chisel and a mallet with him, for when that happened. Hasdrubal had thought of it.', to: 'polybius' },
      ],
    },
    {
      id: 'camp_reached',
      trigger: 'afterAction',
      when: (s) => !at(s, 'p_sleepers') || s.units.some((u) => u.side === 'macedon' && Math.abs(u.x - 16) + Math.abs(u.y - 6) <= 1),
      lines: [
        { speaker: 'polybius', text: 'When the Romans got to the camp, a good many of the Gauls were lying on their straw, asleep.', to: 'livy', places: ["Hasdrubal's camp"] },
        { speaker: 'livy', text: 'They never could stand heat, or thirst, or long marches.', to: 'polybius' },
        { speaker: 'polybius', text: 'They had been drinking.', to: 'livy' },
      ],
    },
    {
      id: 'carthage_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5,
      lines: [
        { speaker: 'hasdrubal', text: 'Stand! My father did not run, and neither does my brother! Form on me!' },
        { speaker: 'livy', text: 'He begged them, and shouted at them, and called back those who ran. He started the battle again in more than one place.', to: 'polybius' },
      ],
    },
    {
      id: 'rome_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.5,
      lines: [
        { speaker: 'livius', text: 'Consul Nero, half of my army is gone.', to: 'nero' },
        { speaker: 'nero', text: 'And half of mine is still pretending to be in Canusium. Keep at them!', to: 'livius' },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'nero', text: 'Everybody who came with me, up! We march back tonight, and I want to be in the camp before Hannibal looks at it again.' },
      { speaker: 'livy', text: 'It took him six days. In the real battle, when all was lost, Hasdrubal set spurs to his horse and rode into the middle of a Roman cohort. He died as the son of Hamilcar and the brother of Hannibal ought to.' },
      { speaker: 'polybius', text: 'On that we agree.', to: 'livy' },
    ],
    persia: [
      { speaker: 'hasdrubal', text: 'Find me a guide who can swim. We cross tomorrow. And somebody write to my brother again, and this time send it by a road without any Romans on it.' },
      { speaker: 'livy', text: 'In the real battle Nero won, and Hasdrubal was killed. Hannibal heard of it from the Romans. He said that he could see now what would become of Carthage.' },
      { speaker: 'polybius', text: 'He still stayed in Italy for four more years.', to: 'livy' },
    ],
  },
});
