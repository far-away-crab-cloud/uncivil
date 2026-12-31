// The siege of Jerusalem, September 29, 1187
//
// One tile is about 80 meters. North is up: the city is in the middle, with its north wall across the map and its east wall down the right side,
// over the valley of Jehoshaphat (the Kidron). The Mount of Olives is on the right. A unit of knights is 14 to 60, one of the others 300 to 3,000.
//
// Sources: the Book of the Conquest of the Holy Land by Saladin (De Expugnatione), by somebody who was wounded in the siege, with an arrow in the
// nose; the Old French continuation of William of Tyre, which knew Balian's side of it; Baha ad-Din (The Life of Saladin, chapter 36, Palestine
// Pilgrims' Text Society, 1897); Ibn al-Athir; and the English Wikipedia's article on the siege.
//
// Where they disagree, or say nothing:
// - Numbers. Baha ad-Din says that there were more than 60,000 people in the city, most of whom had fled there. How many could fight nobody knows: a few
//   thousand townsmen, and by the best known story fewer than 14 knights before Balian made new ones. Saladin's army is usually put at 20,000.
// - The day. The siege began on September 20 on the west side, by the Tower of David. On the 26th Saladin moved to the north and east. His miners
//   brought down a piece of the wall on the 29th, and the city was handed over on October 2. This battle is the 29th.
// - The units, their names and where they stood are this game's guess, but for the place where the wall fell, in the northeast.
// - The market. The three covered streets of the market crossed in the middle of the city. That whoever takes them has the city is this game's rule.
//
// Real, in this game's words: that Balian had given Saladin his word to stay one night only, wrote to be let off it, and was; that his wife and children were seen to the coast by fifty of Saladin's horsemen; that he knighted every boy
// of good family over sixteen, and some thirty or sixty townsmen; that 5,000 bezants and arms were offered to anybody who would guard the breach for
// one night, and nobody was found; that he threatened to burn the city and kill the prisoners, and himself last; and the terms. The rest of the dialog
// is made up, and so are the baker and the miner.
//
// Map legend:  .=plain  ==road  f=olive trees  h=hill  v=the valley  M=the wall  t=houses  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const guard = (x: number, y: number, radius = 1): AIOrder => ({ kind: 'defend', x, y, radius });
const broken = (s: GameState): boolean => !!s.works?.some((w) => w.terrain === 'breach');

