// The Sabis, in the country of the Nervii in the north of Gaul, in the summer of 57 BC
//
// One tile is roughly 150 yards. The Romans are on the left, on a hill that slopes evenly down to the river, and have begun a camp on it. On the right, over
// the river, is a hill like it, open for some three hundred yards at the foot and wooded above that. The Nervii and their allies were in the woods.
//
// The battle is Caesar's own (Gallic War 2.16 to 2.28), and nobody else who was there wrote about it. He had eight legions. Six came first and dug; the baggage of the whole
// army came after them, and the two newest legions last. The Nervii had been told that each legion would have its own baggage behind it. They waited
// until they saw the first carts, and then all came out together, through his horse, over the river and up the hill. There was no time for helmets, or to
// take the covers off the shields. The Ninth and Tenth, on the left, drove the Atrebates back over the river and took their camp. The Eighth and
// Eleventh, in the middle, drove the Viromandui down to the bank. That left the camp open, and the Nervii went into it, and round both sides of the Twelfth and Seventh.
// Caesar took a shield from a man in the rear rank and went to the front. The two new legions came up, Labienus sent the Tenth back, and it was over.
//
// The game begins when they are at the river and over it, and his horse and slingers have been thrown back.
//
// What is not agreed, or not known:
//   - Where it was. Caesar's Sabis was long taken for the Sambre. Since Turquin (1955) most have it on the Selle, near Saulzoir. Either way the Romans came from
//     the south, so the top of this map is no point of the compass.
//   - The day. It was summer, and not early in it. July is a guess.
//   - How many. The Remi told Caesar that the Nervii had promised 50,000 men, the Atrebates 15,000 and the Viromandui 10,000 (2.4). Most think that there were fewer. The
//     Romans had 30,000 to 45,000.
//   - What the Romans lost. Caesar gives no number, and that is all he says. Of one cohort of the Twelfth every centurion was dead.
//   - What the Nervii lost. Their old men told him that of 60,000 not quite 500 could still carry weapons (2.28). Three years later they had enough to besiege a Roman camp (5.38).
//
// What is invented: the exact place of every unit, the name of nobody but the hedge layer, the camp servant, the wine merchant and the rider of the Treveri, who have none, and all of what is said. The
// Nervii did let no merchants in and no wine (2.15). They had bent young trees and grown thorns through them until nobody could get through, or see through (2.17). The
// Treveri did ride home from the camp and tell everybody that the Romans were beaten (2.24). The camp servants did fight without weapons (2.27). Caesar gives the two
// new legions no numbers here: by counting, they are the Thirteenth and the Fourteenth.
//
// Caesar has the hedges keep one legion from seeing another (2.22). In the game they only stand in the way.
//
// Sources: Caesar, Gallic War 2.4 and 2.15 to 2.28, in the translation of McDevitte and Bohn; and the articles of the English Wikipedia on the
// battle and on the Nervii, for the place, the numbers and what is doubted.
//
// Map legend:  .=plain  h=hill  f=woods  F=the river, three feet deep  x=hedges of thorns  W=the wall of the camp, half built  ==the road  *=objective

import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Side } from '@core/engine/types';
import { BIBRACTE } from './bibracte';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const stay = (radius: number): AIOrder => ({ kind: 'hold', radius });

export const REAR_COMES = 6;
const NERVII = ['p_nervii1', 'p_nervii2', 'p_nervii3', 'p_nervii4', 'p_nervii5', 'p_nervii6', 'p_nervii7', 'p_nervii8', 'p_nervii9'];
/** Those who were digging, and had no time for a helmet. The Ninth and Tenth got their javelins off. */
export const DIGGING = ['m_eleventh1', 'm_eleventh2', 'm_eighth1', 'm_eighth2', 'm_twelfth1', 'm_twelfth2', 'm_seventh1', 'm_seventh2'];

