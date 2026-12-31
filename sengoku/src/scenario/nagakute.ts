// The battle of Nagakute, May 18, 1584 (the 9th day of the 4th month of Tensho 12)
//
// One tile is about 500 meters. North is up. In real life the wood of Hakusan, the hill of Hikigane, Nagakute and Iwasaki Castle lie one after the other from north to south over some six miles. A unit is some
// 300 to 3,000 men.
//
// Sources: the English and the Japanese Wikipedia on the campaign of Komaki and Nagakute, and on the people in it.
//
// Where they disagree, or say nothing:
// - Numbers. All of them are of the time or a little later: 20,000 in Hideyoshi's column, in four parts, and some 14,000 who came after it. The dead of the column are given as 2,500, or as 10,000.
// - Whose idea the march was. The Japanese article says Ikeda's. A scholar in the English one thinks that it was Hideyoshi's own, and that Ikeda got the blame because he was dead.
// - Who killed whom. By the Japanese article Nagai Naokatsu killed Ikeda, and Ando Naotsugu his son. The English one gives Ando both Ikeda and Mori.
// - Where each unit stood, but for the four parts of the column, the woods in which it was surprised, and Ieyasu's wings, is this game's guess. The hours are squeezed together here: Iwasaki fell at about six, Ieyasu's
//   main fight began at ten, and here everybody is on the field from the beginning.
//
// Real, in this game's words, or as it is told of them: that two armies had sat behind their walls at Komaki and Inuyama for weeks, neither wanting to begin; that the column was to march around Ieyasu into his own
// province of Mikawa; that farmers told Ieyasu, who marched after it in the night; that Hidetsugu's men were having breakfast in the wood; that he lost his horse, and that a soldier of his would not give him his own, because a horse is like an umbrella on a wet day;
// that Ikeda stopped to storm little Iwasaki, which had shot at him, and which young Niwa Ujishige held with some 240 men until they were all dead; that Hori beat those who had beaten Hidetsugu, saw the golden fan, and
// went home; that Mori Nagayoshi was shot, and Ikeda Tsuneoki and his eldest son killed; that Hideyoshi came too late, and that Ieyasu had gone.
// The rest of the dialog is made up.
//
// Map legend:  .=grass  ==road  f=pine woods  h=hill  u=rice paddy  W=palisade  o=farm  t=houses  w=pond  ~=river  F=ford  B=bridge  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });

