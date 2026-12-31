// Zama, five days' march west of Carthage, 202 BC
//
// One tile is roughly 150 yards. The Romans come from the left (the west), the Carthaginians stand on the right with their backs to
// Hannibal's camp, and the horsemen of both sides are at the top and the bottom of the map.
//
// The order of battle is Polybius's (15.9 to 15.11). Romans: the hastati in front, with lanes left open between their companies for
// the elephants to run down, the principes exactly behind them and not in the gaps as was usual, the triarii last; the light troops
// in the lanes, to open the fight and then to get out of the way; Laelius with the Italian horse on the left, Masinissa with the
// Numidians on the right. Carthaginians: more than eighty elephants in front; then about 12,000 hired men, Ligurians, Celts, men of
// the Balearic Islands and Moors; behind them the Libyans and the Carthaginians themselves; and last, more than a furlong behind,
// the men Hannibal had brought from Italy. The Numidians of his side on the left, the Carthaginian horse on the right.
//
// What the game compresses: nearly all the horsemen had chased each other off the field before the lines met (15.12). The battle here
// begins at that moment, with a last squadron of each side on either wing. Laelius and Masinissa come back on turn 7, in Hannibal's
// rear, as they did (15.14.7), and by then it is too late for one side or the other.
//
// What is not agreed, or not known:
//   - Where. Polybius has Hannibal camp at Zama and Scipio near a town the manuscripts call Margaron, which Livy calls Naraggara;
//     the battle was somewhere between. No field has been proved.
//   - When. No ancient writer gives the day. October is the usual modern guess, from the order of events.
//   - How many. Polybius gives no totals. Modern estimates run from about 29,000 to 35,000 Romans and Numidians and from 40,000 to
//     50,000 Carthaginians. He does give Masinissa's men: 6,000 foot and 4,000 horse (15.5.12).
//   - The legions. The Fifth and the Sixth, made up largely of men who had lived through Cannae and been sent to Sicily in disgrace
//     for it, are Livy's (29.24). Which units of allies stood where is this game's guess, and so is the place of the Bruttians: Livy has Italians in
//     Hannibal's last line, most of them Bruttians (30.33).
//   - The losses. Polybius: more than 1,500 Romans, more than 20,000 Carthaginians killed and nearly as many taken (15.14.9).
//
// What is invented: that Hannibal's camp is what the battle is fought for, and the eleven turns. Scipio had to win that day or be a
// long way from the sea with a beaten enemy who was not beaten; the limit stands for that.
//
// Dialog is dramatized. That Scipio had Hannibal's spies shown round his camp and sent home (15.5), that the two generals met alone
// with an interpreter and what each asked for (15.6 to 15.8), that the trumpets sent some of the elephants back on their own side
// (15.12), that the hired men turned on the Carthaginians behind them for not coming up (15.13), and that Hannibal reminded his men
// of seventeen years together and of the Trebia, Trasimene and Cannae (15.11) are Polybius's. The rest is made up.
//
// Polybius and Livy tell the battle, and were not there. That they talk to each other is made up; what they say happened is what each
// wrote. Livy's alone: the silent admiration (30.30), the drivers' chisels, which Hasdrubal brought in (27.49), a legion of Macedonians
// in the second line (30.33), an earlier defeat of Hannibal in Valerius Antias, with 12,000 dead (30.29), and that he could not find out
// who first called Scipio Africanus (30.45).
//
// Main source: Polybius, Histories 15.5 to 15.16, read in full. Livy 30.29 to 30.35, read in translation. Appian (Punic Wars 40 to 47), who
// tells of a duel between the generals that nobody believes, is used only through modern summaries.
//
// Map legend:  .=plain  f=woods  h=the hill  t=a camp  *=Hannibal's tent

import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Side } from '@core/engine/types';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const guard = (x: number, y: number, radius = 1, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });

const HIRED = ['p_ligurians', 'p_celts1', 'p_celts2', 'p_moors', 'p_slingers1', 'p_slingers2'];
const SECOND = ['p_libyans1', 'p_libyans2', 'p_citizens1', 'p_citizens2'];
const VETERANS = ['p_veterans1', 'p_veterans2', 'p_veterans3'];
const ELEPHANTS = ['p_elephants1', 'p_elephants2', 'p_elephants3', 'p_elephants4'];
/** The turn on which the second line, and then the veterans, may leave their places when the computer leads them. */
const SECOND_MOVES = 4;
const VETERANS_MOVE = 6;

