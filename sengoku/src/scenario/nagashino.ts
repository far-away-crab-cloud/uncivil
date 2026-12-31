// The battle of Nagashino, June 28, 1575 (the 21st day of the 5th month of Tensho 3; some count it as June 29)
//
// One tile is about 300 meters. North is up. Nagashino Castle is on the right, in the fork of two rivers. The plain of Shitaragahara, where the great battle was, is two
// and a half miles west of it, on both banks of a brook, the Rengogawa. A unit is some 200 to 3,000 men.
//
// Sources: the English and the Japanese Wikipedia on the battle and on the people in it. They draw on the Shincho-ko ki, whose writer Ota Gyuichi served Nobunaga.
//
// Where they disagree, or say nothing:
// - The guns. Ota wrote that about a thousand picked gunners stood in front, and five hundred went with Sakai. One copy of his book has 3,000, and somebody has changed the figure. That they fired in
//   three ranks, one after the other, is in books from the 1600s on, and not in his. The game has four units of gunners on the plain, and one with Sakai.
// - Numbers. Nobunaga had 30,000 and Ieyasu 8,000, by most accounts, and Katsuyori 15,000, of whom 12,000 went west. Other lists have as many as 72,000 against 20,000.
// - How it was fought. Whether the Takeda rode at the fence, or got down and walked as the Oda did, is argued about. Here they can do either.
// - Where each of them stood, but for Ieyasu and Okubo in the south, Nobunaga behind the middle, and Sakuma, Hideyoshi and the others in the north, is this game's guess. So is who held which fort.
// - The time: from early in the morning until about two in the afternoon. Sakai took the forts at dawn, before it, or at about eight.
//
// Real, in this game's words, or as the chronicles tell it: Torii Suneemon, who swam out through the nets to fetch help, was caught on his way back, and called out from the cross that help was
// coming, though he had been promised his life for saying that it was not; Sakai's plan, which Nobunaga is said to have laughed at in front of everybody, and to have ordered in private; the fence; that Baba, Yamagata and Naito
// had advised Katsuyori to go home, and drank a cup of water together before the battle; that Yamagata was shot, and that Baba covered the retreat until his lord was out of sight; that
// Okudaira Sadamasa held the castle with 500 men, and was given a daughter of Ieyasu and a part of Nobunaga's own name.
// The rest of the dialog is made up.
//
// Map legend:  .=grass  ==road  f=pine woods  h=hill  ^=mountain  u=rice paddy  x=horse fence  W=palisade  o=farm  t=village  ~=river  F=ford  B=bridge  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });
const fallen = (s: GameState, id: string) => !!s.objectives.find((o) => o.id === id && o.owner === o.capturedBy);