export const NAGAKUTE: Scenario = {
  id: 'nagakute-1584',
  title: 'Nagakute',
  date: 'May 18, 1584',
  blurb:
    'Hideyoshi and Ieyasu have sat opposite each other for weeks, both behind good walls, and each waiting for the other to do something foolish. Last night 20,000 of Hideyoshi\'s men marched around ' +
    'Ieyasu to burn his home behind him. He was told by some farmers. He has got up, and gone after them.',
  sides: {
    unifier: { name: 'Tokugawa', they: 'the Tokugawa', theirs: "the Tokugawa's", heads: 'Tokugawa', cause: 'Tokugawa army', brief: 'Toku.', letter: 'T', home: 'In Hamamatsu', people: 'tokugawa' },
    warlord: { name: 'Hashiba', they: 'the Hashiba', theirs: "the Hashiba's", heads: 'Hashiba', cause: 'Hashiba column', brief: 'Hashi.', letter: 'H', home: 'In Inuyama', people: 'ikeda' },
  },
  terrainNames: { town: 'Houses', woods: 'Pine woods', objective: 'Objective', water: 'Pond', river: 'Deep water', ford: 'Shallow water' },
  width: 22,
  height: 15,
  map: [
    'f.....=.............f.',
    'ff...f=.u.uuffh..f.h..',
    '.ff...=..f..ho........',
    '..ff..=.hhhf...~F~F~~~',
    '..wff.=.hh..~F~~......',
    '...f..=...~F~.....hft.',
    '.....~B~F~~.o.ff.h*f..',
    '~F~F~~==.........h..f.',
    '....u..=.uu.h...hhf...',
    'uf..uu.==th.ww.hf..h.f',
    '...ho...=.*h...t.u..h.',
    '..h....==hhh......uu..',
    'f...fh==.fhhhf.ww...fo',
    '..f..W*W....f.u.f.f...',
    '....f.Wff.............',
  ],
  labels: [
    { text: 'Hakusan Wood', aka: ['Hakusan', 'the wood'], x: 3, y: 1, area: [[0, 0, 7, 4]] },
    { text: 'Hikigane', x: 9, y: 4, area: [[8, 3, 10, 4]] },
    { text: 'Nagakute', x: 10, y: 10, area: [[9, 9, 11, 12]] },
    { text: 'Iwasaki Castle', aka: ['Iwasaki'], x: 6, y: 13, area: [[5, 13, 7, 14]] },
    { text: 'Fujigane Hill', aka: ['Fujigane'], x: 18, y: 6, area: [[17, 5, 18, 8]] },
  ],
  firstSide: 'unifier',
  // half of Yamagata's red men had come to Ii from the Takeda. Hidetsugu's men were many, and it was their first morning of this kind
  quality: { t_ii: 1, t_iifoot: 1, t_ieyasu: 1, t_iwasaki: 1, h_mori: 1, h_hori: 1, h_hidetsugu: -1, h_hasegawa: -1, h_kinoshita: -1 },
  chief: { unifier: 'ieyasu', warlord: 'ikeda-tsuneoki' },
  // from half past four in the morning until noon
  clock: { from: 4.5, each: 0.6 },
  skies: { 1: 'clear' },
  dark: { until: 1, cut: 0.4 },
  unready: { units: ['h_hidetsugu', 'h_hasegawa', 'h_kinoshita', 'h_tanaka'], from: 1, until: 1, why: 'Breakfast: not ready for an attack' },
  turnLimit: 12,
  turnLimitWinner: 'warlord',
  nightfall: 'It is noon. The dust in the north is Hideyoshi, with 30,000 men, who has heard of it at last. Ieyasu goes back to his hill while there is still a road. The column is still in his country.',
  routThreshold: { unifier: 0.2, warlord: 0.2 },
  objectives: [
    { id: 'nagakute', name: 'Nagakute', x: 10, y: 10, owner: 'warlord', capturedBy: 'unifier' },
    { id: 'iwasaki', name: 'Iwasaki Castle', x: 6, y: 13, owner: 'unifier', capturedBy: 'warlord' },
    { id: 'fujigane', name: 'Fujigane Hill', x: 18, y: 6, owner: 'unifier', capturedBy: 'warlord' },
  ],
  needsAll: ['warlord'],
  heart: {
    unifier: { unit: 't_ieyasu', lost: 'Tokugawa Ieyasu has been killed. He had waited so patiently, and had got up only this once.' },
    warlord: { unit: 'h_ikeda', lost: 'Ikeda Tsuneoki has been killed. It was his march and his idea, and the rest of the column goes home by whatever road is nearest.' },
  },

  units: [
    // ---- those who marched ahead, behind the wood ----
    { id: 't_mizuno', side: 'unifier', type: 'samurai', name: "Mizuno Tadashige's Men", leader: 'Mizuno Tadashige', x: 4, y: 0 },
    { id: 't_osuga', side: 'unifier', type: 'yari', name: "Osuga Yasutaka's Spears", leader: 'Osuga Yasutaka', x: 5, y: 0 },
    { id: 't_niwa', side: 'unifier', type: 'teppo', name: "Niwa Ujitsugu's Gunners", leader: 'Niwa Ujitsugu', x: 3, y: 0 },
    { id: 't_sakakibara', side: 'unifier', type: 'samurai', name: "Sakakibara Yasumasa's Men", leader: 'Sakakibara Yasumasa', x: 7, y: 1 },
    // ---- Ieyasu ----
    { id: 't_ieyasu', side: 'unifier', type: 'kiba', people: 'ieyasu', name: "Ieyasu's Horse Guards", leader: 'Tokugawa Ieyasu', x: 18, y: 6 },
    { id: 't_fan', side: 'unifier', type: 'umajirushi', name: 'The Golden Fan', leader: 'Whoever is strongest today', x: 17, y: 6 },
    { id: 't_guard', side: 'unifier', type: 'hatamoto', name: "Ieyasu's Foot Guards", leader: 'Nagai Naokatsu', x: 17, y: 5 },
    { id: 't_ando', side: 'unifier', type: 'teppo', name: 'Gunners of Mikawa', leader: 'Ando Naotsugu', x: 16, y: 6 },
    { id: 't_mikawa', side: 'unifier', type: 'yari', name: 'Spears of Mikawa', leader: 'A captain from Mikawa', x: 16, y: 5 },
    // ---- his left wing, in red ----
    { id: 't_ii', side: 'unifier', type: 'kiba', people: 'ii', name: "Ii Naomasa's Red Horsemen", leader: 'Ii Naomasa', x: 17, y: 9 },
    { id: 't_iifoot', side: 'unifier', type: 'samurai', people: 'ii', name: "Ii Naomasa's Red Samurai", leader: 'Ii Naomasa', x: 16, y: 7 },
    { id: 't_iiteppo', side: 'unifier', type: 'teppo', people: 'ii', name: "Ii Naomasa's Gunners", leader: 'Ii Naomasa', x: 15, y: 8 },
    // ---- the Oda ----
    { id: 'o_nobukatsu', side: 'unifier', type: 'samurai', people: 'unifier', name: "Oda Nobukatsu's Men", leader: 'Oda Nobukatsu', x: 18, y: 7 },
    { id: 'o_nobukatsuyari', side: 'unifier', type: 'yari', people: 'unifier', name: 'Spears of Ise', leader: 'Oda Nobukatsu', x: 17, y: 7 },
    // ---- in the castle ----
    { id: 't_iwasaki', side: 'unifier', type: 'yari', name: 'Garrison of Iwasaki', leader: 'Niwa Ujishige', x: 6, y: 13, hp: 60, under: 'some 240 men in a small fort, against 5,000', order: stay(0) },

    // ---- the end of the column, at breakfast ----
    { id: 'h_hidetsugu', side: 'warlord', type: 'hatamoto', name: "Hidetsugu's Household", leader: 'Hashiba Hidetsugu', x: 4, y: 3 },
    { id: 'h_kinoshita', side: 'warlord', type: 'yari', name: 'Kinoshita Sukehisa\'s Spears', leader: 'Kinoshita Sukehisa', x: 4, y: 2 },
    { id: 'h_hasegawa', side: 'warlord', type: 'yari', name: "Hasegawa Hidekazu's Spears", leader: 'Hasegawa Hidekazu', x: 5, y: 2 },
    { id: 'h_tanaka', side: 'warlord', type: 'teppo', name: "Tanaka Yoshimasa's Gunners", leader: 'Tanaka Yoshimasa', x: 5, y: 3 },
    // ---- Hori ----
    { id: 'h_hori', side: 'warlord', type: 'samurai', name: "Hori Hidemasa's Men", leader: 'Hori Hidemasa', x: 8, y: 4 },
    { id: 'h_horiteppo', side: 'warlord', type: 'teppo', name: "Hori Hidemasa's Gunners", leader: 'Hori Hidemasa', x: 9, y: 4 },
    { id: 'h_horiyari', side: 'warlord', type: 'yari', name: 'Spears of Sawayama', leader: 'Hori Hidemasa', x: 8, y: 5 },
    // ---- Mori ----
    { id: 'h_mori', side: 'warlord', type: 'samurai', name: "Mori Nagayoshi's Men", leader: 'Mori Nagayoshi', x: 11, y: 10 },
    { id: 'h_morikiba', side: 'warlord', type: 'kiba', name: "Mori Nagayoshi's Horsemen", leader: 'Mori Nagayoshi', x: 10, y: 10 },
    { id: 'h_moriyari', side: 'warlord', type: 'yari', name: 'Spears of Kaneyama', leader: 'Mori Nagayoshi', x: 11, y: 11 },
    // ---- the head of the column, stopped at a small castle ----
    { id: 'h_ikeda', side: 'warlord', type: 'hatamoto', name: "Ikeda Tsuneoki's Household", leader: 'Ikeda Tsuneoki', x: 8, y: 12 },
    { id: 'h_ikedateppo', side: 'warlord', type: 'teppo', name: 'Gunners of Ogaki', leader: 'Ikeda Tsuneoki', x: 7, y: 12 },
    { id: 'h_motosuke', side: 'warlord', type: 'samurai', name: "Ikeda Motosuke's Men", leader: 'Ikeda Motosuke', x: 9, y: 12 },
    { id: 'h_terumasa', side: 'warlord', type: 'yari', name: "Ikeda Terumasa's Spears", leader: 'Ikeda Terumasa', x: 5, y: 12 },
    { id: 'h_iga', side: 'warlord', type: 'yumi', name: 'Archers of Mino', leader: 'Ikeda Terumasa', x: 7, y: 11 },
  ],
  reinforcements: [],

  characters: [
    { id: 'ieyasu', face: 'ieyasu-old', name: 'Tokugawa Ieyasu', title: 'Forty-one. Has got up early', side: 'unifier', units: ['t_ieyasu', 't_fan', 't_guard', 't_ando', 't_mikawa'], inPerson: true, king: true, bonus: { kind: 'attack', name: 'Had waited for this' } },
    { id: 'ii-naomasa', name: 'Ii Naomasa', title: 'Twenty-three, and red all over', side: 'unifier', units: ['t_ii', 't_iifoot', 't_iiteppo'], bonus: { kind: 'attack', name: 'The red devils' } },
    { id: 'sakakibara-yasumasa', name: 'Sakakibara Yasumasa', title: 'Leads those who marched ahead', side: 'unifier', units: ['t_sakakibara', 't_mizuno', 't_osuga', 't_niwa'], bonus: { kind: 'attack', name: 'Before breakfast' } },
    { id: 'oda-nobukatsu', name: 'Oda Nobukatsu', title: "Nobunaga's second son. The war is about him", side: 'unifier', units: ['o_nobukatsu', 'o_nobukatsuyari'] },
    { id: 'niwa-ujishige', name: 'Niwa Ujishige', title: 'Fifteen or sixteen. Keeps Iwasaki for his brother', side: 'unifier', units: ['t_iwasaki'], bonus: { kind: 'defend', name: 'Not past here' } },

    { id: 'ikeda-tsuneoki', name: 'Ikeda Tsuneoki', title: 'It was his idea. In front', side: 'warlord', units: ['h_ikeda', 'h_ikedateppo', 'h_motosuke', 'h_terumasa', 'h_iga'], inPerson: true, king: true },
    { id: 'mori-nagayoshi', name: 'Mori Nagayoshi', title: "Ikeda's son-in-law. They call him the Demon", side: 'warlord', units: ['h_mori', 'h_morikiba', 'h_moriyari'], bonus: { kind: 'attack', name: 'The Demon' } },
    { id: 'hori-hidemasa', name: 'Hori Hidemasa', title: 'Good at everything. Third in the column', side: 'warlord', units: ['h_hori', 'h_horiteppo', 'h_horiyari'], bonus: { kind: 'defend', name: 'Let them come close' } },
    { id: 'hidetsugu', name: 'Hashiba Hidetsugu', title: 'Sixteen, and in command of 9,000. His uncle is Hideyoshi', side: 'warlord', units: ['h_hidetsugu', 'h_kinoshita', 'h_hasegawa', 'h_tanaka'] },
    { id: 'narrator', name: '1584', title: '', side: 'neutral' },
  ],

  briefing: {
    unifier: [
      'You are Tokugawa Ieyasu, forty-one years old, and you have learned to wait. For weeks you have sat on a hill opposite Hideyoshi and his 100,000 men, and neither of you would begin. The night before last 20,000 of them marched around you, to burn your home province while you were out.',
      'Some farmers told you. You have marched after them all night, and now you are between the halves of the column. The end of it, Hidetsugu with four units, is having breakfast in Hakusan Wood, at the top left. On turn 1 those units are not ready, and do not hit back.',
      'Sakakibara and Mizuno are right behind them. Do not follow too far: Hori Hidemasa has turned around on the hill of Hikigane, and he is good.',
      'You are on Fujigane Hill, on the right, with Ii Naomasa and his red men. The head of the column is at the bottom. Mori Nagayoshi holds Nagakute, and Ikeda Tsuneoki is storming little Iwasaki Castle, where a boy of sixteen is holding out with 240 men.',
      'At noon Hideyoshi will be here himself, with 30,000 more. You have to be finished by then.',
      "VICTORY: Take Nagakute (it takes two or more turns), or destroy Ikeda Tsuneoki's Household, or reduce the Hashiba column below 20% of its strength.",
      "DEFEAT: If you have done none of it by the end of turn 12, if your own Horse Guards are destroyed, if they take both Iwasaki Castle and Fujigane Hill, or if your army falls below 20% of its strength, then you will lose.",
    ],
    warlord: [
      'You are Ikeda Tsuneoki. Hideyoshi and Tokugawa Ieyasu have sat opposite each other for weeks, and you had the idea of ending it: march around Ieyasu by night, burn his home province of Mikawa, and he will have to come down from his hill. Hideyoshi has given you 20,000 men for it.',
      'There are four parts, one behind the other. You are in front, at the bottom of the map, with Mori Nagayoshi beside you at Nagakute. You ought to be farther. But little Iwasaki Castle shot at you as you went by, and you have stopped to take it.',
      'Hori Hidemasa is a few miles behind you, on the hill of Hikigane, and young Hidetsugu is last, in Hakusan Wood, at the top left, having breakfast.',
      'Ieyasu has come down from his hill. He is on another now, Fujigane, on the right, between you and the rest. Some of his men are already behind the wood. On turn 1 Hidetsugu\'s units are not ready, and do not hit back.',
      'Hideyoshi has been sent for, and will be here at noon with 30,000 men. Be alive until then.',
      "VICTORY: Destroy Ieyasu's Horse Guards, or take both Iwasaki Castle and Fujigane Hill (each takes two or more turns), or reduce the Tokugawa army below 20% of its strength, or hold Nagakute and keep your head until the end of turn 12.",
      'DEFEAT: If your Household is destroyed, if the Tokugawa take Nagakute, or if your column falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Owari Province, May 18, 1584, half past four in the morning. Nobunaga\'s son Nobukatsu and Hideyoshi have fallen out about who inherits, and Tokugawa Ieyasu has taken the side of the son. Two great armies have been looking at each other over their walls since April.' },
        { speaker: 'oda-nobukatsu', text: 'They have marched past us. To Mikawa! That is your country. Are you not going to be angry?', to: 'ieyasu' },
        { speaker: 'ieyasu', text: 'Somebody marched past me once before, Lord Nobukatsu. I went after him at once, without thinking, and I came home with five men.', to: 'oda-nobukatsu' },
        { speaker: 'oda-nobukatsu', text: 'And this time?', to: 'ieyasu' },
        { speaker: 'ieyasu', text: 'This time I am the one with the experience. Nobody is to light a fire, and somebody is to hold on to Naomasa.', to: 'ii-naomasa', units: ['t_ii'] },
        { speaker: 'ii-naomasa', text: 'I am right here, my lord. For the moment.', to: 'ieyasu' },
      ],
    },
    {
      id: 'breakfast',
      trigger: 'turnStart',
      when: (s) => s.active === 'warlord' && s.turn === 1 && !!at(s, 'h_hidetsugu'),
      lines: [
        { speaker: 'hidetsugu', text: 'There is shooting behind us. Is that Uncle?', to: 'narrator', units: ['h_hidetsugu'], places: ['Hakusan Wood'] },
        { speaker: 'narrator', text: 'It is not. Hidetsugu\'s horse has run off. He tells a soldier who has one to give it to him, and the man says that he is sorry, but that a horse is like an umbrella: one does not lend it when it is raining.' },
      ],
    },
    {
      id: 'iwasaki_shoots',
      trigger: 'turnStart',
      when: (s) => s.active === 'warlord' && s.turn === 2 && !!at(s, 'h_ikeda') && !!at(s, 'h_mori') && !!at(s, 't_iwasaki'),
      lines: [
        { speaker: 'mori-nagayoshi', text: 'Father-in-law, we were going to Mikawa. Why are we storming a henhouse?', to: 'ikeda-tsuneoki', places: ['Iwasaki Castle'] },
        { speaker: 'ikeda-tsuneoki', text: 'It shot at me.', to: 'mori-nagayoshi', units: ['h_ikeda'] },
        { speaker: 'niwa-ujishige', text: 'And we have more! Nobody marches past Iwasaki!', to: 'ikeda-tsuneoki', units: ['t_iwasaki'] },
      ],
    },
    {
      id: 'fan',
      trigger: 'turnStart',
      when: (s) => s.active === 'warlord' && s.turn === 4 && !!at(s, 'h_hori') && !!at(s, 't_fan'),
      lines: [
        { speaker: 'hori-hidemasa', text: 'We have dealt with those who came down from the wood. And what is that shining over there?', to: 'narrator', units: ['h_hori'] },
        { speaker: 'narrator', text: 'It is a golden fan on a very long pole. It means that Tokugawa Ieyasu is there himself.', units: ['t_fan'] },
        { speaker: 'hori-hidemasa', text: 'Then I have seen enough. Write to Lord Ikeda that I wish him every success.', to: 'narrator' },
      ],
    },
    {
      id: 'naomasa_off',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 't_ii'); return !!u && u.hp < 70 && !!at(s, 't_ieyasu'); },
      lines: [
        { speaker: 'ieyasu', text: 'Naomasa! A general stays behind his men, and tells them where to go!', to: 'ii-naomasa', units: ['t_ii'] },
        { speaker: 'ii-naomasa', text: 'I cannot hear you, my lord! I am in front!', to: 'ieyasu' },
      ],
    },
    {
      id: 'mori_demon',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 'h_mori'); return !!u && u.hp < 60 && !!at(s, 'h_ikeda'); },
      lines: [
        { speaker: 'mori-nagayoshi', text: 'I had a bad day at Haguro in April, and they laughed at me. I have put on white today, so that they can all see me. Come on!', to: 'ii-naomasa', units: ['h_mori'] },
        { speaker: 'ikeda-tsuneoki', text: 'He is my daughter\'s husband. She says that he is quiet at home.', to: 'narrator' },
      ],
    },
    {
      id: 'tokugawa_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'unifier') < 0.55 && !!at(s, 't_ieyasu') && !!at(s, 'o_nobukatsu'),
      lines: [
        { speaker: 'oda-nobukatsu', text: 'It is going like that other time, is it not? The one with the five men.', to: 'ieyasu' },
        { speaker: 'ieyasu', text: 'No, Lord Nobukatsu. That time nobody talked to me on the way.', to: 'oda-nobukatsu', units: ['t_ieyasu'] },
      ],
    },
    {
      id: 'hashiba_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'warlord') < 0.55 && !!at(s, 'h_ikeda'),
      lines: [
        { speaker: 'ikeda-tsuneoki', text: 'Bring me my stool. I am going to sit down here where everybody can see me. It was my idea, and I shall wait for it.', to: 'narrator', units: ['h_ikeda'] },
      ],
    },
  ],

  outro: {
    unifier: [
      { speaker: 'ieyasu', text: 'And now home, before Hideyoshi comes. Quickly. I do not want to be here when he is polite.', to: 'ii-naomasa' },
      { speaker: 'narrator', text: 'So it was in the real battle. Hidetsugu\'s 9,000 were scattered over their breakfast. Hori beat the men who had done it, saw the golden fan, and went home. Then Ieyasu met Ikeda and Mori at Nagakute, and fought them for two hours. Mori was shot, and Ikeda Tsuneoki and his eldest son were killed.', places: ['Hakusan Wood', 'Hikigane', 'Nagakute'] },
      { speaker: 'narrator', text: 'Young Niwa Ujishige and his 240 men had held Iwasaki for three hours. None of them was left. Those three hours were what Ieyasu had needed.', places: ['Iwasaki Castle'] },
      { speaker: 'narrator', text: 'Hideyoshi never tried to beat Ieyasu again. He made peace with Nobukatsu, so that Ieyasu had nobody left to fight for. Then he sent him his own sister as a wife, and his mother as a guest, until Ieyasu came to Osaka and bowed.' },
    ],
    warlord: [
      { speaker: 'ikeda-tsuneoki', text: 'You see? It was a good idea. I should only not have stopped for the henhouse.', to: 'mori-nagayoshi' },
      { speaker: 'narrator', text: 'In the real battle it cost him his life. Hidetsugu\'s 9,000 were scattered over their breakfast. Hori beat the men who had done it, saw the golden fan, and went home. Ieyasu met Ikeda and Mori at Nagakute, and fought them for two hours. Mori was shot, and Ikeda and his eldest son were killed.', places: ['Hakusan Wood', 'Hikigane', 'Nagakute'] },
      { speaker: 'narrator', text: 'Hideyoshi never tried to beat Ieyasu again. He made peace with Nobukatsu, so that Ieyasu had nobody left to fight for. Then he sent him his own sister as a wife, and his mother as a guest, until Ieyasu came to Osaka and bowed.' },
    ],
  },
};
