// The Persian Gates, in the Zagros mountains, January, 330 BC
//
// One tile is roughly 200 yards. East is on the right, as at the Granicus and at Gaugamela: the road from Susa comes in on the
// left, runs through a gorge with a wall across it, and goes on to Persepolis on the right.
//
// The battle here is the second one. Some days before it Alexander had attacked the wall from the front, and had been driven
// off by stones rolled down from the heights and by arrows, leaving his dead in the gorge (Arrian 3.18.3; Curtius 5.3.17 to
// 5.3.23). Then he was shown a path over the mountains. He left Craterus in the camp, with orders to keep the fires burning
// and to attack the wall when he heard the trumpets, marched all night, and came down behind the Persians at dawn. That
// morning is the battle: the column is at the end of the path, and Craterus is in front of the wall.
//
// Who was where is Arrian's (3.18.4 to 3.18.9). With Craterus: his own brigade and Meleager's, a few archers and 500 horse.
// With Alexander: the Hypaspists, Perdiccas's brigade, the lightest of the archers, the Agrianians, the Royal Squadron and one
// more troop of cavalry. Ptolemy was left with 3,000 foot partway, and caught the Persians as they ran. Amyntas, Philotas and
// Coenus had been sent on to bridge the river on the road to Persepolis, and are not here.
//
// What the writers do not agree on:
//   - Who showed the path. Arrian: prisoners. Curtius (5.4.4 to 5.4.13), Diodorus (17.68.5) and Plutarch (37.1): a shepherd
//     who spoke both Greek and Persian, a Lycian by birth. The shepherd is here, because three of four have him.
//   - Numbers. Arrian gives Ariobarzanes 40,000 foot and 700 horse, Curtius and Diodorus 25,000 foot. A gorge 200 yards wide
//     cannot have held either, and modern estimates are far lower. Nobody counts the Macedonians.
//   - What became of Ariobarzanes. Arrian: he got away into the mountains with a few horsemen (3.18.9). Curtius: he cut his
//     way through, reached Persepolis first, found the gates shut against him, and turned round to die fighting (5.4.33 to 5.4.34).
//   - Where. Several gorges north-west of Persepolis have been proposed. The field is put near Yasuj.
//
// What ends it here is the game's, not the writers': if the Persians still hold their camp when the sun is high, the surprise
// has failed, and the column, which has marched all night, is shut in behind the wall. Nobody says what would have happened.
//
// Dialog is dramatized. That the fires were kept burning in the camp is Arrian's (3.18.5), and the thirty talents paid to the
// guide are Curtius's (5.7.12). The rest is made up.
//
// Main sources: Arrian, Anabasis 3.18; Curtius 5.3.16 to 5.4.34; Diodorus 17.68; Plutarch, Alexander 37.
//
// Map legend:  .=valley floor  R=cliff  ^=mountains  h=heights, the path  W=the wall  *=the Persian camp

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const guard = (x: number, y: number, radius = 1, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });

