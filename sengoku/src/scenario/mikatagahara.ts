// The battle of Mikatagahara, January 25, 1573 (the 22nd day of the 12th month of Genki 3)
//
// One tile is about 800 meters. North is up: Hamamatsu Castle is at the bottom, the road over the plateau runs up from it to the slope at Hoda, where it goes
// down on the other side, and the river Tenryu is on the right. A unit is some 300 to 2,000 men.
//
// Sources: the English and the Japanese Wikipedia on the battle and on the people in it. They draw on the Koyo Gunkan of the Takeda, the Shincho-ko ki of the Oda, and
// the Mikawa Monogatari, which a younger brother of Okubo Tadayo wrote fifty years later.
//
// Where they disagree, or say nothing:
// - Numbers. The Takeda are given as 27,000 to 43,000. Ieyasu had about 8,000. The Oda who had come to help him are given as 3,000, and as anything up to 20,000: here they are 3,000.
// - Why he came out. That he could not bear to be marched past; that he meant to fall on the Takeda from behind while they were on their way down the slope at Hoda;
//   that he had to show his own lords, and Nobunaga, that he would fight; or that his scouts had begun a skirmish, and he only went to fetch them. The game has the second, and lets him say the first.
// - The formations. Everybody writes that the Takeda stood in the fish scale, deep and narrow, and Ieyasu in the crane's wing, wide and thin. It should have been the other way around, for the
//   weaker army, and historians say that nothing certain is known. The game puts them as they are told of.
// - The stones. The oldest accounts have 200 to 300 stone throwers with the Takeda. The English article gives them to Ieyasu. The game follows the older ones.
// - The snow is in later accounts only. It falls for two turns here.
// - The place. Four spots on the plateau claim the battle. Where each commander stood, and how many men he had, is this game's guess, but for Honda on Ieyasu's right,
//   the Oda beside him, and the order of the Takeda from front to back: Oyamada, Naito and Yamagata, then Katsuyori and Obata, then Baba.
// - That a part of the Takeda was already down the slope, and comes back up on turn 3 under Anayama Nobutada, is this game's guess too.
//
// Real, in this game's words, or as the chronicles tell it: that Ieyasu's officers advised him to stay inside; that he asked who would stay indoors while somebody marched through his back
// yard; that the fight began with stones, at about four, two hours before dark; that Sakuma and Takigawa left early and that Hirate was killed; that Natsume Yoshinobu rode out from the castle, turned
// Ieyasu's horse around, and died in his place; that Ieyasu came home with five men; that the gates were left open and fires lit, and that Yamagata and Baba thought it was a trap; that Okubo
// Tadayo and Amano Yasukage fell on the Takeda camp in the night with about 100 men and 16 guns, by the ravine of Saigagake. Shingen died four months later.
// Not in any old account, and told as a story where the game has it: the red bean cakes, the drum on the castle tower, which is from a play of 1873, and a bridge of cloth over the ravine.
// Neither source has any archers on horseback here. The rest of the dialog is made up.
//
// Map legend:  .=grass  ==road  f=pine woods  h=hill  v=ravine  W=palisade  t=houses  o=farm  ~=river  w=lake  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });

