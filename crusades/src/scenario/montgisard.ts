// Battle of Montgisard, November 25, 1177
//
// One tile is about 200 meters. North is up: the road from Ascalon and the shore comes in on the left, the road to Ramla leaves at the top, and the
// way back to Egypt goes over the stream at the bottom. A unit of knights is about 50, one of Saladin's horsemen 500 to 1,000, and one on foot 300 to 800.
//
// Sources: William of Tyre, book 21, chapters 19 to 24, who was chancellor of the kingdom and had been the king's teacher; Baha ad-Din (The Life of
// Saladin, Palestine Pilgrims' Text Society, 1897), who had it from Saladin; Ralph of Diceto, who had it from a Templar, and Ibn al-Athir, both as
// Steve Tibble quotes them (medievalists.net, January 2026); and the English Wikipedia's article on the battle.
//
// Where they disagree, or say nothing:
// - Where it was. William calls the place Mons Gisardi. The hill of Gezer, five miles from Ramla, is most often named; Tell es-Safi is another guess.
// - Numbers. William has 375 knights "all told", 80 of them Templars, against 26,000: 8,000 picked men and 18,000 ordinary ones, with 1,000 in saffron
//   yellow round Saladin. He says that the losses among the king's men on foot were not known, so there were some, and not how many: 3,000 or so is a modern
//   estimate. Modern writers doubt the 26,000. Saladin's whole army, counted at a review in 1181, was 6,976 picked horsemen and 1,553 others.
// - What went wrong for Saladin. Baha ad-Din heard from him that the wings were changing places, to have a hill behind them, when the knights charged:
//   those units are not ready on turn 1 here. Ibn al-Athir says that the army was scattered to raid, and too sure of itself. Egyptian writers have the
//   baggage stuck at a stream. All three are in the battle.
// - Who came back. William has Ivelin burn Ramla and shoot at Lydda, and others ride as far as Calcalia. That they come back during the battle is made up.
// - Which wing anybody stood on, on either side, is this game's guess. So are the foot and the crossbowmen, by unit.
// - Taqi al-Din's son Ahmad was killed. Ibn al-Athir tells of it. He speaks here, and nobody jokes about him.
//
// Real, from William, in this game's words: that Saladin asked nobody to watch Ascalon; the hour, about the eighth of the day; that the bishop of
// Bethlehem went in front with the relic of the Cross; the armor thrown into the reeds; the ten days of rain; and the camel. Baldwin was ill with leprosy,
// and his hands were failing. All dialog is made up.
//
// Map legend:  .=plain  ==road  f=woods  h=hill  ~=stream  F=ford  S=marsh  u=plowed mud  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const wait = (untilTurn: number, radius = 1): AIOrder => ({ kind: 'hold', radius, untilTurn });
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });
const near = (s: GameState, side: Side, x: number, y: number, d: number) => s.units.some((u) => u.side === side && !u.routed && Math.abs(u.x - x) + Math.abs(u.y - y) <= d);