export const NAGASHINO: Scenario = {
  id: 'nagashino-1575',
  title: 'Nagashino',
  date: 'June 28, 1575',
  blurb:
    'Takeda Katsuyori has the finest horsemen in Japan, and the castle of Nagashino nearly in his hand. Oda Nobunaga and Tokugawa Ieyasu have come to save it with 38,000 men, and have stopped two miles ' +
    'away, behind a brook. There they are putting up a fence. It is not a very good fence. Behind it stand a thousand men with matchlocks.',
  sides: {
    unifier: { name: 'Oda', they: 'the Oda', theirs: "the Oda's", heads: 'Oda', cause: 'Oda army', brief: 'Oda', letter: 'O', home: 'In Gifu', people: 'unifier' },
    warlord: { name: 'Takeda', they: 'the Takeda', theirs: "the Takeda's", heads: 'Takeda', cause: 'Takeda army', brief: 'Takeda', letter: 'K', home: 'In Kofu', people: 'takeda' },
  },
  terrainNames: { town: 'Houses', woods: 'Pine woods', objective: 'Objective', river: 'Deep water', ford: 'Shallow water' },
  width: 22,
  height: 15,
  map: [
    'fff.f^.~.ff^fff.~ff^ff',
    'hh.....~..hh..f~~..f.f',
    'hhh...xFu......~.....f',
    'f.....x~uu..hh.~....h.',
    '.h.....F.....*hF.....h',
    'hh*...xFuo...h.~...th.',
    '......xFu......~......',
    '=======B=======BWWW.~~',
    'f.hh..xFuu.hh..~W*W~F.',
    '.hh...x~uuo.h..~~~F~..',
    '.......Fu.....~~hffhfh',
    'ff.t..xF...~~F~hhhhWhf',
    '..f.uu.~..~~h.WhW*Wffh',
    '....~~~~~F~f.....h.hff',
    '...~~......hffhffhffhf',
  ],
  labels: [
    { text: 'Nagashino Castle', aka: ['Nagashino', 'the castle'], x: 17, y: 8, area: [[16, 7, 18, 8]] },
    { text: 'Tobigasu', aka: ['the forts', 'Mount Tobigasu'], x: 17, y: 12, area: [[14, 11, 19, 12]] },
    { text: "Katsuyori's Camp", x: 13, y: 4 },
    { text: "Nobunaga's Camp", aka: ['Chausuyama'], x: 2, y: 5 },
    { text: 'Rengogawa', aka: ['the brook'], x: 7, y: 1 },
    { text: 'Shitaragahara', aka: ['the plain'], x: 10, y: 6 },
  ],
  firstSide: 'unifier',
  // the garrison had held out for weeks. Yamagata's and Obata's men wore red, and had fought for Shingen, as Baba's had
  quality: { t_okudaira: 1, t_honda: 1, t_okubo: 1, k_yamagata: 1, k_yamagatafoot: 1, k_baba: 1, k_naito: 1, k_obata: 1, k_fort: -1 },
  chief: { unifier: 'nobunaga', warlord: 'katsuyori' },
  // from six in the morning until three in the afternoon
  clock: { from: 6, each: 0.75 },
  skies: { 1: 'cloudy', 4: 'clear' },
  turnLimit: 12,
  turnLimitWinner: 'unifier',
  nightfall: 'It is three in the afternoon. The fence is still there, and so is Nagashino Castle, and between the two lies most of what was the best army in Japan.',
  routThreshold: { unifier: 0.2, warlord: 0.2 },
  objectives: [
    { id: 'tobigasu', name: 'Tobigasu', x: 17, y: 12, owner: 'warlord', capturedBy: 'unifier' },
    { id: 'katsuyoris', name: "Katsuyori's Camp", x: 13, y: 4, owner: 'warlord', capturedBy: 'unifier' },
    { id: 'nagashino', name: 'Nagashino Castle', x: 17, y: 8, owner: 'unifier', capturedBy: 'warlord' },
    { id: 'chausuyama', name: "Nobunaga's Camp", x: 2, y: 5, owner: 'unifier', capturedBy: 'warlord' },
  ],
  needsAll: ['unifier', 'warlord'],
  // Katsuyori got away, and here the battle goes on without him
  heart: {
    unifier: { unit: 'o_nobunaga', lost: 'Oda Nobunaga has been killed behind his own fence. Half the lords of Japan send their congratulations to Takeda Katsuyori, and the other half begin to pack.' },
  },

  units: [
    // ---- Nobunaga, on the hill ----
    { id: 'o_nobunaga', side: 'unifier', type: 'kiba', people: 'nobunaga', name: "Nobunaga's Horse Guards", leader: 'Oda Nobunaga', x: 2, y: 5, order: stay(1) },
    { id: 'o_umbrella', side: 'unifier', type: 'umajirushi', name: 'The Golden Umbrella', leader: 'Whoever is strongest today', x: 3, y: 6 },
    { id: 'o_nobutada', side: 'unifier', type: 'hatamoto', name: "Nobutada's Foot Guards", leader: 'Oda Nobutada', x: 2, y: 3 },
    // ---- the fence, from the north ----
    { id: 'o_sakuma', side: 'unifier', type: 'yari', name: "Sakuma Nobumori's Spears", leader: 'Sakuma Nobumori', x: 5, y: 2, order: stay(1) },
    { id: 'o_hashiba', side: 'unifier', type: 'samurai', name: "Hashiba Hideyoshi's Men", leader: 'Hashiba Hideyoshi', x: 4, y: 2 },
    { id: 'o_sassa', side: 'unifier', type: 'teppo', name: "Sassa Narimasa's Gunners", leader: 'Sassa Narimasa', x: 5, y: 3, order: stay(1) },
    { id: 'o_takigawa', side: 'unifier', type: 'yari', name: "Takigawa Kazumasu's Spears", leader: 'Takigawa Kazumasu', x: 5, y: 4, order: stay(1) },
    { id: 'o_maeda', side: 'unifier', type: 'teppo', name: "Maeda Toshiie's Gunners", leader: 'Maeda Toshiie', x: 5, y: 5, order: stay(1) },
    { id: 'o_nonomura', side: 'unifier', type: 'teppo', name: "Nonomura's Gunners", leader: 'Nonomura Masanari', x: 5, y: 6, order: stay(1) },
    { id: 'o_niwa', side: 'unifier', type: 'yari', name: "Niwa Nagahide's Spears", leader: 'Niwa Nagahide', x: 5, y: 7, order: stay(1) },
    { id: 'o_shibata', side: 'unifier', type: 'samurai', name: "Shibata Katsuie's Men", leader: 'Shibata Katsuie', x: 4, y: 6 },
    // ---- the Tokugawa, in the south ----
    { id: 't_ieyasu', side: 'unifier', type: 'kiba', people: 'ieyasu', name: "Ieyasu's Horse Guards", leader: 'Tokugawa Ieyasu', x: 3, y: 9 },
    { id: 't_fan', side: 'unifier', type: 'umajirushi', people: 'tokugawa', name: 'The Golden Fan', leader: 'Whoever is strongest today', x: 4, y: 9 },
    { id: 't_okubo', side: 'unifier', type: 'teppo', people: 'tokugawa', name: "Okubo Tadayo's Gunners", leader: 'Okubo Tadayo', x: 5, y: 9, order: stay(1) },
    { id: 't_ishikawa', side: 'unifier', type: 'yari', people: 'tokugawa', name: "Ishikawa Kazumasa's Spears", leader: 'Ishikawa Kazumasa', x: 5, y: 10, order: stay(1) },
    { id: 't_honda', side: 'unifier', type: 'samurai', people: 'ieyasu', name: "Honda Tadakatsu's Men", leader: 'Honda Tadakatsu', x: 4, y: 10 },
    // ---- Sakai's men, over the mountains in the night ----
    { id: 't_sakai', side: 'unifier', type: 'samurai', people: 'tokugawa', name: "Sakai Tadatsugu's Men", leader: 'Sakai Tadatsugu', x: 16, y: 14 },
    { id: 't_sakaiyari', side: 'unifier', type: 'yari', people: 'tokugawa', name: 'Spears of East Mikawa', leader: 'Sakai Tadatsugu', x: 14, y: 14 },
    { id: 't_matsudaira', side: 'unifier', type: 'samurai', people: 'tokugawa', name: "Matsudaira Koretada's Men", leader: 'Matsudaira Koretada', x: 18, y: 14 },
    { id: 'o_kanamori', side: 'unifier', type: 'teppo', name: "Kanamori Nagachika's Gunners", leader: 'Kanamori Nagachika', x: 15, y: 14 },
    // ---- in the castle ----
    { id: 't_okudaira', side: 'unifier', type: 'yari', people: 'tokugawa', name: 'Garrison of Nagashino', leader: 'Okudaira Sadamasa', x: 17, y: 8, order: stay(0) },
    { id: 't_castleguns', side: 'unifier', type: 'teppo', people: 'tokugawa', name: 'Gunners of Nagashino', leader: 'Okudaira Sadamasa', x: 17, y: 7, order: stay(0) },

    // ---- Katsuyori ----
    { id: 'k_katsuyori', side: 'warlord', type: 'hatamoto', name: "Katsuyori's Household", leader: 'Takeda Katsuyori', x: 13, y: 4, order: stay(2) },
    { id: 'k_standard', side: 'warlord', type: 'umajirushi', name: "Katsuyori's Banner", leader: 'Whoever is strongest today', x: 12, y: 5 },
    // ---- his right wing, in the north ----
    { id: 'k_baba', side: 'warlord', type: 'samurai', name: "Baba Nobuharu's Men", leader: 'Baba Nobuharu', x: 10, y: 2 },
    { id: 'k_babayari', side: 'warlord', type: 'yari', name: 'Spears of Shinano', leader: 'Baba Nobuharu', x: 11, y: 2 },
    { id: 'k_sanada', side: 'warlord', type: 'samurai', name: "Sanada Nobutsuna's Men", leader: 'Sanada Nobutsuna', x: 10, y: 3 },
    { id: 'k_tsuchiya', side: 'warlord', type: 'kiba', name: "Tsuchiya's Horsemen", leader: 'Tsuchiya Masatsugu', x: 11, y: 4 },
    { id: 'k_anayama', side: 'warlord', type: 'yari', name: "Anayama Nobutada's Spears", leader: 'Anayama Nobutada', x: 12, y: 2 },
    // ---- his middle ----
    { id: 'k_naito', side: 'warlord', type: 'samurai', name: "Naito Masatoyo's Men", leader: 'Naito Masatoyo', x: 10, y: 6 },
    { id: 'k_hara', side: 'warlord', type: 'yari', name: "Hara Masatane's Spears", leader: 'Hara Masatane', x: 10, y: 5 },
    { id: 'k_teppo', side: 'warlord', type: 'teppo', name: 'Gunners of Kai', leader: 'A captain from Kai', x: 11, y: 6 },
    { id: 'k_nobukado', side: 'warlord', type: 'yari', name: "Takeda Nobukado's Spears", leader: 'Takeda Nobukado', x: 11, y: 7 },
    { id: 'k_obata', side: 'warlord', type: 'kiba', people: 'shingen', name: "Obata's Red Horsemen", leader: 'Obata Nobusada', x: 12, y: 7 },
    // ---- his left wing, in the south ----
    { id: 'k_yamagata', side: 'warlord', type: 'kiba', people: 'shingen', name: "Yamagata's Red Horsemen", leader: 'Yamagata Masakage', x: 11, y: 9 },
    { id: 'k_yamagatafoot', side: 'warlord', type: 'samurai', people: 'shingen', name: "Yamagata's Red Samurai", leader: 'Yamagata Masakage', x: 10, y: 8 },
    { id: 'k_yumi', side: 'warlord', type: 'yumi', name: 'Archers of Suruga', leader: 'A captain from Suruga', x: 11, y: 10 },
    // ---- at the castle ----
    { id: 'k_kosaka', side: 'warlord', type: 'samurai', name: "Kosaka Masazumi's Men", leader: 'Kosaka Masazumi', x: 18, y: 5 },
    { id: 'k_muroga', side: 'warlord', type: 'yari', name: "Muroga Nobutoshi's Spears", leader: 'Muroga Nobutoshi', x: 17, y: 5 },
    // ---- on the mountain ----
    { id: 'k_kawakubo', side: 'warlord', type: 'yari', name: 'Men of Tobigasu', leader: 'Kawakubo Nobuzane', x: 17, y: 12, order: stay(0) },
    { id: 'k_saegusa', side: 'warlord', type: 'yari', name: "Saegusa Moritomo's Spears", leader: 'Saegusa Moritomo', x: 14, y: 12, order: stay(1) },
    { id: 'k_fort', side: 'warlord', type: 'yumi', name: 'Archers of the Forts', leader: 'A captain from Kozuke', x: 19, y: 11, order: stay(1) },
  ],

  reinforcements: [],

  characters: [
    { id: 'nobunaga', name: 'Oda Nobunaga', title: 'Lord of the middle of Japan. Has had an idea about fences', side: 'unifier', units: ['o_nobunaga', 'o_umbrella', 'o_nobutada', 'o_takigawa', 'o_niwa', 'o_shibata'], inPerson: true, king: true, bonus: { kind: 'attack', name: 'In a hurry' } },
    { id: 'hideyoshi', name: 'Hashiba Hideyoshi', title: 'Began as his sandal bearer. Now has a castle', side: 'unifier', units: ['o_hashiba', 'o_sakuma'] },
    { id: 'sassa-narimasa', name: 'Sassa Narimasa', title: 'In charge of gunners, with Maeda Toshiie', side: 'unifier', units: ['o_sassa', 'o_nonomura'], bonus: { kind: 'attack', name: 'Not yet. Now' } },
    { id: 'maeda-toshiie', name: 'Maeda Toshiie', title: 'In charge of gunners, with Sassa Narimasa', side: 'unifier', units: ['o_maeda'] },
    { id: 'ieyasu', name: 'Tokugawa Ieyasu', title: 'Thirty-two. Has met the Takeda before', side: 'unifier', units: ['t_ieyasu', 't_fan', 't_ishikawa'] },
    { id: 'okubo-tadayo', name: 'Okubo Tadayo', title: 'Has gone out in front of the fence', side: 'unifier', units: ['t_okubo'], bonus: { kind: 'attack', name: 'In front of the fence' } },
    { id: 'honda-tadakatsu', name: 'Honda Tadakatsu', title: 'Still with antlers. Still without a scratch', side: 'unifier', units: ['t_honda'], bonus: { kind: 'attack', name: 'Not a scratch' } },
    { id: 'sakai-tadatsugu', name: 'Sakai Tadatsugu', title: 'Has been up a mountain all night', side: 'unifier', units: ['t_sakai', 't_sakaiyari', 't_matsudaira', 'o_kanamori'], bonus: { kind: 'attack', name: 'Out of the dark' } },
    { id: 'okudaira-sadamasa', name: 'Okudaira Sadamasa', title: 'Twenty, and has eaten the last of the rice', side: 'unifier', units: ['t_okudaira', 't_castleguns'], bonus: { kind: 'defend', name: 'Not one step' } },
    { id: 'torii-suneemon', name: 'Torii Suneemon', title: 'A foot soldier of the garrison', side: 'unifier', at: { x: 17, y: 6 } },

    { id: 'katsuyori', name: 'Takeda Katsuyori', title: "Shingen's son. Is told so every day", side: 'warlord', units: ['k_katsuyori', 'k_standard', 'k_teppo', 'k_nobukado', 'k_anayama', 'k_yumi'], inPerson: true, king: true },
    { id: 'baba-nobuharu', name: 'Baba Nobuharu', title: 'Sixty. Advised against it', side: 'warlord', units: ['k_baba', 'k_babayari', 'k_sanada', 'k_tsuchiya'], bonus: { kind: 'defend', name: 'Last to leave' } },
    { id: 'yamagata-masakage', name: 'Yamagata Masakage', title: 'All in red. Advised against it', side: 'warlord', units: ['k_yamagata', 'k_yamagatafoot', 'k_obata'], bonus: { kind: 'attack', name: 'The red armor' } },
    { id: 'naito-masatoyo', name: 'Naito Masatoyo', title: 'Second in command. Advised against it', side: 'warlord', units: ['k_naito', 'k_hara'], bonus: { kind: 'attack', name: 'All the same' } },
    { id: 'narrator', name: '1575', title: '', side: 'neutral' },
  ],

  briefing: {
    unifier: [
      'You are Oda Nobunaga. Takeda Katsuyori, the son of Shingen, has besieged Nagashino Castle for weeks, with 15,000 men. The castle is on the right, in the fork of two rivers, and there are 500 men in it. You have come to relieve it with 30,000 men, and Tokugawa Ieyasu with 8,000.',
      'You have not gone all the way. Two miles west of the castle a brook runs down from the hills, the Rengogawa, and behind it you have put up fences of posts and rails. No horse can cross a fence. Men on foot can climb it, slowly, and are easier to hit on it. There are three gaps, for going out.',
      'Behind the fence stand your matchlocks. They reach 2 tiles, and shoot over the fence. Keep spearmen beside them for whoever gets across.',
      'In the night you sent Sakai Tadatsugu with 4,000 men over the mountains in the south. He is behind the Takeda, at the bottom of the map, just below their forts on Mount Tobigasu.',
      'VICTORY: Hold out until the end of turn 12, or take both Tobigasu and Katsuyori\'s Camp (each takes two or more turns), or reduce the Takeda army below 20% of its strength.',
      "DEFEAT: If your own Horse Guards are destroyed, if the Takeda take both Nagashino Castle and your camp on the hill, or if your army falls below 20% of its strength, then you will lose.",
    ],
    warlord: [
      'You are Takeda Katsuyori, twenty-nine years old, and you have the army of your father Shingen, and his generals, who tell you what he would have done. You have besieged Nagashino Castle, on the right, for weeks. It is nearly yours.',
      'Oda Nobunaga and Tokugawa Ieyasu have come to relieve it, with 38,000 men, and have stopped behind a brook, the Rengogawa. They are putting up fences there. It looks as if they were afraid of you. Your generals say that you should go home. You have marched west with 12,000 men instead.',
      'No horse can cross a fence, but there are three gaps in it: beside the bridge, and one to the north and one to the south. Riders can get down at any time and go on as samurai on foot, and those can climb it. Matchlocks reach 2 tiles, so do not stop in front of them: go through.',
      'The Tokugawa in the south are the weaker end. You have left two units at the castle and three in the forts on Mount Tobigasu, south of it. There were noises on that mountain in the night.',
      "VICTORY: Destroy Nobunaga's Horse Guards, or take both Nagashino Castle and Nobunaga's Camp (each takes two or more turns), or reduce the army of the Oda and Tokugawa below 20% of its strength.",
      "DEFEAT: If you have done none of it by the end of turn 12, if they take both Tobigasu and your camp, or if your army falls below 20% of its strength, then you will lose.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Mikawa Province, June 1575. Five hundred men in Nagashino Castle have been holding out against 15,000. When the rice store burned, one of them, a foot soldier, swam out through the nets in the river at night and ran all the way to Okazaki to fetch help. He was promised it, and ran back to say so. The Takeda caught him.', places: ['Nagashino Castle'] },
        { speaker: 'narrator', text: 'They tied him to a cross before the walls, and promised him his life if he told the garrison that nobody was coming.' },
        { speaker: 'torii-suneemon', text: 'Hold on! They are on their way! It will only be two or three days!', to: 'okudaira-sadamasa' },
        { speaker: 'narrator', text: 'They killed him for it. The castle held on. Now it is the morning of June 28, and Oda Nobunaga has stopped two miles short of it.', places: ["Nobunaga's Camp"] },
        { speaker: 'ieyasu', text: 'The castle is over there, Lord Nobunaga.', to: 'nobunaga' },
        { speaker: 'nobunaga', text: 'I know. And in between is the best cavalry in Japan. Let it come to us. How is my fence?', to: 'hideyoshi' },
        { speaker: 'hideyoshi', text: 'It is a very ordinary fence, my lord. Everybody was told to bring a post and some rope from home.', to: 'nobunaga' },
      ],
    },
    {
      id: 'sakai',
      trigger: 'turnStart',
      when: (s) => s.active === 'unifier' && s.turn === 1 && !!at(s, 't_sakai'),
      lines: [
        { speaker: 'narrator', text: 'Last night Sakai Tadatsugu proposed to march around over the mountains, and to fall on the forts of Tobigasu from behind. Nobunaga told him before everybody that it was the idea of a peasant.', places: ['Tobigasu'], units: ['t_sakai'] },
        { speaker: 'sakai-tadatsugu', text: 'Then he took me behind the tent, said it was brilliant, that there were too many ears about, and why was I still standing there.', to: 'narrator' },
      ],
    },
    {
      id: 'three_cups',
      trigger: 'turnStart',
      when: (s) => s.active === 'warlord' && s.turn === 1 && !!at(s, 'k_baba') && !!at(s, 'k_naito') && !!at(s, 'k_yamagata') && !!at(s, 'k_katsuyori'),
      lines: [
        { speaker: 'baba-nobuharu', text: 'My lord, there are three times as many of them. Let us go home. If they follow us into the mountains, we shall have them.', to: 'katsuyori' },
        { speaker: 'katsuyori', text: 'Three times as many, and they are hiding behind a fence! What would my father have done?', to: 'baba-nobuharu' },
        { speaker: 'yamagata-masakage', text: 'He would have asked what the fence was for, my lord.', to: 'katsuyori' },
        { speaker: 'narrator', text: 'Katsuyori has given the order. Baba, Naito and Yamagata have served the Takeda for longer than he has been alive. They have drunk a cup of water together, and gone each to his own wing.', units: ['k_baba', 'k_naito', 'k_yamagata'] },
      ],
    },
    {
      id: 'the_guns',
      trigger: 'turnStart',
      when: (s) => s.active === 'unifier' && s.turn === 2 && !!at(s, 'o_sassa') && !!at(s, 'o_maeda'),
      lines: [
        { speaker: 'maeda-toshiie', text: 'Here they come. When do we shoot?', to: 'sassa-narimasa', units: ['o_maeda'] },
        { speaker: 'sassa-narimasa', text: 'When you can see what they had for breakfast.', to: 'maeda-toshiie', units: ['o_sassa'] },
        { speaker: 'maeda-toshiie', text: 'In 1560 I took three heads with a spear, and he would not even look at me. Now I stand behind a fence and count to ten.', to: 'sassa-narimasa' },
      ],
    },
    {
      id: 'okubo_out',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 'k_yamagata'); return !!u && u.hp < 70 && !!at(s, 't_okubo') && !!at(s, 't_ieyasu'); },
      lines: [
        { speaker: 'okubo-tadayo', text: 'We are Tokugawa men, my lord. It would look bad if we let the Oda win our war for us from behind a fence.', to: 'ieyasu', units: ['t_okubo'] },
        { speaker: 'ieyasu', text: 'Tadayo, I have fought these people once without a fence. I like the fence.', to: 'okubo-tadayo' },
      ],
    },
    {
      id: 'tobigasu_burns',
      trigger: 'afterAction',
      when: (s) => fallen(s, 'tobigasu') && !!at(s, 't_sakai') && !!at(s, 'k_katsuyori'),
      lines: [
        { speaker: 'narrator', text: 'Smoke is going up from Mount Tobigasu, behind the Takeda. The road home goes past it.', places: ['Tobigasu'] },
        { speaker: 'sakai-tadatsugu', text: 'Can he see that from his hill? Put on some more wood. Green wood. I have waited all night for this.', to: 'narrator', units: ['t_sakai'] },
      ],
    },
    {
      id: 'baba',
      trigger: 'afterAction',
      when: (s) => left(s, 'warlord') < 0.55 && !!at(s, 'k_baba') && !!at(s, 'k_katsuyori'),
      lines: [
        { speaker: 'baba-nobuharu', text: 'Go home now, my lord. I shall stay here for a while, and see that nobody follows you.', to: 'katsuyori', units: ['k_baba'] },
        { speaker: 'katsuyori', text: 'You told me so. Why do you not say it?', to: 'baba-nobuharu' },
        { speaker: 'baba-nobuharu', text: 'I served your father for forty years, my lord. I told him so too, now and then. Go.', to: 'katsuyori' },
      ],
    },
    {
      id: 'oda_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'unifier') < 0.6 && !!at(s, 'o_nobunaga') && !!at(s, 'o_hashiba'),
      lines: [
        { speaker: 'hideyoshi', text: 'My lord, they are over the fence.', to: 'nobunaga' },
        { speaker: 'nobunaga', text: 'I can see that. It was a very ordinary fence. Whose idea was it?', to: 'hideyoshi' },
        { speaker: 'hideyoshi', text: 'The rope was mine, my lord. The rope is holding.', to: 'nobunaga' },
      ],
    },
  ],

  outro: {
    unifier: [
      { speaker: 'nobunaga', text: 'Leave the fence where it is. I want everybody to see it on their way home.', to: 'hideyoshi' },
      { speaker: 'narrator', text: 'So it was in the real battle. The Takeda came on from early in the morning until two in the afternoon, one lord after another, into the fire of a thousand guns. Yamagata was shot. Naito, Hara, Tsuchiya and both of the brothers Sanada died. Baba Nobuharu waited until Katsuyori was out of sight.', places: ['Shitaragahara'] },
      { speaker: 'narrator', text: 'That the guns fired in three ranks, one after the other, was first written long afterward. Ota Gyuichi, who served Nobunaga, only says that there were about a thousand, and that they were picked men.' },
      { speaker: 'narrator', text: 'Nagashino Castle was relieved. Okudaira Sadamasa got a daughter of Ieyasu for it, and a syllable of Nobunaga\'s own name. The name of Torii Suneemon, who was a foot soldier, is on a railroad station there.', places: ['Nagashino Castle'] },
    ],
    warlord: [
      { speaker: 'katsuyori', text: 'It was only a fence.', to: 'baba-nobuharu' },
      { speaker: 'baba-nobuharu', text: 'Yes, my lord. I should be glad if we never saw another.', to: 'katsuyori' },
      { speaker: 'narrator', text: 'In the real battle the fence held. The Takeda came on from early in the morning until two in the afternoon, one lord after another, into the fire of a thousand guns. Yamagata was shot. Naito, Hara, Tsuchiya and both of the brothers Sanada died. Baba Nobuharu waited until Katsuyori was out of sight.', places: ['Shitaragahara'] },
      { speaker: 'narrator', text: 'Behind them Sakai Tadatsugu had burned the forts and relieved the castle. Katsuyori got home. He ruled for almost seven more years, but the men who had won his father\'s battles were gone.', places: ['Tobigasu', 'Nagashino Castle'] },
    ],
  },
};
