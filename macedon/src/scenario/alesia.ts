// Alesia, in the country of the Mandubii in eastern Gaul: the last day of the siege, in the early autumn of 52 BC
//
// One tile is very roughly 250 yards, and the top of the map is north. This is the western half of the siege. The town is on its long hill at the right, and goes on beyond the
// edge. Around the foot of the hill run Caesar's works, twice: a line that faces in, at the town, and outside it a line that faces out, at whoever comes to help. The Romans live in the
// strip between them. On the left is the plain, three miles long, where the relief army stands. In the top left is the hill that was too big to be taken into the works,
// and under it, on ground that slopes the wrong way, the camp of two legions.
//
// It is all from Caesar's own book (Gallic War 7.68 to 7.90). After Gergovia, Vercingetorix lost a fight of cavalry on the march and went into Alesia with 80,000 men. Caesar dug a line of
// eleven miles around him, with 23 forts. Vercingetorix sent his horsemen out through the last gap to call up all of Gaul. When Caesar heard of it, he dug a second line of fourteen miles, facing
// the other way, and sat down between the two. The works were: a trench 20 feet wide; 400 paces behind it two ditches of 15 feet, the inner one filled from the river; a rampart and
// palisade of 12 feet, with a tower every 80 feet; and in front of all that, five rows of sharpened branches, eight rows of hidden pits with a stake in each, which the soldiers called
// lilies, and iron hooks on logs. In the town the food ran out. The people who lived there, the Mandubii, were sent out with their wives and children, and Caesar's guards did not let them through.
// Caesar says no more of them; Cassius Dio says that they died between the lines.
//
// The relief army came, and lost a battle of horsemen in the plain, which the Germans decided for Caesar. A day later it attacked the works in the plain at midnight, and ran into the stakes; Mark Antony
// and Gaius Trebonius held there. Then it asked people who knew the country. Vercassivellaunus, a cousin of Vercingetorix, left in the evening with 60,000 picked men, was behind the northern
// hill before dawn, let them rest, and at noon came down on the camp of Gaius Antistius Reginus and Gaius Caninius Rebilus, who had two legions. At the same hour the rest came out in the
// plain, and Vercingetorix came out of the town. Caesar sent Labienus with six cohorts to the camp, and young Brutus and then Gaius Fabius to the inner line, and went himself; took four
// cohorts out of the nearest fort, and sent horsemen around the outside of the works. Labienus had scraped together 40 cohorts. They knew Caesar by the color of his cloak. The Romans threw their
// javelins and drew their swords, the horsemen were suddenly behind the Gauls, and it was over. Sedulius of the Lemovices was killed, Vercassivellaunus was taken alive, and 74 standards were brought in. In the
// night the relief army went home. The next day Vercingetorix gave himself up.
//
// The game begins at noon, just before Vercassivellaunus comes over the hill.
//
// What is not agreed, or not known:
//   - Where it was. Nearly everybody now says Alise-Sainte-Reine in Burgundy, under Mont Auxois, where the ditches have been dug up. A few look for it in the Jura.
//   - The numbers. Caesar counts a relief army of 250,000 on foot and 8,000 on horseback, which is not believed; 50,000 to 100,000 is a modern guess. The game has some 90,000 of them, and 50,000 of
//     the 80,000 in the town. He does not count his own; he had ten or eleven legions.
//   - The works. What has been dug up is less even than what he describes: the ditches are narrower, the towers stand closer together in some places and farther apart in others, and not every trap was everywhere.
//   - Which legions stood where. He names officers, not numbers, and so does the game.
//   - Why the great army in the plain hardly fought on the last day. He only says that it showed itself in front of its camp. In the game it waits for two turns and then comes.
//   - The month. September is the usual guess.
//   - How Vercingetorix gave himself up. In Caesar he is handed over. In Cassius Dio he comes unannounced, very tall and in armor, and kneels without a word. In Plutarch he rides around Caesar's chair first.
//
// What is invented: the gate in the plain, and the exact place of every unit; which peoples stood where; that anybody noticed fewer fires in the camp in the plain; and all of what is said. The
// ditch at the town had really been filled in with earth and branches, on the day the relief army came (7.79). Vercingetorix did turn from the works in the plain to the steep places (7.86). The cloak, the horsemen
// and the last-minute cohorts are Caesar's.
//
// Sources: Caesar, Gallic War 7.63 to 7.90, in the Loeb translation of H. J. Edwards; Cassius Dio 40.39 to 40.41, in the Loeb translation of Earnest Cary; and the articles of the English and French Wikipedia,
// for the place, what has been dug up, and the numbers. Plutarch's story (Caesar 27) is told after others: his text was not at hand.
//
// Map legend:  .=the plain, and the ground between the lines  h=steep ground  f=woods  W=a rampart with towers  d=a ditch  k=hidden stakes  M=the wall of the town  t=houses  o=the huts in the middle of the camp, which are the objective there  ==a road, and the
// place where the ditch is filled in. The gate in the plain is the W that the road runs up to

