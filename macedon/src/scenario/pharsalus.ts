// Pharsalus, August 9, 48 BC: Pompey's horsemen ride round Caesar's right wing, and find six cohorts standing there.
// By Caesar himself (Civil War 3.82 to 3.99), with Plutarch (Caesar 42 to 46, Pompey 66 to 73, Cicero 38 to 39), who had read Asinius Pollio, and Appian. Pollio was there, with Caesar.
// From them: who stood where (3.88 to 3.89); the river with steep banks on Pompey's right, and all his horse on the other wing (3.88); the six cohorts taken out of the third line (3.89); the two oaths (3.87);
// Crastinus (3.91, 3.99); Pompey's order to stand still, and what Caesar thought of it (3.92); that Caesar's men stopped halfway by themselves to get their breath (3.93); the faces (Plutarch, Caesar 45);
// the camp with the ivy, the turf and the silver (3.96); the quarrel over Caesar's priesthood, before the battle (3.83).
// They disagree on the numbers: Caesar gives 22,000 on foot and 1,000 horse against 45,000 and 7,000, which many think is too many; and Plutarch puts Pompey himself on the right. The place is not sure either: here the
// river is at the top, as if it was fought north of the Enipeus and seen from the south. Cicero was ill at Dyrrhachium, and hears of it. What people say is made up, but for Crastinus and Cicero's jackdaws.
import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';
import { ROMAN_SIDES } from './dyrrhachium';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const stay = (radius: number, untilTurn?: number): AIOrder => ({ kind: 'hold', radius, untilTurn });

export const FOURTH_LINE = ['m_fourth1', 'm_fourth2'];
export const HORSE = ['p_horse1', 'p_horse2', 'p_horse3', 'p_horse4', 'p_horse5'];

const mine = (id: string, name: string, leader: string, x: number, y: number) => ({ id, side: 'macedon' as const, type: 'cohort' as const, name, leader, x, y });
/** Pompey had told his lines to stand where they were until Caesar's men had run themselves out of breath (3.92) */
const his = (id: string, name: string, leader: string, x: number, y: number) => ({ id, side: 'persia' as const, type: 'cohort' as const, name, leader, x, y, order: stay(1, 2) });

const AFTER = [
  { speaker: 'pollio', text: 'In the real battle the horsemen drove ours off, and came round the end of the line. Then the six cohorts stood up and ran at them with their javelins pointed at their faces. The horsemen left, and did not come back. The cohorts went round behind Pompey\'s line.' },
  { speaker: 'cicero', text: 'Somebody told us afterward not to lose heart: we still had seven eagles. I said that it would be good advice if we were at war with jackdaws.', to: 'pollio' },
  { speaker: 'pollio', text: 'Caesar counts fifteen thousand of Pompey\'s men dead and twenty-four thousand prisoners, whom he let live. I was there, and I counted six thousand.', to: 'cicero' },
  { speaker: 'cicero', text: 'Pompey got away to Egypt. The ministers of its young king had his head cut off on the beach, to please Caesar. Caesar wept when he was shown it.' },
];

