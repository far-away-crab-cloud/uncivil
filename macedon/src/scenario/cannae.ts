// Cannae, in Apulia, August 2, 216 BC
//
// One tile is roughly 150 yards. The Romans come from the left, Hannibal stands on the right. The river Aufidus is at the bottom of the
// map, on the Roman right.
//
// The order of battle is Polybius's (3.113 to 3.116). Romans: their own horse by the river under Paullus, the allied horse on the other
// wing under Varro, and in the middle the legions under Servilius and Marcus Atilius, the companies closer together and deeper than was usual.
// Hannibal: by the river the Celtic and Spanish horse under a Hasdrubal who was not his brother; in the middle the Celts and Spaniards,
// pushed forward in a crescent, with Hannibal and his brother Mago among them; on each side of them, well back, the Libyans, armed with
// what they had taken from the Romans; on the far wing the Numidians. The legions drove the Celts in, followed them, and had the
// Libyans on both sides of them. The horse by the river rode the Roman horse down, went round behind both armies, drove the allied
// horse off, and came back on the rear of the legions.
//
// What is not agreed, or not known:
//   - Which bank of the river it was. The river has moved since. The map says nothing of it.
//   - Who led the Numidians: Polybius has Hanno (3.114.7), Livy has Maharbal (22.46). The game follows Livy, for the sake of what Maharbal said after it.
//   - The losses. Polybius: about 70,000 Romans killed and 10,000 taken, and 5,700 of Hannibal's men (3.117). Livy: 45,500 foot and
//     2,700 horse killed (22.49), and about 8,000 of Hannibal's (22.52).
//   - Whose fault it was. Both writers blame Varro. Paullus was the grandfather of Polybius's friend Scipio Aemilianus.
//   - The date. Livy does not give it; Aulus Gellius (5.17) has August 2, by a calendar that may have been some weeks out.
//
// What is invented: Hannibal's standard as what the battle is fought for, and the ten turns. The Romans meant to break through the middle.
// The standard stands for that.
//
// Dialog is dramatized. The consuls' quarrel, the armor from Lake Trasimene, the wind and the dust (Livy 22.46) and what Maharbal said (22.51)
// are in the sources. That Polybius and Livy talk to each other is made up; what they say happened is what each of them wrote.
//
// Sources: Polybius, Histories 3.107 to 3.118; Livy 22.38 to 22.52, both read in translation.
//
// Map legend:  .=plain  h=low hills  w=the river Aufidus  *=Hannibal's standard

import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Side } from '@core/engine/types';
import { ZAMA } from './zama';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);

const CELTS = ['p_celts1', 'p_celts2', 'p_celts3', 'p_spaniards1', 'p_spaniards2'];
const LIBYANS = ['p_libyans1', 'p_libyans2', 'p_libyans3', 'p_libyans4'];
/** In historical mode, the last turn on which the computer's Celts and Spaniards give ground: in any other game Hannibal decides that. And the first on which its Libyans leave their places. */
const GIVE_UNTIL = 4;
const LIBYANS_MOVE = 4;
const crescent: AIOrder = { kind: 'hold', radius: 1, untilTurn: GIVE_UNTIL + 1, give: GIVE_UNTIL };
const flank = (x: number, y: number): AIOrder => ({ kind: 'defend', x, y, radius: 1, untilTurn: LIBYANS_MOVE, fixed: true });