export const GATES: Scenario = {
  id: 'gates-330bc',
  title: 'The Persian Gates',
  date: 'January, 330 BC',
  blurb:
    'The road to Persepolis runs through a gorge in the mountains, and Ariobarzanes, Satrap of Persis, has built a wall across it. King Alexander attacked the wall some days ago, and left his dead under it. ' +
    'Since then a shepherd has shown him a path. It is dawn, and half of the Macedonian army is no longer where the Persians last saw it.',
  terrainNames: { rock: 'cliff', hill: 'steep slope', fort: 'the wall', objective: 'objective' },
  width: 22,
  height: 13,
  map: [
    '^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^RhhhhR^',
    '^^^^^^^^^^^^^^Rhhhh.R^',
    '....R^^^^^^^R........^',
    '......RRRRRRR........^',
    '........Rhhhh........^',
    '............W........^',
    '............W....*...^',
    '............W........^',
    '........Rhhhh........^',
    '......RRRRRRR........^',
    '....R^^^^^^^R........^',
    '^^^^^^^^^^^^^^^^^^^^^^',
  ],
  labels: [
    { text: 'The wall', aka: ['the gates'], x: 12, y: 5.4, area: [[12, 6, 12, 8]] },
    { text: 'The gorge', aka: ['the pass'], x: 9.5, y: 7.6, area: [[8, 6, 11, 8]] },
    { text: 'The heights', aka: ['the slopes above the gorge'], x: 10.5, y: 4.4, area: [[9, 5, 12, 5], [9, 9, 12, 9]] },
    { text: 'The path', aka: ["the shepherd's path", 'the goat path'], x: 17, y: 0.6, area: [[15, 1, 19, 2, 'h']] },
  ],
  firstSide: 'macedon',
  chief: { macedon: 'alexander', persia: 'ariobarzanes' },
  turnLimit: 6,
  // from sunrise, at half past seven, to noon
  clock: { from: 7.5, each: 0.75 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [{ id: 'camp', name: 'The Persian camp', x: 17, y: 7, owner: 'persia', capturedBy: 'macedon' }],
  nightfall: 'The sun is high, and Ariobarzanes still holds his camp and his wall. The men who came over the mountain have marched all night, and the only way back to their supper is the way they came.',

  units: [
    // ---- Macedon, in front of the wall under Craterus: Arrian 3.18.4 ----
    { id: 'm_craterus', side: 'macedon', type: 'pike', name: "Craterus's Phalanx", leader: 'Craterus', x: 7, y: 7 },
    { id: 'm_meleager', side: 'macedon', type: 'pike', name: "Meleager's Phalanx", leader: 'Meleager', x: 6, y: 6 },
    { id: 'm_campArchers', side: 'macedon', type: 'archer', name: 'Archers of the Camp', leader: 'Officers of the archers', x: 6, y: 8 },
    { id: 'm_campHorse', side: 'macedon', type: 'lancer', name: 'Horse of the Camp', leader: 'Officers of the Companions', x: 5, y: 7, under: 'the five hundred horsemen left with Craterus' },
    // ---- the column at the end of the path, under Alexander: Arrian 3.18.5 ----
    { id: 'm_royal', side: 'macedon', type: 'hero', name: 'Royal Squadron', leader: 'Cleitus the Black', x: 19, y: 2 },
    { id: 'm_troop', side: 'macedon', type: 'lancer', name: 'A Troop of Companions', leader: 'Officers of the Companions', x: 19, y: 1 },
    { id: 'm_hypaspists', side: 'macedon', type: 'guard', name: 'Hypaspists', leader: 'Nicanor', x: 18, y: 2 },
    { id: 'm_perdiccas', side: 'macedon', type: 'pike', name: "Perdiccas's Phalanx", leader: 'Perdiccas', x: 17, y: 2 },
    { id: 'm_agrianians', side: 'macedon', type: 'javelin', name: 'Agrianians', leader: 'Attalus', x: 18, y: 1 },
    { id: 'm_archers', side: 'macedon', type: 'archer', name: 'Macedonian Archers', leader: 'Officers of the archers', x: 17, y: 1 },
    // left partway along the path, to catch whoever ran (3.18.9)
    { id: 'm_ptolemy', side: 'macedon', type: 'hoplite', name: "Ptolemy's Three Thousand", leader: 'Ptolemy, son of Lagus', x: 15, y: 2 },

    // ---- Persia, on the wall ----
    { id: 'p_wall1', side: 'persia', type: 'levy', name: 'Men of the Wall, North', leader: 'Officers of Ariobarzanes', x: 12, y: 6, order: guard(12, 6, 1) },
    { id: 'p_wall2', side: 'persia', type: 'guard', name: "Satrap's Guard", leader: 'Officers of Ariobarzanes', x: 12, y: 7, order: guard(12, 7, 1) },
    { id: 'p_wall3', side: 'persia', type: 'levy', name: 'Men of the Wall, South', leader: 'Officers of Ariobarzanes', x: 12, y: 8, order: guard(12, 8, 1) },
    // ---- on the heights above the gorge, where the stones were rolled from ----
    { id: 'p_north1', side: 'persia', type: 'archer', name: 'Archers of the North Height', leader: 'Officers of the archers', x: 10, y: 5, order: stay(1) },
    { id: 'p_north2', side: 'persia', type: 'javelin', name: 'Stone Rollers, North', leader: 'Officers of the hillmen', x: 11, y: 5, under: 'hillmen with javelins, slings and a supply of boulders', order: stay(1) },
    { id: 'p_south1', side: 'persia', type: 'archer', name: 'Archers of the South Height', leader: 'Officers of the archers', x: 10, y: 9, order: stay(1) },
    { id: 'p_south2', side: 'persia', type: 'javelin', name: 'Stone Rollers, South', leader: 'Officers of the hillmen', x: 11, y: 9, under: 'hillmen with javelins, slings and a supply of boulders', order: stay(1) },
    // ---- in and around the camp ----
    { id: 'p_horse', side: 'persia', type: 'lancer', name: "Ariobarzanes's Horse", leader: 'Ariobarzanes', x: 17, y: 7, under: 'the seven hundred horsemen Arrian gives him', order: stay(2) },
    { id: 'p_camp1', side: 'persia', type: 'levy', name: 'Persian Foot, First', leader: 'Officers of Ariobarzanes', x: 16, y: 6, order: guard(16, 6, 2) },
    { id: 'p_camp2', side: 'persia', type: 'levy', name: 'Persian Foot, Second', leader: 'Officers of Ariobarzanes', x: 16, y: 8, order: guard(16, 8, 2) },
    { id: 'p_camp3', side: 'persia', type: 'levy', name: 'Persian Foot, Third', leader: 'Officers of Ariobarzanes', x: 15, y: 7, order: guard(15, 7, 2) },
    { id: 'p_camp4', side: 'persia', type: 'archer', name: 'Archers of the Camp', leader: 'Officers of the archers', x: 18, y: 8, order: guard(18, 8, 2) },
    // the outpost nearest the path, the last of three that the column met in the dark
    { id: 'p_outpost', side: 'persia', type: 'javelin', name: 'Outpost', leader: 'Officers of the hillmen', x: 16, y: 4, order: stay(1) },
  ],

  reinforcements: [],

  characters: [
    { id: 'alexander', name: 'Alexander', title: 'King of Macedon', side: 'macedon', face: 'alexander', units: ['m_royal'], inPerson: true, bonus: { kind: 'attack', name: 'Leads the charge himself' } },
    { id: 'craterus', name: 'Craterus', title: 'Commanding in front of the wall', side: 'macedon', face: 'craterus', units: ['m_craterus', 'm_meleager', 'm_campArchers', 'm_campHorse'], bonus: { kind: 'attack', name: 'Has been waiting for the trumpets' } },
    { id: 'meleager', name: 'Meleager', title: 'Commander of a brigade of the phalanx', side: 'macedon', face: 'meleager', units: ['m_meleager'] },
    { id: 'perdiccas', name: 'Perdiccas', title: 'Commander of a brigade of the phalanx', side: 'macedon', face: 'perdiccas', units: ['m_perdiccas'] },
    { id: 'ptolemy', name: 'Ptolemy', title: 'Son of Lagus, one of the bodyguards', side: 'macedon', face: 'ptolemy', units: ['m_ptolemy'] },
    { id: 'nicanor', name: 'Nicanor', title: 'Commander of the Hypaspists', side: 'macedon', face: 'nicanor', units: ['m_hypaspists'] },
    { id: 'cleitus', name: 'Cleitus the Black', title: 'Commander of the Royal Squadron', side: 'macedon', face: 'cleitus', units: ['m_royal'] },
    { id: 'shepherd', name: 'A Lycian shepherd', title: 'The guide', side: 'macedon', face: 'shepherd' },
    { id: 'ariobarzanes', name: 'Ariobarzanes', title: 'Satrap of Persis', side: 'persia', face: 'ariobarzanes', units: ['p_horse'], inPerson: true, bonus: { kind: 'defend', name: 'Has beaten him here once already' } },
    { id: 'herald', name: 'Herald of the Macedonians', title: '', side: 'macedon', face: 'herald' },
    { id: 'persian-herald', name: 'Herald of the Great King', title: '', side: 'persia', face: 'persian-herald' },
    { id: 'narrator', name: '330 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Alexander, King of Macedon. You have marched all night over the mountain by a shepherd\'s path, and you are at the end of it, above the Persian camp and behind the wall. General Craterus is in front of the wall with the rest of the army, on the left of the map.',
      'Nobody can cross the cliffs. The gorge is three tiles wide, and the wall runs across it: whoever stands on the wall has 3 stars of cover.',
      'On the heights above the gorge, on both sides of it, are archers and men with stones. The slopes give them 2 stars of cover and cost 2 of a unit\'s movement to climb.',
      'The men on the wall and on the heights are all facing General Craterus. Come down on the camp behind them, and send somebody along the back of the wall.',
      'VICTORY: If your infantry captures the Persian camp (it takes two or more turns), then you have won. You also win if you reduce the Persian army below 20% of its strength, but it cannot break until your infantry has begun to take the camp.',
      'DEFEAT: If your army falls below 20% of its strength, or if the Persians still hold their camp at the end of turn 6, when the sun is high, then you will lose.',
    ],
    persia: [
      'You are Ariobarzanes, Satrap of Persis. You have built a wall across the gorge on the road to Persepolis, and some days ago you drove Alexander of Macedon back from it. It is dawn, and there are trumpets on the mountain behind you.',
      'Nobody can cross the cliffs. The gorge is three tiles wide: whoever stands on your wall has 3 stars of cover. General Craterus is in front of it with two brigades of the phalanx, on the left of the map.',
      'Your archers and your stone rollers are on the heights above the gorge, on both sides of it. The slopes give them 2 stars of cover.',
      'Alexander has come over the mountain by a path at the top of the map, with his best infantry and some cavalry. He is above your camp, and your men on the wall have their backs to him.',
      'VICTORY: If you still hold your camp at the end of turn 6, when the sun is high, or if you reduce the Macedonian army below 20% of its strength, then you have won.',
      'DEFEAT: If Macedonian infantry captures your camp, then you will lose. You also lose if your army falls below 20% of its strength, but it cannot break until Macedonian infantry has begun to take the camp.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'The mountains of Persis, first light, in January. Some days ago King Alexander attacked the wall across this gorge from the front, and left his dead under it. Last night he took half of the army up the mountain behind a shepherd.', places: ['The wall'] },
        { speaker: 'shepherd', text: 'King Alexander, that is the camp below us, and that is the back of the wall. The path is for goats, as I told you. Yours is the first army I have seen on it.', to: 'alexander', places: ['The path'] },
        { speaker: 'alexander', text: 'It held, shepherd. You will have thirty talents for it. Sound the trumpets, so that Craterus knows where we are.', to: 'shepherd' },
        { speaker: 'narrator', text: 'General Craterus had been told to keep the fires burning in the camp all night, so that the Persians would count the same army in the morning. He had burned most of a forest.' },
      ],
    },
    {
      id: 'trumpets',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 1,
      lines: [
        { speaker: 'ariobarzanes', text: 'Those trumpets are on the mountain, and the mountain is behind us. Turn the camp round. The wall stays where it is, and so do the men on it.', places: ['The wall'] },
      ],
    },
    {
      id: 'at_the_wall',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'macedon' && !u.routed && u.x === 11 && u.y >= 6 && u.y <= 8),
      lines: [
        { speaker: 'craterus', text: 'King Alexander, I heard the trumpets, and I am at the wall. They are throwing the same stones at us as last time. There are fewer of them, because we kept the others.', to: 'alexander', places: ['The gorge'] },
      ],
    },
    {
      id: 'ptolemy_waits',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'persia' && u.routed),
      lines: [
        { speaker: 'ptolemy', text: 'King Alexander, the first of them are running, and the only way out of this valley that is not a cliff has my three thousand standing in it.', to: 'alexander' },
      ],
    },
    {
      id: 'macedon_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.5,
      lines: [
        { speaker: 'perdiccas', text: 'King Alexander, half of us are down, and the men have not slept or eaten since yesterday. They would like me to mention it.', to: 'alexander' },
        { speaker: 'alexander', text: 'There is breakfast in that camp, Perdiccas. Tell them whose it is.', to: 'perdiccas', places: ['The Persian camp'] },
      ],
    },
    {
      id: 'persia_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5,
      lines: [
        { speaker: 'ariobarzanes', text: 'Half of my men are gone. I built a wall that nobody could get past, and nobody has. I had not thought about the other side of it.' },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'craterus', text: 'King Alexander, the wall is ours, and I am told that it is a very good wall. The road to Persepolis is open.', to: 'alexander' },
      { speaker: 'alexander', text: 'Then we ride tonight, Craterus, before somebody there remembers to empty the treasury.', to: 'craterus' },
      { speaker: 'narrator', text: 'In the real battle the Persians were caught between the column and General Craterus, and those who ran met Ptolemy or the cliffs. King Alexander reached Persepolis before the treasury could be carried off. Arrian says that Ariobarzanes got away into the mountains with a few horsemen. Curtius says that he cut his way through, reached Persepolis first, found the gates shut against him, and turned round.' },
    ],
    persia: [
      { speaker: 'ariobarzanes', text: 'Send to Persepolis: the Gates are shut, and the Macedonian is on both sides of them, which has not helped him.' },
      { speaker: 'narrator', text: 'In the real battle King Alexander came down on the camp at dawn while General Craterus attacked the wall, and the Persians were destroyed between them. Persepolis opened its gates a few days later, with 120,000 talents in its treasury. Four months after that the palace burned down, at the end of a dinner.' },
    ],
  },
};
