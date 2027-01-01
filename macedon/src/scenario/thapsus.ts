// Thapsus, April 6, 46 BC: Caesar catches Scipio with his camp half built, and his soldiers don't wait to be told.
// By somebody who was with Caesar in Africa (the African War, 79 to 86), with Plutarch (Caesar 52 to 54) and Dio (43.7 to 43.9), and Appian (2.96).
// From them: the town on its cape, with the sea on one side and a salt lagoon on the other (Afr. 80; Dio 43.7); Scipio's camp, still being dug, and the elephants on both wings (Afr. 80 to 81); who stood where in Caesar's army,
// and the Fifth in two halves against the elephants (81); the trumpeter who blew without an order (82); the slings that sent the elephants back through their own line (83); the soldier and the elephant (84); the garrison that
// waded out of the town and back (85); that the men who gave up were killed while Caesar begged his soldiers to stop (85); the numbers (86); the practice elephants (72); the purple cloak (57); the other Scipio (Plutarch 52).
// They disagree: Plutarch has heard that Caesar was ill that day and not in the battle, and gives 50,000 dead where the African War has 10,000. Cato was in Utica, and not here.
// Juba and Afranius were in camps of their own and did not come. In the game they come on turn 4, which is made up, and which Scipio must have been hoping for. The map is turned: the sea is at the top.
import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';
import { ROMAN_SIDES } from './dyrrhachium';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const stay = (radius: number, untilTurn?: number): AIOrder => ({ kind: 'hold', radius, untilTurn });

export const JUBA = 4;
export const ELEPHANTS = ['p_elephants1', 'p_elephants2', 'p_elephants3', 'p_elephants4'];

const mine = (id: string, name: string, leader: string, x: number, y: number) => ({ id, side: 'macedon' as const, type: 'cohort' as const, name, leader, x, y });
const his = (id: string, name: string, leader: string, x: number, y: number) => ({ id, side: 'persia' as const, type: 'cohort' as const, name, leader, x, y });
/** The men of King Juba look like the Numidians of Hannibal's time */
const numidian = (id: string, type: 'lighthorse' | 'javelin' | 'elephant', name: string, leader: string, x: number, y: number) => ({ id, side: 'persia' as const, type, people: 'carthage', name, leader, x, y });

const AFTER = [
  { speaker: 'pollio', text: 'In the real battle the slings turned the elephants around, and they went back through their own side and into the gates of the camp. It was over quickly. Juba did not come. He saw how it went, and left.' },
  { speaker: 'cicero', text: 'Scipio\'s men laid down their arms on a hill and asked for mercy. Caesar begged his soldiers to spare them. The soldiers killed them all, while he watched. They wounded some of their own officers who tried to stop them.' },
  { speaker: 'pollio', text: 'Cato was holding Utica. He saw everybody who wanted to leave safely onto the ships, and then killed himself. He did not want to owe his life to Caesar. Caesar said that he begrudged him his death.' },
];