export const MONTGISARD: Scenario = {
  id: 'montgisard-1177',
  title: 'Montgisard',
  date: 'November 25, 1177',
  blurb:
    'Saladin has marched up from Egypt with the largest army anybody can remember, and thinks that the King of Jerusalem is shut up in Ascalon behind him. ' +
    'The king is sixteen and very ill. He has got out, with some 375 knights, and has just come over the plain by the hill of Montgisard.',
  sides: { crusader: { people: 'kingdom', home: 'In Jerusalem' }, ayyubid: { home: 'In Cairo' } },
  terrainNames: { river: 'Stream', swamp: 'Reeds', hill: 'Hill', mud: 'Plowed mud', objective: 'Objective' },
  width: 22,
  height: 15,
  map: [
    '.............=....ff..',
    '.............=.....f..',
    '..f..........=........',
    '.ff..........=..h.....',
    '............==.hhh....',
    '............=..hhhh...',
    '............=.hh*hh...',
    '*============..hhh.===',
    '............=..hh..=..',
    '............========..',
    '............=.........',
    '..uu........=..u......',
    '.uuuu......u=uuu......',
    '~~~~~~~~~~~~F~~~SSS...',
    '............=...SSS~~~',
  ],
  labels: [
    { text: 'Road to Ascalon', x: 1, y: 7, area: [[0, 7, 11, 7, '=*']] },
    { text: 'Montgisard', aka: ['the hill of Montgisard'], x: 16, y: 5, area: [[14, 3, 18, 8, 'h*']] },
    { text: 'Road to Ramla', x: 13, y: 0, area: [[12, 0, 13, 6, '=']] },
    { text: 'The baggage', x: 14, y: 11, area: [[13, 10, 15, 12]] },
    { text: 'The reeds', x: 17, y: 13, area: [[16, 13, 18, 14, 'S']] },
  ],
  scenery: [{ kind: 'tents', x: 14, y: 10 }],
  firstSide: 'crusader',
  // how good these are for their kind, from -3 to 3 (src/engine/veterans.ts): William tells Saladin's picked men from the ordinary ones, and the thousand in saffron from both
  quality: { c_templars: 1, s_guard: 1, s_saffron: 1, s_plain1: -1, s_plain2: -1, s_plain3: -1, s_plain4: -1 },
  chief: { crusader: 'baldwin', ayyubid: 'saladin' },
  // 20 minutes a turn, from half past one, the eighth hour of the day, until it is dark
  clock: { from: 13.5, each: 1 / 3 },
  turnLimit: 10,
  turnLimitWinner: 'ayyubid',
  nightfall: "It is dark, and Saladin's army is still between the king and Jerusalem.",
  // the rain began the day after
  skies: { 1: 'clear', 2: 'clear', 3: 'clear', 4: 'cloudy', 5: 'cloudy', 6: 'cloudy', 7: 'cloudy', 8: 'cloudy', 9: 'cloudy', 10: 'cloudy' },
  routThreshold: { crusader: 0.2, ayyubid: 0.2 },
  heart: {
    ayyubid: { unit: 's_guard', lost: 'Saladin has left the field, and his army has seen him go.', routs: true },
  },
  unready: { units: ['s_plain1', 's_plain2', 's_plain3', 's_plain4', 's_taqi', 's_ahmad'], from: 1, until: 1, why: 'Changing places: not ready for an attack' },
  objectives: [
    { id: 'hill', name: 'Montgisard', x: 16, y: 6, owner: 'ayyubid', capturedBy: 'crusader', worth: 5 },
    { id: 'road', name: 'The road to Ascalon', x: 0, y: 7, owner: 'crusader', capturedBy: 'ayyubid' },
  ],

  units: [
    // ---- the knights, in front ----
    { id: 'c_templars', side: 'crusader', type: 'brother', name: 'Knights Templar', leader: 'Odo of Saint-Amand', x: 5, y: 7 },
    { id: 'c_raynald', side: 'crusader', type: 'knight', name: 'Knights of the Land Beyond the Jordan', leader: 'Raynald of Châtillon', x: 5, y: 6 },
    { id: 'c_ramla', side: 'crusader', type: 'knight', name: 'Knights of Ramla', leader: 'Baldwin of Ramla', x: 5, y: 5 },
    { id: 'c_balian', side: 'crusader', type: 'knight', name: 'Knights of Ibelin', leader: 'Balian of Ibelin', x: 5, y: 8 },
    { id: 'c_sidon', side: 'crusader', type: 'knight', name: 'Knights of Sidon', leader: 'Reginald of Sidon', x: 4, y: 9 },
    { id: 'c_joscelin', side: 'crusader', type: 'knight', name: "The Seneschal's Knights", leader: 'Count Joscelin', x: 4, y: 5 },
    // ---- the king, and the relic of the Cross ----
    { id: 'c_king', side: 'crusader', type: 'knight', people: 'baldwin', name: "The King's Knights", leader: 'King Baldwin', x: 4, y: 7 },
    { id: 'c_cross', side: 'crusader', type: 'standard', name: 'The Cross and Its Guard', leader: 'Bishop Albert', x: 3, y: 7 },
    // ---- those who came up behind on foot, and the turcopoles ----
    { id: 'c_ascalon', side: 'crusader', type: 'spearman', name: 'Spearmen of Ascalon', leader: 'A sergeant of Ascalon', x: 3, y: 6 },
    { id: 'c_jerusalem', side: 'crusader', type: 'spearman', name: 'Spearmen of Jerusalem', leader: 'A sergeant of Jerusalem', x: 3, y: 8 },
    { id: 'c_gaza', side: 'crusader', type: 'spearman', name: 'Sergeants of Gaza', leader: 'A sergeant of the Temple', x: 1, y: 7, order: stay() },
    { id: 'c_crossbows', side: 'crusader', type: 'crossbow', name: 'Crossbowmen of Ascalon', leader: 'A master of crossbowmen', x: 2, y: 6 },
    { id: 'c_crossbows2', side: 'crusader', type: 'crossbow', name: 'Crossbowmen of Jerusalem', leader: 'A master of crossbowmen', x: 2, y: 8 },
    { id: 'c_turcopoles', side: 'crusader', type: 'mountedbow', name: 'Turcopoles', leader: 'The Turcopolier', x: 4, y: 10 },

    // ---- Saladin, at the foot of the hill ----
    { id: 's_guard', side: 'ayyubid', type: 'mamluk', people: 'sultan', name: "The Sultan's Guard", leader: 'Saladin', x: 14, y: 7, order: stay() },
    { id: 's_saffron', side: 'ayyubid', type: 'mamluk', name: 'Mamluks in Saffron', leader: 'An emir of the guard', x: 13, y: 8, order: stay(2) },
    { id: 's_drums', side: 'ayyubid', type: 'standard', name: "Saladin's Banners and Drums", leader: 'The master of the drums', x: 15, y: 7, order: stay(0) },
    { id: 's_archers', side: 'ayyubid', type: 'bowman', name: 'Nubian Archers', leader: 'A captain of the Nubians', x: 14, y: 5, order: stay() },
    { id: 's_kurds', side: 'ayyubid', type: 'raider', name: "Isa's Kurds", leader: 'Isa al-Hakkari', x: 14, y: 9, order: wait(2, 2) },
    // ---- the wings, which are changing places ----
    { id: 's_taqi', side: 'ayyubid', type: 'mamluk', name: "Taqi al-Din's Horsemen", leader: 'Taqi al-Din', x: 11, y: 5 },
    { id: 's_ahmad', side: 'ayyubid', type: 'mamluk', name: "Ahmad's Horsemen", leader: 'Ahmad', x: 11, y: 4 },
    { id: 's_plain1', side: 'ayyubid', type: 'mamluk', name: 'Horsemen of Egypt, First', leader: 'An emir of Egypt', x: 10, y: 6 },
    { id: 's_plain2', side: 'ayyubid', type: 'mamluk', name: 'Horsemen of Egypt, Second', leader: 'An emir of Egypt', x: 11, y: 7 },
    { id: 's_plain3', side: 'ayyubid', type: 'mamluk', name: 'Horsemen of Egypt, Third', leader: 'An emir of Egypt', x: 10, y: 9 },
    { id: 's_plain4', side: 'ayyubid', type: 'mamluk', name: 'Horsemen of Egypt, Fourth', leader: 'An emir of Egypt', x: 11, y: 10 },
    { id: 's_turks', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans', leader: 'A chief of the Turkomans', x: 10, y: 3 },
    // ---- the baggage, stuck on this side of the stream ----
    { id: 's_baggage', side: 'ayyubid', type: 'spearman', name: 'Baggage Guard, First', leader: 'An emir of the baggage', x: 13, y: 11, order: wait(4) },
    { id: 's_baggage2', side: 'ayyubid', type: 'spearman', name: 'Baggage Guard, Second', leader: 'An emir of the baggage', x: 14, y: 11, order: wait(4) },
  ],

  reinforcements: [
    {
      turn: 3, side: 'ayyubid', from: 'north', eventId: 'ivelin_back',
      units: [
        { id: 's_ivelin', side: 'ayyubid', type: 'raider', name: "Ivelin's Riders", leader: 'Ivelin the Armenian', x: 13, y: 0 },
        { id: 's_ramlaturks', side: 'ayyubid', type: 'mountedbow', name: 'Raiders Back From Ramla', leader: 'A chief of the Turkomans', x: 12, y: 0 },
      ],
    },
    {
      turn: 5, side: 'ayyubid', from: 'north', eventId: 'lydda_back',
      units: [
        { id: 's_lydda', side: 'ayyubid', type: 'mamluk', name: 'Horsemen Back From Lydda', leader: 'An emir of Egypt', x: 13, y: 0 },
        { id: 's_lyddaturks', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans Back From Lydda', leader: 'A chief of the Turkomans', x: 14, y: 0 },
      ],
    },
    {
      turn: 7, side: 'ayyubid', from: 'east',
      units: [
        { id: 's_calcalia', side: 'ayyubid', type: 'mamluk', name: 'Horsemen Back From Calcalia', leader: 'An emir of Egypt', x: 21, y: 7 },
        { id: 's_bedouin', side: 'ayyubid', type: 'raider', people: 'bedouin', name: 'Bedouin Riders', leader: 'A sheikh of the Bedouin', x: 21, y: 8 },
      ],
    },
  ],

  characters: [
    { id: 'baldwin', name: 'King Baldwin', title: 'King of Jerusalem, sixteen years old', side: 'crusader', units: ['c_king'], inPerson: true, king: true, bonus: { kind: 'attack', name: 'Sixteen, and in front' } },
    { id: 'raynald', name: 'Raynald of Châtillon', title: 'Lord of the land beyond the Jordan', side: 'crusader', units: ['c_raynald'], bonus: { kind: 'attack', name: 'Fifteen years in a dungeon' } },
    { id: 'odo', name: 'Odo of Saint-Amand', title: 'Master of the Temple', side: 'crusader', units: ['c_templars', 'c_gaza'], bonus: { kind: 'attack', name: 'Straight for the Sultan' } },
    { id: 'baldwin-ramla', name: 'Baldwin of Ramla', title: 'Lord of Ramla, which is on fire', side: 'crusader', units: ['c_ramla'] },
    { id: 'balian', name: 'Balian of Ibelin', title: 'His younger brother', side: 'crusader', units: ['c_balian'] },
    { id: 'reginald', name: 'Reginald of Sidon', title: 'Lord of Sidon', side: 'crusader', units: ['c_sidon'] },
    { id: 'joscelin', name: 'Count Joscelin', title: "The king's uncle, and Seneschal", side: 'crusader', units: ['c_joscelin'] },
    { id: 'albert', name: 'Bishop Albert', title: 'Bishop of Bethlehem', side: 'crusader', at: 'c_cross' },
    // the next two are made up
    { id: 'old-sergeant', name: 'Old Sergeant', title: 'Spearmen of Jerusalem', side: 'crusader', units: ['c_jerusalem'] },
    { id: 'arbalester', name: 'Crossbowman', title: 'Crossbowmen of Jerusalem', side: 'crusader', units: ['c_crossbows2'] },

    { id: 'saladin', name: 'Saladin', title: 'Sultan of Egypt and Syria', side: 'ayyubid', units: ['s_guard', 's_saffron', 's_drums'], inPerson: true, king: true, bonus: { kind: 'defend', name: 'A thousand men in saffron' } },
    { id: 'taqi-al-din', name: 'Taqi al-Din', title: "Saladin's nephew", side: 'ayyubid', units: ['s_taqi'], bonus: { kind: 'attack', name: 'He rode at the Templars' } },
    { id: 'ahmad', name: 'Ahmad', title: "Taqi al-Din's son", side: 'ayyubid', units: ['s_ahmad'] },
    { id: 'isa', name: 'Isa al-Hakkari', title: 'A judge, in a mail shirt', side: 'ayyubid', units: ['s_kurds'] },
    { id: 'ivelin', name: 'Ivelin the Armenian', title: 'He is burning Ramla', side: 'ayyubid', units: ['s_ivelin'], bonus: { kind: 'march', name: 'Ahead of everybody' } },
    // the next two are made up
    { id: 'drummer-on-camel', name: 'Drummer', title: 'On the camel by the banners', side: 'ayyubid', at: 's_drums' },
    { id: 'archer-captain', name: 'Archer Captain', title: 'Nubian archers', side: 'ayyubid', units: ['s_archers'] },
    { id: 'narrator', name: '1177', title: '', side: 'neutral' },
  ],

  briefing: {
    crusader: [
      "You are Baldwin, King of Jerusalem. You are sixteen, and have been ill since you were nine. Saladin has marched past you toward Jerusalem with his whole army, and left nobody to watch the gate of Ascalon. So you have come out of it, with some 375 knights and whoever could follow on foot.",
      "Saladin's army is on the right, at the foot of the hill of Montgisard. It is far larger than yours, but half of it is away to rob the villages. The rest was changing places when you came in sight. Six units of its horsemen are not ready: on turn 1 they do not strike back, and they lose their first turn.",
      'You will not have a better turn than the first. Your knights are at the left, in front. Their charge does 35% more damage, if they start 2 tiles away or more and hit somebody in the open.',
      "The rest of Saladin's army comes back: from Ramla by the road at the top on turn 3, from Lydda on turn 5, and from the right on turn 7. Then you will be fighting all of it.",
      'You ride with your knights. The bishop of Bethlehem goes with you, with the relic of the Cross: units beside him are far steadier.',
      "VICTORY: Drive Saladin from the field. If his own unit, the Sultan's Guard, is destroyed or routed, his army goes with him. You also win if you take Montgisard, the hill behind him, with men on foot (it takes two or more turns), or reduce his army below 20% of its strength.",
      'DEFEAT: If the Ayyubids take the road to Ascalon, at the left edge of the map, if your army falls below 20% of its strength, or if none of this has been decided by the end of turn 10, when it is dark, then you will lose.',
    ],
    ayyubid: [
      'You are Saladin, Sultan of Egypt and Syria. You have marched up from Egypt while the best of the kingdom\'s knights are away in the north. King Baldwin, a sick boy of sixteen, had shut himself up in Ascalon, and you marched on for Jerusalem without him.',
      'It seems that he has come out. His knights are at the left edge of the map, a few hundred of them, and they are about to charge. Your wings were just changing places, to have the hill of Montgisard behind them. Those six units are not ready: on turn 1 they do not strike back, and they lose their first turn.',
      'You told your men that they could go and raid, and they have. They come back by the road at the top on turn 3 and turn 5, and from the right on turn 7. Until then, hold on with what you have.',
      'You are at the foot of the hill, with your guard. If your own unit is destroyed or routed, your army will run with you. Knights charge hardest in the open, so do not stay where they have room to: on the hill their charge does no more than any other attack.',
      'Your horsemen can shoot from 2 tiles away. A knight who has charged stands alone and tired in front of your line. That is the time to go for him, from all sides.',
      "VICTORY: Take the road to Ascalon, at the left edge of the map, with men on foot (it takes two or more turns), or reduce the Crusader army below 20% of its strength. You also win if you are still there at the end of turn 10, when it is dark.",
      "DEFEAT: If your own unit, the Sultan's Guard, is destroyed or routed, if the Crusaders take Montgisard, the hill behind you, or if your army falls below 20% of its strength, then you will lose.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'The plain south of Ramla, November 25, 1177, about half past one. For a week there have been fires on every side. In Jerusalem the people have moved into the Tower of David with whatever they could carry.', places: ['Road to Ramla'] },
        { speaker: 'isa', text: 'My lord, there are riders on the road from Ascalon. They have banners, and a cross in front of them.', to: 'saladin', places: ['Road to Ascalon'] },
        { speaker: 'saladin', text: 'From Ascalon? That is the boy king. Who did we leave to watch him?', to: 'isa' },
        { speaker: 'isa', text: 'We were going to leave somebody, my lord. Then we agreed that he was too ill to be worth it.', to: 'saladin' },
        { speaker: 'saladin', text: 'Has anybody told him that?', to: 'isa' },
      ],
    },
    {
      id: 'king_down',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn === 1 && !!at(s, 'c_king') && !!at(s, 'c_raynald'),
      lines: [
        { speaker: 'joscelin', text: 'Nephew, there are more of them than I can count. I say that as the Seneschal. Counting is my office.', to: 'baldwin', units: ['s_plain1', 's_plain2', 's_plain3', 's_plain4'] },
        { speaker: 'baldwin', text: 'Then stop, uncle, and look at them instead. Their right wing is going left and their left wing is going right, and they have met in the middle. When will we find them like that again?', to: 'joscelin' },
        { speaker: 'raynald', text: 'I have sat in a dungeon in Aleppo for fifteen years, sire, thinking of a moment like this one. May I go first?', to: 'baldwin' },
        { speaker: 'narrator', text: 'The king had himself helped down from his horse and knelt before the relic of the Cross, with his army around him. Then they helped him up again. He could not close his right hand, and rode with his knees.' },
      ],
    },
    {
      id: 'templars_go',
      trigger: 'afterAction',
      when: (s) => s.active === 'crusader' && !!at(s, 'c_templars') && at(s, 'c_templars')!.x >= 9,
      lines: [
        { speaker: 'odo', text: 'Do not look to the right or the left, brothers. There is a man over there with a thousand others around him, all in yellow. He is the one we want. Everybody else is in the way.', to: '', units: ['c_templars', 's_guard'] },
        { speaker: 'narrator', text: 'A Templar who was there told an English chronicler about it: some 84 of them rode in one block at the place where Saladin stood, and never turned aside.' },
      ],
    },
    {
      id: 'sort_out',
      trigger: 'turnStart',
      when: (s) => s.active === 'ayyubid' && s.turn === 1 && !!at(s, 's_taqi') && !!at(s, 's_guard'),
      lines: [
        { speaker: 'taqi-al-din', text: 'Uncle, my wing has arrived where the other wing was. The other wing has not left yet.', to: 'saladin', units: ['s_taqi', 's_plain1', 's_plain2'] },
        { speaker: 'saladin', text: 'Then stay where you are, and tell everybody that this is what I ordered.', to: 'taqi-al-din' },
      ],
    },
    {
      id: 'ahmad_first',
      trigger: 'turnStart',
      when: (s) => s.active === 'ayyubid' && s.turn === 2 && !!at(s, 's_ahmad') && !!at(s, 's_taqi'),
      lines: [
        { speaker: 'ahmad', text: 'Father, I went in among them, and I have come back.', to: 'taqi-al-din', units: ['s_ahmad'] },
        { speaker: 'taqi-al-din', text: 'I saw it. So did the Sultan. Go again, and keep beside me this time.', to: 'ahmad' },
      ],
    },
    {
      id: 'ivelin_back',
      trigger: 'turnStart',
      when: () => false,
      lines: [
        { speaker: 'ivelin', text: 'We are back from Ramla, my lord. It was empty. Everybody had gone, so we burned it.', to: 'saladin', places: ['Road to Ramla'], units: ['s_ivelin', 's_ramlaturks'] },
        { speaker: 'baldwin-ramla', text: 'That was my house. I have just had the roof done.', to: 'balian' },
        { speaker: 'balian', text: 'It was always too large for you, brother. There they are. Shall we ask them about the roof?', to: 'baldwin-ramla' },
      ],
    },
    {
      id: 'lydda_back',
      trigger: 'turnStart',
      when: () => false,
      lines: [
        { speaker: 'drummer-on-camel', text: 'There are more of ours on the road from Lydda, my lord. They have two hundred sheep with them, and do not want to leave them.', to: 'saladin', places: ['Road to Ramla'], units: ['s_lydda', 's_lyddaturks'] },
        { speaker: 'saladin', text: 'Tell them that the sheep will be here afterward. I should like to be able to say the same of us.', to: 'drummer-on-camel' },
      ],
    },
    {
      id: 'arbalester_mud',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn === 3 && !!at(s, 'c_jerusalem') && !!at(s, 'c_crossbows2'),
      lines: [
        { speaker: 'arbalester', text: 'Sergeant, the knights have gone. All of them, straight into the middle of that army.', to: 'old-sergeant' },
        { speaker: 'old-sergeant', text: 'They do that, lad. We walk after them, and see whose turn it is to be surrounded.', to: 'arbalester', units: ['c_jerusalem', 'c_crossbows2'] },
      ],
    },
    {
      id: 'king_near',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn >= 3 && !!at(s, 'c_king') && !!at(s, 'c_sidon') && near(s, 'ayyubid', at(s, 'c_king')!.x, at(s, 'c_king')!.y, 1),
      lines: [
        { speaker: 'reginald', text: 'Sire, a king should be a little way behind his knights. All the books say so.', to: 'baldwin', units: ['c_king'] },
        { speaker: 'baldwin', text: 'The people who wrote them had more time than I have, Reginald.', to: 'reginald' },
      ],
    },
    {
      id: 'saladin_pressed',
      trigger: 'turnStart',
      when: (s) => s.active === 'ayyubid' && !!at(s, 's_guard') && !!at(s, 's_kurds') && near(s, 'crusader', at(s, 's_guard')!.x, at(s, 's_guard')!.y, 2),
      lines: [
        { speaker: 'isa', text: 'My lord, one of the Templars was so near just now that I could have read him the law.', to: 'saladin', units: ['s_guard'] },
        { speaker: 'saladin', text: 'And what does the law say, Isa?', to: 'isa' },
        { speaker: 'isa', text: 'That it is allowed to go and stand on the hill, my lord. Horses do not like to charge up one.', to: 'saladin', places: ['Montgisard'] },
      ],
    },
    {
      id: 'ayyubid_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'ayyubid') < 0.55 && !!at(s, 's_drums') && !!at(s, 's_guard'),
      lines: [
        { speaker: 'drummer-on-camel', text: 'My lord, the men by the stream are throwing their mail shirts into the reeds, so as to run faster.', to: 'saladin', places: ['The reeds'] },
        { speaker: 'saladin', text: 'Is that camel of yours a fast one?', to: 'drummer-on-camel' },
        { speaker: 'drummer-on-camel', text: 'She has never been asked, my lord.', to: 'saladin', units: ['s_drums'] },
      ],
    },
    {
      id: 'crusader_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'crusader') < 0.5 && !!at(s, 'c_joscelin') && !!at(s, 'c_king'),
      lines: [
        { speaker: 'joscelin', text: 'Nephew, I can count us now without any trouble.', to: 'baldwin', units: ['c_king', 'c_joscelin'] },
        { speaker: 'baldwin', text: 'And the road to Ascalon is still open behind us, uncle. You may take it, if you like. I am too tired to go back all that way.', to: 'joscelin', places: ['Road to Ascalon'] },
      ],
    },
  ],

  outro: {
    crusader: [
      { speaker: 'joscelin', text: 'I have counted again, sire. I did it twice. We have won.', to: 'baldwin' },
      { speaker: 'baldwin', text: 'Good. Somebody help me down, please. Then somebody go after them.', to: 'joscelin' },
      { speaker: 'narrator', text: 'This is how the real battle went too. The knights charged while Saladin\'s wings were changing places. It hung in the balance for a while, and then his army broke. The mamluks in saffron died around him almost to a man, and gave him time to get away. The chase went on for twelve miles, until it was dark.', places: ['Montgisard'] },
      { speaker: 'narrator', text: 'The next day it began to rain, and it rained for ten days. Saladin is said to have come home to Egypt on a camel, with about a hundred riders. The Hospital in Jerusalem counted 1,100 dead and 750 wounded of the king\'s army. Baldwin was not yet seventeen. He lived for seven more years, and Saladin did not take Jerusalem while he did.' },
    ],
    ayyubid: [
      { speaker: 'isa', text: 'The road to Jerusalem is open, my lord. What shall I write to Cairo?', to: 'saladin' },
      { speaker: 'saladin', text: 'That we have won. And write it down for me, somewhere I will find it, that next time somebody is to watch the gate.', to: 'isa' },
      { speaker: 'narrator', text: "In the real battle it went the other way. The knights charged while Saladin's wings were changing places, and his army never got into order again. Taqi al-Din rode at them to stop them, and lost his son Ahmad. The guard in saffron died almost to a man, so that Saladin could get away. Isa al-Hakkari lost his way in the dark and was taken. Saladin paid a fortune for him, and got him back.", places: ['Montgisard'] },
      { speaker: 'narrator', text: 'Saladin came home to Egypt with a few men, through ten days of rain and cold. He wrote to his brother that they had come within a hair of the end more than once, and had been kept alive for something. Ten years later he had Jerusalem.' },
    ],
  },
};
