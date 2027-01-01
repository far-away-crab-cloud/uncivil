// Munda, March 17, 45 BC: uphill against thirteen legions, and the last battle that Caesar fought.
// By a soldier of Caesar who wrote badly and was there (the Spanish War, 27 to 32), with Plutarch (Caesar 56), Dio (43.35 to 43.38) and Appian (2.103 to 2.105).
// From them: the plain, the stream with boggy ground, and the slope up to the town (Sp. 29); thirteen legions against eighty cohorts and 8,000 horse, the Tenth on Caesar's right, the Third and Fifth on his left (30);
// that Pompey's men would not come down (29); the legion that was moved across to hold the Tenth, and the horse that came at the same moment (31); Caesar running through the ranks, and what he called out (Plutarch 56);
// King Bogud, who had joined in on his own and rode for the camp, and Labienus, who went after him and was taken for somebody running away (Dio 43.38); the losses (31); what the wall around the town was made of (32).
// They disagree: the soldier of the Spanish War doesn't mention Bogud's ride, and gives the credit to the Tenth and the horse. Nobody is sure where Munda was. Here the camp is beside the town, on the hill: the sources don't say.
import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';
import { ROMAN_SIDES } from './dyrrhachium';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const stay = (radius: number, untilTurn?: number): AIOrder => ({ kind: 'hold', radius, untilTurn });

export const BOGUD = 6;

const mine = (id: string, name: string, leader: string, x: number, y: number) => ({ id, side: 'macedon' as const, type: 'cohort' as const, name, leader, x, y });
/** They stayed on their hill, under the walls (29) */
const his = (id: string, name: string, leader: string, x: number, y: number) => ({ id, side: 'persia' as const, type: 'cohort' as const, name, leader, x, y, order: stay(2, 4) });
const moor = (id: string, type: 'lighthorse' | 'javelin', name: string, x: number, y: number) => ({ id, side: 'macedon' as const, type, people: 'carthage', name, leader: 'King Bogud', x, y });

const AFTER = [
  { speaker: 'pollio', text: 'In the real battle it hung in the balance nearly all day. Then King Bogud rode for the camp, without asking anybody. Labienus turned around to stop him. His own side thought that he was running away, and so they ran away.' },
  { speaker: 'cicero', text: 'Thirty thousand of them were killed, and Labienus with them. Caesar had him buried where he fell. He shut the others up in the town, with a wall made of the dead.' },
  { speaker: 'pollio', text: 'He lost a thousand men himself. He said that he had often fought to win, but today for the first time he had fought for his life.', to: 'cicero' },
  { speaker: 'cicero', text: 'He went home and held a triumph over other Romans, which nobody had done before, and nobody liked. He had a year left, less two days.' },
];

