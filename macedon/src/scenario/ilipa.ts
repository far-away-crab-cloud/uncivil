// Ilipa, in the south of Spain, 206 BC
//
// One tile is roughly 200 yards. The Romans come from the left, the Carthaginians stand on the right with their camp behind them,
// under the hills. Scipio led his own right wing (11.22.10), which is at the bottom of the map; Marcius and Silanus the left, at the top.
//
// The order of battle is Polybius's (11.20 to 11.24). For days both armies had lined up late in the morning, the Romans in Scipio's
// middle opposite the Libyans in Hasdrubal's, with Spanish allies on both wings of both, and gone home again. Then Scipio had his men eat
// before daylight, came out at sunrise, and had changed them round: the Spaniards in the middle, the Romans on the wings. The
// Carthaginians ran out without breakfast, in the order they were used to. Scipio's Spaniards came on slowly, and stopped short of the
// Libyans. The two Roman wings struck the Spaniards on Hasdrubal's wings, with light troops and horse round the outside. The elephants
// on the wings were frightened by missiles and trampled whoever was near. The Libyans could neither help their wings, for fear of the
// Spaniards in front of them, nor get at anybody.
//
// What is not agreed, or not known:
//   - Where. Polybius says Ilipa, Livy says Silpia (28.12). The usual place is Alcalá del Río, a little upstream of Seville.
//   - How many. Polybius gives Hasdrubal 70,000 foot, 4,000 horse and 32 elephants (11.20.2), and Scipio 45,000 foot and 3,000 horse
//     (11.20.8). Livy gives Hasdrubal 50,000 foot and 4,500 horse, says that others have 70,000, and gives Scipio 55,000 in all.
//   - When. Neither gives the day; the spring of 206 is the usual guess, and May is this game's. Both have the attack prepared
//     before daylight; Livy has the fighting proper begin at the seventh hour, after midday (28.15).
//   - Exactly what the Roman wings did to get from column into line. Scholars have argued about 11.23 for a very long time. The game leaves it out.
//   - The losses. Neither writer has any figure for the battle.
//   - Who was on the Carthaginian wings. Polybius has the Spanish allies there; Livy adds the Balearic slingers (28.15). Where Mago
//     and Masinissa were on the day is not told: they led the horse against Scipio's camp some days before (11.21, 28.13), and lead it here.
//
// The Carthaginian foot starts at 90 of 100: they had run out without breakfast, and both writers say that it told on them.
//
// What is invented: that Hasdrubal's camp is what the battle is fought for, and the ten turns. Both writers say that the Romans were
// about to take the camp when a storm broke and saved it (11.24.7 to 11.24.9, 28.15). The storm is the last turn.
//
// Dialog is dramatized. Polybius and Livy were not there: Polybius was born about six years after the battle, had talked with Laelius
// (10.3), and was proud of asking those who had been there; Livy wrote almost two hundred years after it, with Polybius's book in front of him.
// What they say happened is what each of them wrote. That they say it to each other is made up.
//
// Sources: Polybius, Histories 11.20 to 11.24; Livy 28.12 to 28.16, both read in full in translation.
//
// Map legend:  .=plain  f=woods  h=the hills  t=a camp  *=Hasdrubal's tent

import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Side } from '@core/engine/types';
import { ZAMA } from './zama';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const guard = (x: number, y: number, radius = 1, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });

const LIBYANS = ['p_libyans1', 'p_libyans2', 'p_libyans3', 'p_libyans4'];
const ELEPHANTS = ['p_elephants1', 'p_elephants2'];
const SPANIARDS = ['m_spaniards1', 'm_spaniards2', 'm_spaniards3'];
const WINGS = ['p_spanish1', 'p_spanish2', 'p_levy1', 'p_spanish3', 'p_spanish4', 'p_levy2'];
/** Polybius 11.22 and 11.24, Livy 28.15: they had run out without eating, and it told on them by the middle of the day. */
const HUNGRY = { hp: 90, under: 'no breakfast' };
/** The turns on which the computer lets the Libyans, and Scipio's Spaniards, leave their places. */
const LIBYANS_MOVE = 6;
const SPANIARDS_MOVE = 6;

