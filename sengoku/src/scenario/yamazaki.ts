// The battle of Yamazaki, July 2, 1582 (the 13th day of the 6th month of Tensho 10)
//
// One tile is about 150 meters. The top of the map is northwest: the road from Osaka to Kyoto runs from left to right, with Mount Tennozan above it and the river Yodo below.
// A unit is some 500 to 4,000 men.
//
// Sources: the English and the Japanese Wikipedia on the battle and on the people in it. They draw on the Taikoki, which was written forty years later for Hideyoshi's fame.
//
// Where they disagree, or say nothing:
// - Numbers. Hideyoshi is given 20,000 to 40,000, and Mitsuhide 10,000 to 16,000. The game takes the lists by lord, which come to 36,500 and 16,000.
// - Mount Tennozan. In Japan a "Tennozan" is the moment that decides everything, because both sides are said to have raced for the top. No good source of the time has a race, or a fight for it. Mitsuhide's men
//   did go at the lower slope. Here the mountain is worth having, and nobody is on top of it at the beginning.
// - The time. The English article has the morning, and the Japanese one about four in the afternoon, with an hour or two of fighting. The game begins at four. It is said to have rained.
// - Where Hideyoshi was. Later books have him in a temple on the mountain. A letter found not long ago has been read to say that he came late. Here he is behind the village.
// - Ikeda's way along the river, unseen, is in the Japanese article. In the English one he simply crosses.
// - Mimaki Kaneaki is given 200 men in one account, and is one of the leaders of 2,000 in the other.
// - How Mitsuhide died. By most accounts farmers killed him that night with bamboo spears, at Ogurusu, for his armor. The game says no more than that.
//
// Real, in this game's words, or as the chronicles tell it: that Hideyoshi was besieging a castle 125 miles away when Nobunaga was killed, made peace in a day, and was back within ten; that Kuroda Kanbei told him, while
// he was still weeping, that this was his chance; that Takayama Ukon and Nakagawa Kiyohide led the van because it was their own country; that Ise Sadaoki and Saito Toshimitsu attacked them on the march, and
// that Hori Hidemasa came to help; that Ikeda, Motosuke and Kato crossed the brook by the river, and that Tsuda's men gave way; that Mimaki sent word to Mitsuhide to get away
// while he died; that the lords whom Mitsuhide had counted on stayed at home, his own daughter's father-in-law among them; that he had ruled for eleven days, which everybody calls three.
// The rest of the dialog is made up.
//
// Map legend:  .=grass  ==road  f=pine woods  h=hill  ^=mountain  u=rice paddy  S=marsh  W=palisade  o=farm  t=houses  w=Yodo River  ~=deep water  F=ford  B=bridge  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });

export const YAMAZAKI: Scenario = {
  id: 'yamazaki-1582',
  title: 'Yamazaki',
  date: 'July 2, 1582',
  blurb:
    'Eleven days ago Akechi Mitsuhide turned on his master, Oda Nobunaga, and killed him in Kyoto. Everybody who might avenge him was far away. Hashiba Hideyoshi was the farthest, in the middle of a ' +
    'siege. He has made peace in a day, marched 125 miles in the rain, and is standing in the only pass on the road to Kyoto. He would like a word.',
  sides: {
    unifier: { name: 'Hashiba', they: 'the Hashiba', theirs: "the Hashiba's", heads: 'Hashiba', cause: 'Hashiba army', brief: 'Hashi.', letter: 'H', home: 'In Himeji', people: 'hashiba' },
    warlord: { name: 'Akechi', they: 'the Akechi', theirs: "the Akechi's", heads: 'Akechi', cause: 'Akechi army', brief: 'Akechi', letter: 'A', home: 'In Kameyama', people: 'akechi' },
  },
  terrainNames: { town: 'Houses', woods: 'Pine woods', objective: 'Objective', water: 'Yodo River', river: 'Deep water', ford: 'Shallow water', swamp: 'Marsh' },
  width: 22,
  height: 15,
  map: [
    'fhhhfhhhfff~ff........',
    'h^^^hfhhhff~h.f..f..ff',
    'h^fhhh*hhhhFh.....tf..',
    'hh^fhhhf.f.F.h.uu.....',
    'fhhhfhhhh..~..o...u...',
    'hfhhhfh.f..F....h.....',
    'hhfhhff....F.....*h...',
    'f....t.tt..F.....h.WWW',
    '======*====B========tW',
    '...o.t...SS~...o...WWW',
    'ww....SSSSSFSuu.u.....',
    'wwwww....SSFS....uu...',
    'wwwww......F..u.......',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
  ],
  labels: [
    { text: 'Mount Tennozan', aka: ['Tennozan', 'the mountain'], x: 6, y: 2, area: [[3, 0, 9, 5]] },
    { text: 'Yamazaki', aka: ['the village'], x: 6, y: 8, area: [[5, 7, 8, 9]] },
    { text: 'Gobozuka', aka: ["Mitsuhide's camp", 'the mound'], x: 17, y: 6 },
    { text: 'Shoryuji Castle', aka: ['Shoryuji'], x: 20, y: 8, area: [[19, 7, 21, 9]] },
    { text: 'Enmyoji River', aka: ['the brook'], x: 11, y: 1 },
    { text: 'Yodo River', aka: ['the Yodo'], x: 3, y: 13, area: [[0, 12, 10, 14]] },
  ],
  firstSide: 'unifier',
  // Takayama and Nakagawa were at home here. The men from Kawachi had only just joined Mitsuhide, and had seen who was coming
  quality: { h_takayama: 1, h_nakagawa: 1, h_hideyoshi: 1, a_saito: 1, a_mimaki: 1, a_tsuda: -1, a_ajiki: -1 },
  chief: { unifier: 'hideyoshi', warlord: 'akechi-mitsuhide' },
  // from four in the afternoon until dark
  clock: { from: 16, each: 0.3 },
  skies: { 1: 'rain', 4: 'cloudy', 7: 'rain', 9: 'cloudy' },
  turnLimit: 12,
  turnLimitWinner: 'warlord',
  nightfall: 'It is dark. Akechi Mitsuhide is still on his mound, and between Hideyoshi and Kyoto. By tomorrow all the lords who have been waiting to see who wins will have seen it.',
  routThreshold: { unifier: 0.2, warlord: 0.2 },
  objectives: [
    { id: 'gobozuka', name: 'Gobozuka', x: 17, y: 6, owner: 'warlord', capturedBy: 'unifier' },
    { id: 'yamazaki', name: 'Yamazaki', x: 6, y: 8, owner: 'unifier', capturedBy: 'warlord' },
    { id: 'tennozan', name: 'Mount Tennozan', x: 6, y: 2, owner: 'unifier', capturedBy: 'warlord' },
  ],
  needsAll: ['warlord'],
  heart: {
    unifier: { unit: 'h_hideyoshi', lost: 'Hashiba Hideyoshi has been killed. He had come farther than anybody in Japan, from a farm, and eleven days ago nobody had thought of him at all.' },
    warlord: { unit: 'a_mitsuhide', lost: 'Akechi Mitsuhide has been killed. He had the whole of Japan for eleven days, and spent most of them writing letters.' },
  },

  units: [
    // ---- the van, in the village ----
    { id: 'h_takayama', side: 'unifier', type: 'samurai', name: "Takayama Ukon's Men", leader: 'Takayama Ukon', x: 9, y: 8 },
    { id: 'h_takayamayari', side: 'unifier', type: 'yari', name: 'Spears of Takatsuki', leader: 'Takayama Ukon', x: 8, y: 8 },
    { id: 'h_nakagawa', side: 'unifier', type: 'samurai', name: "Nakagawa Kiyohide's Men", leader: 'Nakagawa Kiyohide', x: 9, y: 6 },
    { id: 'h_nakagawateppo', side: 'unifier', type: 'teppo', name: 'Gunners of Ibaraki', leader: 'Nakagawa Kiyohide', x: 8, y: 7 },
    // ---- at the foot of the mountain ----
    { id: 'h_kuroda', side: 'unifier', type: 'samurai', name: "Kuroda Kanbei's Men", leader: 'Kuroda Kanbei', x: 7, y: 6 },
    { id: 'h_hidenaga', side: 'unifier', type: 'yari', name: "Hashiba Hidenaga's Spears", leader: 'Hashiba Hidenaga', x: 6, y: 5 },
    { id: 'h_mikoda', side: 'unifier', type: 'teppo', name: "Mikoda Masaharu's Gunners", leader: 'Mikoda Masaharu', x: 6, y: 6 },
    // ---- along the river ----
    { id: 'h_ikeda', side: 'unifier', type: 'samurai', name: "Ikeda Tsuneoki's Men", leader: 'Ikeda Tsuneoki', x: 8, y: 11 },
    { id: 'h_motosuke', side: 'unifier', type: 'kiba', name: "Ikeda Motosuke's Horsemen", leader: 'Ikeda Motosuke', x: 7, y: 11 },
    { id: 'h_kato', side: 'unifier', type: 'yari', name: "Kato Mitsuyasu's Spears", leader: 'Kato Mitsuyasu', x: 8, y: 12 },
    // ---- Hideyoshi ----
    { id: 'h_hideyoshi', side: 'unifier', type: 'hatamoto', name: "Hideyoshi's Household", leader: 'Hashiba Hideyoshi', x: 3, y: 8 },
    { id: 'h_gourd', side: 'unifier', type: 'umajirushi', name: 'The Golden Gourd', leader: 'Whoever is strongest today', x: 4, y: 8 },
    { id: 'h_hachisuka', side: 'unifier', type: 'yari', name: "Hachisuka's Spears", leader: 'Hachisuka Masakatsu', x: 4, y: 9 },
    { id: 'h_nakamura', side: 'unifier', type: 'samurai', name: "Nakamura Kazuuji's Men", leader: 'Nakamura Kazuuji', x: 4, y: 7 },

    // ---- Mitsuhide, on his mound ----
    { id: 'a_mitsuhide', side: 'warlord', type: 'kiba', name: "Mitsuhide's Horse Guards", leader: 'Akechi Mitsuhide', x: 17, y: 6, order: stay(1) },
    { id: 'a_banner', side: 'warlord', type: 'umajirushi', name: 'The Blue Banner', leader: 'Whoever is strongest today', x: 16, y: 6, order: stay(2) },
    { id: 'a_guard', side: 'warlord', type: 'hatamoto', name: "Mitsuhide's Foot Guards", leader: 'Mizoo Shigetomo', x: 16, y: 7, order: stay(2) },
    { id: 'a_teppo', side: 'warlord', type: 'teppo', name: 'Gunners of Sakamoto', leader: 'A captain from Sakamoto', x: 15, y: 7 },
    { id: 'a_rider', side: 'warlord', type: 'kiba', people: 'warlord', name: 'Horsemen of Tamba', leader: 'A lord of Tamba', x: 18, y: 8 },
    // ---- the line behind the brook ----
    { id: 'a_saito', side: 'warlord', type: 'samurai', name: "Saito Toshimitsu's Men", leader: 'Saito Toshimitsu', x: 13, y: 7 },
    { id: 'a_saitoyari', side: 'warlord', type: 'yari', name: 'Spears of Mino', leader: 'Saito Toshimitsu', x: 13, y: 8 },
    { id: 'a_ajiki', side: 'warlord', type: 'yari', name: "Ajiki Sadayuki's Spears", leader: 'Ajiki Sadayuki', x: 13, y: 9 },
    { id: 'a_ise', side: 'warlord', type: 'samurai', name: "Ise Sadaoki's Men", leader: 'Ise Sadaoki', x: 12, y: 6 },
    { id: 'a_mimaki', side: 'warlord', type: 'samurai', name: "Mimaki Kaneaki's Men", leader: 'Mimaki Kaneaki', x: 14, y: 6 },
    { id: 'a_yumi', side: 'warlord', type: 'yumi', name: 'Archers of Omi', leader: 'A captain from Omi', x: 14, y: 8 },
    // ---- toward the mountain ----
    { id: 'a_matsuda', side: 'warlord', type: 'samurai', name: "Matsuda Masachika's Men", leader: 'Matsuda Masachika', x: 12, y: 4 },
    { id: 'a_namikawa', side: 'warlord', type: 'yari', name: "Namikawa's Spears", leader: 'Namikawa Yasuie', x: 12, y: 3 },
    { id: 'a_matsudateppo', side: 'warlord', type: 'teppo', name: 'Gunners of Yamashiro', leader: 'Matsuda Masachika', x: 13, y: 4 },
    // ---- by the river ----
    { id: 'a_tsuda', side: 'warlord', type: 'yari', name: "Tsuda Nobuharu's Spears", leader: 'Tsuda Nobuharu', x: 13, y: 11 },
    { id: 'a_tsudayumi', side: 'warlord', type: 'yumi', name: 'Archers of Kawachi', leader: 'Tsuda Nobuharu', x: 14, y: 11 },
    // ---- in the castle ----
    { id: 'a_shoryuji', side: 'warlord', type: 'yari', name: 'Garrison of Shoryuji', leader: 'Miyake Tsunatomo', x: 20, y: 8, order: stay(1) },
  ],
  reinforcements: [
    {
      turn: 3, side: 'unifier', from: 'west', eventId: 'hori_comes',
      units: [
        { id: 'h_hori', side: 'unifier', type: 'samurai', name: "Hori Hidemasa's Men", leader: 'Hori Hidemasa', x: 0, y: 8 },
        { id: 'h_niwa', side: 'unifier', type: 'yari', people: 'unifier', name: "Niwa Nagahide's Spears", leader: 'Niwa Nagahide', x: 0, y: 9 },
        { id: 'h_nobutaka', side: 'unifier', type: 'samurai', people: 'unifier', name: "Oda Nobutaka's Men", leader: 'Oda Nobutaka', x: 1, y: 8 },
      ],
    },
  ],

  characters: [
    { id: 'hideyoshi', name: 'Hashiba Hideyoshi', title: 'Has marched 125 miles to be here, and looks fresh', side: 'unifier', units: ['h_hideyoshi', 'h_gourd', 'h_hachisuka', 'h_nakamura'], inPerson: true, king: true, bonus: { kind: 'attack', name: 'His great chance' } },
    { id: 'kuroda-kanbei', name: 'Kuroda Kanbei', title: 'Thinks for Hideyoshi, and somewhat faster', side: 'unifier', units: ['h_kuroda', 'h_hidenaga', 'h_mikoda'], bonus: { kind: 'defend', name: 'Thought of it before' } },
    { id: 'takayama-ukon', name: 'Takayama Ukon', title: 'Lord of Takatsuki, down the road. In front', side: 'unifier', units: ['h_takayama', 'h_takayamayari'], bonus: { kind: 'defend', name: 'His own doorstep' } },
    { id: 'nakagawa-kiyohide', name: 'Nakagawa Kiyohide', title: 'Lord of Ibaraki, also down the road. Would like to be in front', side: 'unifier', units: ['h_nakagawa', 'h_nakagawateppo'] },
    { id: 'ikeda-tsuneoki', name: 'Ikeda Tsuneoki', title: 'His mother was Nobunaga\'s nurse. Has shaved his head for him', side: 'unifier', units: ['h_ikeda', 'h_motosuke', 'h_kato'], bonus: { kind: 'attack', name: 'For his foster brother' } },
    { id: 'hori-hidemasa', name: 'Hori Hidemasa', title: 'Good at everything. It is his nickname', side: 'unifier', units: ['h_hori', 'h_niwa', 'h_nobutaka'] },

    { id: 'akechi-mitsuhide', name: 'Akechi Mitsuhide', title: 'Lord of Japan for eleven days. Has not slept in most of them', side: 'warlord', units: ['a_mitsuhide', 'a_banner', 'a_guard', 'a_teppo', 'a_rider'], inPerson: true, king: true },
    { id: 'saito-toshimitsu', name: 'Saito Toshimitsu', title: 'His first general. Has known him for years, and did it anyway', side: 'warlord', units: ['a_saito', 'a_saitoyari', 'a_ajiki', 'a_ise'], bonus: { kind: 'attack', name: 'Too late to stop' } },
    { id: 'mimaki-kaneaki', name: 'Mimaki Kaneaki', title: 'Served the last shogun. Stays', side: 'warlord', units: ['a_mimaki'], bonus: { kind: 'defend', name: 'Get away, my lord' } },
    { id: 'narrator', name: '1582', title: '', side: 'neutral' },
  ],

  briefing: {
    unifier: [
      'You are Hashiba Hideyoshi. You began as Oda Nobunaga\'s sandal bearer and became one of his generals. Eleven days ago Akechi Mitsuhide, who was another, killed him in Kyoto. You were 125 miles away, and you are the first to be back.',
      'The top of the map is northwest. The road to Kyoto runs from left to right, through the village of Yamazaki, with Mount Tennozan above it and the river Yodo below. Mitsuhide is behind the brook, with 16,000 men and nearly all of his nerve. His camp is on the mound of Gobozuka, on the right.',
      'Everybody has to go through the village, and it is narrow there. Ikeda Tsuneoki has found another way: along the river, below the marsh. Tsuda\'s men, who guard it, have only just joined Mitsuhide, and are green.',
      'Hori Hidemasa and two more units come up the road on turn 3. While it rains, bows and matchlocks do less damage.',
      "You lead your Household yourself. If it is destroyed, you are dead. Mitsuhide is with his Horse Guards.",
      "VICTORY: Take Gobozuka (it takes two or more turns), or destroy Mitsuhide's Horse Guards, or reduce the Akechi army below 20% of its strength.",
      "DEFEAT: If you have done none of it by the end of turn 12, if your Household is destroyed, if the Akechi take both Yamazaki and Mount Tennozan, or if your army falls below 20% of its strength, then you will lose.",
    ],
    warlord: [
      'You are Akechi Mitsuhide, a man of taste, letters and long planning. Eleven days ago you killed your master, Oda Nobunaga. You have the capital, his castle and his treasure. You have written to all the lords who hated him, and to all who owed you something. They have written back that they are not well.',
      'And now Hashiba Hideyoshi is here, who cannot be here. He has 36,000 men, and you have 16,000. The top of the map is northwest. He must come along the road, through the village of Yamazaki, where it is narrow between Mount Tennozan and the river Yodo.',
      'You stand behind a brook, with your camp on the mound of Gobozuka. Hit those who come out of the village before the others can help them. Hori Hidemasa brings three more units up the road on turn 3.',
      'Nobody is on top of the mountain yet. Matsuda and Namikawa are below it, on this side. Watch the bank of the river, at the bottom of the map: Tsuda\'s men there are green.',
      "While it rains, bows and matchlocks do less damage. You lead your Horse Guards yourself, and if they are destroyed, you are dead.",
      "VICTORY: Destroy Hideyoshi's Household, or take both Yamazaki and Mount Tennozan (each takes two or more turns), or reduce the Hashiba army below 20% of its strength, or keep Gobozuka and your head until the end of turn 12.",
      'DEFEAT: If your Horse Guards are destroyed, if the Hashiba take Gobozuka, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'On the road to Kyoto, July 2, 1582, four in the afternoon, in the rain. Eleven days ago Oda Nobunaga, who had a third of Japan and wanted the rest, was killed in the capital by his own general Akechi Mitsuhide. Nobody is sure why. Mitsuhide did not say.' },
        { speaker: 'narrator', text: 'Hashiba Hideyoshi heard of it in the middle of a siege, 125 miles to the west. He wept. Then he told the enemy nothing, made peace with him by the next noon, and turned his army around.', units: ['h_hideyoshi'] },
        { speaker: 'kuroda-kanbei', text: 'You remember what I said to you, my lord, when the news came.', to: 'hideyoshi' },
        { speaker: 'hideyoshi', text: 'That my luck had turned. I was weeping, Kanbei. You could have waited until I had finished.', to: 'kuroda-kanbei' },
        { speaker: 'kuroda-kanbei', text: 'Somebody had to order the rice for the march.', to: 'hideyoshi' },
        { speaker: 'nakagawa-kiyohide', text: 'Why does Takayama go first? I live just as near.', to: 'hideyoshi', units: ['h_nakagawa'], places: ['Yamazaki'] },
        { speaker: 'takayama-ukon', text: 'I was here first. I have shut the gate of the village behind me, so that I still am.', to: 'nakagawa-kiyohide', units: ['h_takayama'] },
      ],
    },
    {
      id: 'mitsuhide',
      trigger: 'turnStart',
      when: (s) => s.active === 'warlord' && s.turn === 1 && !!at(s, 'a_mitsuhide') && !!at(s, 'a_saito'),
      lines: [
        { speaker: 'akechi-mitsuhide', text: 'He was in the middle of a siege. He had an enemy in front of him and 125 miles behind him. It cannot be Hideyoshi.', to: 'saito-toshimitsu', places: ['Gobozuka'] },
        { speaker: 'saito-toshimitsu', text: 'It is a golden gourd on a pole, my lord, and a small man under it who waves.', to: 'akechi-mitsuhide', units: ['h_gourd'] },
        { speaker: 'akechi-mitsuhide', text: 'Has Hosokawa answered? His son is married to my daughter.', to: 'saito-toshimitsu' },
        { speaker: 'saito-toshimitsu', text: 'He has cut off his hair in mourning for Lord Nobunaga. He sent the hair, my lord. No men.', to: 'akechi-mitsuhide' },
      ],
    },
    {
      id: 'hori_comes',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'hori-hidemasa', text: 'Hori Hidemasa, my lord, with Lord Niwa and Lord Nobunaga\'s third son. Where is it worst?', to: 'hideyoshi', units: ['h_hori', 'h_niwa', 'h_nobutaka'] },
        { speaker: 'hideyoshi', text: 'In front, where two of my lords are trying to win it before each other. Help whichever of them is losing.', to: 'hori-hidemasa' },
      ],
    },
    {
      id: 'ikeda_crosses',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => ['h_ikeda', 'h_motosuke', 'h_kato'].includes(u.id) && u.x >= 12) && !!at(s, 'h_ikeda'),
      lines: [
        { speaker: 'ikeda-tsuneoki', text: 'We are over, and nobody has seen us. My mother nursed Lord Nobunaga. He bit. I have always said that it takes patience to be near a great man.', to: 'narrator', units: ['h_ikeda'], places: ['Yodo River'] },
      ],
    },
    {
      id: 'mountain',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => Math.abs(u.x - 6) + Math.abs(u.y - 2) <= 1) && !!at(s, 'h_kuroda') && !!at(s, 'h_hideyoshi'),
      lines: [
        { speaker: 'narrator', text: 'Somebody has got to the top of Mount Tennozan. One day, whenever anything in Japan is decided, an election or a baseball game, people will call it its Tennozan.', places: ['Mount Tennozan'] },
        { speaker: 'kuroda-kanbei', text: 'There is hardly anything up here, my lord. A good view, and a great many mosquitoes.', to: 'hideyoshi' },
      ],
    },
    {
      id: 'hashiba_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'unifier') < 0.6 && !!at(s, 'h_hideyoshi') && !!at(s, 'h_kuroda'),
      lines: [
        { speaker: 'hideyoshi', text: 'They are only tired, Kanbei. Tell them that there is silver for everybody. I gave away all that I had at Himeji. Tell them that I shall find some more.', to: 'kuroda-kanbei', units: ['h_hideyoshi'] },
      ],
    },
    {
      id: 'mimaki',
      trigger: 'afterAction',
      when: (s) => left(s, 'warlord') < 0.55 && !!at(s, 'a_mimaki') && !!at(s, 'a_mitsuhide'),
      lines: [
        { speaker: 'mimaki-kaneaki', text: 'Tell Lord Mitsuhide to get away while there is still a road. My men and I are going to stay here, and we shall take as long over it as we can.', to: 'akechi-mitsuhide', units: ['a_mimaki'] },
        { speaker: 'akechi-mitsuhide', text: 'I had thought of everything, Kaneaki. I had only not thought of him.', to: 'mimaki-kaneaki' },
      ],
    },
  ],

  outro: {
    unifier: [
      { speaker: 'hideyoshi', text: 'Send to Kyoto that order has been restored. And let us have a look at who has been left in charge.', to: 'kuroda-kanbei' },
      { speaker: 'narrator', text: 'So it was in the real battle. Ise and Saito nearly broke Takayama at the village, and Hori came to help. Then Ikeda crossed the brook by the river, Tsuda\'s men ran, and it was over in an hour or two. Mimaki Kaneaki stayed behind, and died there with his men.', places: ['Yamazaki'] },
      { speaker: 'narrator', text: 'Akechi Mitsuhide got away in the dark from Shoryuji Castle, with a handful of riders. Farmers with bamboo spears killed him that night in a wood on the way home, for his armor. He had ruled for eleven days. In Japan they call it the Three-Day Reign.', places: ['Shoryuji Castle'] },
      { speaker: 'narrator', text: 'Hideyoshi had been the first to avenge Nobunaga, and saw to it that nobody forgot that. Within a year he had beaten the others who might have been his heir. All but one.' },
    ],
    warlord: [
      { speaker: 'saito-toshimitsu', text: 'Letters have come, my lord. From everybody. They are all feeling much better.', to: 'akechi-mitsuhide' },
      { speaker: 'narrator', text: 'In the real battle Ise and Saito nearly broke Takayama at the village, and Hori came to help. Then Ikeda crossed the brook by the river, Tsuda\'s men ran, and it was over in an hour or two. Mimaki Kaneaki stayed behind, and died there with his men.', places: ['Yamazaki'] },
      { speaker: 'narrator', text: 'Akechi Mitsuhide got away in the dark, with a handful of riders, and farmers with bamboo spears killed him that night, for his armor. He had ruled for eleven days. In Japan they call it the Three-Day Reign. Why he had done it he never said, and there are some fifty theories.', places: ['Shoryuji Castle'] },
    ],
  },
};