export const CANNAE = dressed({
  id: 'cannae-216bc',
  title: 'Cannae',
  date: 'August 2, 216 BC',
  blurb:
    'Rome has had enough of Hannibal, and has sent the largest army it ever raised to walk over him. He is waiting by the river Aufidus with half as many men on foot. ' +
    'His weakest men are in the middle and a long way in front, where nobody could miss them.',
  sides: ZAMA.sides,
  terrainNames: { hill: 'low hills', water: 'the river Aufidus', objective: 'objective' },
  width: 22,
  height: 13,
  map: [
    'hhh.................hh',
    'h....................h',
    '......................',
    '......................',
    '......................',
    '......................',
    '..................*...',
    '......................',
    '......................',
    '......................',
    '......................',
    '...................www',
    'wwwwwwwwwwwwwwwwwwwwww',
  ],
  labels: [
    { text: 'The plain of Cannae', aka: ['this plain'], x: 10, y: 0.4, area: [[4, 0, 17, 11, '.']] },
    { text: "Hannibal's standard", aka: ['the standard'], x: 18.4, y: 7.4, area: [[18, 6, 18, 6]] },
    { text: 'The river Aufidus', aka: ['the river'], x: 9, y: 12.4, area: [[0, 11, 21, 12, 'w']] },
  ],
  firstSide: 'macedon',
  // how good these are for their kind, from -3 to 3 (src/engine/veterans.ts)
  quality: {
    // the Libyans had been with Hannibal through Spain and over the Alps
    p_libyans1: 1, p_libyans2: 1, p_libyans3: 1, p_libyans4: 1,
  },
  chief: { macedon: 'varro', persia: 'hannibal' },
  turnLimit: 10,
  clock: { from: 9, each: 1 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [{ id: 'standard', name: "Hannibal's standard", x: 18, y: 6, owner: 'persia', capturedBy: 'macedon' }],
  nightfall: "Hannibal's standard is where it was this morning, and the legions have not got through to it. There is no way on for them, and none back.",

  units: [
    // ---- the allied horse, on the left, under Varro (3.114.6) ----
    { id: 'm_allied1', side: 'macedon', type: 'lancer', name: 'Allied Horse, First', leader: 'Varro', x: 7, y: 1 },
    { id: 'm_allied2', side: 'macedon', type: 'lancer', name: 'Allied Horse, Second', leader: 'Officers of Consul Varro', x: 7, y: 2 },
    // ---- the legions, deeper than they were wide (3.113.3) ----
    { id: 'm_velites1', side: 'macedon', type: 'javelin', name: 'Velites, First', leader: 'Officers of Servilius', x: 8, y: 5 },
    { id: 'm_velites2', side: 'macedon', type: 'javelin', name: 'Velites, Second', leader: 'Officers of Servilius', x: 8, y: 7 },
    { id: 'm_allies1', side: 'macedon', type: 'legion', name: 'Allies, Left', leader: 'Officers of the allies', x: 7, y: 4 },
    { id: 'm_hastati1', side: 'macedon', type: 'legion', name: 'Hastati, First', leader: 'Servilius', x: 7, y: 5 },
    { id: 'm_hastati2', side: 'macedon', type: 'legion', name: 'Hastati, Second', leader: 'Officers of Servilius', x: 7, y: 6 },
    { id: 'm_hastati3', side: 'macedon', type: 'legion', name: 'Hastati, Third', leader: 'Officers of Servilius', x: 7, y: 7 },
    { id: 'm_allies2', side: 'macedon', type: 'legion', name: 'Allies, Right', leader: 'Officers of the allies', x: 7, y: 8 },
    { id: 'm_principes1', side: 'macedon', type: 'legion', name: 'Principes, First', leader: 'Officers of Servilius', x: 6, y: 5 },
    { id: 'm_principes2', side: 'macedon', type: 'legion', name: 'Principes, Second', leader: 'Officers of Servilius', x: 6, y: 6 },
    { id: 'm_principes3', side: 'macedon', type: 'legion', name: 'Principes, Third', leader: 'Officers of Servilius', x: 6, y: 7 },
    { id: 'm_triarii1', side: 'macedon', type: 'triarii', name: 'Triarii, First', leader: 'Officers of Servilius', x: 5, y: 5 },
    { id: 'm_triarii2', side: 'macedon', type: 'triarii', name: 'Triarii, Second', leader: 'Officers of Servilius', x: 5, y: 7 },
    // ---- the Roman horse, by the river, under Paullus (3.114.6) ----
    { id: 'm_paullus', side: 'macedon', type: 'hero', name: "Paullus's Escort", leader: 'Paullus', x: 6, y: 10 },
    { id: 'm_horse', side: 'macedon', type: 'lancer', name: 'Roman Horse', leader: 'Officers of Consul Paullus', x: 7, y: 10 },

    // ---- the Numidians, opposite the allied horse ----
    { id: 'p_numidians1', side: 'persia', type: 'lighthorse', name: 'Numidians, First', leader: 'Maharbal', x: 14, y: 1 },
    { id: 'p_numidians2', side: 'persia', type: 'lighthorse', name: 'Numidians, Second', leader: 'Officers of Maharbal', x: 15, y: 1 },
    // ---- the crescent: company by company of Celts and Spaniards in turn (3.114.4) ----
    { id: 'p_celts1', side: 'persia', type: 'warband', name: 'Celts, First', leader: 'Celtic chief', x: 14, y: 4, order: crescent },
    { id: 'p_spaniards1', side: 'persia', type: 'warband', name: 'Spaniards, First', leader: 'Officers of Mago', x: 13, y: 5, order: crescent },
    { id: 'p_celts2', side: 'persia', type: 'warband', name: 'Celts, Second', leader: 'Celtic chief', x: 12, y: 6, order: crescent },
    { id: 'p_spaniards2', side: 'persia', type: 'warband', name: 'Spaniards, Second', leader: 'Officers of Mago', x: 13, y: 7, order: crescent },
    { id: 'p_celts3', side: 'persia', type: 'warband', name: 'Celts, Third', leader: 'Celtic chief', x: 14, y: 8, order: crescent },
    { id: 'p_slingers1', side: 'persia', type: 'slinger', name: 'Balearic Slingers, First', leader: 'Officers of the hired men', x: 15, y: 5 },
    { id: 'p_slingers2', side: 'persia', type: 'slinger', name: 'Balearic Slingers, Second', leader: 'Officers of the hired men', x: 15, y: 7 },
    { id: 'p_hannibal', side: 'persia', type: 'hero', name: "Hannibal's Escort", leader: 'Hannibal', x: 17, y: 6, order: { kind: 'hold', radius: 1 } },
    // ---- the Libyans, on each side of it and well back (3.114.3 and 3.115.8) ----
    { id: 'p_libyans1', side: 'persia', type: 'hoplite', name: 'Libyans, Right, First', leader: 'Libyan captain', x: 15, y: 3, order: flank(15, 3) },
    { id: 'p_libyans2', side: 'persia', type: 'hoplite', name: 'Libyans, Right, Second', leader: 'Libyan captain', x: 16, y: 3, order: flank(16, 3) },
    { id: 'p_libyans3', side: 'persia', type: 'hoplite', name: 'Libyans, Left, First', leader: 'Libyan captain', x: 15, y: 9, order: flank(15, 9) },
    { id: 'p_libyans4', side: 'persia', type: 'hoplite', name: 'Libyans, Left, Second', leader: 'Libyan captain', x: 16, y: 9, order: flank(16, 9) },
    // ---- the Celtic and Spanish horse, by the river ----
    { id: 'p_horse1', side: 'persia', type: 'lancer', name: "Hasdrubal's Horse, First", leader: 'Captain of horse', x: 14, y: 10 },
    { id: 'p_horse2', side: 'persia', type: 'lancer', name: "Hasdrubal's Horse, Second", leader: 'Captain of horse', x: 14, y: 11 },
    { id: 'p_horse3', side: 'persia', type: 'lancer', name: "Hasdrubal's Horse, Third", leader: 'Captain of horse', x: 15, y: 10 },
    // (ten thousand riders against six thousand: seven units to the Romans' four)
    { id: 'p_horse4', side: 'persia', type: 'lancer', name: "Hasdrubal's Horse, Fourth", leader: 'Captain of horse', x: 15, y: 11 },
  ],
  reinforcements: [],

  characters: [
    { id: 'varro', name: 'Varro', title: 'Consul, in command today', side: 'macedon', face: 'varro', units: ['m_allied1', 'm_allied2'] },
    { id: 'paullus', name: 'Paullus', title: 'Consul, in command every other day', side: 'macedon', face: 'paullus', units: ['m_paullus', 'm_horse'], inPerson: true, bonus: { kind: 'defend', name: 'Was against this' } },
    { id: 'servilius', name: 'Servilius', title: "Last year's consul, with the legions", side: 'macedon', face: 'servilius', units: ['m_hastati1', 'm_hastati2', 'm_hastati3', 'm_principes1', 'm_principes2', 'm_principes3', 'm_triarii1', 'm_triarii2'], bonus: { kind: 'attack', name: 'Straight through the middle' } },
    { id: 'hannibal', name: 'Hannibal', title: 'Commander of the army of Carthage', side: 'persia', face: 'hannibal', units: ['p_hannibal'], inPerson: true, bonus: { kind: 'defend', name: 'Has thought about it' } },
    { id: 'mago', name: 'Mago', title: "Hannibal's youngest brother", side: 'persia', face: 'mago', units: ['p_spaniards1', 'p_spaniards2'] },
    { id: 'maharbal', name: 'Maharbal', title: 'Commander of the Numidians', side: 'persia', face: 'maharbal', units: ['p_numidians1', 'p_numidians2'], bonus: { kind: 'attack', name: 'In a hurry' } },
    { id: 'celtic-chief', name: 'Celtic chief', title: 'In the middle, in front', side: 'persia', face: 'celtic-chief', units: ['p_celts1', 'p_celts2', 'p_celts3'] },
    { id: 'libyan-captain', name: 'Libyan captain', title: 'On both sides of the middle', side: 'persia', face: 'libyan-captain', units: LIBYANS, bonus: { kind: 'defend', name: 'In Roman armor' } },
    { id: 'carthage-horse', name: 'Captain of horse', title: 'With Hasdrubal, by the river', side: 'persia', face: 'carthage-horse', units: ['p_horse1', 'p_horse2', 'p_horse3', 'p_horse4'], bonus: { kind: 'attack', name: 'Round the back' } },
    { id: 'polybius', name: 'Polybius', title: 'Historian, of Megalopolis', side: 'neutral', face: 'polybius' },
    { id: 'livy', name: 'Livy', title: 'Historian, of Padua', side: 'neutral', face: 'livy' },
    { id: 'narrator', name: '216 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Gaius Terentius Varro, consul, and today is your day to command. You have the largest army that Rome has ever put in one place. It is on the left of the map, and Hannibal is on the right.',
      "Your strength is the legions in the middle. Nothing that Hannibal has can stand in front of them for long. Take them through his line to Hannibal's standard.",
      'His Celts and Spaniards stand far out in front. They can give ground: an attack on their front does 40% less damage, they step back, and your unit has to follow them. The Libyans wait on both sides of the place that this leads to.',
      'So look to your sides. Send some of the second line against the Libyans before they come at you, and attack the Celts from the side where you can: then they cannot give ground.',
      'Hannibal has more horsemen than you, and better ones. Consul Paullus has the Roman horse by the river, and you have the allied horse on the other wing. They need not win. They have to last long enough to keep his horsemen away from the backs of the legions.',
      "VICTORY: If your infantry captures Hannibal's standard (it takes two or more turns), then you have won. You also win if you reduce the Carthaginian army below 20% of its strength.",
      'DEFEAT: If your army falls below 20% of its strength, or if Hannibal still holds his standard at the end of turn 10, then you will lose.',
    ],
    persia: [
      'You are Hannibal. You have been in Italy for two years, and Rome has now sent everybody it has. Your army is on the right of the map, and the legions are on the left.',
      'You cannot stop the legions in the middle, so do not try. Your Celts and Spaniards stand there in a crescent. Choose Give ground with them when the Romans come near: an attack on their front does 40% less damage, they step back, and the attacker has to follow.',
      'Your Libyans stand on both sides, behind the crescent. Leave them there until the Romans are between them, and then attack from the sides and from behind.',
      "Hasdrubal's horse is by the river, at the bottom of the map. It is heavier than the Roman horse in front of it. Ride that down, and then go round to the backs of the legions. An attack by cavalry from behind does 60% more damage.",
      "Maharbal's Numidians, at the top, only have to keep the allied horse busy.",
      'VICTORY: If you still hold your standard at the end of turn 10, or if you reduce the Roman army below 20% of its strength, then you have won.',
      'DEFEAT: If Roman infantry captures your standard, then you will lose. You also lose if your army falls below 20% of its strength.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'livy', text: 'Cannae, a village by the river Aufidus. The Romans were commanded by two consuls who could not stand each other, each on every second day.', places: ['The river Aufidus'] },
        { speaker: 'polybius', text: 'Eighty thousand men on foot and six thousand horse. Hannibal had forty thousand on foot, and ten thousand horse. Consul Paullus was a soldier, and advised against fighting on a plain. Consul Varro was not, and did not listen.', to: 'livy' },
        { speaker: 'livy', text: 'Consul Paullus was also the grandfather of your best friend.', to: 'polybius' },
        { speaker: 'polybius', text: 'That has nothing to do with it.', to: 'livy' },
        { speaker: 'paullus', text: 'Consul Varro, there is not a tree or a ditch on this plain, and Hannibal has ten thousand horsemen.', to: 'varro', places: ['The plain of Cannae'] },
        { speaker: 'varro', text: 'We have eight legions, Consul Paullus, and today is my day. We are going straight through the middle. Kindly take the horse by the river.', to: 'paullus' },
      ],
    },
    {
      id: 'crescent',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 1,
      lines: [
        { speaker: 'celtic-chief', text: 'Hannibal, my men have noticed that they are a long way in front of everybody else.', to: 'hannibal', units: CELTS },
        { speaker: 'hannibal', text: 'When the legions reach you, go back. Slowly, and all together. I shall be there with you, and so will my brother.', to: 'celtic-chief' },
        { speaker: 'celtic-chief', text: 'Going back we can do. It is the slowly that will need practice.', to: 'hannibal' },
      ],
    },
    {
      id: 'armor',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 2,
      lines: [
        { speaker: 'libyan-captain', text: 'Hannibal, my men are wearing the armor we took from the Romans at Lake Trasimene. Please tell the slingers which of us are which.', to: 'hannibal', units: LIBYANS },
      ],
    },
    {
      id: 'dust',
      trigger: 'turnStart',
      when: (s) => s.active === 'macedon' && s.turn === 3,
      lines: [
        { speaker: 'livy', text: 'The wind that the people here call the Vulturnus is blowing dust into the faces of the Romans.', to: 'polybius' },
        { speaker: 'polybius', text: 'I have no wind.', to: 'livy' },
        { speaker: 'livy', text: 'You have the sun on both armies from the side, so that nobody could complain. I think a battle should have some weather.', to: 'polybius' },
      ],
    },
    {
      id: 'drawn_in',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'macedon' && u.x >= 14 && u.y >= 4 && u.y <= 8) && LIBYANS.filter((id) => !!at(s, id)).length >= 3,
      lines: [
        { speaker: 'servilius', text: 'Consul Varro, they are going back! The middle is giving way! Everybody is pushing in to be there when it breaks!', to: 'varro' },
        { speaker: 'polybius', text: 'He was right about all of it.' },
      ],
    },
    {
      id: 'libyans_turn',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === LIBYANS_MOVE && LIBYANS.some((id) => !!at(s, id)),
      lines: [
        { speaker: 'hannibal', text: 'Captain, there are Romans to the left of you and Romans to the right of you. Take the ones in between.', to: 'libyan-captain', units: LIBYANS },
      ],
    },
    {
      id: 'horse_gone',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 'm_horse'); return (!u || !!u.routed) && ['p_horse1', 'p_horse2', 'p_horse3', 'p_horse4'].some((id) => !!at(s, id)); },
      lines: [
        { speaker: 'carthage-horse', text: 'Hannibal, there are no more Roman horsemen by the river. We are going round to see what the legions look like from the other side.', to: 'hannibal', units: ['p_horse1', 'p_horse2', 'p_horse3', 'p_horse4'] },
      ],
    },
    {
      id: 'near_standard',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'macedon' && u.type !== 'lancer' && u.type !== 'hero' && Math.abs(u.x - 18) + Math.abs(u.y - 6) <= 1),
      lines: [
        { speaker: 'mago', text: 'Hannibal, the Romans are at the standard! How much farther back did you want the middle to go?', to: 'hannibal', places: ["Hannibal's standard"] },
        { speaker: 'hannibal', text: 'No farther than this, Mago.', to: 'mago' },
      ],
    },
    {
      id: 'rome_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.5,
      lines: [
        { speaker: 'paullus', text: 'The men on the outside are fighting, Servilius, and the men on the inside cannot lift their arms. Keep them facing outward. There is nothing else to be done now.', to: 'servilius' },
      ],
    },
    {
      id: 'carthage_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5,
      lines: [
        { speaker: 'livy', text: 'Half of the army of Hannibal is gone. The Romans are winning at Cannae!', to: 'polybius' },
        { speaker: 'polybius', text: 'Then I shall have to throw away my third book.', to: 'livy' },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'varro', text: 'Straight through the middle, Consul Paullus, as I said.', to: 'paullus' },
      { speaker: 'polybius', text: 'In the real battle the legions followed the Celts in between the Libyans, and the horsemen of Carthage closed the circle behind them. By evening the largest army that Rome had ever raised was gone, and Consul Paullus with it.' },
      { speaker: 'livy', text: 'Consul Varro got away with some fifty horsemen. When he came home, people of every class went out to meet him, and thanked him for not having given up on Rome. A general of Carthage would have been punished in every way there is.' },
    ],
    persia: [
      { speaker: 'maharbal', text: 'Hannibal, send me on ahead with the horse. In four days you will be having dinner on the Capitol.', to: 'hannibal' },
      { speaker: 'hannibal', text: 'That is a fine thought, Maharbal. I shall need some time to think about it.', to: 'maharbal' },
      { speaker: 'livy', text: 'And Maharbal said: "You know how to win a battle, Hannibal. You do not know what to do with it."', to: 'polybius' },
      { speaker: 'polybius', text: 'In the real battle the legions followed the Celts in between the Libyans, and the horsemen of Carthage closed the circle behind them. By evening the largest army that Rome had ever raised was gone, and Consul Paullus with it.' },
      { speaker: 'livy', text: 'Rome raised another one. It did not so much as answer when Hannibal offered to talk.' },
    ],
  },
});
