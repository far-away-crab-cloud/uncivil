// Lake Trasimene, in Etruria, June 21, 217 BC
//
// One tile is roughly 150 yards. The Romans are marching from left to right along the north shore, on a road between the hills and the lake.
//
// The places are Polybius's (3.83 and 3.84) and Livy's (22.4 to 22.6): Hannibal himself with the Libyans and Spaniards on the hill at the far end, across
// the road; the slingers and light troops behind the hills along it; the Celts and the horse by the way in, which they closed behind the Romans.
// Consul Flaminius came in at dawn, without sending anybody ahead, in a mist that lay thicker on the shore than on the hills. The Romans were
// attacked in column from three sides, before they could form a line. It went on for nearly three hours.
//
// What is not agreed, or not known:
//   - Where on the shore it was. The plain by Tuoro is the usual answer. The lake has moved since.
//   - The day. June 21 is Ovid's (Fasti 6.765), by a Roman calendar that may have been out of step with the sun. Neither historian has it.
//   - How many. Nobody counts the Romans; two legions with their allies are about 25,000, and Fabius, whom Livy follows, has 15,000 of them
//     killed. Hannibal's numbers are what is left of the Trebia, with the Gauls who had joined him since.
//   - Polybius has Flaminius killed by "certain Celts" (3.84.6). Livy names a horseman of the Insubres, Ducarius, whose country Flaminius had
//     conquered, and has the Triarii cover the consul's body with their shields (22.6). His body was never found.
//   - The omens are Livy's (22.3): the consul's horse threw him, and a standard would not come out of the ground. So is the earthquake that nobody
//     noticed (22.5). Polybius has neither, and thinks little of generals who are led by their tempers (3.80 and 3.81).
//
// The Romans start at full strength. What the surprise costs them is their place: a column, with no front toward the hills.
//
// What is invented: that the battle is over when the mist lifts. In the real one it lifted on a battle that was lost, and showed the six thousand
// men of the van, who had broken through, what was behind them (Livy 22.6). Here an army that still stands by then can see its way out.
// That the death of the consul loses it is Livy's: "for a great part of them this was the beginning of the flight".
//
// Dialog is dramatized. What Polybius and Livy say happened is what each of them wrote; that they say it to each other is made up.
//
// Sources: Polybius, Histories 3.80 to 3.86; Livy 22.3 to 22.7, both read in translation.
//
// Map legend:  .=plain  h=hills  f=olive trees  w=the lake  ==the shore road  ^=the mountains of Cortona

import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Side } from '@core/engine/types';
import { ZAMA } from './zama';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);

/** The computer's Romans stand together, near where they were caught. */
const STAND: AIOrder = { kind: 'hold', radius: 3 };
const HORSE_COMES = 2;
const LAST = 8;