const FROM_ITALY = 'men who had been in Italy with Hannibal, some of them for all of the sixteen years';

export const ZAMA = dressed({
  id: 'zama-202bc',
  title: 'Zama',
  date: 'October, 202 BC',
  blurb:
    'Hannibal spent sixteen years in Italy and could not be beaten there. So Scipio took an army to Africa, and Carthage has called Hannibal home. ' +
    'They have met, and talked, and not agreed. Hannibal has more men and eighty elephants. Scipio has the better horsemen, and at the moment they are chasing somebody over the horizon.',
  // neither side here is of Alexander's wars
  sides: {
    macedon: { name: 'Roman', they: 'the Romans', many: true, theirs: "the Romans'", heads: 'Romans', cause: 'Roman army', brief: 'Rome', letter: 'R', home: 'In Rome', people: 'rome' },
    persia: { name: 'Carthaginian', they: 'the Carthaginians', many: true, theirs: "the Carthaginians'", heads: 'Carthaginians', cause: 'Carthaginian army', brief: 'Carth.', letter: 'C', home: 'In Carthage', people: 'carthage' },
  },
  terrainNames: { town: 'a camp', woods: 'olive trees', hill: 'the hill', objective: 'objective' },
  width: 22,
  height: 13,
  map: [
    '..ff..............ff..',
    '......................',
    '......................',
    '......................',
    '....................h.',
    '...................hhh',
    't..................h*t',
    't..................hhh',
    '....................h.',
    '......................',
    '......................',
    '......................',
    '...ff...........ff....',
  ],
  labels: [
    { text: 'The plain of Zama', aka: ['the plain'], x: 9, y: 0.4, area: [[6, 0, 13, 12, '.']] },
    { text: "Hannibal's camp", aka: ['the hill', 'the camp on the hill'], x: 19.5, y: 7.6, area: [[19, 4, 21, 8, 'ht*']] },
    { text: "Scipio's camp", aka: ["the Romans' camp"], x: 1.2, y: 7.6, area: [[0, 6, 0, 7]] },
  ],
  firstSide: 'macedon',
  // how good these are for their kind, from -3 to 3 (src/engine/veterans.ts)
  quality: {
    // the Sixth was at Cannae too, like the Fifth (Livy 29.24)
    m_hastati3: 1, m_principes3: 1, m_triarii1: 1, m_triarii2: 1,
  },
  chief: { macedon: 'scipio', persia: 'hannibal' },
  turnLimit: 11,
  // from the middle of the morning, when the elephants charged, to the middle of the afternoon
  clock: { from: 9.5, each: 0.5 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [{ id: 'camp', name: "Hannibal's camp", x: 20, y: 6, owner: 'persia', capturedBy: 'macedon' }],
  nightfall: "It is the middle of the afternoon, and Hannibal still has his camp and an army in front of it. General Scipio has spent his men, and it is a long way back to the sea.",

  units: [
    // ---- Rome: the hastati, with the light troops in the lanes between them (15.9.7 to 15.9.9) ----
    { id: 'm_hastati1', side: 'macedon', type: 'legion', name: 'Hastati, Allies of the Left', leader: 'Officers of the allies', x: 6, y: 3 },
    { id: 'm_hastati2', side: 'macedon', type: 'legion', name: 'Hastati, Fifth Legion', leader: 'Centurion of the Fifth', x: 6, y: 5 },
    { id: 'm_hastati3', side: 'macedon', type: 'legion', name: 'Hastati, Sixth Legion', leader: 'Officers of General Scipio', x: 6, y: 7 },
    { id: 'm_hastati4', side: 'macedon', type: 'legion', name: 'Hastati, Allies of the Right', leader: 'Officers of the allies', x: 6, y: 9 },
    { id: 'm_velites1', side: 'macedon', type: 'javelin', name: 'Velites, Left', leader: 'Officers of General Scipio', x: 6, y: 4 },
    { id: 'm_velites2', side: 'macedon', type: 'javelin', name: 'Velites, Middle', leader: 'Officers of General Scipio', x: 6, y: 6 },
    { id: 'm_velites3', side: 'macedon', type: 'javelin', name: 'Velites, Right', leader: 'Officers of General Scipio', x: 6, y: 8 },
    // ---- the principes, exactly behind the hastati ----
    { id: 'm_principes1', side: 'macedon', type: 'legion', name: 'Principes, Allies of the Left', leader: 'Officers of the allies', x: 5, y: 3 },
    { id: 'm_principes2', side: 'macedon', type: 'legion', name: 'Principes, Fifth Legion', leader: 'Officers of General Scipio', x: 5, y: 5 },
    { id: 'm_principes3', side: 'macedon', type: 'legion', name: 'Principes, Sixth Legion', leader: 'Officers of General Scipio', x: 5, y: 7 },
    { id: 'm_principes4', side: 'macedon', type: 'legion', name: 'Principes, Allies of the Right', leader: 'Officers of the allies', x: 5, y: 9 },
    // ---- the triarii, and Scipio between them. A legion had half as many of them as of the others ----
    { id: 'm_triarii1', side: 'macedon', type: 'triarii', name: 'Triarii, Fifth Legion', leader: 'Officers of General Scipio', x: 4, y: 4 },
    { id: 'm_scipio', side: 'macedon', type: 'hero', name: "Scipio's Escort", leader: 'Scipio', x: 4, y: 6 },
    { id: 'm_triarii2', side: 'macedon', type: 'triarii', name: 'Triarii, Sixth Legion', leader: 'Officers of General Scipio', x: 4, y: 8 },
    // ---- the wings: what has not gone after the enemy's horsemen, and Masinissa's men on foot (15.5.12; where they stood is a guess) ----
    { id: 'm_italians', side: 'macedon', type: 'lancer', name: 'Italian Horse, Last Squadrons', leader: 'Officers of Laelius', x: 6, y: 1 },
    { id: 'm_numidianFoot', side: 'macedon', type: 'javelin', name: "Masinissa's Foot", leader: 'Officers of King Masinissa', x: 5, y: 10 },
    { id: 'm_numidians', side: 'macedon', type: 'lighthorse', name: "Masinissa's Horse, Last Squadrons", leader: 'Officers of King Masinissa', x: 6, y: 11 },

    // ---- Carthage: the elephants, in front of the whole line (15.11.1) ----
    { id: 'p_elephants1', side: 'persia', type: 'elephant', name: 'Elephants, First', leader: 'Driver of the elephants', x: 11, y: 3 },
    { id: 'p_elephants2', side: 'persia', type: 'elephant', name: 'Elephants, Second', leader: 'Driver of the elephants', x: 11, y: 5 },
    { id: 'p_elephants3', side: 'persia', type: 'elephant', name: 'Elephants, Third', leader: 'Driver of the elephants', x: 11, y: 7 },
    { id: 'p_elephants4', side: 'persia', type: 'elephant', name: 'Elephants, Fourth', leader: 'Driver of the elephants', x: 11, y: 9 },
    // ---- the hired men (15.11.1) ----
    { id: 'p_ligurians', side: 'persia', type: 'warband', name: 'Ligurians', leader: 'Officers of the hired men', x: 13, y: 3 },
    { id: 'p_slingers1', side: 'persia', type: 'slinger', name: 'Balearic Slingers, Right', leader: 'Officers of the hired men', x: 13, y: 4 },
    { id: 'p_celts1', side: 'persia', type: 'warband', name: 'Celts, First', leader: 'Celtic chief', x: 13, y: 5 },
    { id: 'p_celts2', side: 'persia', type: 'warband', name: 'Celts, Second', leader: 'Celtic chief', x: 13, y: 7 },
    { id: 'p_slingers2', side: 'persia', type: 'slinger', name: 'Balearic Slingers, Left', leader: 'Officers of the hired men', x: 13, y: 8 },
    { id: 'p_moors', side: 'persia', type: 'javelin', name: 'Moors', leader: 'Officers of the hired men', x: 13, y: 9 },
    // ---- the Libyans and the Carthaginians (15.11.2) ----
    { id: 'p_libyans1', side: 'persia', type: 'hoplite', name: 'Libyans, Right', leader: 'Libyan captain', x: 15, y: 3, order: guard(15, 3, 1, SECOND_MOVES) },
    { id: 'p_citizens1', side: 'persia', type: 'levy', name: 'Citizens of Carthage, Right', leader: 'Officers of Carthage', x: 15, y: 5, order: guard(15, 5, 1, SECOND_MOVES) },
    { id: 'p_citizens2', side: 'persia', type: 'levy', name: 'Citizens of Carthage, Left', leader: 'Officers of Carthage', x: 15, y: 7, order: guard(15, 7, 1, SECOND_MOVES) },
    { id: 'p_libyans2', side: 'persia', type: 'hoplite', name: 'Libyans, Left', leader: 'Libyan captain', x: 15, y: 9, order: guard(15, 9, 1, SECOND_MOVES) },
    // ---- the men from Italy, more than a furlong behind (15.11.2) ----
    { id: 'p_veterans1', side: 'persia', type: 'guard', name: "Hannibal's Veterans, Right", leader: 'Officers of General Hannibal', x: 18, y: 4, order: guard(18, 4, 1, VETERANS_MOVE), under: FROM_ITALY },
    { id: 'p_veterans2', side: 'persia', type: 'guard', name: "Hannibal's Veterans, Middle", leader: 'Officers of General Hannibal', x: 18, y: 6, order: guard(18, 6, 1, VETERANS_MOVE), under: FROM_ITALY },
    { id: 'p_veterans3', side: 'persia', type: 'guard', name: "Hannibal's Veterans, Left", leader: 'Officers of General Hannibal', x: 18, y: 8, order: guard(18, 8, 1, VETERANS_MOVE), under: FROM_ITALY },
    { id: 'p_bruttians', side: 'persia', type: 'hoplite', name: 'Bruttians', leader: 'Officers of General Hannibal', x: 18, y: 10, order: guard(18, 10, 1, VETERANS_MOVE), under: 'men from the toe of Italy who had joined Hannibal there, and could not stay when he left' },
    { id: 'p_hannibal', side: 'persia', type: 'hero', name: "Hannibal's Escort", leader: 'Hannibal', x: 19, y: 6, order: guard(19, 6, 1, VETERANS_MOVE) },
    // ---- the wings: what has not been chased away (15.11.3) ----
    { id: 'p_horse', side: 'persia', type: 'lancer', name: 'Carthaginian Horse, Last Squadrons', leader: 'Commander of the horse', x: 12, y: 1 },
    { id: 'p_numidians', side: 'persia', type: 'lighthorse', name: "Tychaeus's Horse, Last Squadrons", leader: 'Tychaeus', x: 12, y: 11 },
  ],

  // "at the right moment, as if by the will of heaven" is about how Polybius puts it (15.14.7)
  reinforcements: [
    {
      turn: 7,
      side: 'macedon',
      from: 'east',
      eventId: 'horsemen_return',
      units: [
        { id: 'm_laelius', side: 'macedon', type: 'lancer', name: "Laelius's Horse", leader: 'Laelius', x: 21, y: 1 },
        { id: 'm_allies', side: 'macedon', type: 'lancer', name: 'Horse of the Allies', leader: 'Officers of Laelius', x: 21, y: 2 },
        { id: 'm_masinissa', side: 'macedon', type: 'lighthorse', name: "Masinissa's Horse", leader: 'Masinissa', x: 21, y: 11 },
        { id: 'm_numidians2', side: 'macedon', type: 'lighthorse', name: "Masinissa's Horse, Second", leader: 'Officers of King Masinissa', x: 21, y: 10 },
      ],
    },
  ],

  characters: [
    { id: 'scipio', name: 'Scipio', title: 'Proconsul, commanding the Roman army in Africa', side: 'macedon', face: 'scipio', units: ['m_scipio'], inPerson: true, bonus: { kind: 'defend', name: 'Has thought about elephants beforehand' } },
    { id: 'laelius', name: 'Laelius', title: 'Commander of the Italian horse', side: 'macedon', face: 'laelius', units: ['m_laelius', 'm_allies', 'm_italians'], bonus: { kind: 'attack', name: 'Comes back' } },
    { id: 'masinissa', name: 'Masinissa', title: 'King of the Numidians', side: 'macedon', face: 'masinissa', units: ['m_masinissa', 'm_numidians2', 'm_numidians', 'm_numidianFoot'] },
    { id: 'centurion', name: 'Centurion of the Fifth', title: 'Fifth Legion, which was at Cannae', side: 'macedon', face: 'centurion', units: ['m_hastati2'], bonus: { kind: 'defend', name: 'Has been waiting for this for fourteen years' } },
    { id: 'hannibal', name: 'Hannibal', title: 'Commander of the army of Carthage', side: 'persia', face: 'hannibal', units: ['p_hannibal', ...VETERANS], inPerson: true, bonus: { kind: 'defend', name: 'Seventeen years together' } },
    { id: 'tychaeus', name: 'Tychaeus', title: 'A chief of the Numidians', side: 'persia', face: 'tychaeus', units: ['p_numidians'] },
    { id: 'carthage-horse', name: 'Commander of the horse', title: 'Carthaginian cavalry', side: 'persia', face: 'carthage-horse', units: ['p_horse'] },
    { id: 'celtic-chief', name: 'Celtic chief', title: 'In the pay of Carthage', side: 'persia', face: 'celtic-chief', units: ['p_celts1', 'p_celts2'], bonus: { kind: 'attack', name: 'Has been paid in advance' } },
    { id: 'libyan-captain', name: 'Libyan captain', title: 'In the second line', side: 'persia', face: 'libyan-captain', units: ['p_libyans1', 'p_libyans2'] },
    { id: 'elephant-driver', name: 'Driver of the elephants', title: '', side: 'persia', face: 'elephant-driver', units: ELEPHANTS },
    { id: 'roman-herald', name: 'Herald of the Romans', title: '', side: 'macedon', face: 'roman-herald' },
    { id: 'carthage-herald', name: 'Herald of Carthage', title: '', side: 'persia', face: 'carthage-herald' },
    { id: 'polybius', name: 'Polybius', title: 'Historian, of Megalopolis', side: 'neutral', face: 'polybius' },
    { id: 'livy', name: 'Livy', title: 'Historian, of Padua', side: 'neutral', face: 'livy' },
    { id: 'narrator', name: '202 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Publius Cornelius Scipio. You have taken a Roman army to Africa, so that Hannibal would have to leave Italy and come after you. He has. Your army is on the left of the map, and his is on the right, in three lines, with his camp on the hill behind them.',
      'Eighty elephants come first. Your legionaries and Velites hurt an elephant more than they hurt other units. An elephant that is hit hard may rout, and a routed elephant runs through the units of its own side beside it.',
      'Your legions stand in lines, one behind the other: the hastati in front, then the principes, then the triarii. When a unit in front is worn, let it attack, and then use Relieve with a fresher one next to it. The two change places, and the enemy has to begin again.',
      'Do not hurry the last line. Hannibal is keeping his veterans of Italy back, by the hill, until you are tired.',
      'Laelius and King Masinissa have chased his horsemen off the field with nearly all of yours. They come back on turn 7, on the right edge of the map, behind his line. Hold your army together until then.',
      "VICTORY: If your infantry captures Hannibal's camp (it takes two or more turns), then you have won. You also win if you reduce the Carthaginian army below 20% of its strength.",
      "DEFEAT: If your army falls below 20% of its strength, or if Hannibal still holds his camp at the end of turn 11, then you will lose.",
    ],
    persia: [
      'You are Hannibal. You were sixteen years in Italy, and Carthage has called you home to save it. General Scipio offered no terms that Carthage could take. His army is on the left of the map. Yours is on the right, in three lines, with your camp on the hill behind them.',
      'Your elephants stand in front. Cavalry beside an elephant has 2 less Nerve. An elephant that is hit hard may rout, and a routed elephant runs through the units of its own side beside it: do not let your foot follow it too closely.',
      'The hired men are your first line, and the Libyans and the citizens of Carthage your second. The Celts and the Ligurians are quicker than the legions, and weaker. Your slingers reach 3 tiles, over the heads of the men in front of them.',
      'The Romans change places in the line: a worn unit goes back and a fresh one comes up. Put two or three of your units on one of theirs and destroy it in one turn, before it can be relieved.',
      'Your third line is the army you had in Italy. It is as good as any of theirs. Keep it fresh by the hill until the legions are worn.',
      'Laelius and King Masinissa have chased your horsemen away. They come back on turn 7, on the right edge of the map, behind your line. Do as much as you can before that, and leave somebody to guard the camp.',
      'VICTORY: If you still hold your camp at the end of turn 11, or if you reduce the Roman army below 20% of its strength, then you have won.',
      'DEFEAT: If Roman infantry captures your camp, then you will lose. You also lose if your army falls below 20% of its strength.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'polybius', text: "The plain of Zama, five days' march west of Carthage. Hannibal sent three spies to look at the Roman camp. They were caught, and General Scipio had them shown round it, asked them if they had seen everything, and sent them back with an escort.", places: ["Scipio's camp"] },
        { speaker: 'livy', text: 'Hannibal asked to meet the man who had done that. For a moment the two generals only looked at each other, in silent admiration.', to: 'polybius' },
        { speaker: 'polybius', text: 'Nobody told me about any silent admiration. Hannibal offered Sicily, Sardinia and Spain, for good. General Scipio pointed out that Rome had them already.', to: 'livy' },
        { speaker: 'centurion', text: 'General Scipio, the elephants are coming. I have my companies one behind the other, as you ordered, with a clear lane between them from front to back.', to: 'scipio', units: ELEPHANTS },
        { speaker: 'scipio', text: 'Good. An elephant is like anybody else, centurion. Show it a wide road through and a line of spears, and it will take the road. The Velites will see it on its way.', to: 'centurion' },
      ],
    },
    {
      id: 'hannibal_orders',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 1,
      lines: [
        { speaker: 'livy', text: 'Every trumpet and every horn in the Roman army sounds at the same time. The elephants, most of whom were caught this year, have not been in a battle before. They look at their drivers.' },
        { speaker: 'elephant-driver', text: 'General Hannibal, the elephants would like to know if that noise is going to go on.', to: 'hannibal', units: ELEPHANTS },
        { speaker: 'hannibal', text: 'Tell them that it stops when they get there. Send them in, and let the hired men follow.', to: 'elephant-driver' },
      ],
    },
    {
      id: 'lines_relieve',
      trigger: 'turnStart',
      when: (s) => s.active === 'macedon' && s.turn >= 2 && s.units.some((u) => u.side === 'macedon' && u.type === 'legion' && u.hp <= 70),
      lines: [
        { speaker: 'centurion', text: 'General Scipio, some of the front companies are worn. The next line is behind them and has done nothing all morning but give advice. Let the tired ones attack once more, and then have them relieved.', to: 'scipio' },
      ],
    },
    {
      id: 'elephants_turn',
      trigger: 'afterAction',
      when: (s) => ELEPHANTS.some((id) => at(s, id)?.routed) || ELEPHANTS.filter((id) => !at(s, id)).length >= 2,
      lines: [
        { speaker: 'livy', text: 'Some of the elephants have had enough. Each driver has a chisel and a mallet, for the case that the animal turns on its own side. General Hasdrubal, the brother of Hannibal, thought of that.' },
        { speaker: 'polybius', text: 'The drivers have not mentioned it to the elephants.', to: 'livy' },
      ],
    },
    {
      id: 'hired_men',
      trigger: 'afterAction',
      // only when the second line has not been in the fight: then it is true
      when: (s) => HIRED.filter((id) => { const u = at(s, id); return !u || u.routed || u.hp < 50; }).length >= 3 && SECOND.every((id) => (at(s, id)?.hp ?? 0) >= 90) && !!(at(s, 'p_celts1') ?? at(s, 'p_celts2')),
      lines: [
        { speaker: 'celtic-chief', text: 'Libyan! We have been fighting the Romans since the morning. You have been watching us do it. Is there something in the way?', to: 'libyan-captain', units: SECOND },
        { speaker: 'libyan-captain', text: 'Our orders are to hold the second line, and to let nobody through it.', to: 'celtic-chief' },
        { speaker: 'celtic-chief', text: 'Nobody? We are on the same side.', to: 'libyan-captain' },
      ],
    },
    {
      id: 'macedonians',
      trigger: 'turnStart',
      when: (s) => s.active === 'macedon' && s.turn === 4,
      lines: [
        { speaker: 'livy', text: 'In his second line Hannibal also has a legion of Macedonians, sent by King Philip.', to: 'polybius', units: SECOND },
        { speaker: 'polybius', text: 'Four thousand Macedonians crossed the sea to Africa, and nobody who was there noticed them?', to: 'livy' },
        { speaker: 'livy', text: 'They were in the second line.', to: 'polybius' },
      ],
    },
    {
      id: 'veterans',
      trigger: 'afterAction',
      when: (s) => VETERANS.some((id) => { const u = at(s, id); return !!u && u.hp < 100 && !u.routed; }) && !!at(s, 'p_hannibal'),
      lines: [
        { speaker: 'hannibal', text: 'Men, we have been together for seventeen years. You beat the father of this general on the Trebia. You beat them at Lake Trasimene, and at Cannae you beat more of them than are here today. Hold the line.', units: VETERANS },
      ],
    },
    {
      id: 'horsemen_return',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'laelius', text: 'General Scipio, we are back, and we are behind him. We chased them a long way. King Masinissa did not want to stop.', to: 'scipio' },
        { speaker: 'masinissa', text: 'They were on my land, Laelius. All of this is my land, or will be by this evening.', to: 'laelius' },
      ],
    },
    {
      id: 'rome_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.5,
      lines: [
        { speaker: 'centurion', text: 'General Scipio, half the army is down. It has come to the triarii.', to: 'scipio' },
        { speaker: 'scipio', text: 'That is what they are for, centurion. Hold on. We are nearer to Carthage than we have ever been, and there is nowhere to go back to.', to: 'centurion' },
      ],
    },
    {
      id: 'carthage_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5,
      lines: [
        { speaker: 'libyan-captain', text: 'General Hannibal, half of the army is gone, and what is left of the first line is trying to climb over the second.', to: 'hannibal' },
        { speaker: 'hannibal', text: 'Close up round the hill. General Scipio learned this from me, Captain. I would like to know where he stopped paying attention.', to: 'libyan-captain', places: ["Hannibal's camp"] },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'scipio', text: 'Centurion, tell the Fifth and the Sixth that Rome will hear who did this. They have not been allowed home since Cannae.', to: 'centurion' },
      { speaker: 'centurion', text: 'I will, General Scipio. They would like to ask if they may go home now.', to: 'scipio' },
      { speaker: 'polybius', text: 'In the real battle the horsemen of Laelius and King Masinissa came back on the rear of the veterans while the lines were locked together, and that decided it. Hannibal rode to Hadrumetum on the coast with a few men, and told Carthage to make peace. Scipio went home to a triumph.' },
      { speaker: 'livy', text: 'And was called Africanus from then on. I could not find out who began it: the soldiers, his friends, or somebody who wanted something from him.', to: 'polybius' },
    ],
    persia: [
      { speaker: 'hannibal', text: 'Send to General Scipio that my offer was a good one. He can have it again tomorrow. It will be a smaller one.', to: 'libyan-captain' },
      { speaker: 'libyan-captain', text: 'I will, General Hannibal. The hired men are asking about their pay.', to: 'hannibal' },
      { speaker: 'polybius', text: 'In the real battle the horsemen of Laelius and King Masinissa came back on the rear of the veterans while the lines were locked together, and that decided it. Hannibal rode to Hadrumetum on the coast with a few men, and told Carthage to make peace. It was the only great battle he ever lost.' },
      { speaker: 'livy', text: 'One writer says that Hannibal had lost another to Scipio a few days before, with twelve thousand dead.', to: 'polybius' },
      { speaker: 'polybius', text: 'Was he there?', to: 'livy' },
      { speaker: 'livy', text: 'No. He was usually exact about the numbers, though.', to: 'polybius' },
    ],
  },
});