export const MIKATAGAHARA: Scenario = {
  id: 'mikatagahara-1573',
  title: 'Mikatagahara',
  date: 'January 25, 1573',
  blurb:
    'Takeda Shingen, the most feared general in Japan, is marching past the castle of Tokugawa Ieyasu with 27,000 men, and does not even look at it. Ieyasu has 11,000, a good wall, and ' +
    'advisers who beg him to stay behind it. He is thirty, and famous for his patience. He is about to lose it.',
  sides: {
    unifier: { name: 'Tokugawa', they: 'the Tokugawa', theirs: "the Tokugawa's", heads: 'Tokugawa', cause: 'Tokugawa army', brief: 'Toku.', letter: 'T', home: 'In Hamamatsu', people: 'tokugawa' },
    warlord: { name: 'Takeda', they: 'the Takeda', theirs: "the Takeda's", heads: 'Takeda', cause: 'Takeda army', brief: 'Takeda', letter: 'K', home: 'In Kofu', people: 'takeda' },
  },
  terrainNames: { town: 'Houses', woods: 'Pine woods', objective: 'Objective', water: 'Lake Hamana', river: 'Tenryu River' },
  width: 22,
  height: 15,
  map: [
    '..ff.=.ff....h.f.h.~~.',
    'hhhfh=hfhhhh.hhff..~..',
    '..hh.*...hh....f.hh~..',
    '.....=......=====h.~..',
    'f....=..=====...f.h~..',
    '.....====........fh~~.',
    'ff....=.....ff....hh~.',
    'w.....=......f.....h~.',
    'ww....==...........h~.',
    'ww..f..=....f....hh.~.',
    'www....==o......fh.t~.',
    'www..ff.==...v..h...~.',
    'wwww.....==vvv.h..t.~.',
    'wwww...t..===W*W...~~.',
    'wwwww.....t...WtW..~..',
  ],
  labels: [
    { text: 'Hoda Slope', aka: ['Hoda', 'the slope'], x: 5, y: 2, area: [[5, 0, 5, 2]] },
    { text: 'Hamamatsu Castle', aka: ['Hamamatsu'], x: 14, y: 13, area: [[13, 13, 15, 14]] },
    { text: 'Saigagake', aka: ['the ravine'], x: 12, y: 12, area: [[11, 11, 13, 12, 'v']] },
    { text: 'Azukimochi', x: 9, y: 10 },
  ],
  firstSide: 'unifier',
  // the men of Mikawa had been with his family for generations. The Oda had been told to come, and wished they had not been
  // Yamagata's men wore red, and Baba's had fought for thirty years
  quality: { t_honda: 1, t_ieyasu: 1, t_sakai: 1, t_ishikawa: 1, o_sakuma: -1, o_takigawa: -1, k_yamagata: 1, k_yamagatafoot: 1, k_baba: 1, k_shingen: 1 },
  chief: { unifier: 'ieyasu', warlord: 'shingen' },
  // four in the afternoon until seven: the sun sets at about five
  clock: { from: 16, each: 0.25 },
  skies: { 1: 'cloudy', 2: 'cloudy', 3: 'snow', 4: 'snow', 5: 'cloudy' },
  turnLimit: 12,
  turnLimitWinner: 'warlord',
  nightfall: 'It is dark. The Takeda still have the road over the plateau, and go down the slope at Hoda by the light of torches, singing. Tokugawa Ieyasu has been marched past.',
  routThreshold: { unifier: 0.2, warlord: 0.2 },
  objectives: [
    { id: 'hoda', name: 'Hoda Slope', x: 5, y: 2, owner: 'warlord', capturedBy: 'unifier' },
    { id: 'hamamatsu', name: 'Hamamatsu Castle', x: 14, y: 13, owner: 'unifier', capturedBy: 'warlord' },
  ],
  heart: {
    unifier: { unit: 't_ieyasu', lost: 'Tokugawa Ieyasu has been killed. He was thirty, and had a great deal planned. The lords of Mikawa open their gates to Takeda Shingen one by one.' },
    warlord: { unit: 'k_shingen', lost: 'Takeda Shingen has been killed. His generals agree to tell nobody, pack up, and go home over the mountains, very quietly.' },
  },

  units: [
    // ---- Ieyasu and his center, on the road ----
    { id: 't_ieyasu', side: 'unifier', type: 'kiba', people: 'ieyasu', name: "Ieyasu's Horse Guards", leader: 'Tokugawa Ieyasu', x: 8, y: 9 },
    { id: 't_fan', side: 'unifier', type: 'umajirushi', name: 'The Golden Fan', leader: 'Whoever is strongest today', x: 8, y: 10 },
    { id: 't_okubo', side: 'unifier', type: 'teppo', name: "Okubo Tadayo's Gunners", leader: 'Okubo Tadayo', x: 7, y: 8 },
    { id: 't_yumi', side: 'unifier', type: 'yumi', name: 'Archers of Mikawa', leader: 'Amano Yasukage', x: 9, y: 9 },
    // ---- his left wing ----
    { id: 't_ishikawa', side: 'unifier', type: 'samurai', name: "Ishikawa Kazumasa's Men", leader: 'Ishikawa Kazumasa', x: 5, y: 8 },
    { id: 't_ishikawayari', side: 'unifier', type: 'yari', name: 'Spears of West Mikawa', leader: 'Ishikawa Kazumasa', x: 6, y: 8 },
    { id: 't_sakakibara', side: 'unifier', type: 'samurai', name: "Sakakibara Yasumasa's Men", leader: 'Sakakibara Yasumasa', x: 4, y: 8 },
    { id: 't_matsudaira', side: 'unifier', type: 'yari', name: "Matsudaira Ietada's Spears", leader: 'Matsudaira Ietada', x: 3, y: 7 },
    { id: 't_ogasawara', side: 'unifier', type: 'yari', name: "Ogasawara's Spears", leader: 'Ogasawara Nagatada', x: 2, y: 7 },
    // ---- the Oda, and his right wing ----
    { id: 'o_sakuma', side: 'unifier', type: 'yari', people: 'unifier', name: "Sakuma Nobumori's Spears", leader: 'Sakuma Nobumori', x: 11, y: 9 },
    { id: 'o_takigawa', side: 'unifier', type: 'teppo', people: 'unifier', name: "Takigawa Kazumasu's Gunners", leader: 'Takigawa Kazumasu', x: 12, y: 8 },
    { id: 'o_hirate', side: 'unifier', type: 'samurai', people: 'unifier', name: "Hirate Hirohide's Men", leader: 'Hirate Hirohide', x: 13, y: 8 },
    { id: 't_honda', side: 'unifier', type: 'samurai', people: 'ieyasu', name: "Honda Tadakatsu's Men", leader: 'Honda Tadakatsu', x: 14, y: 7 },
    { id: 't_sakai', side: 'unifier', type: 'samurai', name: "Sakai Tadatsugu's Men", leader: 'Sakai Tadatsugu', x: 16, y: 7 },
    { id: 't_sakaiyari', side: 'unifier', type: 'yari', name: 'Spears of East Mikawa', leader: 'Sakai Tadatsugu', x: 15, y: 7 },
    // ---- in the castle ----
    { id: 't_natsume', side: 'unifier', type: 'yari', name: 'Garrison of Hamamatsu', leader: 'Natsume Yoshinobu', x: 14, y: 13, order: stay(0) },
    { id: 't_towers', side: 'unifier', type: 'yumi', name: 'Archers of Hamamatsu', leader: 'Natsume Yoshinobu', x: 14, y: 14, order: stay(1) },

    // ---- the Takeda, in the fish scale: the van ----
    { id: 'k_stones', side: 'warlord', type: 'yumi', people: 'shingen', name: 'Stone Throwers and Archers', leader: 'A captain from Kai', x: 9, y: 6 },
    { id: 'k_oyamada', side: 'warlord', type: 'samurai', name: "Oyamada Nobushige's Men", leader: 'Oyamada Nobushige', x: 8, y: 6 },
    { id: 'k_oyamadayari', side: 'warlord', type: 'yari', name: 'Spears of Tsuru', leader: 'Oyamada Nobushige', x: 7, y: 5 },
    // ---- the second line ----
    { id: 'k_naito', side: 'warlord', type: 'samurai', name: "Naito Masatoyo's Men", leader: 'Naito Masatoyo', x: 13, y: 4 },
    { id: 'k_naitokiba', side: 'warlord', type: 'kiba', name: "Naito's Horsemen", leader: 'Naito Masatoyo', x: 14, y: 4 },
    { id: 'k_yamagata', side: 'warlord', type: 'kiba', people: 'shingen', name: "Yamagata's Red Horsemen", leader: 'Yamagata Masakage', x: 11, y: 5 },
    { id: 'k_yamagatafoot', side: 'warlord', type: 'samurai', people: 'shingen', name: "Yamagata's Red Samurai", leader: 'Yamagata Masakage', x: 10, y: 5 },
    // ---- the third ----
    { id: 'k_katsuyori', side: 'warlord', type: 'kiba', name: "Katsuyori's Horsemen", leader: 'Takeda Katsuyori', x: 4, y: 5 },
    { id: 'k_katsuyoriyari', side: 'warlord', type: 'yari', name: 'Spears of Suwa', leader: 'Takeda Katsuyori', x: 3, y: 4 },
    { id: 'k_obata', side: 'warlord', type: 'kiba', name: "Obata's Horsemen", leader: 'Obata Masamori', x: 5, y: 5 },
    // ---- the fourth, and Shingen ----
    { id: 'k_baba', side: 'warlord', type: 'samurai', name: "Baba Nobuharu's Men", leader: 'Baba Nobuharu', x: 9, y: 4 },
    { id: 'k_babayari', side: 'warlord', type: 'yari', name: 'Spears of Shinano', leader: 'Baba Nobuharu', x: 10, y: 4 },
    { id: 'k_teppo', side: 'warlord', type: 'teppo', name: 'Gunners of Kai', leader: 'A captain from Kai', x: 8, y: 5 },
    { id: 'k_shingen', side: 'warlord', type: 'hatamoto', people: 'shingen', name: "Shingen's Household", leader: 'Takeda Shingen', x: 7, y: 3, order: stay(2) },
    { id: 'k_standard', side: 'warlord', type: 'umajirushi', name: "Shingen's Banner", leader: 'Whoever is strongest today', x: 8, y: 3, order: stay(2) },
    { id: 'k_kaiyari', side: 'warlord', type: 'yari', name: 'Spears of Kai', leader: 'A lord of Kai', x: 5, y: 2, order: stay(1) },
  ],
  reinforcements: [
    {
      turn: 3, side: 'warlord', from: 'north', eventId: 'anayama_back',
      units: [
        { id: 'k_anayama', side: 'warlord', type: 'samurai', name: "Anayama Nobutada's Men", leader: 'Anayama Nobutada', x: 5, y: 0 },
        { id: 'k_anayamayari', side: 'warlord', type: 'yari', name: 'Spears of Suruga', leader: 'Anayama Nobutada', x: 4, y: 0 },
      ],
    },
  ],

  characters: [
    { id: 'ieyasu', name: 'Tokugawa Ieyasu', title: 'Lord of Mikawa and Totomi. Thirty, patient, and just now neither', side: 'unifier', units: ['t_ieyasu', 't_fan', 't_yumi'], inPerson: true, king: true },
    { id: 'sakai-tadatsugu', name: 'Sakai Tadatsugu', title: 'His uncle by marriage, and his right hand', side: 'unifier', units: ['t_sakai', 't_sakaiyari'], bonus: { kind: 'defend', name: 'Seen worse' } },
    { id: 'ishikawa-kazumasa', name: 'Ishikawa Kazumasa', title: 'Has been with him since they were hostages. Was against this', side: 'unifier', units: ['t_ishikawa', 't_ishikawayari', 't_sakakibara', 't_matsudaira', 't_ogasawara'] },
    { id: 'honda-tadakatsu', name: 'Honda Tadakatsu', title: 'Twenty-four, with antlers', side: 'unifier', units: ['t_honda'], bonus: { kind: 'attack', name: 'Not a scratch' } },
    { id: 'okubo-tadayo', name: 'Okubo Tadayo', title: 'Has 16 matchlocks and an idea', side: 'unifier', units: ['t_okubo'], bonus: { kind: 'attack', name: 'After dark' } },
    { id: 'natsume-yoshinobu', name: 'Natsume Yoshinobu', title: 'Keeps the castle. Once fought against Ieyasu, and was forgiven', side: 'unifier', units: ['t_natsume', 't_towers'] },
    { id: 'sakuma-nobumori', name: 'Sakuma Nobumori', title: 'Sent by Oda Nobunaga. Is known for his retreats', side: 'unifier', units: ['o_sakuma', 'o_takigawa'] },
    { id: 'hirate-hirohide', name: 'Hirate Hirohide', title: 'Sent by Oda Nobunaga. Nineteen', side: 'unifier', units: ['o_hirate'], bonus: { kind: 'defend', name: 'Stays' } },

    { id: 'shingen', name: 'Takeda Shingen', title: 'Lord of Kai, Shinano and Suruga. Called the Tiger of Kai, to his face too', side: 'warlord', units: ['k_shingen', 'k_standard', 'k_stones', 'k_teppo', 'k_kaiyari'], inPerson: true, king: true, bonus: { kind: 'defend', name: 'As a mountain' } },
    { id: 'katsuyori', name: 'Takeda Katsuyori', title: "Shingen's son. In front of whoever is in front", side: 'warlord', units: ['k_katsuyori', 'k_katsuyoriyari', 'k_obata'], bonus: { kind: 'attack', name: 'Me first' } },
    { id: 'yamagata-masakage', name: 'Yamagata Masakage', title: 'All in red, men and horses', side: 'warlord', units: ['k_yamagata', 'k_yamagatafoot'], bonus: { kind: 'attack', name: 'The red armor' } },
    { id: 'baba-nobuharu', name: 'Baba Nobuharu', title: 'Fifty-eight. Has never been wounded', side: 'warlord', units: ['k_baba', 'k_babayari'], bonus: { kind: 'defend', name: 'Knows a trap' } },
    { id: 'naito-masatoyo', name: 'Naito Masatoyo', title: 'Second in command, and does not mention it', side: 'warlord', units: ['k_naito', 'k_naitokiba'] },
    { id: 'oyamada-nobushige', name: 'Oyamada Nobushige', title: 'Leads the van', side: 'warlord', units: ['k_oyamada', 'k_oyamadayari', 'k_anayama', 'k_anayamayari'] },
    { id: 'narrator', name: '1573', title: '', side: 'neutral' },
  ],

  briefing: {
    unifier: [
      'You are Tokugawa Ieyasu, thirty years old, lord of two provinces between Oda Nobunaga in the west and Takeda Shingen in the north. Shingen is on his way west with 27,000 men. He has marched up to your castle of Hamamatsu, turned his back on it, and gone on over the plateau.',
      "You have come out after him with 8,000 of your own men and 3,000 that Nobunaga has sent. The road leaves the plateau by the Hoda Slope, in the top left, and there you meant to catch Shingen's army on its way down. It has turned around, and is waiting for you.",
      "Your line is wide and thin, and the Takeda stand deep in the middle, so do not try to go through them. The slope is behind their right wing, on your left, where Takeda Katsuyori stands. Two more Takeda units come back up the slope on turn 3.",
      'It gets dark at about turn 5, and it is going to snow. In the dark, bows and matchlocks do less damage.',
      "You lead your own horse guards. If that unit is destroyed you are dead, and all is lost. If the day goes badly, ride for the castle. Shingen leads his Household himself too, near the slope.",
      'VICTORY: Take the Hoda Slope (it takes two or more turns), or destroy Shingen\'s Household, or reduce the Takeda army below 20% of its strength.',
      "DEFEAT: If you have done none of it by the end of turn 12, if your horse guards are destroyed, if the Takeda take Hamamatsu Castle, or if your army falls below 20% of its strength, then you will lose.",
    ],
    warlord: [
      'You are Takeda Shingen, fifty-one years old, lord of three provinces, and the general whom every other general in Japan would rather hear about than meet. You are marching west with 27,000 men, to settle things with Oda Nobunaga.',
      'On the way there is young Tokugawa Ieyasu, in his castle of Hamamatsu, at the bottom of the map. A siege would take months. So you marched past him, slowly, where he could see it. He has come out. You have turned around on the plateau, with the Hoda Slope behind you, and your army stands deep, one line behind the other.',
      'His line is wide and very thin. The Oda, on the right of his center, did not want to come. Break through where you like, but do not leave the slope empty: he only needs that to call it a victory. Anayama Nobutada comes back up the slope with two units on turn 3.',
      'It gets dark at about turn 5, and it is going to snow. In the dark, bows and matchlocks do less damage.',
      'You lead your Household yourself. If it is destroyed you are dead, and the army goes home. Ieyasu is with his horse guards, on the road.',
      "VICTORY: Destroy Ieyasu's Horse Guards, or take Hamamatsu Castle (it takes two or more turns), or reduce the Tokugawa army below 20% of its strength, or keep the Hoda Slope and your head until the end of turn 12.",
      'DEFEAT: If your Household is destroyed, if the Tokugawa take the Hoda Slope, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Totomi Province, January 25, 1573, four in the afternoon. This morning Takeda Shingen came up to Hamamatsu Castle with 27,000 men, turned right, and marched away over the plateau of Mikatagahara. Nobody in the castle had been so relieved for years, but for one.', places: ['Hamamatsu Castle'] },
        { speaker: 'ishikawa-kazumasa', text: 'My lord, he has three times as many men as we have. He has walked past. Let him walk past! It is what we were praying for.', to: 'ieyasu' },
        { speaker: 'ieyasu', text: 'If somebody marched an army through your back yard, Kazumasa, would you stay indoors?', to: 'ishikawa-kazumasa' },
        { speaker: 'ishikawa-kazumasa', text: 'If it was that army, my lord, I would hold the gate open for them.', to: 'ieyasu' },
        { speaker: 'ieyasu', text: 'We fall on them from behind, while they are on their way down the slope at Hoda, one behind the other. They will not even have time to turn around.', to: 'sakai-tadatsugu', places: ['Hoda Slope'] },
        { speaker: 'sakai-tadatsugu', text: 'They have turned around, my lord.', to: 'ieyasu', units: ['k_oyamada', 'k_yamagata', 'k_naito'] },
      ],
    },
    {
      id: 'stones',
      trigger: 'turnStart',
      when: (s) => s.active === 'warlord' && s.turn === 1 && !!at(s, 'k_stones') && !!at(s, 'k_shingen') && !!at(s, 'k_oyamada'),
      lines: [
        { speaker: 'oyamada-nobushige', text: 'They really have come out, my lord. All of them. In a line as thin as paper.', to: 'shingen', units: ['k_oyamada'] },
        { speaker: 'shingen', text: 'He is young. At his age I would have come out too. Begin with the stones.', to: 'oyamada-nobushige' },
        { speaker: 'oyamada-nobushige', text: 'Stones, my lord? We have the finest army in Japan.', to: 'shingen', units: ['k_stones'] },
        { speaker: 'shingen', text: 'Then let us see whether he can bear to have stones thrown at him by it.', to: 'oyamada-nobushige' },
      ],
    },
    {
      id: 'the_oda',
      trigger: 'turnStart',
      when: (s) => s.active === 'unifier' && s.turn === 2 && !!at(s, 'o_sakuma') && !!at(s, 'o_hirate') && !!at(s, 't_ieyasu'),
      lines: [
        { speaker: 'sakuma-nobumori', text: 'Lord Ieyasu, may I say that nobody in Japan brings an army home as well as I do? I am famous for it. I could show you now.', to: 'ieyasu', units: ['o_sakuma'] },
        { speaker: 'ieyasu', text: 'The battle began a quarter of an hour ago, Lord Sakuma.', to: 'sakuma-nobumori' },
        { speaker: 'sakuma-nobumori', text: 'It is all in choosing the moment.', to: 'ieyasu' },
        { speaker: 'hirate-hirohide', text: 'My men and I are staying, my lord.', to: 'ieyasu', units: ['o_hirate'] },
      ],
    },
    {
      id: 'anayama_back',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'narrator', text: 'It begins to snow. Anayama Nobutada had got to the bottom of the slope at Hoda with the baggage, and has now been told to bring his men up again.', places: ['Hoda Slope'], units: ['k_anayama', 'k_anayamayari'] },
        { speaker: 'shingen', text: 'Good. Put them where he was going to surprise us.', to: 'naito-masatoyo' },
      ],
    },
    {
      id: 'dusk',
      trigger: 'turnStart',
      when: (s) => s.active === 'warlord' && s.turn === 4 && !!at(s, 'k_yamagata') && !!at(s, 'k_katsuyori'),
      lines: [
        { speaker: 'katsuyori', text: 'Yamagata! My father has given the attack to me. You may follow.', to: 'yamagata-masakage', units: ['k_katsuyori'] },
        { speaker: 'yamagata-masakage', text: 'Gladly, my young lord. I am the one in red. It will be easy for you to look back and see how far in front of me you are.', to: 'katsuyori', units: ['k_yamagata'] },
      ],
    },
    {
      id: 'antlers',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 't_honda'); return !!u && u.hp < 65 && !!at(s, 't_sakai'); },
      lines: [
        { speaker: 'sakai-tadatsugu', text: 'Tadakatsu! You have an arrow in your antlers!', to: 'honda-tadakatsu', units: ['t_honda'] },
        { speaker: 'honda-tadakatsu', text: 'That does not count. I am still not wounded. Will somebody tell the arrow?', to: 'sakai-tadatsugu' },
      ],
    },
    {
      id: 'natsume',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 't_ieyasu'); return !!u && u.hp < 55 && !!at(s, 't_natsume'); },
      lines: [
        { speaker: 'natsume-yoshinobu', text: 'I saw it from the tower, my lord, and have ridden out to you. Go home. Give me your horse and your place here.', to: 'ieyasu', units: ['t_ieyasu'], places: ['Hamamatsu Castle'] },
        { speaker: 'ieyasu', text: 'I shall not leave them. I brought them here.', to: 'natsume-yoshinobu' },
        { speaker: 'natsume-yoshinobu', text: 'You once gave me back a life that you could have taken. You will need yours for longer than I need mine.', to: 'ieyasu' },
      ],
    },
    {
      id: 'the_gate',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'warlord' && Math.abs(u.x - 14) + Math.abs(u.y - 13) <= 3) && !!at(s, 'k_baba') && !!at(s, 'k_yamagata') && !!at(s, 't_natsume'),
      lines: [
        { speaker: 'yamagata-masakage', text: 'The gates of the castle are wide open. There are fires burning on both sides of them.', to: 'baba-nobuharu', places: ['Hamamatsu Castle'] },
        { speaker: 'baba-nobuharu', text: 'Then it is a trap. Nobody leaves a gate open in January.', to: 'yamagata-masakage' },
        { speaker: 'yamagata-masakage', text: 'He did come out of it this afternoon.', to: 'baba-nobuharu' },
        { speaker: 'baba-nobuharu', text: 'Yes. That was foolish. Two foolish things on one day is a plan.', to: 'yamagata-masakage' },
      ],
    },
    {
      id: 'tokugawa_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'unifier') < 0.55 && !!at(s, 't_ieyasu') && !!at(s, 't_ishikawa'),
      lines: [
        { speaker: 'ieyasu', text: 'Kazumasa. You are not saying anything.', to: 'ishikawa-kazumasa', units: ['t_ieyasu'] },
        { speaker: 'ishikawa-kazumasa', text: 'No, my lord. I am holding it back with both hands.', to: 'ieyasu' },
      ],
    },
    {
      id: 'takeda_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'warlord') < 0.6 && !!at(s, 'k_shingen') && !!at(s, 'k_naito'),
      lines: [
        { speaker: 'naito-masatoyo', text: 'My lord, the boy fights better than we were told.', to: 'shingen', units: ['k_shingen'] },
        { speaker: 'shingen', text: 'I know. I was the one who told you. I wanted you to come.', to: 'naito-masatoyo' },
      ],
    },
  ],

  outro: {
    unifier: [
      { speaker: 'ieyasu', text: 'Nobody is to say that this was a good idea. It was a terrible idea. I want it written down that it was a terrible idea.', to: 'ishikawa-kazumasa' },
      { speaker: 'narrator', text: 'In the real battle it was one. The Takeda broke his right wing and the Oda, and then everything else, in about two hours. A thousand of his men died, or two thousand. Natsume Yoshinobu rode out from the castle, turned Ieyasu\'s horse around, and died in his place.', places: ['Hamamatsu Castle'] },
      { speaker: 'narrator', text: 'Ieyasu came home with five men. He had the gates left open and fires lit, so that everybody could find the way back, and the Takeda took it for a trap. In the night Okubo Tadayo fell on their camp with a hundred men and 16 guns. Shingen went on in the morning, without the castle.', places: ['Saigagake'] },
      { speaker: 'narrator', text: 'Four months later Takeda Shingen was dead, nobody knows of what. Ieyasu learned a great deal from him. For the rest of his life he waited until he was sure.' },
    ],
    warlord: [
      { speaker: 'shingen', text: 'All their dead lie facing us. Remember that boy. In ten years nobody will march past his house.', to: 'baba-nobuharu' },
      { speaker: 'narrator', text: 'So it was in the real battle. The Takeda broke Ieyasu\'s right wing and the Oda, and then everything else, in about two hours. A thousand of his men died, or two thousand. Natsume Yoshinobu rode out from the castle, turned Ieyasu\'s horse around, and died in his place.' },
      { speaker: 'narrator', text: 'Ieyasu came home with five men, and left the gates of Hamamatsu open, with fires beside them. Yamagata and Baba took it for a trap, and made camp by the ravine of Saigagake. In the night Okubo Tadayo fell on them there with a hundred men and 16 guns.', places: ['Hamamatsu Castle', 'Saigagake'] },
      { speaker: 'oyamada-nobushige', text: 'A hundred men, my lord! After such a day! What sort of people are they?', to: 'shingen' },
      { speaker: 'narrator', text: 'Shingen left the castle alone and went on. Four months later he was dead, nobody knows of what. His son Katsuyori had the best army in Japan, and wanted to use it.' },
    ],
  },
};