export const THAPSUS: Scenario = dressed({
  id: 'thapsus-46bc',
  title: 'Thapsus',
  date: 'April 6, 46 BC',
  blurb:
    'The friends of Pompey have gone on without him, in Africa, with ten legions, King Juba and sixty-four elephants. Their general is a Scipio, and everybody knows that a Scipio cannot lose in Africa. ' +
    'This morning he is building a camp beside the sea, and it has no gates yet.',
  sides: ROMAN_SIDES,
  terrainNames: { woods: 'scrub', fort: 'the rampart', water: 'the sea and the lagoon', house: 'Thapsus', objective: 'objective' },
  siegeWorks: {},
  width: 22,
  height: 15,
  map: [
    'wwwwwwwwwwwwwwwwwwwwww',
    'woooo.wwwwwwwwwwwwwwww',
    '.oooo...wwww.....wwwww',
    '..................WWWW',
    'WWW.WWW...........W...',
    '..................W...',
    '......................',
    '..................W.*.',
    '.*....................',
    '..................W...',
    '..................W...',
    '..f...............WWWW',
    '......f........f......',
    'wwwwww.....wwwwwww..ww',
    'wwwwwwwwwwwwwwwwwwwwww',
  ],
  labels: [
    { text: 'The sea', x: 10, y: 0.3, area: [[0, 0, 21, 2, 'w']] },
    { text: 'The salt lagoon', aka: ['the lagoon'], x: 13, y: 14.2, area: [[0, 13, 21, 14, 'w']] },
    { text: 'Thapsus', x: 2.5, y: 0.5, area: [[1, 1, 4, 2]] },
    { text: "Scipio's camp", aka: ['the half-built camp'], x: 20, y: 5.3, area: [[18, 3, 21, 11]] },
    { text: "Caesar's camp", x: 1, y: 9.2 },
  ],
  firstSide: 'macedon',
  // the Tenth, Seventh, Eighth and Ninth were the old ones; Caesar spoke to the recruits by themselves, since they had never been in a real battle (81). Scipio had many new men too (Afr. 1, 20)
  quality: {
    m_tenth: 2, m_seventh: 2, m_eighth: 2, m_ninth: 2, m_fifth1: 1, m_fifth2: 1, m_new1: -1, m_new2: -1, m_new3: -1, m_new4: -1,
    p_legion1: -1, p_legion3: -1, p_legion5: -1, p_legion6: -1, p_spades1: -1, p_spades2: -1,
  },
  chief: { macedon: 'caesar', persia: 'metellus-scipio' },
  turnLimit: 11,
  clock: { from: 6.5, each: 0.8 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [
    { id: 'scipioscamp', name: "Scipio's camp", x: 20, y: 7, owner: 'persia', capturedBy: 'macedon' },
    { id: 'caesarscamp', name: "Caesar's camp", x: 1, y: 8, owner: 'macedon', capturedBy: 'persia' },
  ],
  nightfall: 'It is getting dark, and Scipio has his gates in. Caesar sits between the sea and a lagoon, with an enemy town behind him.',

  units: [
    mine('m_tenth', 'Tenth Legion', 'Caesar', 7, 3),
    mine('m_seventh', 'Seventh Legion', 'Caesar', 7, 4),
    mine('m_new1', 'Twenty-Fifth Legion', 'Officers of Caesar', 7, 5),
    mine('m_new2', 'Twenty-Sixth Legion', 'Officers of Caesar', 7, 6),
    mine('m_new3', 'Twenty-Eighth Legion', 'Officers of Caesar', 7, 7),
    mine('m_new4', 'Twenty-Ninth Legion', 'Officers of Caesar', 7, 8),
    mine('m_eighth', 'Eighth Legion', 'Officers of Caesar', 7, 9),
    mine('m_ninth', 'Ninth Legion', 'Officers of Caesar', 7, 10),
    // the Fifth had asked to fight the elephants, Appian says (2.96), and had one on its standards ever after
    mine('m_fifth1', 'Fifth Legion, by the Sea', 'Soldier of the Fifth', 6, 3),
    mine('m_fifth2', 'Fifth Legion, by the Lagoon', 'Soldier of the Fifth', 6, 10),
    { id: 'm_slingers1', side: 'macedon', type: 'slinger', name: 'Slingers, by the Sea', leader: 'Officers of Caesar', x: 8, y: 3 },
    { id: 'm_slingers2', side: 'macedon', type: 'slinger', name: 'Slingers, by the Lagoon', leader: 'Officers of Caesar', x: 8, y: 10 },
    { id: 'm_archers', side: 'macedon', type: 'archer', name: 'Archers', leader: 'Officers of Caesar', x: 8, y: 11 },
    { id: 'm_horse1', side: 'macedon', type: 'lancer', name: "Caesar's Horsemen, First", leader: 'Officers of Caesar', x: 7, y: 11 },
    { id: 'm_horse2', side: 'macedon', type: 'lancer', name: "Caesar's Horsemen, Second", leader: 'Officers of Caesar', x: 7, y: 12 },
    { id: 'm_caesar', side: 'macedon', type: 'guard', name: "Caesar's Guard", leader: 'Caesar', x: 6, y: 6 },
    { ...mine('m_siege', 'Watch on the Town', 'Asprenas', 3, 5), order: stay(2) },
    { ...mine('m_camp', 'Guard of the Camp', 'Asprenas', 1, 8), order: stay(1) },

    // ---- the garrison of the town (85) ----
    { ...his('p_vergilius1', 'Garrison of Thapsus, First', 'Vergilius', 2, 2), order: stay(1, 3) },
    { ...his('p_vergilius2', 'Garrison of Thapsus, Second', 'Vergilius', 4, 2), order: stay(1, 3) },

    // ---- Scipio's line, in front of the spades (81) ----
    numidian('p_elephants1', 'elephant', 'Elephants by the Sea, First', 'Metellus Scipio', 12, 3),
    numidian('p_elephants2', 'elephant', 'Elephants by the Sea, Second', 'Metellus Scipio', 12, 4),
    numidian('p_elephants3', 'elephant', 'Elephants by the Lagoon, First', 'Metellus Scipio', 12, 9),
    numidian('p_elephants4', 'elephant', 'Elephants by the Lagoon, Second', 'Metellus Scipio', 12, 10),
    ...[3, 4, 5, 6, 7, 8, 9, 10].map((y, i) => his(`p_legion${i + 1}`, `${['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth'][i]} Legion of Scipio`, 'Metellus Scipio', 14, y)),
    numidian('p_moors1', 'lighthorse', 'Moorish Horsemen, First', 'Metellus Scipio', 13, 11),
    numidian('p_moors2', 'lighthorse', 'Moorish Horsemen, Second', 'Metellus Scipio', 13, 12),
    numidian('p_javelins', 'javelin', 'Numidian Javelins', 'Metellus Scipio', 14, 11),
    { id: 'p_scipio', side: 'persia', type: 'hero', name: "Scipio's Escort", leader: 'Metellus Scipio', x: 15, y: 7 },
    { ...his('p_spades1', 'Men with Spades, First', 'Metellus Scipio', 18, 6), order: stay(1) },
    { ...his('p_spades2', 'Men with Spades, Second', 'Metellus Scipio', 20, 7), order: stay(1) },
  ],
  reinforcements: [
    {
      turn: JUBA,
      side: 'persia',
      from: 'east',
      eventId: 'juba',
      units: [
        { ...numidian('p_juba', 'lighthorse', "King Juba's Guard", 'King Juba', 21, 6) },
        { ...numidian('p_jubas_horse', 'lighthorse', "King Juba's Horsemen", 'King Juba', 21, 8) },
        { ...numidian('p_jubas_foot', 'javelin', "King Juba's Javelins", 'King Juba', 21, 9) },
        his('p_afranius', 'Legion of Afranius', 'Afranius', 21, 5),
      ],
    },
  ],

  characters: [
    { id: 'caesar', name: 'Caesar', title: 'Has practiced on elephants. They were borrowed', side: 'macedon', units: ['m_caesar', 'm_tenth', 'm_seventh'], inPerson: true, bonus: { kind: 'attack', name: 'Good luck' } },
    { id: 'fifth-soldier', name: 'Soldier of the Fifth', title: 'Volunteered for the elephants', side: 'macedon', units: ['m_fifth1', 'm_fifth2'], bonus: { kind: 'defend', name: 'Goes for the trunk' } },
    { id: 'metellus-scipio', name: 'Metellus Scipio', title: 'A Scipio, in Africa. Feels that this should be enough', side: 'persia', units: ['p_scipio', ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `p_legion${n}`)], inPerson: true, bonus: { kind: 'defend', name: 'A Scipio cannot lose in Africa' } },
    { id: 'juba', name: 'King Juba', title: 'King of Numidia. Wears purple, and has asked Scipio not to', side: 'persia', units: ['p_juba', 'p_jubas_horse', 'p_jubas_foot'] },
    { id: 'afranius', name: 'Afranius', title: 'Has surrendered to Caesar once already, in Spain', side: 'persia', units: ['p_afranius'] },
    { id: 'cato', name: 'Cato', title: 'Holds Utica. Told them not to fight', side: 'neutral' },
    { id: 'pollio', name: 'Asinius Pollio', title: 'Historian. In Africa with Caesar', side: 'neutral' },
    { id: 'cicero', name: 'Cicero', title: 'In Italy. Forgiven by Caesar, which is worse', side: 'neutral' },
    { id: 'narrator', name: '46 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Gaius Julius Caesar. Pompey is dead, and his friends have a new army in Africa. All winter they would not come down from their hills. So you have gone to the one town that they cannot afford to lose, Thapsus, and they have had to follow you.',
      'The land here is a strip between the sea, at the top of the map, and a salt lagoon at the bottom. Your army is on the left. The town is behind it, and its garrison may come out from turn 3 on. Asprenas watches it, and your camp.',
      'Scipio is on the right, in front of a camp that is not finished. There are gaps in the rampart. His elephants stand on both ends of his line. Your slingers and archers stand across from them, and behind those the Fifth, cut in two.',
      'Elephants that are hit from a distance may turn around and run into whoever is behind them. That is what the stones are for. Your recruits in the middle have never been in a battle. The old legions on both ends have been in all of them.',
      `King Juba and Afranius are in camps of their own behind Scipio, and may be here on turn ${JUBA}.`,
      "VICTORY: Take Scipio's camp (it takes two or more turns), or reduce the Pompeian army below 20% of its strength.",
      "DEFEAT: If Scipio still has his camp at the end of turn 11, if he takes yours, or if your army falls below 20% of its strength, then you will lose.",
    ],
    persia: [
      'You are Quintus Caecilius Metellus Pius Scipio. Pompey was your son-in-law. One Scipio beat Hannibal in Africa, and another burned down Carthage, and there is an old saying that no Scipio can lose here. Caesar has found a man called Scipio as well, whom nobody had heard of, and makes him ride in front.',
      'Caesar sits before Thapsus, on the left of the map, between the sea at the top and the lagoon at the bottom. If you close this strip of land, he cannot get out. You have marched all night to do it, and your camp on the right is half built.',
      'He is coming now. Your line stands in front of the camp, with elephants on both ends. Send them at the recruits in his middle if you can: his slingers are waiting for them, and an elephant that is hit may turn around and go through your own men.',
      `The garrison of Thapsus will come out behind him from turn 3 on. King Juba and Afranius are in the next camps, and can be here on turn ${JUBA}. Keep the camp until dark, and it will be finished.`,
      "VICTORY: Keep your camp until the end of turn 11, or take Caesar's camp (it takes two or more turns), or reduce the Caesarian army below 20% of its strength.",
      'DEFEAT: If Caesar takes your camp, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'pollio', text: 'The coast of Africa, soon after sunrise. Scipio has walked around a lagoon all night to surprise us, and has started on a camp.' },
        { speaker: 'metellus-scipio', text: 'I am a Scipio, and this is Africa. What can go wrong?', places: ["Scipio's camp"] },
        { speaker: 'cato', text: 'I told him to wait. I told Pompey to wait. I shall have it cut in stone, so that I need not keep saying it.' },
        { speaker: 'caesar', text: 'Caesar has a Scipio too. He is no use for anything, and rides in front. So that is settled.', to: 'pollio' },
        { speaker: 'fifth-soldier', text: 'Caesar had elephants sent over from Italy, and we practiced on those. We know where to hit one. They didn\'t hit back, though.' },
      ],
    },
    {
      id: 'trumpet',
      trigger: 'turnStart',
      when: (s) => s.active === 'macedon' && s.turn === 2 && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'caesar', text: 'They are running in and out of their gates. Hold the line. Caesar does not like a battle that starts in a hurry. Who blew that trumpet?' },
        { speaker: 'pollio', text: 'The Tenth made the trumpeter do it. The centurions have tried to stand in front of them. Now they are running behind them.', to: 'caesar' },
        { speaker: 'caesar', text: 'Then the word is "Good luck". Bring Caesar his horse, before they win it without him.' },
      ],
    },
    {
      id: 'trunk',
      trigger: 'afterAction',
      when: (s) => ['m_fifth1', 'm_fifth2'].some((id) => { const f = at(s, id); return !!f && ELEPHANTS.some((e) => { const el = at(s, e); return !!el && Math.abs(el.x - f.x) + Math.abs(el.y - f.y) === 1; }); }),
      lines: [
        { speaker: 'fifth-soldier', text: 'It has picked me UP! Put me down! I have a sword, and I can see your trunk from here!' },
        { speaker: 'pollio', text: 'He cut at it until it let go of him. The elephant ran back to the others, shouting. From now on the Fifth has an elephant on its standards.', to: 'cicero' },
      ],
    },
    {
      id: 'juba',
      trigger: 'turnStart',
      when: () => false, // fired by his arrival
      lines: [
        { speaker: 'juba', text: 'You started without me. And take off that purple cloak. An army has room for one of those, and it is mine.', to: 'metellus-scipio', units: ['p_juba', 'p_jubas_horse', 'p_jubas_foot'] },
        { speaker: 'afranius', text: 'I surrendered to Caesar in Spain, and he let me go. I don\'t think that he does it twice.', to: 'juba' },
      ],
    },
    {
      id: 'garrison',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 4 && !!at(s, 'p_vergilius1'),
      lines: [
        { speaker: 'cicero', text: 'In the real battle the garrison of Thapsus waded out through the sea, up to the waist. The cooks and servants of Caesar\'s camp threw things at them until they waded back.', places: ['Thapsus'] },
      ],
    },
    {
      id: 'caesar_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.5 && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'caesar', text: 'The enemy is over THERE. Caesar will turn you around one by one, if he has to. He has done it before.' },
      ],
    },
    {
      id: 'scipio_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5 && !!at(s, 'p_scipio'),
      lines: [
        { speaker: 'metellus-scipio', text: 'This cannot be happening. I am a SCIPIO.' },
        { speaker: 'pollio', text: 'He was born a Scipio. Then a Metellus adopted him. Perhaps Africa has noticed.', to: 'cicero' },
      ],
    },
  ],

  outro: {
    macedon: [{ speaker: 'caesar', text: 'Who gave the order to attack? Nobody? Then find out who it was, and do not tell Caesar.', to: 'pollio' }, ...AFTER],
    persia: [{ speaker: 'metellus-scipio', text: 'I said so. Ask anybody. It is the name.', to: 'juba' }, ...AFTER],
  },
});