export const PHARSALUS: Scenario = dressed({
  id: 'pharsalus-48bc',
  title: 'Pharsalus',
  date: 'August 9, 48 BC',
  blurb:
    'Pompey has twice as many legions and seven times as many horsemen. He would like to wait until Caesar starves. The senators in his camp would like to be home for the elections, and have already shared out the offices. ' +
    'So today he comes down from his hill.',
  sides: ROMAN_SIDES,
  terrainNames: { hill: 'the hills', woods: 'scrub', fort: 'the rampart', water: 'the Enipeus', objective: 'objective' },
  siegeWorks: {},
  width: 22,
  height: 15,
  map: [
    'wwwwwwwwwwwwwwwwwwwwww',
    '..ww....wwww......wwww',
    '......................',
    '...................hhh',
    '.................hWWWW',
    'WW...............hW...',
    '.W................W...',
    '*...................*.',
    '.W................W...',
    'WW...............hW...',
    '.................hWWWW',
    '...................hhh',
    '....................hh',
    '.f..................fh',
    'ff..............f..ffh',
  ],
  labels: [
    { text: 'The Enipeus', aka: ['the river'], x: 6, y: 0.3, area: [[0, 0, 21, 1, 'w']] },
    { text: "Pompey's camp", aka: ['the camp on the hill'], x: 20, y: 5.4, area: [[18, 4, 21, 10]] },
    { text: "Caesar's camp", x: 0.9, y: 4.5, area: [[0, 5, 1, 9]] },
    { text: 'The open side', aka: ['the open plain'], x: 9.5, y: 13.4, area: [[3, 11, 16, 14]] },
  ],
  firstSide: 'macedon',
  // Caesar's legions had been with him for up to ten years. Of Pompey's, two had once been his; most of the others were from that year, some with old soldiers in them (3.4, 3.88)
  quality: {
    m_tenth1: 2, m_tenth2: 2, m_ninth: 2, m_eighth: 2, m_seventh: 1, m_eleventh: 1, m_twelfth: 1, m_thirteenth: 1, m_third1: 1, m_third2: 1, m_third3: 1, m_third4: 1, m_third5: 1, m_fourth1: 2, m_fourth2: 2, m_runners: 1, m_horse: 1,
    p_first1: 1, p_third1: 1, p_cilicia1: 1, p_spain1: 1, p_lentulus1: -1, p_lentulus2: -1, p_crete: -1, p_recruits1: -1, p_recruits2: -1, p_recruits3: -1, p_horse3: -1, p_horse4: -1, p_horse5: -1,
  },
  chief: { macedon: 'caesar', persia: 'pompey' },
  turnLimit: 12,
  clock: { from: 8.5, each: 0.7 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [
    { id: 'pompeyscamp', name: "Pompey's camp", x: 20, y: 7, owner: 'persia', capturedBy: 'macedon' },
    { id: 'caesarscamp', name: "Caesar's camp", x: 0, y: 7, owner: 'macedon', capturedBy: 'persia' },
  ],
  nightfall: 'The sun is going down, and Pompey is still on his hill, with all the grain of Greece behind him. Caesar has none. There will not be another day like this one.',

  units: [
    // ---- Caesar's line, from the river: Antony, Domitius Calvinus and Sulla (3.89) ----
    mine('m_ninth', 'Ninth Legion', 'Mark Antony', 7, 2),
    mine('m_eighth', 'Eighth Legion', 'Mark Antony', 7, 3),
    mine('m_seventh', 'Seventh Legion', 'Domitius Calvinus', 7, 4),
    mine('m_eleventh', 'Eleventh Legion', 'Domitius Calvinus', 7, 5),
    mine('m_twelfth', 'Twelfth Legion', 'Domitius Calvinus', 7, 6),
    mine('m_thirteenth', 'Thirteenth Legion', 'Publius Sulla', 7, 7),
    mine('m_tenth1', 'Tenth Legion, Left', 'Publius Sulla', 7, 8),
    mine('m_tenth2', 'Tenth Legion, with Crastinus', 'Crastinus', 7, 9),
    mine('m_third1', 'Third Line, by the River', 'Mark Antony', 5, 3),
    mine('m_third2', 'Third Line, Left Center', 'Domitius Calvinus', 5, 4),
    mine('m_third3', 'Third Line, Center', 'Domitius Calvinus', 5, 5),
    mine('m_third4', 'Third Line, Right Center', 'Publius Sulla', 5, 6),
    mine('m_third5', 'Third Line, Right', 'Publius Sulla', 5, 8),
    { id: 'm_caesar', side: 'macedon', type: 'guard', name: "Caesar's Guard", leader: 'Caesar', x: 6, y: 9 },
    // ---- the fourth line, which Pompey did not see (3.89) ----
    { ...mine('m_fourth1', 'Fourth Line, First', 'Caesar', 6, 11), order: stay(3, 2) },
    { ...mine('m_fourth2', 'Fourth Line, Second', 'Caesar', 6, 12), order: stay(3, 2) },
    { id: 'm_horse', side: 'macedon', type: 'lancer', name: "Caesar's Horsemen", leader: 'Caesar', x: 8, y: 11 },
    { id: 'm_runners', side: 'macedon', type: 'javelin', name: 'Young Men among the Horses', leader: 'Caesar', x: 8, y: 12 },
    { ...mine('m_camp', 'Guard of the Camp', 'Officers of Caesar', 0, 7), order: stay(1) },

    // ---- Pompey's line: Lentulus by the river, Scipio in the middle, and his best on the left with Domitius (3.88) ----
    his('p_cilicia1', 'Cilician Legion', 'Lentulus', 13, 2),
    his('p_spain1', 'Spanish Cohorts', 'Lentulus', 13, 3),
    his('p_lentulus1', 'Legion of Lentulus, Left', 'Metellus Scipio', 13, 4),
    his('p_syria1', 'Syrian Legion, First', 'Metellus Scipio', 13, 5),
    his('p_syria2', 'Syrian Legion, Second', 'Metellus Scipio', 13, 6),
    his('p_recruits1', 'New Legion, First', 'Metellus Scipio', 13, 7),
    his('p_third1', 'Third Legion', 'Domitius', 13, 8),
    his('p_first1', 'First Legion', 'Domitius', 13, 9),
    his('p_spain2', 'Spanish Cohorts, Second Line', 'Lentulus', 14, 3),
    his('p_lentulus2', 'Legion of Lentulus, Right', 'Metellus Scipio', 14, 4),
    his('p_crete', 'Legion from Crete', 'Metellus Scipio', 14, 5),
    his('p_recruits2', 'New Legion, Second', 'Metellus Scipio', 14, 6),
    his('p_recruits3', 'New Legion, Third', 'Metellus Scipio', 14, 7),
    his('p_first2', 'First Legion, Second Line', 'Domitius', 14, 9),
    { id: 'p_pompey', side: 'persia', type: 'hero', name: "Pompey's Escort", leader: 'Pompey', x: 15, y: 9 },
    ...HORSE.map((id, i) => ({
      id, side: 'persia' as const, type: (i < 3 ? 'lancer' : 'lighthorse') as 'lancer' | 'lighthorse', leader: 'Labienus',
      name: ['Gauls and Germans of Labienus', 'Young Gentlemen of Rome', 'Horsemen of Cappadocia', 'Horsemen of Thrace', 'Horsemen of Syria'][i], x: [13, 13, 13, 14, 14][i], y: [11, 12, 13, 11, 12][i],
    })),
    { id: 'p_archers', side: 'persia', type: 'archer', name: 'Archers of the East', leader: 'Labienus', x: 15, y: 11 },
    { id: 'p_slingers', side: 'persia', type: 'slinger', name: 'Slingers of the East', leader: 'Labienus', x: 15, y: 12 },
    { id: 'p_camp', side: 'persia', type: 'cohort', name: 'Guard of the Camp', leader: 'Officers of Pompey', x: 20, y: 7, order: stay(1) },
    { id: 'p_thracians', side: 'persia', type: 'javelin', name: 'Thracians in the Camp', leader: 'Officers of Pompey', x: 19, y: 6, order: stay(2) },
  ],
  reinforcements: [],

  characters: [
    { id: 'caesar', name: 'Caesar', title: 'Has run out of food, and out of Greece', side: 'macedon', units: ['m_caesar', ...FOURTH_LINE, 'm_horse', 'm_runners'], inPerson: true, bonus: { kind: 'attack', name: 'A fourth line' } },
    { id: 'antony', name: 'Mark Antony', title: 'On the left, with what is left of the Ninth', side: 'macedon', units: ['m_ninth', 'm_eighth', 'm_third1'], bonus: { kind: 'defend', name: 'Two legions make one' } },
    { id: 'crastinus', name: 'Crastinus', title: 'Retired last year. Has come along once more', side: 'macedon', units: ['m_tenth2'], bonus: { kind: 'attack', name: 'You will thank me today, living or dead' } },
    { id: 'pompey', name: 'Pompey the Great', title: 'Would rather wait. Nobody has asked him', side: 'persia', units: ['p_pompey', 'p_first1', 'p_first2', 'p_third1'], inPerson: true, bonus: { kind: 'defend', name: 'Stand still' } },
    { id: 'labienus', name: 'Labienus', title: 'Commands the horse. Has sworn not to come back without a victory', side: 'persia', units: [...HORSE, 'p_archers', 'p_slingers'], bonus: { kind: 'attack', name: 'I was at all those battles' } },
    { id: 'metellus-scipio', name: 'Metellus Scipio', title: "Pompey's father-in-law. Has a famous name", side: 'persia', units: ['p_syria1', 'p_syria2', 'p_lentulus1', 'p_lentulus2', 'p_crete', 'p_recruits1', 'p_recruits2', 'p_recruits3'] },
    { id: 'pollio', name: 'Asinius Pollio', title: 'Historian. Was there', side: 'neutral' },
    { id: 'cicero', name: 'Cicero', title: 'Was ill that day. Has never felt better about it', side: 'neutral' },
    { id: 'narrator', name: '48 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Gaius Julius Caesar. Since Dyrrhachium you have been walking through Greece, looking for grain. Pompey has followed you, and sits on a hill with more of everything. You were about to march off this morning when he came down into the plain.',
      'Your legions are on the left of the map, with the river at the top guarding one end of the line. They are old soldiers, and far better than most of his. But there are twice as many of his.',
      'At the bottom of the map the plain is open, and there he has put all his horse. They mean to ride around your right and come up behind you. Your own horsemen will not stop them.',
      'So you have taken two units out of the third line and put them behind your right, out of sight: the fourth line. Foot soldiers with javelins who keep together can beat horsemen. Let these come, and then go at them. After that, Pompey\'s left is as open as yours was.',
      "VICTORY: Take Pompey's camp (it takes two or more turns), or reduce the Pompeian army below 20% of its strength.",
      "DEFEAT: If Pompey still has his camp at the end of turn 12, if he takes yours, or if your army falls below 20% of its strength, then you will lose.",
    ],
    persia: [
      'You are Pompey the Great. You would have let Caesar starve: another month, and there would have been nobody to fight. But your camp is full of former consuls, and they call you Agamemnon, and say that you like giving them orders. You have let them have their battle.',
      'Your army is on the right of the map, in front of your camp, with the river at the top. You have twice as many legions as he has. Some of them are good, and many were farmers this spring. Keep them together and let him come to you.',
      'Your horse is at the bottom, where the plain is open: seven thousand against one thousand. Labienus is to drive his horsemen off, ride round behind his line, and finish it before the legions have thrown a javelin. Your archers and slingers go with him.',
      'Labienus says that there is nothing behind that wing. Look before you ride. If the horse is beaten, your left has nobody beside it.',
      "VICTORY: Keep your camp until the end of turn 12, or take Caesar's camp (it takes two or more turns), or reduce the Caesarian army below 20% of its strength.",
      "DEFEAT: If Caesar takes your camp, or if your army falls below 20% of its strength, then you will lose.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'pollio', text: 'The plain of Pharsalus, on the ninth of August. There have never been so many Romans in one place outside Italy, and they have come to kill each other.' },
        { speaker: 'labienus', text: 'This is not the army that conquered Gaul, Pompey. I was there. Those men are dead, or at home. I swear that I will not come back to this camp except as a winner. Who else will swear?', to: 'pompey', places: ["Pompey's camp"] },
        { speaker: 'metellus-scipio', text: 'I swear it. And I get Caesar\'s priesthood.', to: 'labienus' },
        { speaker: 'pompey', text: 'You agreed last night to share it with Domitius.', to: 'metellus-scipio' },
        { speaker: 'metellus-scipio', text: 'Domitius agreed.', to: 'pompey' },
        { speaker: 'caesar', text: 'All his horse is on one side. Take one cohort from each legion of the third line, and put them behind our right, where nobody can see them. Tell them that it will all depend on them.', to: 'antony', places: ['The open side'] },
        { speaker: 'crastinus', text: 'General, I shall do something today that you will thank me for, living or dead.', to: 'caesar' },
      ],
    },
    {
      id: 'stand_still',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 1 && !!at(s, 'p_pompey'),
      lines: [
        { speaker: 'pompey', text: 'Nobody moves. Let them run the whole way, and arrive out of breath.' },
        { speaker: 'caesar', text: 'Caesar thinks that a mistake. A man who runs at his enemy is braver when he gets there. Caesar will put it in the book.', to: 'antony' },
        { speaker: 'pollio', text: 'Our men saw that nobody was coming to meet them. So they stopped halfway, all by themselves, got their breath back, and then went on. There had been no order. They had just done this before.', to: 'cicero' },
      ],
    },
    {
      id: 'faces',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => HORSE.includes(u.id) && FOURTH_LINE.some((id) => { const f = at(s, id); return !!f && Math.abs(f.x - u.x) + Math.abs(f.y - u.y) <= 2; })),
      lines: [
        { speaker: 'caesar', text: 'Now! Up, and at them! Do not throw. Point the javelins at their faces.', units: FOURTH_LINE },
        { speaker: 'labienus', text: 'Where did THOSE come from?', places: ['The open side'] },
        { speaker: 'pollio', text: 'They were young, and good-looking, and had dressed for a parade. They were ready to die for the Republic, Plutarch says, but not to have a scar on the nose.', to: 'cicero' },
      ],
    },
    {
      id: 'crastinus_falls',
      trigger: 'afterAction',
      when: (s) => !at(s, 'm_tenth2') && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'caesar', text: 'Crastinus is dead. He did what he said he would.', to: 'antony' },
        { speaker: 'cicero', text: 'Caesar had him buried by himself, with all his medals. Crastinus was the first man to charge.' },
      ],
    },
    {
      id: 'ivy',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'macedon' && u.x >= 17 && u.y >= 4 && u.y <= 10) && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'antony', text: 'They have cut fresh turf for the floors of the tents! There is ivy over the doors, and the tables are laid. With silver. They were going to have a party.', to: 'caesar', places: ["Pompey's camp"] },
        { speaker: 'caesar', text: 'And these people said that Caesar\'s army lived too well. Nobody is to sit down. We have not finished.', to: 'antony' },
      ],
    },
    {
      id: 'caesar_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.5 && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'antony', text: 'There are so MANY of them, Caesar. And I keep seeing people I know.', to: 'caesar' },
        { speaker: 'caesar', text: 'Spare them when it is over. It is not over.', to: 'antony' },
      ],
    },
    {
      id: 'pompey_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.55 && !!at(s, 'p_pompey'),
      lines: [
        { speaker: 'metellus-scipio', text: 'Pompey! What are your orders? Pompey?', to: 'pompey' },
        { speaker: 'pollio', text: 'He had ridden back to his tent without a word, and sat down in it. He had never lost before, and did not know how it was done.', to: 'cicero' },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'caesar', text: 'They wanted it so. After all that Caesar has done, they would have condemned him in a court, if he had not asked his army for help.' },
      ...AFTER,
    ],
    persia: [
      { speaker: 'pompey', text: 'You may all go home and be elected. I shall take a walk.', to: 'metellus-scipio' },
      ...AFTER,
    ],
  },
});