export const SABIS = dressed({
  id: 'sabis-57bc',
  title: 'The Sabis',
  date: 'July, 57 BC',
  blurb:
    'Caesar has gone north to protect the Belgae, who had been talking about protecting themselves. By a river called the Sabis his legions have put down their shields and begun to dig a camp. ' +
    'The woods on the other side are very quiet.',
  sides: {
    macedon: BIBRACTE.sides!.macedon!,
    persia: { name: 'Belgic', they: 'the Belgae', many: true, theirs: "the Belgae's", heads: 'Belgae', cause: 'Belgic army', brief: 'Belg.', letter: 'B', home: 'In the north of Gaul', people: 'gaul' },
  },
  terrainNames: { hill: 'the hillside', woods: 'the woods', ford: 'the Sabis', wire: 'a hedge of thorns', fort: 'the unfinished camp', road: 'the road', objective: 'objective' },
  thornHedges: true,
  width: 22,
  height: 15,
  map: [
    'hhhhh......F....ffffff',
    'hhhhhh.....F...hffffff',
    'hhhhhhh...F....hffffff',
    'hhhhhhh...F....hffffff',
    'hhhhhhh...F....hhfffff',
    'hhhhhhhxxx.F...hhfffff',
    'hhWWWhh....F...hhfffff',
    'hhW.Whhh...F....hfffff',
    'hhW*.hhh...F....hfffff',
    'hhW.Whhxxx.F...hhfffff',
    'hhWW.hh....F...hffffff',
    'hhhhhhh...F....hffffff',
    '=*===hh...F....hffffff',
    'hhhhhh....F.....ffffff',
    'fhhhh......F....ffffff',
  ],
  labels: [
    { text: "Caesar's camp", aka: ['the camp'], x: 3, y: 5.3, area: [[2, 6, 4, 10]] },
    { text: 'The baggage', aka: ['the carts'], x: 1.8, y: 13.1, area: [[0, 12, 4, 12]] },
    { text: 'The Sabis', aka: ['the river'], x: 11.6, y: 7.5, area: [[10, 0, 11, 14, 'F']] },
    { text: 'The hedges', aka: ['the hedge'], x: 8.2, y: 4.3, area: [[7, 5, 9, 5], [7, 9, 9, 9]] },
    { text: 'The woods', x: 18.8, y: 7.6, area: [[16, 0, 21, 14, 'f']] },
  ],
  firstSide: 'persia',
  quality: {
    // the oldest legions, with a year in Gaul behind them; the Eleventh and Twelfth are no longer new, and the last two are (2.2, 2.19)
    m_ninth1: 1, m_ninth2: 1, m_tenth1: 1, m_tenth2: 1, m_eighth1: 1, m_eighth2: 1, m_seventh1: 1, m_seventh2: 1,
    m_thirteenth1: -1, m_thirteenth2: -1, m_fourteenth1: -1, m_fourteenth2: -1,
    // the bravest of the Belgae, as everybody told him, and he agreed afterward (2.4, 2.15, 2.27)
    ...Object.fromEntries(NERVII.map((id) => [id, 1])),
  },
  chief: { macedon: 'caesar', persia: 'boduognatus' },
  unready: { units: DIGGING, from: 1, until: 1, why: 'Digging, with no helmet on: not ready for an attack' },
  turnLimit: 10,
  // after a morning's march, when the camp had been measured out
  clock: { from: 13, each: 0.5 },
  turnLimitWinner: 'macedon',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  needsAll: ['persia'],
  objectives: [
    { id: 'camp', name: "Caesar's camp", x: 3, y: 8, owner: 'macedon', capturedBy: 'persia' },
    { id: 'baggage', name: 'The baggage', x: 1, y: 12, owner: 'macedon', capturedBy: 'persia' },
  ],
  nightfall: 'All eight legions are on the hill now, and they have found their helmets. The Belgae do not have both the camp and the baggage, and they will not get them today.',

  units: [
    // ---- on the left of the line, the top of the map (2.23) ----
    { id: 'm_ninth1', side: 'macedon', type: 'cohort', name: 'Ninth Legion, Left', leader: 'Labienus', x: 7, y: 1 },
    { id: 'm_ninth2', side: 'macedon', type: 'cohort', name: 'Ninth Legion, Right', leader: 'Labienus', x: 7, y: 2 },
    { id: 'm_tenth1', side: 'macedon', type: 'cohort', name: 'Tenth Legion, Left', leader: 'Labienus', x: 7, y: 3 },
    { id: 'm_tenth2', side: 'macedon', type: 'cohort', name: 'Tenth Legion, Right', leader: 'Labienus', x: 7, y: 4 },
    // ---- in the middle, in front of the camp ----
    { id: 'm_eleventh1', side: 'macedon', type: 'cohort', name: 'Eleventh Legion, Left', leader: 'Officers of Caesar', x: 7, y: 6 },
    { id: 'm_eleventh2', side: 'macedon', type: 'cohort', name: 'Eleventh Legion, Right', leader: 'Officers of Caesar', x: 6, y: 6 },
    { id: 'm_eighth1', side: 'macedon', type: 'cohort', name: 'Eighth Legion, Left', leader: 'Officers of Caesar', x: 8, y: 7 },
    { id: 'm_eighth2', side: 'macedon', type: 'cohort', name: 'Eighth Legion, Right', leader: 'Officers of Caesar', x: 8, y: 8 },
    // ---- on the right ----
    { id: 'm_twelfth1', side: 'macedon', type: 'cohort', name: 'Twelfth Legion, Left', leader: 'Sextius Baculus', x: 6, y: 10 },
    { id: 'm_twelfth2', side: 'macedon', type: 'cohort', name: 'Twelfth Legion, Right', leader: 'Sextius Baculus', x: 6, y: 11 },
    { id: 'm_seventh1', side: 'macedon', type: 'cohort', name: 'Seventh Legion, Left', leader: 'Officers of Caesar', x: 6, y: 12 },
    { id: 'm_seventh2', side: 'macedon', type: 'cohort', name: 'Seventh Legion, Right', leader: 'Officers of Caesar', x: 5, y: 13 },
    { id: 'm_caesar', side: 'macedon', type: 'guard', name: "Caesar's Guard", leader: 'Caesar', x: 5, y: 7 },
    { id: 'm_servants', side: 'macedon', type: 'levy', name: 'Camp Servants', leader: 'Camp servant', x: 3, y: 9, order: stay(2) },
    // ---- had been over the river, to see who was there, and came back faster than they went (2.19, 2.24) ----
    { id: 'm_horse1', side: 'macedon', type: 'lancer', name: 'Horsemen of the Gauls, First', leader: 'Officers of Caesar', x: 5, y: 2, hp: 70, under: 'driven back over the river' },
    { id: 'm_horse2', side: 'macedon', type: 'lancer', name: 'Horsemen of the Gauls, Second', leader: 'Officers of Caesar', x: 3, y: 12, hp: 70, under: 'driven back over the river' },
    { id: 'm_slingers', side: 'macedon', type: 'slinger', name: 'Balearic Slingers', leader: 'Officers of Caesar', x: 5, y: 5, hp: 70, under: 'driven back over the river' },
    { id: 'm_numidians', side: 'macedon', type: 'javelin', name: 'Numidians', leader: 'Officers of Caesar', x: 5, y: 9, hp: 70, under: 'driven back over the river' },

    // ---- out of the woods and at the river already, in the order in which they had stood (2.19) ----
    { id: 'p_atrebates1', side: 'persia', type: 'warband', name: 'Atrebates, First', leader: 'Officers of Boduognatus', x: 12, y: 1 },
    { id: 'p_atrebates2', side: 'persia', type: 'warband', name: 'Atrebates, Second', leader: 'Officers of Boduognatus', x: 11, y: 2 },
    { id: 'p_atrebates3', side: 'persia', type: 'warband', name: 'Atrebates, Third', leader: 'Officers of Boduognatus', x: 11, y: 3 },
    { id: 'p_viromandui1', side: 'persia', type: 'warband', name: 'Viromandui, First', leader: 'Officers of Boduognatus', x: 10, y: 6 },
    { id: 'p_viromandui2', side: 'persia', type: 'warband', name: 'Viromandui, Second', leader: 'Officers of Boduognatus', x: 10, y: 7 },
    ...NERVII.map((id, i) => ({
      id, side: 'persia' as const, type: 'warband' as const, name: `Nervii, ${['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth'][i]}`,
      leader: 'Boduognatus', x: [10, 9, 9, 9, 9, 11, 11, 11, 12][i], y: [8, 10, 11, 12, 13, 10, 12, 13, 9][i],
    })),
    { id: 'p_boduognatus', side: 'persia', type: 'guard', name: 'Sworn Men of Boduognatus', leader: 'Boduognatus', x: 10, y: 11 },
    { id: 'p_young', side: 'persia', type: 'javelin', name: 'Young Men of the Nervii', leader: 'Hedge layer', x: 12, y: 11 },
    { id: 'p_young2', side: 'persia', type: 'javelin', name: 'Young Men of the Atrebates', leader: 'Officers of Boduognatus', x: 11, y: 4 },
    // a few, seen by the water (2.18). The Nervii had none of their own to speak of (2.17)
    { id: 'p_horse', side: 'persia', type: 'lighthorse', name: 'Horsemen of the Allies', leader: 'Officers of Boduognatus', x: 12, y: 3 },
  ],
  reinforcements: [
    {
      turn: REAR_COMES,
      side: 'macedon',
      from: 'west',
      eventId: 'rear_guard',
      units: [
        { id: 'm_thirteenth1', side: 'macedon', type: 'cohort', name: 'Thirteenth Legion, Left', leader: 'Officers of Caesar', x: 0, y: 10 },
        { id: 'm_thirteenth2', side: 'macedon', type: 'cohort', name: 'Thirteenth Legion, Right', leader: 'Officers of Caesar', x: 0, y: 11 },
        { id: 'm_fourteenth1', side: 'macedon', type: 'cohort', name: 'Fourteenth Legion, Left', leader: 'Officers of Caesar', x: 0, y: 12 },
        { id: 'm_fourteenth2', side: 'macedon', type: 'cohort', name: 'Fourteenth Legion, Right', leader: 'Officers of Caesar', x: 0, y: 13 },
      ],
    },
  ],

  characters: [
    { id: 'caesar', name: 'Caesar', title: 'Has come without his shield', side: 'macedon', units: ['m_caesar'], inPerson: true, bonus: { kind: 'defend', name: 'Knows the centurions by name' } },
    { id: 'labienus', name: 'Labienus', title: "Caesar's second in command, on the left", side: 'macedon', units: ['m_ninth1', 'm_ninth2', 'm_tenth1', 'm_tenth2'], bonus: { kind: 'attack', name: 'Downhill' } },
    { id: 'baculus', name: 'Sextius Baculus', title: 'First centurion of the Twelfth. Says it is nothing', side: 'macedon', units: ['m_twelfth1', 'm_twelfth2'] },
    { id: 'camp-servant', name: 'Camp servant', title: 'Has a pickax', side: 'macedon', units: ['m_servants'] },
    { id: 'treveri-rider', name: 'Rider of the Treveri', title: 'Here to help. Was, until just now', side: 'macedon' },
    { id: 'boduognatus', name: 'Boduognatus', title: 'Leads the Nervii, and has not had a drink', side: 'persia', units: ['p_boduognatus', ...NERVII], inPerson: true, bonus: { kind: 'attack', name: 'All at once' } },
    { id: 'hedge-layer', name: 'Hedge layer', title: 'Thirty years in thorns', side: 'persia', units: ['p_young'] },
    { id: 'wine-merchant', name: 'Wine merchant', title: 'Was turned back at the border', side: 'neutral' },
    { id: 'pollio', name: 'Asinius Pollio', title: "Historian. Has read Caesar's book", side: 'neutral' },
    { id: 'cicero', name: 'Cicero', title: "Has also read Caesar's book, and liked it", side: 'neutral' },
    { id: 'narrator', name: '57 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Gaius Julius Caesar, and this is your second year in Gaul. The Belgae in the north had joined together, in case you came. You came. Most have given in. The Nervii say that they never will, and they are said to be somewhere near this river.',
      'Your legions are on the hill on the left of the map, digging a camp, with their shields in a pile. The Belgae have come out of the woods, and move first. The Seventh, Eighth, Eleventh and Twelfth are not ready: they cannot do anything on turn 1, and do not fight back. The Ninth and Tenth, at the top, are.',
      'Your horse, slingers and Numidians went over the river to look at the woods, and have come back faster than they went. They are worn, and behind the line.',
      'The hedges of thorns cut the hill in three. Men on foot get through slowly, and horses do not. The strongest attack will come below the lower hedge, where the Nervii are.',
      `Your two newest legions are behind the baggage. They come in on the left of the map on turn ${REAR_COMES}.`,
      'VICTORY: Hold out until the end of turn 10, or reduce the Belgic army below 20% of its strength.',
      'DEFEAT: If the Belgae hold both your camp and the baggage (each takes two or more turns), or if your army falls below 20% of its strength, then you will lose.',
    ],
    persia: [
      'You are Boduognatus, and lead the Nervii. You have told the other Belgae what you think of people who give in to Rome. You let no merchants into your country, and no wine, since it makes men soft. The Romans are here all the same.',
      'You move first. Your men have run down from the woods on the right of the map, chased off the Roman horse and got into the river, which can be waded anywhere. The Atrebates are at the top and the Viromandui in the middle. On the hill in front of you are the Romans, digging.',
      'On turn 1 the Seventh, Eighth, Eleventh and Twelfth Legions cannot act, and do not fight back. That will not happen again. Attack at once, with everybody who can reach them.',
      'Your own hedges cut the hill in three. Go up below the lower one, with everybody together. The Atrebates and the Viromandui only have to keep the other legions busy.',
      `Two more legions are behind the baggage. They arrive at the left edge of the map on turn ${REAR_COMES}, right on top of it.`,
      'VICTORY: Hold both Caesar\'s camp and the baggage (each takes two or more turns), or reduce the Roman army below 20% of its strength.',
      'DEFEAT: If you do not hold both by the end of turn 10, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'cicero', text: 'The country of the Nervii, a year later. They are the fiercest of the Belgae. They allow no merchants, and no wine.' },
        { speaker: 'wine-merchant', text: 'I walked here from Capua with forty jars. They asked me what was in them, and then they asked me to leave.', to: 'cicero' },
        { speaker: 'caesar', text: 'Caesar has chosen a hill with a gentle slope, near water, with a pleasant view of some woods. The men may put down their shields and dig.', to: 'labienus', places: ["Caesar's camp"] },
        { speaker: 'labienus', text: 'Has anybody looked in the woods?', to: 'caesar', places: ['The woods'] },
        { speaker: 'caesar', text: 'The horse is looking now. It reports trees.', to: 'labienus' },
        { speaker: 'hedge-layer', text: 'The first carts are over the hill, chief. That was the sign.', to: 'boduognatus', places: ['The baggage'] },
        { speaker: 'boduognatus', text: 'Then everybody, now, and nobody is to stop before the top.', to: 'hedge-layer' },
      ],
    },
    {
      id: 'no_helmets',
      trigger: 'turnStart',
      when: (s) => s.active === 'macedon' && s.turn === 1 && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'cicero', text: 'Caesar had to do everything at once, he writes: put out the flag, sound the trumpet, call the men from their work, form the line, speak to them, and give the signal.' },
        { speaker: 'baculus', text: 'Leave the helmets! Leave the covers on the shields! Stand by the nearest standard, whoever\'s it is!', to: 'camp-servant', units: ['m_twelfth1', 'm_twelfth2'] },
        { speaker: 'pollio', text: 'I notice that the speech is still on the list.', to: 'cicero' },
      ],
    },
    {
      id: 'treveri',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'persia' && u.x <= 5),
      lines: [
        { speaker: 'treveri-rider', text: 'We are the horsemen of the Treveri, and the bravest in Gaul. We came to help Caesar. We can see that he is busy.', to: 'camp-servant', places: ["Caesar's camp"] },
        { speaker: 'cicero', text: 'They rode straight home, and told their people that the Romans were beaten and had lost their camp and their baggage.' },
        { speaker: 'pollio', text: 'At that moment it was the most accurate report of the day.', to: 'cicero' },
      ],
    },
    {
      id: 'the_shield',
      trigger: 'afterAction',
      when: (s) => ['m_twelfth1', 'm_twelfth2'].some((id) => { const u = at(s, id); return !u || u.hp < 55; }) && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'baculus', text: 'The standards are too close together, Caesar. Nobody has the room to swing. I would show you, but I seem to have some holes in me.', to: 'caesar' },
        { speaker: 'caesar', text: 'You, in the last rank. Caesar has come without a shield, and requires yours.' },
        { speaker: 'cicero', text: 'He went to the front with it, called to the centurions by name, and told them to open up the ranks. It put heart into everybody.' },
        { speaker: 'pollio', text: 'Except the man in the last rank.', to: 'cicero' },
      ],
    },
    {
      id: 'over_the_river',
      trigger: 'afterAction',
      when: (s) => ['m_ninth1', 'm_ninth2', 'm_tenth1', 'm_tenth2'].some((id) => { const u = at(s, id); return !!u && u.x >= 13; }) && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'labienus', text: 'We are over the river, and their camp is up there in the trees. There is a good view of ours from here. It seems to be full of Nervii.', places: ["Caesar's camp"] },
        { speaker: 'cicero', text: 'In the real battle Labienus took their camp, saw how things stood on the other hill, and sent the Tenth back at a run.' },
      ],
    },
    {
      id: 'hedges',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 3 && !!at(s, 'p_young'),
      lines: [
        { speaker: 'hedge-layer', text: 'Bend them when they are young, cut them half through, and let the brambles do the rest. My grandfather planted that one. A horse went into it when I was a boy.', to: 'boduognatus', places: ['The hedges'] },
        { speaker: 'boduognatus', text: 'And?', to: 'hedge-layer' },
        { speaker: 'hedge-layer', text: 'We are still hoping.', to: 'boduognatus' },
      ],
    },
    {
      id: 'rear_guard',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'camp-servant', text: 'There are more of ours on the hill! Two whole legions, and they are running!', places: ['The baggage'] },
        { speaker: 'cicero', text: 'The two new legions had been walking behind the carts all day. When they heard the fighting they came on as fast as they could.' },
        { speaker: 'baculus', text: 'Good. Then I shall sit down for a moment.', to: 'caesar' },
      ],
    },
    {
      id: 'servants',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 'm_servants'); return !!u && s.units.some((e) => e.side === 'persia' && Math.abs(e.x - u.x) + Math.abs(e.y - u.y) === 1); },
      lines: [
        { speaker: 'camp-servant', text: 'We have no swords, and nobody has told us what to do. I have a pickax. Come on!', units: ['m_servants'] },
      ],
    },
    {
      id: 'rome_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.6 && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'pollio', text: 'Eight legions, and an ambush by people whom he knew to be there, behind the only trees for miles. How does he put it?', to: 'cicero' },
        { speaker: 'cicero', text: 'He praises the enemy for crossing a very wide river.', to: 'pollio' },
        { speaker: 'pollio', text: 'It was three feet deep.', to: 'cicero' },
      ],
    },
    {
      id: 'belgae_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5 && !!at(s, 'p_boduognatus'),
      lines: [
        { speaker: 'boduognatus', text: 'Pick up their javelins and throw them back. We said that we would not give in, and I do not remember saying until when.', to: 'hedge-layer' },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'caesar', text: 'Write that the Senate should give thanks for fifteen days. And see that the man in the last rank gets his shield back.', to: 'labienus' },
      { speaker: 'cicero', text: 'So it was in the real battle. The legions on the left and in the middle won, and the Nervii went between them into the camp. Then the two new legions came, and the Tenth from over the river.', places: ["Caesar's camp"] },
      { speaker: 'cicero', text: 'The Nervii did not run. The last of them stood on their own dead and threw the javelins back. Their old men told him afterward that of sixty thousand not quite five hundred could still carry a weapon.' },
      { speaker: 'pollio', text: 'He let them keep their land, and told their neighbors to leave them alone. He does not say how many Romans died. I looked for it twice.', to: 'cicero' },
    ],
    persia: [
      { speaker: 'boduognatus', text: 'Fill in the ditch, and send the carts back to whoever they belong to. If there is any wine in them, pour it out.', to: 'hedge-layer', places: ['The baggage'] },
      { speaker: 'cicero', text: 'In the real battle the Nervii took the camp, and nearly the army. Then the two new legions came, and the Tenth from over the river, and it was the other way about.', places: ["Caesar's camp"] },
      { speaker: 'cicero', text: 'The Nervii did not run. The last of them stood on their own dead and threw the javelins back. Their old men told him afterward that of sixty thousand not quite five hundred could still carry a weapon.' },
      { speaker: 'pollio', text: 'He let them keep their land, and told their neighbors to leave them alone. He does not say how many Romans died. I looked for it twice.', to: 'cicero' },
    ],
  },
});