export const MUNDA: Scenario = dressed({
  id: 'munda-45bc',
  title: 'Munda',
  date: 'March 17, 45 BC',
  blurb:
    'The sons of Pompey have taken Spain, with thirteen legions, and with Labienus. Caesar has been in the war for four years, and everybody in it is tired of everybody else. ' +
    'The enemy stands on a hill in front of a town, and will not come down. His soldiers would like to get it over with.',
  sides: ROMAN_SIDES,
  terrainNames: { hill: 'the slope', woods: 'reeds and bog', fort: 'the rampart', ford: 'the stream', wall: 'the walls of Munda', house: 'Munda', objective: 'objective' },
  siegeWorks: {},
  width: 22,
  height: 15,
  map: [
    '....MMMMMMMMM...WWWWW.',
    '....M.ooooo.M...W...W.',
    '....M.ooooo.M...W.*...',
    '....MMM...MMM...WW.WW.',
    '...hhhhhhhhhhhhhhhh...',
    '..hhhhhhhhhhhhhhhhhh..',
    '..h.hhhh.hhhhh.hhhhh..',
    '......................',
    '...............fff....',
    'FF.....FFFFFFFFFf.....',
    '.FFFFFFF..f.f..FFFFFFF',
    '......................',
    '......................',
    'WW.WW.................',
    'W.*.W.................',
  ],
  labels: [
    { text: 'Munda', x: 8, y: 0.4, area: [[4, 0, 12, 3]] },
    { text: "Pompey's camp", aka: ['the camp on the hill'], x: 18, y: 0.4, area: [[16, 0, 20, 3]] },
    { text: 'The slope', x: 2.6, y: 4.5, area: [[2, 4, 19, 6, 'h']] },
    { text: 'The stream', aka: ['the bog'], x: 4, y: 9.4, area: [[0, 8, 21, 10, 'F']] },
    { text: "Caesar's camp", x: 2, y: 12.6, area: [[0, 13, 4, 14]] },
  ],
  firstSide: 'macedon',
  // the Tenth was down to few men and very old; of the thirteen legions, four were worth something, two of them deserters from Caesar's side, and the rest were new or runaway slaves (Sp. 7, 30)
  quality: {
    m_tenth1: 3, m_tenth2: 3, m_fifth: 2, m_third: 2, m_sixth: 1, m_seventh: 1, m_twentyfirst: 1, m_thirtieth: 1, p_second: 1, p_native: 1, p_facitas: 1, p_afranius: 1,
    p_new1: -1, p_new2: -1, p_new3: -1, p_new4: -1, p_new5: -1, p_new6: -1, p_new7: -1, p_new8: -1, p_new9: -1,
  },
  chief: { macedon: 'caesar', persia: 'gnaeus-pompey' },
  turnLimit: 13,
  clock: { from: 9, each: 0.7 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [
    { id: 'pompeyscamp', name: "Pompey's camp", x: 18, y: 2, owner: 'persia', capturedBy: 'macedon' },
    { id: 'caesarscamp', name: "Caesar's camp", x: 2, y: 14, owner: 'macedon', capturedBy: 'persia' },
  ],
  nightfall: 'It is dark. Both armies are still where they were, and there are fewer of them. Nobody in Spain will now believe that Caesar always wins.',

  units: [
    mine('m_third', 'Third Legion', 'Officers of Caesar', 6, 11),
    mine('m_fifth', 'Fifth Legion', 'Officers of Caesar', 7, 11),
    mine('m_sixth', 'Sixth Legion', 'Officers of Caesar', 8, 11),
    mine('m_seventh', 'Seventh Legion', 'Officers of Caesar', 9, 11),
    mine('m_twentyfirst', 'Twenty-First Legion', 'Officers of Caesar', 11, 11),
    mine('m_thirtieth', 'Thirtieth Legion', 'Officers of Caesar', 12, 11),
    mine('m_second1', 'Second Line, Left', 'Officers of Caesar', 7, 12),
    mine('m_second2', 'Second Line, Center', 'Officers of Caesar', 9, 12),
    mine('m_second3', 'Second Line, Right', 'Officers of Caesar', 12, 12),
    mine('m_tenth1', 'Tenth Legion, First', 'Soldier of the Tenth', 14, 11),
    mine('m_tenth2', 'Tenth Legion, Second', 'Soldier of the Tenth', 15, 11),
    { id: 'm_caesar', side: 'macedon', type: 'guard', name: "Caesar's Guard", leader: 'Caesar', x: 11, y: 12 },
    { id: 'm_horse1', side: 'macedon', type: 'lancer', name: "Caesar's Horsemen, First", leader: 'Officers of Caesar', x: 3, y: 11 },
    { id: 'm_horse2', side: 'macedon', type: 'lancer', name: "Caesar's Horsemen, Second", leader: 'Officers of Caesar', x: 4, y: 11 },
    { id: 'm_horse3', side: 'macedon', type: 'lancer', name: "Caesar's Horsemen, Third", leader: 'Officers of Caesar', x: 5, y: 12 },
    { id: 'm_archers', side: 'macedon', type: 'archer', name: 'Archers', leader: 'Officers of Caesar', x: 10, y: 11 },
    { ...mine('m_camp', 'Guard of the Camp', 'Officers of Caesar', 2, 14), order: stay(1) },

    his('p_new1', 'New Legion, First', 'Attius Varus', 5, 5),
    his('p_new2', 'New Legion, Second', 'Attius Varus', 6, 5),
    his('p_second', 'Second Legion', 'Attius Varus', 7, 5),
    his('p_new3', 'New Legion, Third', 'Gnaeus Pompey', 8, 5),
    his('p_new4', 'New Legion, Fourth', 'Gnaeus Pompey', 9, 5),
    his('p_native', 'Native Legion', 'Gnaeus Pompey', 10, 5),
    his('p_new5', 'New Legion, Fifth', 'Gnaeus Pompey', 11, 5),
    his('p_new6', 'New Legion, Sixth', 'Gnaeus Pompey', 12, 5),
    his('p_facitas', 'Legion of the Settlers', 'Labienus', 13, 5),
    his('p_afranius', 'Old Soldiers of Afranius', 'Labienus', 14, 5),
    his('p_new7', 'New Legion, Seventh', 'Attius Varus', 7, 4),
    his('p_new8', 'New Legion, Eighth', 'Gnaeus Pompey', 10, 4),
    his('p_new9', 'New Legion, Ninth', 'Labienus', 13, 4),
    { id: 'p_gnaeus', side: 'persia', type: 'hero', name: "Gnaeus Pompey's Escort", leader: 'Gnaeus Pompey', x: 11, y: 4 },
    { id: 'p_labienus', side: 'persia', type: 'lancer', name: 'Horsemen of Labienus', leader: 'Labienus', x: 16, y: 5, order: stay(3, 4) },
    { id: 'p_horse', side: 'persia', type: 'lancer', name: 'Horsemen of Spain', leader: 'Attius Varus', x: 3, y: 5, order: stay(3, 4) },
    { id: 'p_javelins1', side: 'persia', type: 'javelin', name: 'Spanish Javelins, Left', leader: 'Labienus', x: 15, y: 5, order: stay(3, 4) },
    { id: 'p_javelins2', side: 'persia', type: 'javelin', name: 'Spanish Javelins, Right', leader: 'Attius Varus', x: 4, y: 5, order: stay(3, 4) },
    { id: 'p_slingers', side: 'persia', type: 'slinger', name: 'Slingers', leader: 'Gnaeus Pompey', x: 9, y: 4, order: stay(3, 4) },
    { ...his('p_camp', 'Guard of the Camp', 'Labienus', 18, 2), order: stay(1) },
    { ...his('p_camp2', 'Guard of the Back Gate', 'Labienus', 19, 2), order: stay(1) },
  ],
  reinforcements: [
    {
      turn: BOGUD,
      side: 'macedon',
      from: 'east',
      eventId: 'bogud',
      units: [moor('m_bogud', 'lighthorse', "King Bogud's Guard", 21, 5), moor('m_moors1', 'lighthorse', 'Horsemen of Mauretania', 21, 6), moor('m_moors2', 'javelin', 'Javelins of Mauretania', 21, 7)],
    },
  ],

  characters: [
    { id: 'caesar', name: 'Caesar', title: 'Dictator. Is fifty-four, and will have to run uphill', side: 'macedon', units: ['m_caesar', 'm_second1', 'm_second2', 'm_second3'], inPerson: true, bonus: { kind: 'attack', name: 'Will you hand me over to boys?' } },
    { id: 'tenth-soldier', name: 'Soldier of the Tenth', title: 'On the right wing again. There are not many left', side: 'macedon', units: ['m_tenth1', 'm_tenth2'], bonus: { kind: 'attack', name: 'The last of the Tenth' } },
    { id: 'bogud', name: 'King Bogud', title: 'King in Mauretania. Came along to see', side: 'macedon', units: ['m_bogud', 'm_moors1', 'm_moors2'] },
    { id: 'gnaeus-pompey', name: 'Gnaeus Pompey', title: "Pompey's elder son. Has his father's army, and his own temper", side: 'persia', units: ['p_gnaeus', 'p_native', ...[3, 4, 5, 6, 8].map((n) => `p_new${n}`)], inPerson: true, bonus: { kind: 'defend', name: 'Nobody goes down the hill' } },
    { id: 'labienus', name: 'Labienus', title: 'Has now been at all the battles on this side as well', side: 'persia', units: ['p_labienus', 'p_facitas', 'p_afranius', 'p_new9'], bonus: { kind: 'defend', name: 'Knows how he thinks' } },
    { id: 'pollio', name: 'Asinius Pollio', title: 'Historian. Has nearly finished the book', side: 'neutral' },
    { id: 'cicero', name: 'Cicero', title: 'At home, writing philosophy. Nobody lets him do anything else', side: 'neutral' },
    { id: 'narrator', name: '45 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Gaius Julius Caesar. You have beaten Pompey, Egypt, a king in Asia, and Scipio. Now the two sons of Pompey have raised Spain against you. This had better be the last one.',
      'They are at the top of the map, on a slope, with the walls of Munda behind them: thirteen legions. You have eight, at the bottom, and far more horsemen, who are on the left. In between is a stream, with bog on both sides of it. You had hoped that they would come down to you. They have not.',
      'The Tenth is on the right, across from their camp. There are not many of them left, but nobody has stopped them yet. Every hit on a man who stands on the slope does less than it would in the plain.',
      `King Bogud of Mauretania is somewhere on the right with his horsemen. He takes no orders. He will turn up on turn ${BOGUD}, close to their camp.`,
      "VICTORY: Take Pompey's camp (it takes two or more turns), or reduce the Pompeian army below 20% of its strength.",
      "DEFEAT: If the Pompeians still have their camp at the end of turn 13, if they take yours, or if your army falls below 20% of its strength, then you will lose.",
    ],
    persia: [
      'You are Gnaeus Pompey, the elder son of Pompey the Great. Caesar\'s friends had your father killed, or so you see it. You have all of his old soldiers who got away, and Labienus, and thirteen legions. Four of those are good.',
      'You stand on the slope at the top of the map, with the town behind you and your camp on the right. Caesar has to come over a stream, through a bog and up the hill. You have written to the towns around here that he is afraid to. Let him prove it.',
      'His horsemen are on your right, at the left of the map, and there are many of them. The Tenth is across from your camp. Put your good legions there.',
      `Labienus thinks that King Bogud is about, with some horsemen. He may come out on the right from turn ${BOGUD} on. If you send somebody back to the camp, tell the others why.`,
      "VICTORY: Keep your camp until the end of turn 13, or take Caesar's camp (it takes two or more turns), or reduce the Caesarian army below 20% of its strength.",
      'DEFEAT: If Caesar takes your camp, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'pollio', text: 'The south of Spain, on a clear morning in March. It is the festival of Bacchus. Both sides know each other very well by now.' },
        { speaker: 'gnaeus-pompey', text: 'Nobody goes down the hill. Let him come up it.', to: 'labienus', places: ['The slope', 'Munda'] },
        { speaker: 'labienus', text: 'He will see the slope, and the bog, and the walls, and he will not attack. I know him.', to: 'gnaeus-pompey' },
        { speaker: 'caesar', text: 'The slope is steep, the ground is a bog, and they have walls behind them. Caesar thinks that we should stop here for a while.' },
        { speaker: 'tenth-soldier', text: 'With respect, General, we have walked here from Rome, and we would like to go home. Is it that hill?', to: 'caesar' },
      ],
    },
    {
      id: 'boys',
      trigger: 'afterAction',
      when: (s) => s.turn >= 3 && left(s, 'macedon') < 0.75 && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'caesar', text: 'Are you not ashamed? Will you take Caesar by the hand and give him to these BOYS?', units: ['m_caesar'] },
        { speaker: 'pollio', text: 'He took a shield from somebody, and ran at the enemy by himself. Appian says that two hundred missiles were thrown at him. Then his officers were ashamed, and ran after him.', to: 'cicero' },
      ],
    },
    {
      id: 'bogud',
      trigger: 'turnStart',
      when: () => false, // fired by his arrival
      lines: [
        { speaker: 'bogud', text: 'Everybody is busy over there. And nobody is looking after that nice camp. Come on!', places: ["Pompey's camp"], units: ['m_bogud', 'm_moors1', 'm_moors2'] },
        { speaker: 'labienus', text: 'Who is THAT? Caesar would never do a thing like that!', to: 'gnaeus-pompey' },
        { speaker: 'pollio', text: 'He is right. Caesar did not know about it either.', to: 'cicero' },
      ],
    },
    {
      id: 'labienus_falls',
      trigger: 'afterAction',
      when: (s) => !at(s, 'p_labienus') && !!at(s, 'p_gnaeus'),
      lines: [
        { speaker: 'gnaeus-pompey', text: 'Where is Labienus? He was there a moment ago.' },
        { speaker: 'cicero', text: 'Titus Labienus had fought beside Caesar for eight years, and against him for four. He was killed at Munda.' },
      ],
    },
    {
      id: 'pompey_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5 && !!at(s, 'p_gnaeus'),
      lines: [
        { speaker: 'gnaeus-pompey', text: 'Stand! Most of you have surrendered to him before. He does not forgive anybody twice!' },
      ],
    },
  ],

  outro: {
    macedon: [{ speaker: 'caesar', text: 'Caesar is too old to run up hills. Somebody send King Bogud a present, and ask him never to do it again.', to: 'pollio' }, ...AFTER],
    persia: [{ speaker: 'gnaeus-pompey', text: 'That was for my father. Labienus, you may say that you knew it.', to: 'labienus' }, ...AFTER],
  },
});