export const TRASIMENE = dressed({
  id: 'trasimene-217bc',
  title: 'Lake Trasimene',
  date: 'June 21, 217 BC',
  blurb:
    'There is a road along a lake, between the water and the hills. There is a mist on it. Consul Flaminius is marching down it with his whole army after Hannibal, ' +
    'who was seen going this way yesterday. Nobody has asked where he stopped.',
  sides: ZAMA.sides,
  terrainNames: { woods: 'olive trees', water: 'Lake Trasimene', hill: 'hills', road: 'the shore road' },
  width: 22,
  height: 12,
  map: [
    '^^^^^^^^^^^^^^^^^^^^^^',
    'hhhhhhhhhh.hhhhhhhhhhh',
    'hhhh...hh...hh...hhhhh',
    'hhh..f.........f..hhhh',
    'hhf................hhh',
    'hh.................hhh',
    '...................hhh',
    '======================',
    'w..................www',
    'wwww............wwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
  ],
  labels: [
    { text: 'Lake Trasimene', aka: ['the lake'], x: 10, y: 10.5, area: [[0, 8, 21, 11, 'w']] },
    { text: 'The way in', aka: ['the way in'], x: 1.6, y: 5.6, area: [[0, 6, 1, 7]] },
    { text: "Hannibal's hill", x: 19.6, y: 3.6, area: [[18, 3, 21, 6, 'h']] },
  ],
  firstSide: 'persia',
  // how good these are for their kind, from -3 to 3 (src/engine/veterans.ts)
  quality: {
    // the Libyans had been with Hannibal through Spain and over the Alps
    p_libyans1: 1, p_libyans2: 1,
  },
  chief: { macedon: 'flaminius', persia: 'hannibal' },
  turnLimit: LAST,
  // from dawn, for nearly three hours (Livy 22.6)
  clock: { from: 6, each: 1 / 3 },
  turnLimitWinner: 'macedon',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  dark: { until: LAST, cut: 0.4, fog: true },
  heart: { macedon: { unit: 'm_flaminius', lost: 'Consul Flaminius has been killed, and the Roman army has begun to run.' } },
  objectives: [],
  nightfall: 'The mist has lifted. The Roman army is still standing, and can see the road.',

  units: [
    // ---- Hannibal's hill, across the road (3.83.2) ----
    { id: 'p_hannibal', side: 'persia', type: 'hero', name: "Hannibal's Escort", leader: 'Hannibal', x: 20, y: 6 },
    { id: 'p_libyans1', side: 'persia', type: 'hoplite', name: 'Libyans, First', leader: 'Libyan captain', x: 19, y: 5 },
    { id: 'p_libyans2', side: 'persia', type: 'hoplite', name: 'Libyans, Second', leader: 'Libyan captain', x: 19, y: 6 },
    { id: 'p_spaniards1', side: 'persia', type: 'warband', name: 'Spaniards, First', leader: 'Officers of Hannibal', x: 18, y: 4 },
    { id: 'p_spaniards2', side: 'persia', type: 'warband', name: 'Spaniards, Second', leader: 'Officers of Hannibal', x: 19, y: 7 },
    // ---- the light troops behind the hills along the road (3.83.3) ----
    { id: 'p_slingers1', side: 'persia', type: 'slinger', name: 'Balearic Slingers', leader: 'Officers of the hired men', x: 14, y: 3 },
    { id: 'p_javelins', side: 'persia', type: 'javelin', name: 'Light Foot', leader: 'Officers of the hired men', x: 12, y: 3 },
    // ---- the Celts, toward the way in (3.83.4) ----
    { id: 'p_insubres', side: 'persia', type: 'lancer', name: 'Horse of the Insubres', leader: 'Ducarius', x: 10, y: 2 },
    { id: 'p_celts1', side: 'persia', type: 'warband', name: 'Celts, First', leader: 'Celtic chief', x: 9, y: 3 },
    { id: 'p_celts2', side: 'persia', type: 'warband', name: 'Celts, Second', leader: 'Celtic chief', x: 7, y: 3 },
    { id: 'p_celts3', side: 'persia', type: 'warband', name: 'Celts, Third', leader: 'Celtic chief', x: 5, y: 4 },

    // ---- the Roman column, van to rear ----
    { id: 'm_velites', side: 'macedon', type: 'javelin', name: 'Velites', leader: 'Officers of Flaminius', x: 15, y: 6, order: STAND },
    { id: 'm_van1', side: 'macedon', type: 'legion', name: 'Van of the Allies, First', leader: 'Officers of the allies', x: 15, y: 7, order: STAND },
    { id: 'm_van2', side: 'macedon', type: 'legion', name: 'Van of the Allies, Second', leader: 'Officers of the allies', x: 14, y: 7, order: STAND },
    { id: 'm_hastati1', side: 'macedon', type: 'legion', name: 'Hastati, First', leader: 'Centurion', x: 12, y: 7, order: STAND },
    { id: 'm_hastati2', side: 'macedon', type: 'legion', name: 'Hastati, Second', leader: 'Centurion', x: 11, y: 6, order: STAND },
    { id: 'm_principes1', side: 'macedon', type: 'legion', name: 'Principes, First', leader: 'Centurion', x: 11, y: 8, order: { kind: 'hold', radius: 1 } },
    { id: 'm_principes2', side: 'macedon', type: 'legion', name: 'Principes, Second', leader: 'Centurion', x: 9, y: 8, order: { kind: 'hold', radius: 1 } },
    { id: 'm_flaminius', side: 'macedon', type: 'hero', name: "Flaminius's Escort", leader: 'Flaminius', x: 10, y: 8, order: { kind: 'hold', radius: 0 } },
    { id: 'm_triarii', side: 'macedon', type: 'triarii', name: 'Triarii', leader: 'Centurion', x: 10, y: 7, order: { kind: 'hold', radius: 1 } },
    { id: 'm_allies1', side: 'macedon', type: 'legion', name: 'Allies, First', leader: 'Officers of the allies', x: 7, y: 7, order: STAND },
    { id: 'm_allies2', side: 'macedon', type: 'legion', name: 'Allies, Second', leader: 'Officers of the allies', x: 6, y: 7, order: STAND },
    { id: 'm_allies3', side: 'macedon', type: 'legion', name: 'Allies, Third', leader: 'Officers of the allies', x: 8, y: 7, order: STAND },
    { id: 'm_horse', side: 'macedon', type: 'lancer', name: 'Roman Horse', leader: 'Officers of Flaminius', x: 4, y: 7 },
  ],
  reinforcements: [
    {
      turn: HORSE_COMES,
      side: 'persia',
      secret: true,
      from: 'west',
      eventId: 'closed',
      units: [
        { id: 'p_maharbal', side: 'persia', type: 'lancer', name: "Maharbal's Horse", leader: 'Maharbal', x: 0, y: 7 },
        { id: 'p_numidians', side: 'persia', type: 'lighthorse', name: 'Numidians', leader: 'Officers of Maharbal', x: 0, y: 6 },
      ],
    },
  ],

  characters: [
    { id: 'flaminius', name: 'Flaminius', title: 'Consul', side: 'macedon', face: 'flaminius', units: ['m_flaminius'], inPerson: true, bonus: { kind: 'attack', name: 'In a hurry' } },
    { id: 'centurion', name: 'Centurion', title: 'In the middle of the column', side: 'macedon', face: 'centurion', units: ['m_hastati1', 'm_hastati2', 'm_principes1', 'm_principes2', 'm_triarii'] },
    { id: 'hannibal', name: 'Hannibal', title: 'Commander of the army of Carthage', side: 'persia', face: 'hannibal', units: ['p_hannibal'], inPerson: true, bonus: { kind: 'attack', name: 'Above the mist' } },
    { id: 'maharbal', name: 'Maharbal', title: 'Commander of the horse', side: 'persia', face: 'maharbal', units: ['p_maharbal', 'p_numidians'], bonus: { kind: 'attack', name: 'Closes the door' } },
    { id: 'celtic-chief', name: 'Celtic chief', title: 'On the hills by the way in', side: 'persia', face: 'celtic-chief', units: ['p_celts1', 'p_celts2', 'p_celts3', 'p_insubres'] },
    { id: 'libyan-captain', name: 'Libyan captain', title: "On Hannibal's hill", side: 'persia', face: 'libyan-captain', units: ['p_libyans1', 'p_libyans2'] },
    { id: 'polybius', name: 'Polybius', title: 'Historian, of Megalopolis', side: 'neutral', face: 'polybius' },
    { id: 'livy', name: 'Livy', title: 'Historian, of Padua', side: 'neutral', face: 'livy' },
    { id: 'narrator', name: '217 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Gaius Flaminius, consul. Your army is on the march from left to right along the shore road, with Lake Trasimene on its right hand and hills on its left. Hannibal moves first.',
      'Your men are strung out in marching order, and have no line to stand in. Make one. Units that stand side by side cannot be attacked from behind.',
      'He is on the hill at the end of the road and on the hills all along it. Behind you is the way in, which is narrow, and somebody ought to keep an eye on it.',
      'There is a mist on the shore: slings and javelins do 40% less damage at more than one tile away, all through the battle.',
      'You are in the middle of the column yourself. The Celts know your face: you conquered some of them six years ago. Keep the Triarii close.',
      `VICTORY: If your army still stands when the mist lifts, at the end of turn ${LAST}, then you have won. You also win if you reduce the Carthaginian army below 20% of its strength.`,
      "DEFEAT: If Flaminius's Escort is destroyed, or if your army falls below 20% of its strength, then you will lose.",
    ],
    persia: [
      'You are Hannibal. Consul Flaminius has marched into your trap: his army is on the shore road in a long column, with the lake on one side and your men on the hills on the other. You move first.',
      'You stand on the hill across the road with the Libyans and the Spaniards. The slingers and light foot are above the middle of the column, and the Celts above its rear.',
      `Maharbal closes the way in behind them with the horse on turn ${HORSE_COMES}. The Romans do not know that he is there.`,
      'They are not in line yet. Attack them from the side and from behind while you can: with every turn they will stand closer together.',
      'There is a mist on the shore: slings and javelins do 40% less damage at more than one tile away, all through the battle.',
      "VICTORY: If you destroy Flaminius's Escort, which has a crown on it, or reduce the Roman army below 20% of its strength, then you have won.",
      `DEFEAT: If the Roman army still stands when the mist lifts, at the end of turn ${LAST}, or if your army falls below 20% of its strength, then you will lose.`,
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'livy', text: 'Lake Trasimene, in Etruria, soon after dawn. This morning the horse of Consul Flaminius threw him over its head, and one of the standards would not come out of the ground.', places: ['Lake Trasimene'] },
        { speaker: 'flaminius', text: 'If your hands are too weak with fright to pull it out, then dig it out! And tell the column to close up. Hannibal is getting away!' },
        { speaker: 'polybius', text: 'I say nothing of standards. The consul marched into a valley that he had not looked at, in a mist, because he was angry. That is quite enough.', to: 'livy' },
        { speaker: 'livy', text: 'Yes, but who would remember it?', to: 'polybius' },
        { speaker: 'hannibal', text: 'The head of their column is at the foot of my hill, and the tail is past the way in. Give the signal. Everybody at once.', places: ["Hannibal's hill", 'The way in'] },
      ],
    },
    {
      id: 'voices',
      trigger: 'turnStart',
      when: (s) => s.active === 'macedon' && s.turn === 1,
      lines: [
        { speaker: 'centurion', text: 'Consul Flaminius, I can hear them in front of us, and I can hear them on the left. I cannot see my own feet.', to: 'flaminius' },
        { speaker: 'flaminius', text: 'Then stand still and make a line where you are! Nobody will get us out of here with prayers. We have to do it with swords.', to: 'centurion' },
      ],
    },
    {
      id: 'closed',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'maharbal', text: 'The last of them is in. Close the road.', places: ['The way in'], units: ['p_maharbal', 'p_numidians'] },
        { speaker: 'polybius', text: 'The lake is on one side, the hills are on the other, and Hannibal is at both ends. It is a very good place for a picnic, on any other day.', to: 'livy', places: ['Lake Trasimene'] },
      ],
    },
    {
      id: 'earthquake',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 4,
      lines: [
        { speaker: 'livy', text: 'About now there was an earthquake. It threw down large parts of many cities in Italy, turned rivers out of their beds and let the sea into them.', to: 'polybius' },
        { speaker: 'polybius', text: 'In the middle of the battle? Nobody I talked to said anything about that.', to: 'livy' },
        { speaker: 'livy', text: 'Nobody noticed. They were busy.', to: 'polybius' },
      ],
    },
    {
      id: 'consul_hurt',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 'm_flaminius'); return !!u && u.hp < 60; },
      lines: [
        { speaker: 'celtic-chief', text: 'There he is! That is the consul who took our land! Ducarius has been looking for him all morning.' },
        { speaker: 'centurion', text: 'Triarii! Shields around the consul!', units: ['m_triarii'] },
      ],
    },
    {
      id: 'lifting',
      trigger: 'turnStart',
      when: (s) => s.active === 'macedon' && s.turn === LAST - 1,
      lines: [
        { speaker: 'centurion', text: 'Consul Flaminius, it is getting lighter. I can see the top of the hill, and I can see who is on it.', to: 'flaminius', places: ["Hannibal's hill"] },
        { speaker: 'flaminius', text: 'A little longer! When everybody can see the road, we are going down it!', to: 'centurion' },
      ],
    },
    {
      id: 'carthage_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5,
      lines: [
        { speaker: 'livy', text: 'The consul ought to have lost by now. Shall we say something?', to: 'polybius' },
        { speaker: 'polybius', text: 'Let him have it. He has had a bad morning.', to: 'livy' },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'flaminius', text: 'Column, forward! And this time somebody is to go ahead and look.' },
      { speaker: 'polybius', text: 'In the real battle Consul Flaminius was killed, and 15,000 of his men with him. Six thousand in front broke through, and stood on a hill, and saw nothing until the mist lifted.' },
      { speaker: 'livy', text: 'They surrendered to Maharbal, who promised to let them go. Hannibal said that Maharbal had no right to promise that.' },
    ],
    persia: [
      { speaker: 'hannibal', text: 'Look for the body of the consul, Maharbal. He is to have a proper funeral.', to: 'maharbal' },
      { speaker: 'livy', text: 'He was never found. In the real battle 15,000 Romans were killed. In Rome the praetor Marcus Pomponius came out in front of the people and said: "We have been beaten in a great battle."' },
      { speaker: 'polybius', text: 'That was all he said. It is the best speech in either of our books.', to: 'livy' },
    ],
  },
});