import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Side } from '@core/engine/types';
import { GERGOVIA } from './gergovia';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const stay = (radius: number): AIOrder => ({ kind: 'hold', radius });
/** In reserve between the lines, and off to one of the two places when somebody is at it. */
const spare = (place: 'camp' | 'gate', alarm: number): AIOrder => ({ kind: 'hold', radius: 2, reserveFor: place, alarm });
const own = 'Officers of Caesar';
const theirs = 'Officers of Vercingetorix';
const relief = 'Officers of Commius';
const picked = 'Officers of Vercassivellaunus';

/** The turn on which Vercassivellaunus comes over the hill, the last one on which the army in the plain only stands there, and the turn on which Caesar's horsemen are behind them. */
export const OVER_THE_HILL = 2;
export const SHOW = 2;
export const HORSEMEN = 5;
const LOOKS_ON: AIOrder = { kind: 'hold', radius: 2, untilTurn: SHOW, fixed: true };

export const ALESIA = dressed({
  id: 'alesia-52bc',
  title: 'Alesia',
  date: 'September, 52 BC',
  blurb:
    'Caesar has shut Vercingetorix in a town on a hill, with eleven miles of ditches. Then all of Gaul came to get him out, and Caesar dug fourteen miles more, facing the other way. ' +
    'He is now besieging and besieged, and has never had so little room.',
  sides: GERGOVIA.sides,
  terrainNames: { hill: 'the steep slope', woods: 'the woods', fort: 'the rampart', ditch: 'the ditch', spikes: 'the hidden stakes', wall: 'the wall of the town', town: 'the houses', house: 'the huts of the camp', road: 'the road', objective: 'objective' },
  siegeWorks: { wet: [10, 0, 21, 14] },
  width: 22,
  height: 15,
  map: [
    'hhhhhhhhhhhhhff.......',
    'hhhhhhhWWWWWWWWWWWWWWW',
    'fhhhhhW..t............',
    '.fhhhhW.o.============',
    '..hhhWW..WWWWWWWWWWWWW',
    '..kkdW=..Wdddddddddddd',
    '..kkdW=..Wdk...hhhhhhh',
    '..kkdW=..Wdk.hhhMMMMMM',
    '=====W=..W==.hhh=t.tt.',
    '..kkdW=..Wdk.hhhMMMMMM',
    '..kkdW=..Wdk...hhhhhhh',
    '..kkdW=..Wdddddddddddd',
    '..kkdW=..WWWWWWWWWWWWW',
    '..kkdW.===============',
    '..kkdWWWWWWWWWWWWWWWWW',
  ],
  labels: [
    { text: 'Alesia', aka: ['the town'], x: 19, y: 8.9, area: [[13, 6, 21, 10, 'hMt=.']] },
    { text: 'The northern hill', aka: ['the hill in the north'], x: 2.6, y: 0.4, area: [[0, 0, 6, 4, 'h']] },
    { text: 'The camp under the hill', aka: ['the camp of the two legions'], x: 8.6, y: 3.9, area: [[6, 1, 9, 4, '.toW']] },
    { text: 'The outer line', x: 17, y: 0.6, area: [[5, 1, 21, 14, 'W']] },
    { text: 'The inner line', x: 17, y: 11.6, area: [[9, 4, 21, 12, 'W']] },
    { text: 'The gate in the plain', aka: ['the gate'], x: 4.5, y: 8.9, area: [[5, 8, 5, 8]] },
    { text: 'The lilies', aka: ['the hidden stakes'], x: 2.6, y: 13.9, area: [[2, 5, 3, 14, 'k']] },
  ],
  firstSide: 'persia',
  quality: {
    // his best, and the camp got what was left over
    m_tenth1: 2, m_tenth2: 2, m_labienus: 1, m_antony1: 1, m_treb1: 1,
    // chosen from the peoples who were thought the bravest (7.83)
    p_pick1: 1, p_pick2: 1, p_lemovices: 1,
    // raised in a month, from everybody who could carry a spear (7.75)
    p_santones: -1, p_bituriges: -1, p_armorica: -1,
  },
  chief: { macedon: 'caesar', persia: 'vercingetorix' },
  turnLimit: 11,
  // from noon until nearly sunset (7.83, 7.88)
  clock: { from: 12, each: 0.5 },
  turnLimitWinner: 'macedon',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [
    { id: 'camp', name: 'The Camp under the Hill', x: 8, y: 3, owner: 'macedon', capturedBy: 'persia' },
    { id: 'gate', name: 'The Gate in the Plain', x: 5, y: 8, owner: 'macedon', capturedBy: 'persia', whole: 300 },
  ],
  nightfall: 'It is getting dark, and both of the lines are still in one piece. In the plain the first of the relief army are packing. In Alesia nobody has eaten today.',

  units: [
    // ---- in the camp under the hill: two legions, under Reginus and Rebilus (7.83) ----
    { id: 'm_reginus1', side: 'macedon', type: 'cohort', name: 'Legion of Reginus, Left', leader: 'Antistius Reginus', x: 6, y: 3, order: stay(1) },
    { id: 'm_reginus2', side: 'macedon', type: 'cohort', name: 'Legion of Reginus, Right', leader: 'Antistius Reginus', x: 6, y: 2, order: stay(1) },
    { id: 'm_rebilus1', side: 'macedon', type: 'cohort', name: 'Legion of Rebilus, Left', leader: 'Caninius Rebilus', x: 7, y: 1, order: stay(1) },
    { id: 'm_rebilus2', side: 'macedon', type: 'cohort', name: 'Legion of Rebilus, Right', leader: 'Caninius Rebilus', x: 8, y: 1, order: stay(1) },
    // ---- those whom Caesar sent out: Labienus to the camp, with what he found in the forts on the way, and Brutus and then Fabius to the inner line (7.86, 7.87) ----
    { id: 'm_labienus', side: 'macedon', type: 'cohort', name: 'Six Cohorts of Labienus', leader: 'Labienus', x: 7, y: 3, order: spare('camp', 4) },
    { id: 'm_forty', side: 'macedon', type: 'cohort', name: 'Cohorts out of the Nearest Forts', leader: 'Labienus', x: 8, y: 3, order: stay(1) },
    { id: 'm_brutus', side: 'macedon', type: 'cohort', name: 'Cohorts of Young Brutus', leader: 'Decimus Brutus', x: 9, y: 7, order: stay(1) },
    { id: 'm_fabius', side: 'macedon', type: 'cohort', name: 'Cohorts of Fabius', leader: 'Gaius Fabius', x: 11, y: 3, order: spare('camp', 3) },
    // ---- in the forts of the inner line ----
    { id: 'm_fort1', side: 'macedon', type: 'cohort', name: 'Men of the Northern Forts', leader: own, x: 13, y: 4, order: stay(2) },
    { id: 'm_fort2', side: 'macedon', type: 'cohort', name: 'Men of the Southern Forts', leader: own, x: 12, y: 12, order: stay(2) },
    { id: 'm_tenth1', side: 'macedon', type: 'cohort', name: 'Tenth Legion, Left', leader: 'Caesar', x: 9, y: 8, order: stay(1) },
    { id: 'm_tenth2', side: 'macedon', type: 'cohort', name: 'Tenth Legion, Right', leader: 'Caesar', x: 9, y: 9, order: stay(1) },
    // ---- in the plain, where they had been two nights before (7.81) ----
    { id: 'm_antony1', side: 'macedon', type: 'cohort', name: 'Legion of Antony, Left', leader: 'Mark Antony', x: 5, y: 9, order: stay(1) },
    { id: 'm_antony2', side: 'macedon', type: 'cohort', name: 'Legion of Antony, Right', leader: 'Mark Antony', x: 5, y: 8, order: stay(1) },
    { id: 'm_treb1', side: 'macedon', type: 'cohort', name: 'Legion of Trebonius, Left', leader: 'Trebonius', x: 5, y: 11, order: stay(1) },
    { id: 'm_treb2', side: 'macedon', type: 'cohort', name: 'Legion of Trebonius, Right', leader: 'Trebonius', x: 5, y: 7, order: stay(1) },
    { id: 'm_caesar', side: 'macedon', type: 'guard', name: "Caesar's Guard", leader: 'Caesar', x: 7, y: 8, order: spare('gate', 2) },
    { id: 'm_archers', side: 'macedon', type: 'archer', name: 'Cretan Archers', leader: own, x: 6, y: 6, order: stay(2) },
    { id: 'm_slingers', side: 'macedon', type: 'slinger', name: 'Slingers of the Towers', leader: own, x: 6, y: 10, order: stay(2) },

    // ---- in the town, out of food, and coming out with ladders and hooks (7.84) ----
    { id: 'g_vercingetorix', side: 'persia', type: 'hero', name: "Vercingetorix's Escort", leader: 'Vercingetorix', x: 14, y: 8 },
    { id: 'g_arverni1', side: 'persia', type: 'warband', name: 'Arverni, First', leader: 'Vercingetorix', x: 12, y: 8 },
    { id: 'g_arverni2', side: 'persia', type: 'warband', name: 'Arverni, Second', leader: 'Vercingetorix', x: 12, y: 7 },
    { id: 'g_arverni3', side: 'persia', type: 'warband', name: 'Arverni, Third', leader: 'Vercingetorix', x: 12, y: 9 },
    { id: 'g_arverni4', side: 'persia', type: 'warband', name: 'Arverni, Fourth', leader: 'Vercingetorix', x: 13, y: 6 },
    { id: 'g_cadurci', side: 'persia', type: 'warband', name: 'Cadurci', leader: theirs, x: 12, y: 6 },
    { id: 'g_parisii', side: 'persia', type: 'warband', name: 'Parisii', leader: theirs, x: 14, y: 6 },
    { id: 'g_senones', side: 'persia', type: 'warband', name: 'Senones', leader: theirs, x: 13, y: 9 },
    { id: 'g_aulerci', side: 'persia', type: 'warband', name: 'Aulerci', leader: theirs, x: 13, y: 10 },
    { id: 'g_archers', side: 'persia', type: 'archer', name: 'Archers of Alesia', leader: theirs, x: 13, y: 8 },
    { id: 'g_javelins', side: 'persia', type: 'javelin', name: 'Young Men of the Arverni', leader: theirs, x: 13, y: 7 },

    // ---- the relief army, in front of its camp in the plain (7.75, 7.76, 7.83) ----
    { id: 'p_commius', side: 'persia', type: 'hero', name: "Commius's Escort", leader: 'Commius', x: 0, y: 8, order: LOOKS_ON },
    { id: 'p_atrebates', side: 'persia', type: 'warband', name: 'Atrebates', leader: 'Commius', x: 1, y: 7, order: LOOKS_ON },
    { id: 'p_aedui1', side: 'persia', type: 'warband', name: 'Aedui, First', leader: 'Viridomarus', x: 1, y: 9, order: LOOKS_ON },
    { id: 'p_aedui2', side: 'persia', type: 'warband', name: 'Aedui, Second', leader: 'Eporedorix', x: 1, y: 10, order: LOOKS_ON },
    { id: 'p_sequani', side: 'persia', type: 'warband', name: 'Sequani', leader: relief, x: 1, y: 6, order: LOOKS_ON },
    { id: 'p_santones', side: 'persia', type: 'warband', name: 'Santones', leader: relief, x: 1, y: 11, order: LOOKS_ON },
    { id: 'p_bituriges', side: 'persia', type: 'warband', name: 'Bituriges', leader: relief, x: 1, y: 5, order: LOOKS_ON },
    { id: 'p_armorica', side: 'persia', type: 'warband', name: 'Men of the Ocean Coast', leader: relief, x: 1, y: 12, order: LOOKS_ON },
    { id: 'p_horse1', side: 'persia', type: 'lancer', name: 'Horsemen of the Aedui', leader: 'Viridomarus', x: 1, y: 8, order: LOOKS_ON },
    { id: 'p_horse2', side: 'persia', type: 'lighthorse', name: 'Horsemen of the Relief Army', leader: relief, x: 0, y: 9, order: LOOKS_ON },
    { id: 'p_archers', side: 'persia', type: 'archer', name: 'Archers of the Relief Army', leader: relief, x: 0, y: 7, order: LOOKS_ON },
  ],
  reinforcements: [
    {
      turn: OVER_THE_HILL,
      side: 'persia',
      secret: true,
      from: 'north',
      eventId: 'over_the_hill',
      units: [
        { id: 'p_cousin', side: 'persia', type: 'hero', name: "Vercassivellaunus's Escort", leader: 'Vercassivellaunus', x: 4, y: 0 },
        { id: 'p_pick1', side: 'persia', type: 'warband', name: 'Picked Men, First', leader: 'Vercassivellaunus', x: 5, y: 1 },
        { id: 'p_pick2', side: 'persia', type: 'warband', name: 'Picked Men, Second', leader: 'Vercassivellaunus', x: 5, y: 0 },
        { id: 'p_lemovices', side: 'persia', type: 'warband', name: 'Lemovices', leader: 'Sedulius', x: 6, y: 0 },
        { id: 'p_ruteni', side: 'persia', type: 'warband', name: 'Ruteni', leader: picked, x: 4, y: 1 },
        { id: 'p_pictones', side: 'persia', type: 'warband', name: 'Pictones', leader: picked, x: 3, y: 1 },
        { id: 'p_carnutes', side: 'persia', type: 'warband', name: 'Carnutes', leader: picked, x: 7, y: 0 },
        { id: 'p_slingers', side: 'persia', type: 'slinger', name: 'Slingers of the Ruteni', leader: picked, x: 3, y: 0 },
      ],
    },
    {
      turn: HORSEMEN,
      side: 'macedon',
      secret: true,
      from: 'north',
      eventId: 'horsemen_behind',
      units: [
        { id: 'm_germans1', side: 'macedon', type: 'lancer', name: 'German Horsemen, First', leader: own, x: 15, y: 0 },
        { id: 'm_germans2', side: 'macedon', type: 'lancer', name: 'German Horsemen, Second', leader: own, x: 16, y: 0 },
        { id: 'm_horse', side: 'macedon', type: 'lighthorse', name: 'Horsemen of Caesar', leader: own, x: 17, y: 0 },
      ],
    },
  ],

  characters: [
    { id: 'caesar', name: 'Caesar', title: 'Is besieging, and besieged', side: 'macedon', units: ['m_caesar', 'm_tenth1', 'm_tenth2'], inPerson: true, bonus: { kind: 'defend', name: 'The red cloak' } },
    { id: 'labienus', name: 'Labienus', title: "Caesar's second in command. Is sent where it is worst", side: 'macedon', units: ['m_labienus', 'm_forty'], bonus: { kind: 'attack', name: 'If it cannot be held, charge' } },
    { id: 'antony', name: 'Mark Antony', title: 'Holds the plain, and his head', side: 'macedon', units: ['m_antony1', 'm_antony2'] },
    { id: 'decimus-brutus', name: 'Decimus Brutus', title: 'Young. Caesar trusts him completely', side: 'macedon', units: ['m_brutus'] },
    { id: 'vercingetorix', name: 'Vercingetorix', title: 'Leads all of Gaul, from the inside', side: 'persia', units: ['g_vercingetorix', 'g_arverni1', 'g_arverni2', 'g_arverni3', 'g_arverni4'], inPerson: true, bonus: { kind: 'attack', name: 'All of Gaul' } },
    { id: 'commius', name: 'Commius', title: 'King of the Atrebates. Used to be a friend of Caesar', side: 'persia', units: ['p_commius', 'p_atrebates'], inPerson: true },
    { id: 'vercassivellaunus', name: 'Vercassivellaunus', title: 'Cousin of Vercingetorix. Has walked all night', side: 'persia', units: ['p_cousin', 'p_pick1', 'p_pick2'], inPerson: true, bonus: { kind: 'attack', name: 'Down the hill' } },
    { id: 'pollio', name: 'Asinius Pollio', title: "Historian. Has read Caesar's book", side: 'neutral' },
    { id: 'cicero', name: 'Cicero', title: "Has also read Caesar's book, and liked it", side: 'neutral' },
    { id: 'narrator', name: '52 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Gaius Julius Caesar. After Gergovia you chased Vercingetorix into Alesia, the town on the right of the map, and dug a line of ditches, stakes and towers all around it. Then you heard that the rest of Gaul was coming to get him out, and dug a second line, facing the other way. You and your legions live in the strip between the two.',
      'The relief army stands in the plain on the left. It has attacked twice, and failed. In Alesia they have nothing left to eat. If today goes as the last days did, it is over.',
      'The ramparts protect your men well. The ditches and the hidden stakes in front of them slow everybody on foot, whoever stands in them is hit harder, and no horse can cross them. There are two weak places. In the plain there is a gate in the rampart, with a road to it and neither stakes nor a ditch in front. At the inner line, right across from the gate, the Gauls have filled in the ditch.',
      'The other weak place is the camp under the hill, in the top left. The northern hill was too big to take into your works, so the camp has a rampart but no ditch, and the slope looks down into it. Two legions are there. Last night there were fewer fires than usual in the camp of the relief army.',
      'Do not leave everybody where they stand. Labienus is in the camp and Fabius on the road beside it, with nothing of their own to hold: send them where it is worst, and take men from the forts that nobody is attacking.',
      `You have sent your horsemen out, to ride around the outside of the works. They come out at the top of the map on turn ${HORSEMEN}, behind anybody who is on the northern hill by then.`,
      'VICTORY: Hold both the camp under the hill and the gate in the plain until the end of turn 11, or reduce the Gallic army below 20% of its strength.',
      'DEFEAT: If the Gauls take either of the two and hold it, then you will lose. You also lose if your army falls below 20% of its strength, but it cannot break until the Gauls have begun to take one of them.',
    ],
    persia: [
      'You are Vercingetorix, shut up in Alesia on the right of the map, with nothing left to eat. Caesar has dug a line of ditches, stakes and towers around you, and a second one behind it against the army that has come from all of Gaul to get you out. You lead both armies today, from both sides.',
      'The relief army stands in the plain on the left, under Commius. It has attacked there twice, and failed.',
      `So your cousin Vercassivellaunus has left it in the night with picked men, and has slept behind the northern hill, in the top left. He comes over it on turn ${OVER_THE_HILL}. Caesar does not know.`,
      'Under that hill is the camp of two legions. It has a rampart but no ditch, because the hill was too big for Caesar to dig around. That is the weakest place he has. Attack it from above.',
      'The other weak place is the gate in the plain, where a road goes up to the rampart without stakes or a ditch. Everywhere else in the plain there are hidden stakes and a ditch: they slow men on foot, whoever stands in them is hit harder, and no horse can cross. You have filled in the ditch on your side, straight across from the gate.',
      'Caesar has only as many men as fit between the lines. Attack from the hill, the plain and the town in the same turn, so that he cannot send everybody to one place.',
      'VICTORY: Take either the camp under the hill or the gate in the plain, and hold it (this takes two or more turns). You also win if you reduce the Roman army below 20% of its strength, but it cannot break until you have begun to take one of them.',
      'DEFEAT: If you hold neither by the end of turn 11, or if your armies together fall below 20% of their strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'cicero', text: 'Alesia, in the autumn. Vercingetorix is inside, Caesar is around him, and the rest of Gaul is around Caesar.', places: ['Alesia'] },
        { speaker: 'pollio', text: 'Eleven miles of ditch to keep them in, and fourteen to keep the others out. He gives all the measurements. He was very pleased with it.', to: 'cicero', places: ['The inner line', 'The outer line'] },
        { speaker: 'caesar', text: 'In front are the stakes, under leaves, so that they are not seen. The men call them lilies.', to: 'decimus-brutus', places: ['The lilies'] },
        { speaker: 'decimus-brutus', text: 'Very pretty, Caesar. I am right behind you.', to: 'caesar' },
        { speaker: 'caesar', text: 'You always are, Brutus. It is a great comfort.', to: 'decimus-brutus' },
        { speaker: 'antony', text: 'They came at us at midnight, right through the flower bed. I had just got to sleep. Tell them that today I would like it quieter.', to: 'caesar', places: ['The gate in the plain'] },
        { speaker: 'cicero', text: 'The people who lived in the town have been sent out of it, with their children, because there was no food for them. Caesar did not let them through. They are between the lines.' },
        { speaker: 'vercingetorix', text: 'We have eaten the last of it. Bring the ladders and the hooks. Today we go out, or we do not go out.', places: ['Alesia'] },
      ],
    },
    {
      id: 'over_the_hill',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'vercassivellaunus', text: 'There is the camp, straight below us, and no ditch. Good morning, Romans!', units: ['p_cousin', 'p_pick1', 'p_pick2'], places: ['The camp under the hill'] },
        { speaker: 'cicero', text: 'Vercassivellaunus, with sixty thousand men, writes Caesar. They had walked all night, and slept behind the hill until noon.', places: ['The northern hill'] },
        { speaker: 'vercingetorix', text: 'That is my cousin up there! Everybody out!', to: 'vercassivellaunus' },
        { speaker: 'caesar', text: 'Labienus, hold the camp under the hill with your six cohorts. If you cannot hold it, then charge out of it.', to: 'labienus', places: ['The camp under the hill'] },
        { speaker: 'labienus', text: 'If I cannot hold it with a wall, Caesar, I am to try without?', to: 'caesar' },
      ],
    },
    {
      id: 'the_lilies',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'persia' && (u.x === 2 || u.x === 3) && u.y >= 5 && u.y !== 8),
      lines: [
        { speaker: 'commius', text: 'Mind where you step. No, not there. Not there either.', places: ['The lilies'] },
        { speaker: 'antony', text: 'They have found the lilies.', to: 'caesar' },
      ],
    },
    {
      id: 'from_both_sides',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.id.startsWith('g_') && u.x <= 10 && u.x > 6),
      lines: [
        { speaker: 'antony', text: 'There are Gauls behind me. There are also Gauls in front of me. Which ones are we besieging?', to: 'caesar', units: ['m_antony1', 'm_antony2'] },
        { speaker: 'caesar', text: 'Those behind you. Unless you turn around.', to: 'antony' },
      ],
    },
    {
      id: 'camp_in_danger',
      trigger: 'afterAction',
      when: (s) => !!at(s, 'm_labienus') && !!s.objectives.find((o) => o.id === 'camp') && s.units.some((u) => u.side === 'persia' && u.x >= 6 && u.x <= 9 && u.y >= 1 && u.y <= 4),
      lines: [
        { speaker: 'labienus', text: 'They are over the rampart, and I have nobody left to put in the way. Has anybody a few cohorts that he is not using?', to: 'caesar', places: ['The camp under the hill'] },
        { speaker: 'cicero', text: 'In the real battle Labienus emptied the forts around him, and came back with forty cohorts.' },
      ],
    },
    {
      id: 'red_cloak',
      trigger: 'afterAction',
      when: (s) => { const c = at(s, 'm_caesar'); return s.turn >= 3 && !!c && s.units.filter((e) => e.side === 'persia' && Math.abs(e.x - c.x) + Math.abs(e.y - c.y) <= 2).length >= 2; },
      lines: [
        { speaker: 'commius', text: 'The one in the red cloak! That is Caesar himself!', units: ['m_caesar'] },
        { speaker: 'caesar', text: 'Good. Caesar was afraid that somebody might miss it.' },
      ],
    },
    {
      id: 'horsemen_behind',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'caesar', text: 'Our horsemen are around the works. Now they may look behind them.', units: ['m_germans1', 'm_germans2', 'm_horse'], places: ['The northern hill'] },
        { speaker: 'cicero', text: 'In the real battle that was the end of it. The Gauls on the hill saw horsemen at their backs, and ran.' },
      ],
    },
    {
      id: 'rome_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.55 && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'pollio', text: 'What does he write about this part?', to: 'cicero' },
        { speaker: 'cicero', text: 'That the men were encouraged by the sight of him.', to: 'pollio' },
      ],
    },
    {
      id: 'gauls_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5 && !!at(s, 'g_vercingetorix'),
      lines: [
        { speaker: 'vercingetorix', text: 'Once more, all together! There is only one ditch between us and our own people.', places: ['The inner line'] },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'caesar', text: 'Seventy-four standards. Caesar will need a longer book.', to: 'labienus' },
      { speaker: 'cicero', text: 'So it was in the real battle. Vercassivellaunus was taken alive, and in the night the great army in the plain went home.', places: ['The northern hill'] },
      { speaker: 'cicero', text: 'The next day Vercingetorix told his people that they could kill him or hand him over, whichever would save them. Caesar had a chair put in front of the works, and Vercingetorix came out to him.', places: ['Alesia'] },
      { speaker: 'pollio', text: 'Every soldier was given a prisoner, to keep or to sell. Vercingetorix was kept for six years, shown to the crowd in Rome, and strangled.', to: 'cicero' },
    ],
    persia: [
      { speaker: 'vercassivellaunus', text: 'Cousin! You are thinner.', to: 'vercingetorix' },
      { speaker: 'vercingetorix', text: 'Did anybody in all of Gaul think of bringing bread?', to: 'vercassivellaunus' },
      { speaker: 'cicero', text: 'It was not so in the real battle. Caesar held both of his lines, his horsemen came around behind the hill, and the great army went home in the night.', places: ['The outer line', 'The inner line'] },
      { speaker: 'cicero', text: 'The next day Vercingetorix told his people that they could kill him or hand him over, whichever would save them, and came out to Caesar.', places: ['Alesia'] },
      { speaker: 'pollio', text: 'He was kept for six years, shown to the crowd in Rome, and strangled. Every soldier was given one of the others, to keep or to sell.', to: 'cicero' },
    ],
  },
});