export const JERUSALEM: Scenario = {
  id: 'jerusalem-1187',
  title: 'Jerusalem',
  date: 'September 29, 1187',
  blurb:
    'After Hattin there is no army left. There is a city full of people who have fled to it, a wall, and one lord who only came to fetch his wife. ' +
    'Outside is Saladin, with everybody he has.',
  sides: { crusader: { people: 'kingdom', home: 'In Jerusalem' }, ayyubid: { home: 'In Damascus' } },
  terrainNames: { woods: 'Olive trees', hill: 'Hill', ravine: 'Valley of Jehoshaphat', town: 'Houses', objective: 'Objective' },
  width: 22,
  height: 15,
  map: [
    '...hhh....=....f....hh',
    '....hh....=.........hh',
    '.f........=..f.....fhh',
    '.ff.......=.......v.hh',
    '...MMMMMMMMMMMMMM.v.hh',
    '..hM.tt...=..tt.M.v.hh',
    '...M.t....=...t.M.v.hh',
    '...M...t..=*=t..M.v.hh',
    'h..M.tt...=.....M.v.fh',
    'h..M============M.v.fh',
    '...M.t..t.=..tt.M.v.hh',
    '...M.tt...=...t.M.v.hh',
    '...M....t.=.t...M.v.hh',
    '..hM.t..tt=..tt.M.v.hh',
    '..hMMMMMMMMMMMMMM.v.hh',
  ],
  walls: {
    side: 'crusader',
    strength: 30,
    parts: [
      { name: 'the northeast corner', area: [13, 4, 16, 4], strength: 18 },
      { name: 'the northeast corner', area: [16, 5, 16, 6], strength: 18 },
    ],
  },
  labels: [
    { text: 'The Mount of Olives', x: 20.5, y: 7, area: [[20, 0, 21, 14, 'h']] },
    { text: 'The valley of Jehoshaphat', aka: ['the valley'], x: 18, y: 12, area: [[18, 3, 18, 14, 'v']] },
    { text: 'The northeast corner', aka: ['the corner'], x: 14.5, y: 3.6, area: [[13, 4, 16, 4]] },
    { text: 'The Tower of David', aka: ['the tower'], x: 3, y: 9, area: [[3, 9, 3, 9]] },
    { text: 'The Market', aka: ['the market'], x: 11, y: 7 },
  ],
  scenery: [{ kind: 'tents', x: 8, y: 0 }],
  firstSide: 'ayyubid',
  quality: { c_squires: -1, c_townsmen1: -1, c_townsmen2: -1, s_guard: 1, s_mamluks1: 1, s_miners1: 1, s_miners2: 1, s_volunteers: -1 },
  chief: { crusader: 'balian', ayyubid: 'saladin' },
  clock: { from: 6, each: 0.85 },
  climate: { city: 'Jerusalem', month: 8, high: 84, low: 63, wetDays: 0, snowDays: 0, sun: 0.9 },
  turnLimit: 14,
  turnLimitWinner: 'crusader',
  nightfall: 'It is getting dark, and the city has held for one more day. Balian puts on a clean shirt, and goes out to talk to Saladin.',
  routThreshold: { crusader: 0.2, ayyubid: 0.2 },
  objectives: [{ id: 'market', name: 'The Market', x: 11, y: 7, owner: 'crusader', capturedBy: 'ayyubid' }],

  units: [
    // ---- on the wall ----
    { id: 'c_wall1', side: 'crusader', type: 'wallguard', name: 'Tailors of Jerusalem', leader: 'A master tailor', x: 7, y: 4, order: guard(7, 4, 2) },
    { id: 'c_wall2', side: 'crusader', type: 'wallguard', name: 'Butchers of Jerusalem', leader: 'A master butcher', x: 11, y: 4, order: guard(11, 4, 2) },
    { id: 'c_wall3', side: 'crusader', type: 'wallguard', name: 'Smiths of Jerusalem', leader: 'A master smith', x: 14, y: 4, order: guard(14, 4, 2) },
    { id: 'c_wall4', side: 'crusader', type: 'wallguard', name: 'Carpenters of Jerusalem', leader: 'A master carpenter', x: 16, y: 6, order: guard(16, 6, 2) },
    { id: 'c_wall5', side: 'crusader', type: 'wallguard', name: 'Pilgrims from Over the Sea', leader: 'A pilgrim who has missed his ship', x: 16, y: 10, order: guard(16, 10, 2) },
    // ---- behind it ----
    { id: 'c_balian', side: 'crusader', type: 'footknight', name: "Balian's Knights", leader: 'Balian of Ibelin', x: 13, y: 6, order: guard(13, 6, 4) },
    { id: 'c_squires', side: 'crusader', type: 'footknight', name: 'Knights Since Yesterday', leader: 'A squire of sixteen', x: 14, y: 8, order: guard(14, 7, 3) },
    { id: 'c_crossbows1', side: 'crusader', type: 'crossbow', name: 'Crossbowmen of Jerusalem', leader: 'A master of crossbowmen', x: 12, y: 6, order: guard(13, 6, 3) },
    { id: 'c_sergeants', side: 'crusader', type: 'spearman', name: 'Sergeants of the Hospital', leader: 'The brother in charge of the beds', x: 15, y: 6, order: guard(14, 6, 3) },
    { id: 'c_townsmen1', side: 'crusader', type: 'spearman', people: 'baldwin', name: 'Bakers of Jerusalem', leader: 'A baker', x: 10, y: 8, order: guard(11, 7, 3) },
    { id: 'c_townsmen2', side: 'crusader', type: 'spearman', people: 'baldwin', name: 'Refugees of Nablus', leader: 'A baker of Nablus', x: 11, y: 7, order: guard(11, 7, 0) },
    { id: 'c_heraclius', side: 'crusader', type: 'standard', name: "The Patriarch's Procession", leader: 'Heraclius', x: 12, y: 8, order: guard(12, 7, 2) },
    { id: 'c_mangonel', side: 'crusader', type: 'mangonel', name: 'Mangonel of the City', leader: 'A carpenter who has read about it', x: 11, y: 5, order: guard(11, 5, 0) },

    // ---- against the north wall ----
    { id: 's_mangonel1', side: 'ayyubid', type: 'mangonel', name: 'Mangonels, First', leader: 'A master of mangonels', x: 12, y: 1 },
    { id: 's_mangonel2', side: 'ayyubid', type: 'mangonel', name: 'Mangonels, Second', leader: 'A master of mangonels', x: 15, y: 1 },
    { id: 's_miners1', side: 'ayyubid', type: 'miner', name: 'Miners of Aleppo', leader: 'A miner of Aleppo', x: 14, y: 1 },
    { id: 's_bow1', side: 'ayyubid', type: 'bowman', name: 'Archers of Egypt', leader: 'A captain of archers', x: 11, y: 1 },
    { id: 's_bow2', side: 'ayyubid', type: 'bowman', name: 'Archers of Damascus', leader: 'A captain of archers', x: 13, y: 1 },
    { id: 's_bow3', side: 'ayyubid', type: 'bowman', name: 'Archers of Mosul', leader: 'A captain of archers', x: 16, y: 1 },
    { id: 's_foot1', side: 'ayyubid', type: 'spearman', name: 'Spearmen of Damascus', leader: 'An emir of the foot', x: 12, y: 0 },
    { id: 's_foot2', side: 'ayyubid', type: 'spearman', name: 'Spearmen of Egypt', leader: 'An emir of the foot', x: 14, y: 0 },
    { id: 's_foot3', side: 'ayyubid', type: 'spearman', name: 'Spearmen of Aleppo', leader: 'An emir of the foot', x: 16, y: 0 },
    { id: 's_mamluks1', side: 'ayyubid', type: 'footknight', name: 'Royal Mamluks on Foot', leader: 'An emir of the guard', x: 13, y: 0 },
    { id: 's_volunteers', side: 'ayyubid', type: 'spearman', name: 'Volunteers', leader: 'An emir of the volunteers', x: 9, y: 1 },
    { id: 's_guard', side: 'ayyubid', type: 'mamluk', people: 'sultan', name: "The Sultan's Guard", leader: 'Saladin', x: 8, y: 1, order: { kind: 'hold', radius: 1 } },
    { id: 's_drums', side: 'ayyubid', type: 'standard', name: "Saladin's Banners and Drums", leader: 'The master of the drums', x: 11, y: 0 },
    // ---- on the Mount of Olives, against the east wall ----
    { id: 's_mangonel3', side: 'ayyubid', type: 'mangonel', name: 'Mangonels on the Mount of Olives', leader: 'A master of mangonels', x: 19, y: 5 },
    { id: 's_miners2', side: 'ayyubid', type: 'miner', name: 'Miners of Khurasan', leader: 'A miner from Khurasan', x: 19, y: 7 },
    { id: 's_bow4', side: 'ayyubid', type: 'bowman', name: 'Nubian Archers', leader: 'A captain of archers', x: 19, y: 6 },
    { id: 's_afdal', side: 'ayyubid', type: 'footknight', name: "Al-Afdal's Men on Foot", leader: 'Al-Afdal', x: 20, y: 6 },
    { id: 's_foot4', side: 'ayyubid', type: 'spearman', name: 'Spearmen of Mosul', leader: 'An emir of the foot', x: 19, y: 8 },
  ],
  reinforcements: [
    {
      turn: 3, side: 'ayyubid', from: 'north', eventId: 'adil_comes',
      units: [
        { id: 's_adil', side: 'ayyubid', type: 'footknight', name: "Al-Adil's Men on Foot", leader: 'Al-Adil', x: 13, y: 0 },
        { id: 's_foot5', side: 'ayyubid', type: 'spearman', name: 'Spearmen of Cairo', leader: 'An emir of the foot', x: 15, y: 0 },
        { id: 's_foot6', side: 'ayyubid', type: 'spearman', name: 'Spearmen of Harran', leader: 'An emir of the foot', x: 12, y: 0 },
      ],
    },
  ],

  characters: [
    { id: 'balian', name: 'Balian of Ibelin', title: 'He had promised to stay one night', side: 'crusader', units: ['c_balian', 'c_sergeants', 'c_crossbows1'], inPerson: true, bonus: { kind: 'defend', name: 'Let off his promise' } },
    { id: 'heraclius', name: 'Heraclius', title: 'Patriarch of Jerusalem', side: 'crusader', units: ['c_heraclius'] },
    { id: 'maria-comnena', name: 'Maria Comnena', title: "Balian's wife, who used to be Queen of Jerusalem. She is just leaving", side: 'crusader', at: 'c_balian' },
    // the next is made up
    { id: 'baker', name: 'Sir Baker', title: 'A knight since yesterday. He has brought his own helmet', side: 'crusader', units: ['c_townsmen1'] },

    { id: 'saladin', name: 'Saladin', title: 'Sultan of Egypt and Syria', side: 'ayyubid', units: ['s_guard', 's_drums', 's_mamluks1'], inPerson: true, king: true, bonus: { kind: 'defend', name: 'In no hurry' } },
    { id: 'al-afdal', name: 'Al-Afdal', title: "Saladin's eldest son, on the Mount of Olives", side: 'ayyubid', units: ['s_afdal', 's_foot4'] },
    { id: 'al-adil', name: 'Al-Adil', title: "Saladin's brother, with the men from Egypt", side: 'ayyubid', units: ['s_adil', 's_foot5'] },
    // the next is made up
    { id: 'miner', name: 'Miner of Aleppo', title: 'Has looked at the wall', side: 'ayyubid', units: ['s_miners1'], bonus: { kind: 'attack', name: 'Knows where to dig' } },
    { id: 'imad', name: 'Imad al-Din', title: "Saladin's secretary, who was ill and has missed it", side: 'neutral' },
    { id: 'narrator', name: '1187', title: '', side: 'neutral' },
  ],

  briefing: {
    crusader: [
      'You are Balian of Ibelin. You came to Jerusalem to fetch your wife and children, and had given Saladin your word to stay one night only. The people would not let you go. You wrote to Saladin to be let off your promise, and he let you off. He even sent fifty of his horsemen to see your family safely to the coast.',
      'You have hardly any knights, so you have made some. Most of your men were bakers and tailors last week. The city is in the middle of the map, behind its wall. Saladin is at the top, and on the Mount of Olives on the right.',
      'Nobody but your wall guards can stand on the wall. There they have 3 stars of cover, and reach 2 tiles. Point at a piece of wall to see its strength: 30 for most of it, but only 18 at the northeast corner, which has been dug at since Saturday.',
      'His three mangonels and two units of miners bring the wall down: up to 5 off its strength each turn, less when they are hurt. The miners have to come right up to it. Hit them first. Your own mangonel throws over the wall, 2 to 5 tiles far.',
      'When a piece of the wall falls, his men on foot climb in through the breach. Have somebody behind it. He has a great many men, and al-Adil brings three more units on turn 3, so do not spend yours on the way out to meet them.',
      'VICTORY: Hold the market in the middle of the city until the end of turn 14, or reduce the Ayyubid army below 20% of its strength. Then Saladin will have to talk.',
      'DEFEAT: If the Ayyubids take the market (it takes two or more turns), or if your army falls below 20% of its strength, then you will lose.',
    ],
    ayyubid: [
      'You are Saladin. Since Hattin one town after another has opened its gates to you. Jerusalem has not. You offered good terms, and they said that they could not give up this city, whatever you offered. So you have sworn to take it by the sword.',
      'The city is in the middle of the map, behind its wall. You are at the top, with most of your army. Al-Afdal is on the Mount of Olives, on the right. There is a deep valley in front of him that only men on foot can cross.',
      'Nobody can climb the wall. It has to come down. Point at a piece of it to see its strength: 30 for most of it, but only 18 at the northeast corner, where your miners have been digging since Saturday.',
      'Your three mangonels batter the wall from up to 5 tiles away, and your two units of miners when they stand next to it: up to 5 off its strength each turn, less when they are hurt. All of them at one piece of wall is the quickest way in.',
      'The men on the wall reach 2 tiles, and will go for your miners. Your archers reach 3. Use them to keep heads down up there. On turn 3 your brother al-Adil arrives at the top with three more units of men on foot.',
      'VICTORY: Take the market in the middle of the city with men on foot (it takes two or more turns), or reduce the Crusader army below 20% of its strength.',
      'DEFEAT: If the Crusaders still hold the market at the end of turn 14, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Jerusalem, September 29, 1187. For five days Saladin tried the wall on the west side, by the Tower of David. On Saturday the people woke up, saw that his tents were gone, and rang the bells. He had moved to the other side.', places: ['The Tower of David', 'The Mount of Olives'] },
        { speaker: 'balian', text: 'I told Saladin that I would stay one night. I only came to get my wife.' },
        { speaker: 'maria-comnena', text: 'And now I am going home with fifty of his horsemen, and you are staying. I married you for your sense of direction, Balian.', to: 'balian' },
        { speaker: 'baker', text: 'Sir Balian! They say that I am a knight now. Does that come with a horse?', to: 'balian', units: ['c_townsmen1'] },
        { speaker: 'balian', text: 'It comes with a place to stand. Over there, behind the smiths.', to: 'baker', units: ['c_wall3'] },
      ],
    },
    {
      id: 'miners_look',
      trigger: 'turnStart',
      when: (s) => s.active === 'ayyubid' && s.turn === 1 && !!at(s, 's_miners1') && !!at(s, 's_guard'),
      lines: [
        { speaker: 'miner', text: 'It is a good wall, my lord. Whoever built that corner did it on a Friday, though.', to: 'saladin', places: ['The northeast corner'], units: ['s_miners1'] },
        { speaker: 'saladin', text: 'How long do you need?', to: 'miner' },
        { speaker: 'miner', text: 'That depends on what they drop on my head.', to: 'saladin' },
      ],
    },
    {
      id: 'adil_comes',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'al-adil', text: 'I have brought three more regiments, brother, and most of the scholars of Cairo. The scholars would like to know where they will see best.', to: 'saladin', units: ['s_adil', 's_foot5', 's_foot6'] },
        { speaker: 'saladin', text: 'Behind you, and well back. The bakers have a mangonel.', to: 'al-adil', units: ['c_mangonel'] },
      ],
    },
    {
      id: 'patriarch',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn === 2 && !!at(s, 'c_heraclius') && !!at(s, 'c_balian'),
      lines: [
        { speaker: 'heraclius', text: 'I have had the silver taken off the roof over there, Balian, to pay the men. I have never seen so many people learn to use a spear in one afternoon.', to: 'balian' },
        { speaker: 'balian', text: 'They have learned which end to hold, my lord. The rest comes with practice, and I think that they are about to get some.', to: 'heraclius' },
      ],
    },
    {
      id: 'breach',
      trigger: 'afterAction',
      when: broken,
      lines: [
        { speaker: 'miner', text: 'There! They have burned through the props, and down it comes. I always like that part.', to: 'saladin', units: ['s_miners1', 's_miners2'] },
        { speaker: 'baker', text: 'There is a hole in the wall, Sir Balian. About as wide as my shop.', to: 'balian' },
        { speaker: 'balian', text: 'Then stand in it as if it were your shop, and somebody had not paid.', to: 'baker' },
      ],
    },
    {
      id: 'reward',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn >= 5 && broken(s) && !!at(s, 'c_heraclius') && !!at(s, 'c_balian'),
      lines: [
        { speaker: 'heraclius', text: 'I have had it cried in the streets: 5,000 bezants for fifty men who will guard the breach tonight.', to: 'balian' },
        { speaker: 'balian', text: 'And how many have come forward?', to: 'heraclius' },
        { speaker: 'heraclius', text: 'One. He wanted to know whether it was 5,000 each.', to: 'balian' },
      ],
    },
    {
      id: 'inside',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'ayyubid' && u.x >= 4 && u.x <= 15 && u.y >= 5 && u.y <= 13) && !!at(s, 's_afdal') && !!at(s, 's_guard'),
      lines: [
        { speaker: 'al-afdal', text: 'We are in, Father! There are banners of ours inside the wall!', to: 'saladin' },
        { speaker: 'saladin', text: 'Is this like the last time that you told me we had won?', to: 'al-afdal' },
      ],
    },
    {
      id: 'half_gone',
      trigger: 'afterAction',
      when: (s) => left(s, 'crusader') < 0.55 && !!at(s, 'c_balian') && !!at(s, 'c_heraclius'),
      lines: [
        { speaker: 'heraclius', text: 'Balian, he let your wife go, and gave her fifty of his own horsemen to look after her. He is a man you can talk to.', to: 'balian' },
        { speaker: 'balian', text: 'I mean to. But he will listen better if we are still here in the evening.', to: 'heraclius' },
      ],
    },
    {
      id: 'ayyubid_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'ayyubid') < 0.6 && !!at(s, 's_guard') && !!at(s, 's_afdal'),
      lines: [
        { speaker: 'al-afdal', text: 'Father, I was hit on the helmet by a loaf tin.', to: 'saladin' },
        { speaker: 'saladin', text: 'I beat the best knights in the world in one day, and cannot get past the bakers. Nobody is to tell Imad.', to: 'al-afdal' },
      ],
    },
  ],

  outro: {
    crusader: [
      { speaker: 'balian', text: 'Well done, all of you. Now keep the fires going on the wall, so that it looks as if there were more of us.', to: 'baker' },
      { speaker: 'narrator', text: 'In the real siege it ended the same way, with a breach that nobody had yet come through. Balian went to Saladin and asked for terms. When Saladin said no, Balian told him that they would kill their prisoners, burn everything, and then come out and die fighting. Saladin thought about it, and agreed.' },
      { speaker: 'narrator', text: 'Everybody could buy himself free: ten dinars for a man, five for a woman, one for a child. Balian got 7,000 of the poor out for one sum. Saladin, his brother and Balian let thousands more go for nothing. Some 15,000 were left over, and were sold as slaves.' },
      { speaker: 'imad', text: 'I was ill in Damascus, and came on the day after the gates were opened. I have written about it as if I had been there. Everybody says that it is the best part.' },
    ],
    ayyubid: [
      { speaker: 'saladin', text: 'Put guards in every street. If anybody is robbed, I will want to know by whom.', to: 'al-afdal' },
      { speaker: 'narrator', text: 'In the real siege nobody had to fight in the streets. Balian came out to ask for terms, and Saladin, who had sworn to take the city by the sword, let himself be talked round. The gates were opened on October 2. In 1099, when the Crusaders took Jerusalem, they had killed thousands of the people in it. This time nobody was killed.', places: ['The Tower of David'] },
      { speaker: 'narrator', text: 'Everybody could buy himself free: ten dinars for a man, five for a woman, one for a child. Many could not. Saladin and his brother let thousands of the poor go for nothing, but some 15,000 were sold as slaves.' },
      { speaker: 'imad', text: 'I was ill in Damascus, and came on the day after the gates were opened. I have written about it as if I had been there. Everybody says that it is the best part.' },
    ],
  },
};