export const ILIPA = dressed({
  id: 'ilipa-206bc',
  title: 'Ilipa',
  date: 'May, 206 BC',
  blurb:
    'The last army of Carthage in Spain is larger than the Roman one, and its best men are the Libyans in the middle. Every day for a week the two armies have lined up in the same order, looked at each other and gone home. ' +
    'This morning General Scipio has had his men up before the sun, given them breakfast, and put his own best men somewhere else.',
  sides: ZAMA.sides,
  terrainNames: { town: 'a camp', woods: 'olive trees', hill: 'the hills', objective: 'objective' },
  width: 22,
  height: 13,
  map: [
    '..ff..............hhhh',
    '....................hh',
    '......................',
    '......................',
    'h.....................',
    'hh.................t.h',
    't..................t*h',
    'hh.................t.h',
    'h.....................',
    '......................',
    '......................',
    '....................hh',
    '...ff.............hhhh',
  ],
  labels: [
    { text: 'The plain of Ilipa', aka: ['the plain'], x: 10, y: 0.4, area: [[6, 0, 14, 12, '.']] },
    { text: "Hasdrubal's camp", aka: ['the camp under the hills'], x: 19.4, y: 8.4, area: [[19, 5, 21, 7]] },
    { text: 'The Roman camp', aka: ["Scipio's camp"], x: 1.4, y: 8.4, area: [[0, 4, 1, 8]] },
  ],
  firstSide: 'macedon',
  chief: { macedon: 'scipio', persia: 'hasdrubal-gesco' },
  turnLimit: 10,
  // from sunrise to the storm, which came in the afternoon
  clock: { from: 6, each: 1 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [{ id: 'camp', name: "Hasdrubal's camp", x: 20, y: 6, owner: 'persia', capturedBy: 'macedon' }],
  nightfall: 'The sky has gone black, and the rain comes down so hard that nobody can see the camp from its own ditch. The Romans wade home. Hasdrubal still has his camp, and has never been so fond of bad weather.',

  units: [
    // ---- the left wing, under Marcius and Silanus (11.23.1) ----
    { id: 'm_horse1', side: 'macedon', type: 'lancer', name: 'Horse of the Left', leader: 'Officers of Silanus', x: 6, y: 1 },
    { id: 'm_velites1', side: 'macedon', type: 'javelin', name: 'Velites, Left Wing', leader: 'Officers of Silanus', x: 7, y: 2 },
    { id: 'm_hastati1', side: 'macedon', type: 'legion', name: 'Hastati, Left Wing', leader: 'Marcius', x: 6, y: 3 },
    { id: 'm_allies1', side: 'macedon', type: 'legion', name: 'Allies, Left Wing', leader: 'Officers of the allies', x: 6, y: 2 },
    { id: 'm_principes1', side: 'macedon', type: 'legion', name: 'Principes, Left Wing', leader: 'Silanus', x: 5, y: 3 },
    { id: 'm_triarii1', side: 'macedon', type: 'triarii', name: 'Triarii, Left Wing', leader: 'Officers of Silanus', x: 5, y: 2 },
    // ---- the middle: the Spaniards, whom Scipio did not quite trust, and who were there to be looked at (11.20.6, 11.22.3) ----
    { id: 'm_spaniards1', side: 'macedon', type: 'warband', name: 'Spaniards of Culchas, First', leader: 'Spanish chief', x: 6, y: 5, order: guard(8, 5, 1, SPANIARDS_MOVE) },
    { id: 'm_spaniards2', side: 'macedon', type: 'warband', name: 'Spaniards of Culchas, Second', leader: 'Spanish chief', x: 6, y: 6, order: guard(8, 6, 1, SPANIARDS_MOVE) },
    { id: 'm_spaniards3', side: 'macedon', type: 'warband', name: 'Spaniards of Culchas, Third', leader: 'Spanish chief', x: 6, y: 7, order: guard(8, 7, 1, SPANIARDS_MOVE) },
    // ---- the right wing, under Scipio himself (11.22.10) ----
    { id: 'm_hastati2', side: 'macedon', type: 'legion', name: 'Hastati, Right Wing', leader: 'Officers of General Scipio', x: 6, y: 9 },
    { id: 'm_allies2', side: 'macedon', type: 'legion', name: 'Allies, Right Wing', leader: 'Officers of the allies', x: 6, y: 10 },
    { id: 'm_principes2', side: 'macedon', type: 'legion', name: 'Principes, Right Wing', leader: 'Officers of General Scipio', x: 5, y: 9 },
    { id: 'm_triarii2', side: 'macedon', type: 'triarii', name: 'Triarii, Right Wing', leader: 'Officers of General Scipio', x: 5, y: 10 },
    { id: 'm_scipio', side: 'macedon', type: 'hero', name: "Scipio's Escort", leader: 'Scipio', x: 5, y: 8 },
    { id: 'm_velites2', side: 'macedon', type: 'javelin', name: 'Velites, Right Wing', leader: 'Officers of General Scipio', x: 7, y: 10 },
    { id: 'm_horse2', side: 'macedon', type: 'lancer', name: 'Horse of the Right', leader: 'Officers of General Scipio', x: 6, y: 11 },

    // ---- the right wing of Carthage, at the top: Spanish allies, slingers, elephants in front, horse outside (11.20.8, 11.22.2) ----
    { id: 'p_mago', side: 'persia', type: 'lancer', name: "Mago's Horse", leader: 'Mago', x: 14, y: 1 },
    { id: 'p_elephants1', side: 'persia', type: 'elephant', name: 'Elephants, Right', leader: 'Driver of the elephants', x: 13, y: 2 },
    { id: 'p_slingers1', side: 'persia', type: 'slinger', name: 'Balearic Slingers, Right', leader: 'Officers of the hired men', x: 15, y: 1, ...HUNGRY },
    { id: 'p_spanish1', side: 'persia', type: 'warband', name: 'Turdetani, First', leader: 'Officers of Attenes', x: 14, y: 2, ...HUNGRY },
    { id: 'p_spanish2', side: 'persia', type: 'warband', name: 'Turdetani, Second', leader: 'Officers of Attenes', x: 14, y: 3, ...HUNGRY },
    { id: 'p_levy1', side: 'persia', type: 'levy', name: 'New Spanish Levies, Right', leader: 'Officers of General Hasdrubal', x: 15, y: 2, ...HUNGRY },
    // ---- the Libyans, the best he had, in the middle where they always stood ----
    { id: 'p_libyans1', side: 'persia', type: 'hoplite', name: 'Libyans, First', leader: 'Libyan captain', x: 14, y: 4, ...HUNGRY, order: guard(14, 4, 1, LIBYANS_MOVE) },
    { id: 'p_libyans2', side: 'persia', type: 'hoplite', name: 'Libyans, Second', leader: 'Libyan captain', x: 14, y: 5, ...HUNGRY, order: guard(14, 5, 1, LIBYANS_MOVE) },
    { id: 'p_libyans3', side: 'persia', type: 'hoplite', name: 'Libyans, Third', leader: 'Libyan captain', x: 14, y: 7, ...HUNGRY, order: guard(14, 7, 1, LIBYANS_MOVE) },
    { id: 'p_libyans4', side: 'persia', type: 'hoplite', name: 'Libyans, Fourth', leader: 'Libyan captain', x: 14, y: 8, ...HUNGRY, order: guard(14, 8, 1, LIBYANS_MOVE) },
    { id: 'p_hasdrubal', side: 'persia', type: 'hero', name: "Hasdrubal's Escort", leader: 'Hasdrubal son of Gesco', x: 17, y: 6 },
    // ---- the left wing, at the bottom ----
    { id: 'p_spanish3', side: 'persia', type: 'warband', name: 'Spanish Allies, First', leader: 'Officers of General Hasdrubal', x: 14, y: 9, ...HUNGRY },
    { id: 'p_spanish4', side: 'persia', type: 'warband', name: 'Spanish Allies, Second', leader: 'Officers of General Hasdrubal', x: 14, y: 10, ...HUNGRY },
    { id: 'p_levy2', side: 'persia', type: 'levy', name: 'New Spanish Levies, Left', leader: 'Officers of General Hasdrubal', x: 15, y: 10, ...HUNGRY },
    { id: 'p_elephants2', side: 'persia', type: 'elephant', name: 'Elephants, Left', leader: 'Driver of the elephants', x: 13, y: 10 },
    { id: 'p_slingers2', side: 'persia', type: 'slinger', name: 'Balearic Slingers, Left', leader: 'Officers of the hired men', x: 15, y: 9, ...HUNGRY },
    { id: 'p_masinissa', side: 'persia', type: 'lighthorse', name: "Masinissa's Numidians", leader: 'Masinissa', x: 14, y: 11 },
    { id: 'p_numidians', side: 'persia', type: 'lighthorse', name: "Masinissa's Numidians, Second", leader: 'Officers of Masinissa', x: 15, y: 11 },
  ],
  reinforcements: [],

  characters: [
    { id: 'scipio', name: 'Scipio', title: 'Commander of the Roman army in Spain', side: 'macedon', face: 'scipio', units: ['m_scipio'], inPerson: true, bonus: { kind: 'attack', name: 'Has had breakfast' } },
    { id: 'marcius', name: 'Marcius', title: 'With the left wing', side: 'macedon', face: 'marcius', units: ['m_hastati1', 'm_allies1'], bonus: { kind: 'attack', name: 'Saved this army once already' } },
    { id: 'silanus', name: 'Silanus', title: 'With the left wing', side: 'macedon', face: 'silanus', units: ['m_principes1', 'm_triarii1'] },
    { id: 'spanish-chief', name: 'Spanish chief', title: 'Of the men of Culchas', side: 'macedon', face: 'spanish-chief', units: SPANIARDS },
    { id: 'hasdrubal-gesco', name: 'Hasdrubal son of Gesco', title: 'Commander of the army of Carthage in Spain', side: 'persia', face: 'hasdrubal-gesco', units: ['p_hasdrubal'], inPerson: true },
    { id: 'mago', name: 'Mago', title: "Hannibal's youngest brother", side: 'persia', face: 'mago', units: ['p_mago'] },
    { id: 'masinissa', name: 'Masinissa', title: 'A prince of the Numidians, fighting for Carthage', side: 'persia', face: 'masinissa', units: ['p_masinissa', 'p_numidians'], bonus: { kind: 'attack', name: 'Will remember this' } },
    { id: 'libyan-captain', name: 'Libyan captain', title: 'In the middle', side: 'persia', face: 'libyan-captain', units: LIBYANS, bonus: { kind: 'defend', name: 'The best men Hasdrubal has' } },
    { id: 'elephant-driver', name: 'Driver of the elephants', title: '', side: 'persia', face: 'elephant-driver', units: ELEPHANTS },
    { id: 'polybius', name: 'Polybius', title: 'Historian, of Megalopolis', side: 'neutral', face: 'polybius' },
    { id: 'livy', name: 'Livy', title: 'Historian, of Padua', side: 'neutral', face: 'livy' },
    { id: 'narrator', name: '206 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Publius Cornelius Scipio, not yet thirty, and in command of the Roman army in Spain. Your army is on the left of the map. The army of Hasdrubal son of Gesco is on the right, in front of its camp.',
      'He has more men than you, but you have come out at sunrise and his foot soldiers have not eaten: they start at 90 health. His best are the Libyans, four units of hoplites in the middle of his line. His wings are Spanish allies, new levies and slingers, with elephants in front of them.',
      'You have changed your army round since yesterday. Your Romans are on the two wings, opposite his weakest men, and your Spanish allies are in the middle, opposite his best. The Spaniards are there to keep the Libyans where they are. Let them come near enough to be a threat, and no nearer.',
      'Beat the two ends of his line, and then come at the camp from both sides. Your legionaries and Velites hurt an elephant more than they hurt other units, and one that is hit hard may rout and run through its own side.',
      'When a unit in front is worn, let it attack, and then use Relieve with a fresher legionary or Triarii unit next to it.',
      "VICTORY: If your infantry captures Hasdrubal's camp (it takes two or more turns), then you have won. You also win if you reduce the Carthaginian army below 20% of its strength.",
      'DEFEAT: If your army falls below 20% of its strength, or if Hasdrubal still holds his camp when the storm breaks at the end of turn 10, then you will lose.',
    ],
    persia: [
      'You are Hasdrubal son of Gesco, and this is the last army that Carthage has in Spain. Your army is on the right of the map, in front of its camp under the hills. General Scipio\'s is on the left.',
      'He has come out at sunrise, and your foot soldiers have had to line up without breakfast: they start at 90 health. His army has also changed places: his Romans are now on his two wings, opposite your Spanish allies and new levies. In his middle are three units of Spaniards.',
      'Your Libyans, the best you have, are in the middle and have nobody worth fighting in front of them. Decide what to do with them early: send them forward through his Spaniards, or turn some of them to help a wing.',
      'Your elephants stand in front of the wings. An elephant that is hit hard may rout, and a routed elephant runs through the units of its own side beside it. Your slingers reach 3 tiles, over the heads of the men in front of them.',
      "Mago's horse is at the top of the map and Masinissa's Numidians are at the bottom. They are quicker than anything the Romans have.",
      'VICTORY: If you still hold your camp when the storm breaks at the end of turn 10, or if you reduce the Roman army below 20% of its strength, then you have won.',
      'DEFEAT: If Roman infantry captures your camp, then you will lose. You also lose if your army falls below 20% of its strength.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'polybius', text: 'Ilipa, in the south of Spain. I am Polybius of Megalopolis, and I shall tell you what happened. I have spoken with a friend of General Scipio\'s who was there.' },
        { speaker: 'livy', text: 'I am Titus Livius of Padua, and I shall tell you what it was like. The place was called Silpia.', to: 'polybius' },
        { speaker: 'polybius', text: 'It was called Ilipa. Hasdrubal son of Gesco had seventy thousand men on foot.', to: 'livy', places: ["Hasdrubal's camp"] },
        { speaker: 'livy', text: 'Fifty thousand. Some writers do say seventy, but one has to be kind to them.', to: 'polybius' },
        { speaker: 'marcius', text: 'General Scipio, the men have eaten, the horses have eaten, and the sun is not up. The Romans are on the wings and the Spaniards are in the middle, as you ordered. It is the wrong way round.', to: 'scipio' },
        { speaker: 'scipio', text: 'It is, Marcius. For a week we have shown Hasdrubal the same army every day at the same time. He has learned it by heart. Take the left wing with Silanus. I have the right.', to: 'marcius', places: ['The plain of Ilipa'] },
      ],
    },
    {
      id: 'hasdrubal_wakes',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 1,
      lines: [
        { speaker: 'mago', text: 'General Hasdrubal, the Romans are outside. All of them.', to: 'hasdrubal-gesco' },
        { speaker: 'hasdrubal-gesco', text: 'At this hour? They never come out before the middle of the morning. Form up as we always do, with the Libyans in the middle. The men can eat when we get back.', to: 'mago', units: LIBYANS },
        { speaker: 'livy', text: 'He came running out of his tent. I like a general to come running out of his tent.', to: 'polybius' },
        { speaker: 'polybius', text: 'I have that his men went out without breakfast. It is the more useful fact.', to: 'livy' },
      ],
    },
    {
      id: 'libyans_wait',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn >= 3 && LIBYANS.every((id) => (at(s, id)?.hp ?? 0) >= 90) && SPANIARDS.some((id) => !!at(s, id)) && WINGS.some((id) => (at(s, id)?.hp ?? 0) < 80),
      lines: [
        { speaker: 'libyan-captain', text: 'General Hasdrubal, there is fighting to the right of us and fighting to the left of us. In front of us there are some Spaniards who do not come any closer. If we go to help, they will be behind us.', to: 'hasdrubal-gesco', units: SPANIARDS },
        { speaker: 'spanish-chief', text: 'Good morning! Do not get up on our account.', to: 'libyan-captain' },
      ],
    },
    {
      id: 'elephants_turn',
      trigger: 'afterAction',
      when: (s) => ELEPHANTS.some((id) => { const u = at(s, id); return !u || u.routed || u.hp < 50; }),
      lines: [
        { speaker: 'elephant-driver', text: 'General Hasdrubal, the elephants have been hit with a great many javelins, and would like to leave.', to: 'hasdrubal-gesco' },
        { speaker: 'polybius', text: 'They did as much harm to their friends as to their enemies. In fairness to elephants, nobody had told them which was which.' },
      ],
    },
    {
      id: 'midday',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 6,
      lines: [
        { speaker: 'livy', text: 'It is the middle of the day. In my book the real fighting has only just begun.', to: 'polybius' },
        { speaker: 'polybius', text: 'In mine it is nearly over. The men of Carthage are leaning on their shields. They have had nothing to eat and nothing to drink, and it is hot.', to: 'livy' },
        { speaker: 'livy', text: 'I have that too. I took it from you.', to: 'polybius' },
      ],
    },
    {
      id: 'camp_in_reach',
      trigger: 'turnStart',
      when: (s) => s.active === 'macedon' && s.turn >= 7 && s.turn <= 9,
      lines: [
        { speaker: 'silanus', text: 'General Scipio, there are clouds coming up behind the hills, and they are black. If we want that camp we had better have it soon.', to: 'scipio', places: ["Hasdrubal's camp"] },
      ],
    },
    {
      id: 'rome_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.5,
      lines: [
        { speaker: 'silanus', text: 'General Scipio, half the army is down.', to: 'scipio' },
        { speaker: 'livy', text: 'This is not how it went.', to: 'polybius' },
        { speaker: 'polybius', text: 'No. Somebody has not read either of us.', to: 'livy' },
      ],
    },
    {
      id: 'carthage_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5,
      lines: [
        { speaker: 'hasdrubal-gesco', text: 'Back to the hill, all of you! The camp is behind us, and it is as good as a town!', places: ["Hasdrubal's camp"] },
        { speaker: 'masinissa', text: 'Officer, what sort of man is General Scipio to talk to? I ask because I like to know these things.', units: ['p_masinissa'] },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'scipio', text: 'It is going to rain, Marcius. See that the men are under cover, and that the Spaniards know they have won a battle by standing still.', to: 'marcius' },
      { speaker: 'polybius', text: 'In the real battle the wings of Hasdrubal gave way in the heat of the day, and the Romans were at his camp when a great storm broke over them and drove them back to their own.' },
      { speaker: 'livy', text: 'His allies left him in the night, and he marched for the sea with the Romans behind him. He got away by ship. Prince Masinissa had a private talk with Silanus, and went home to Africa to think. Carthage had lost Spain.' },
      { speaker: 'polybius', text: 'I do not have the talk with Silanus.', to: 'livy' },
      { speaker: 'livy', text: 'No. It was private.', to: 'polybius' },
    ],
    persia: [
      { speaker: 'hasdrubal-gesco', text: 'We have our camp, we have our army, and it is raining on the Romans. Mago, tell the men that they may have breakfast.', to: 'mago' },
      { speaker: 'polybius', text: 'In the real battle the wings of Hasdrubal gave way in the heat of the day, and the Romans were at his camp when a great storm broke over them and drove them back to their own.' },
      { speaker: 'livy', text: 'His allies left him in the night, and he marched for the sea with the Romans behind him. He got away by ship. Prince Masinissa had a private talk with Silanus, and went home to Africa to think. Carthage had lost Spain.' },
      { speaker: 'polybius', text: 'I do not have the talk with Silanus.', to: 'livy' },
      { speaker: 'livy', text: 'No. It was private.', to: 'polybius' },
    ],
  },
});
