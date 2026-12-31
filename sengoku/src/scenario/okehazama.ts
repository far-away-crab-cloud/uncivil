// The battle of Okehazama, June 12, 1560 (the 19th day of the 5th month of Eiroku 3)
//
// One tile is about 300 meters. North is up: the two rivers meet at the left, with the fort of Nakajima between them, and Imagawa Yoshimoto's camp is on
// the hill of Okehazama at the right. A unit is some 100 to 400 men.
//
// Sources: the English and the Japanese Wikipedia on the battle, which follow the Shincho-ko ki, the chronicle that Nobunaga's own archer Ota Gyuichi wrote
// forty years later, and what Fujimoto Masayuki and others have made of it since the 1980s.
//
// Where they disagree, or say nothing:
// - Numbers. The Imagawa army is given as 25,000, and as anything from 10,000 to 45,000. It was spread over many miles: 5,000 to 6,000 were with Yoshimoto.
//   Nobunaga gathered 2,000 to 3,000 at the fort of Zenshoji, and attacked with about 2,000.
// - Surprise. For three hundred years everybody told of a secret march around through the hills. The Shincho-ko ki has nothing of the kind: Nobunaga went
//   from fort to fort in full view, waited at the foot of the hill for a cloudburst to pass, and went straight up. The game follows it.
// - The place. The hill, or the hollow beside it (Dengakuhazama): there is a park for each, and both have a monument to Yoshimoto.
// - How many of them fought. Of the 5,000 with Yoshimoto many are thought to have been porters and farmers called up for the season, so his spearmen, archers
//   and gunners are green here, and there are fewer of them than of 5,000 soldiers.
// - The cloudburst. By the chronicle it blew in the faces of the Imagawa, and their front gave way at the first rush. So most of his army stands still for two turns
//   here, van and camp, and does not hit back until the end of turn 4. Only the two lords who are told of as holding out, Ii and Matsui, are ready.
// - Where each lord stood, and how many men each had, is this game's guess. So is the part of Asahina and his men, who come back from the forts on turn 8:
//   they were an hour's march away that day, and did not come in time.
//
// Real, in this game's words: that Nobunaga told his council nothing the night before, and sent them to bed; that he danced and sang a piece from the play
// Atsumori before daybreak, put on his armor, ate standing up, and rode out with five pages behind him; that two of his forts had fallen by ten; that some
// 300 of his men attacked without him at noon and were cut down, and that Yoshimoto was so pleased that he had songs sung; that his officers held on to the
// bridle of Nobunaga's horse to keep him from going on to Nakajima; that he told his men that the enemy was tired out from the night, which was not so, for these were others; that
// they were to take no heads; the rain, which felled a great camphor tree; Maeda Toshiie, who had been banished, and came all the same; Yoshimoto's
// palanquin, left behind; that his guard went back in a ring of 300, and was 50 in the end; that Hattori Koheita got to him first and was cut in the knee,
// and that Mori Shinsuke took his head; that Okabe Motonobu would not give up the castle of Narumi until he was given it back. That Yoshimoto bit off a finger of
// Shinsuke's is told by later books only. The rest of the dialog is made up.
//
// Map legend:  .=grass  ==road  f=pine woods  h=hill  u=rice paddy  W=palisade  t=houses  ~=river  B=bridge  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });

export const OKEHAZAMA: Scenario = {
  id: 'okehazama-1560',
  title: 'Okehazama',
  date: 'June 12, 1560',
  blurb:
    'Imagawa Yoshimoto, lord of three provinces, has come with 25,000 men to take a fourth. Oda Nobunaga, who has most of it, is 26 and is widely thought to be an idiot. ' +
    'He has 2,000 men with him, and it is about to rain.',
  sides: {
    unifier: { name: 'Oda', they: 'the Oda', theirs: "the Oda's", heads: 'Oda', cause: 'Oda army', brief: 'Oda', letter: 'O', home: 'In Kiyosu' },
    warlord: { name: 'Imagawa', they: 'the Imagawa', theirs: "the Imagawa's", heads: 'Imagawa', cause: 'Imagawa army', brief: 'Imag.', letter: 'I', home: 'In Sunpu' },
  },
  terrainNames: { town: 'Houses in a fort', woods: 'Pine woods', objective: 'Objective' },
  width: 22,
  height: 15,
  map: [
    '.WW....~.....ff.h..ff.',
    '.WtW=..~....ffh....ff.',
    '..=....~..f..hh.f.....',
    '..=WW..~uu...h..ff.hh.',
    '..=Wt.~.uuu.....fhhh..',
    '..===.~uuuu.f...hhhf..',
    '..=.==BWuuu..h.fhh.hf.',
    '..=..~.*=====..h.*h.==',
    '~~B~~..Wuuuu===.hhhh=.',
    '..=..~~~~uuu..==hhhh=.',
    '..====..~~~uu..======.',
    '.ff..===..~~~...==uuf.',
    '..hh...===..~~.==.uuf.',
    '.hhf.....===.B==......',
    '..f....f...===~...f...',
  ],
  labels: [
    { text: 'Nakajima Fort', aka: ['Nakajima'], x: 7, y: 7 },
    { text: "Yoshimoto's Camp", aka: ['the camp', 'the hill of Okehazama'], x: 17, y: 7 },
    { text: 'Zenshoji Fort', aka: ['Zenshoji'], x: 4, y: 4, area: [[3, 3, 4, 4]] },
    { text: 'Narumi Castle', aka: ['Narumi'], x: 2, y: 1, area: [[1, 0, 3, 1]] },
  ],
  scenery: [{ kind: 'tents', x: 18, y: 6 }, { kind: 'tents', x: 15, y: 8 }],
  firstSide: 'unifier',
  // the riders of Nobunaga's own guard were younger sons whom he had picked himself, and drilled for years
  // Maeda had been known for his spear since he was a boy. The farmers of three provinces were called up in spring
  quality: { o_nobunaga: 1, o_guard: 1, o_maeda: 1, i_iiyari: -1, i_vanyumi: -1, i_vanteppo: -1, i_kuno: -1, i_yui: -1, i_campyari1: -1, i_campyumi: -1 },
  chief: { unifier: 'nobunaga', warlord: 'yoshimoto' },
  // from the hour of the horse to the hour of the monkey, as they counted: a little before one until about half past five
  clock: { from: 12.7, each: 0.4 },
  skies: { 1: 'cloudy', 2: 'storm', 3: 'storm', 4: 'cloudy', 5: 'clear', 6: 'clear' },
  turnLimit: 12,
  turnLimitWinner: 'warlord',
  nightfall: "It is evening. Imagawa Yoshimoto is still on his hill, somewhat damp, and the men who took the forts are coming back to him. Oda Nobunaga has nobody left to send for.",
  routThreshold: { unifier: 0.2, warlord: 0.2 },
  objectives: [
    { id: 'camp', name: "Yoshimoto's Camp", x: 17, y: 7, owner: 'warlord', capturedBy: 'unifier' },
    { id: 'nakajima', name: 'Nakajima Fort', x: 7, y: 7, owner: 'unifier', capturedBy: 'warlord' },
  ],
  heart: {
    warlord: { unit: 'i_yoshimoto', lost: 'Imagawa Yoshimoto has been killed. His army hears of it one company at a time, and each of them goes home when it does.' },
  },
  // songs, a late lunch, presents from the villages round about, and then a cloudburst in their faces
  unready: { units: ['i_yoshimoto', 'i_standard', 'i_sunpu1', 'i_sunpu2', 'i_campyari1', 'i_campyumi', 'i_kiba', 'i_iiyari', 'i_vanyumi', 'i_vanteppo', 'i_kuno', 'i_yui', 'i_matsuiyari'], from: 2, until: 4, why: 'Lunch, then rain in their faces: not ready for an attack' },

  units: [
    // ---- Nobunaga, who has just come over the bridge to Nakajima ----
    { id: 'o_nobunaga', side: 'unifier', type: 'kiba', people: 'nobunaga', name: "Nobunaga's Horse Guards", leader: 'Oda Nobunaga', x: 6, y: 7 },
    { id: 'o_guard', side: 'unifier', type: 'hatamoto', name: "Nobunaga's Foot Guards", leader: 'Kawajiri Hidetaka', x: 8, y: 7 },
    { id: 'o_umbrella', side: 'unifier', type: 'umajirushi', name: 'The Golden Umbrella', leader: 'Whoever is strongest today', x: 6, y: 8 },
    { id: 'o_mori', side: 'unifier', type: 'samurai', name: "Mori Yoshinari's Men", leader: 'Mori Yoshinari', x: 9, y: 7 },
    { id: 'o_ikeda', side: 'unifier', type: 'samurai', name: "Ikeda Tsuneoki's Men", leader: 'Ikeda Tsuneoki', x: 8, y: 6 },
    { id: 'o_hayashi', side: 'unifier', type: 'samurai', name: "Hayashi Hidesada's Men", leader: 'Hayashi Hidesada', x: 8, y: 8 },
    { id: 'o_sassa', side: 'unifier', type: 'yari', name: "Sassa Narimasa's Spears", leader: 'Sassa Narimasa', x: 10, y: 7 },
    { id: 'o_maeda', side: 'unifier', type: 'samurai', name: 'The Uninvited', leader: 'Maeda Toshiie', x: 9, y: 6 },
    { id: 'o_yari1', side: 'unifier', type: 'yari', name: 'Long Spears of Kiyosu, First', leader: 'A captain from Kiyosu', x: 9, y: 8 },
    { id: 'o_yari2', side: 'unifier', type: 'yari', name: 'Long Spears of Kiyosu, Second', leader: 'A captain from Kiyosu', x: 7, y: 6 },
    { id: 'o_teppo', side: 'unifier', type: 'teppo', name: 'Gunners of Kiyosu', leader: 'A captain from Kiyosu', x: 7, y: 8 },
    { id: 'o_yumi', side: 'unifier', type: 'yumi', name: 'Archers of Kiyosu', leader: 'Ota Gyuichi', x: 5, y: 8 },
    { id: 'o_nakajima', side: 'unifier', type: 'yari', name: 'Garrison of Nakajima', leader: 'The captain of Nakajima', x: 7, y: 7, order: stay(0) },
    { id: 'o_zenshoji', side: 'unifier', type: 'yari', name: 'Garrison of Zenshoji', leader: 'Sakuma Nobumori', x: 4, y: 4, order: stay(1) },

    // ---- the Imagawa van, across the road and the paddies ----
    { id: 'i_ii', side: 'warlord', type: 'samurai', name: "Ii Naomori's Men", leader: 'Ii Naomori', x: 14, y: 7, order: stay(2) },
    { id: 'i_iiyari', side: 'warlord', type: 'yari', name: 'Spears of Iinoya', leader: 'Ii Naomori', x: 13, y: 6, order: stay(1) },
    { id: 'i_vanyumi', side: 'warlord', type: 'yumi', name: 'Archers of the Van', leader: 'A captain from Totomi', x: 14, y: 6, order: stay(1) },
    { id: 'i_vanteppo', side: 'warlord', type: 'teppo', name: 'Gunners of the Van', leader: 'A captain from Totomi', x: 13, y: 5, order: stay(1) },
    { id: 'i_kuno', side: 'warlord', type: 'yari', name: 'Men of Kuno', leader: 'The lord of Kuno', x: 13, y: 3, order: stay(1) },
    { id: 'i_matsui', side: 'warlord', type: 'samurai', name: "Matsui Munenobu's Men", leader: 'Matsui Munenobu', x: 14, y: 9, order: stay(2) },
    { id: 'i_matsuiyari', side: 'warlord', type: 'yari', name: 'Spears of Futamata', leader: 'Matsui Munenobu', x: 14, y: 8, order: stay(1) },
    { id: 'i_yui', side: 'warlord', type: 'yari', name: 'Men of Yui', leader: 'The lord of Yui', x: 17, y: 12, order: stay(1) },
    // ---- the camp on the hill ----
    { id: 'i_yoshimoto', side: 'warlord', type: 'hatamoto', people: 'yoshimoto', name: "Yoshimoto's Household", leader: 'Imagawa Yoshimoto', x: 17, y: 7, order: stay(1) },
    { id: 'i_standard', side: 'warlord', type: 'umajirushi', name: "Yoshimoto's Standard", leader: 'Whoever is strongest today', x: 18, y: 7, order: stay(1) },
    { id: 'i_sunpu1', side: 'warlord', type: 'samurai', name: 'Samurai of Sunpu, First', leader: 'A lord of Suruga', x: 16, y: 6, order: stay(1) },
    { id: 'i_sunpu2', side: 'warlord', type: 'samurai', name: 'Samurai of Sunpu, Second', leader: 'A lord of Suruga', x: 18, y: 10, order: stay(1) },
    { id: 'i_campyari1', side: 'warlord', type: 'yari', name: 'Men of Kanbara', leader: 'The lord of Kanbara', x: 18, y: 4, order: stay(1) },
    { id: 'i_campyumi', side: 'warlord', type: 'yumi', name: 'Archers of Sunpu', leader: 'A captain from Suruga', x: 18, y: 8, order: stay(1) },
    { id: 'i_kiba', side: 'warlord', type: 'kiba', name: 'Horsemen of Suruga', leader: 'A lord of Suruga', x: 20, y: 10, order: stay(2) },
    // ---- in the castle behind Nobunaga's back ----
    { id: 'i_okabe', side: 'warlord', type: 'samurai', name: 'Garrison of Narumi', leader: 'Okabe Motonobu', x: 2, y: 1, order: stay(0) },
    { id: 'i_okabeyumi', side: 'warlord', type: 'yumi', name: 'Archers of Narumi', leader: 'Okabe Motonobu', x: 3, y: 1, order: stay(0) },
  ],
  reinforcements: [
    {
      turn: 8, side: 'warlord', from: 'south', eventId: 'asahina_back',
      units: [
        { id: 'i_asahina', side: 'warlord', type: 'samurai', name: "Asahina Yasutomo's Men", leader: 'Asahina Yasutomo', x: 12, y: 14 },
        { id: 'i_asahinayari', side: 'warlord', type: 'yari', name: 'Spears of Kakegawa', leader: 'Asahina Yasutomo', x: 11, y: 14 },
      ],
    },
  ],

  characters: [
    { id: 'nobunaga', name: 'Oda Nobunaga', title: 'Lord of most of Owari. Has not explained himself', side: 'unifier', units: ['o_nobunaga', 'o_guard', 'o_umbrella'], inPerson: true, king: true, bonus: { kind: 'attack', name: 'Straight up the hill' } },
    { id: 'mori-yoshinari', name: 'Mori Yoshinari', title: 'Has served him for five years, and wondered for five years', side: 'unifier', units: ['o_mori', 'o_yari1'], bonus: { kind: 'attack', name: 'First through the gate' } },
    { id: 'ikeda-tsuneoki', face: 'ikeda-tsuneoki-young', name: 'Ikeda Tsuneoki', title: 'His mother was Nobunaga\'s nurse', side: 'unifier', units: ['o_ikeda', 'o_yari2'] },
    { id: 'hayashi-hidesada', name: 'Hayashi Hidesada', title: 'First adviser. Rarely asked', side: 'unifier', units: ['o_hayashi', 'o_teppo', 'o_yumi'] },
    { id: 'sassa-narimasa', name: 'Sassa Narimasa', title: 'His brother led the attack at noon', side: 'unifier', units: ['o_sassa'], bonus: { kind: 'attack', name: 'For his brother' } },
    { id: 'maeda-toshiie', name: 'Maeda Toshiie', title: 'Banished last year. Came anyway', side: 'unifier', units: ['o_maeda'], bonus: { kind: 'attack', name: 'Wants his job back' } },
    { id: 'hattori-koheita', name: 'Hattori Koheita', title: 'Of the horse guards. In a hurry', side: 'unifier', at: 'o_nobunaga' },
    { id: 'mori-shinsuke', name: 'Mori Shinsuke', title: 'Of the horse guards. Right behind him', side: 'unifier', at: 'o_nobunaga' },
    // nobody in particular, like the bearer below
    { id: 'old-ashigaru', name: 'An Old Spearman', title: 'Has seen three lords of Owari. Two of them were sane', side: 'unifier', units: ['o_nakajima', 'o_zenshoji'] },

    { id: 'yoshimoto', name: 'Imagawa Yoshimoto', title: 'Lord of Suruga, Totomi and Mikawa, traveling by palanquin', side: 'warlord', units: ['i_yoshimoto', 'i_standard', 'i_sunpu1', 'i_sunpu2'], inPerson: true, king: true },
    { id: 'ii-naomori', name: 'Ii Naomori', title: 'Leads the van', side: 'warlord', units: ['i_ii', 'i_iiyari', 'i_vanyumi', 'i_vanteppo', 'i_kuno'], bonus: { kind: 'defend', name: 'Holds the road' } },
    { id: 'matsui-munenobu', name: 'Matsui Munenobu', title: 'Lord of Futamata, with 200 of his own', side: 'warlord', units: ['i_matsui', 'i_matsuiyari', 'i_yui'], bonus: { kind: 'defend', name: 'Will not leave' } },
    { id: 'okabe-motonobu', name: 'Okabe Motonobu', title: 'Holds Narumi Castle, behind the Oda lines', side: 'warlord', units: ['i_okabe', 'i_okabeyumi'], bonus: { kind: 'defend', name: 'Does not hand over castles' } },
    { id: 'asahina-yasutomo', name: 'Asahina Yasutomo', title: 'Took the fort of Washizu this morning', side: 'warlord', units: ['i_asahina', 'i_asahinayari'] },
    { id: 'ieyasu', face: 'motoyasu', name: 'Matsudaira Motoyasu', title: 'Seventeen. Took the fort of Marune this morning. Later known as Tokugawa Ieyasu', side: 'warlord', at: { x: 9, y: 14 } },
    { id: 'palanquin-bearer', name: 'A Palanquin Bearer', title: 'Front left', side: 'warlord', at: 'i_standard' },
    { id: 'narrator', name: '1560', title: '', side: 'neutral' },
  ],

  briefing: {
    unifier: [
      'You are Oda Nobunaga, 26 years old, and lord of most of the province of Owari. Your neighbors call you the Fool of Owari. Imagawa Yoshimoto has come with an army ten times the size of yours, and two of your forts have fallen since daybreak.',
      "You are at Nakajima Fort on the left, between the two rivers, with some 2,000 men. Yoshimoto's Camp is on the hill of Okehazama, on the right. The road to it runs between rice paddies, where everybody wades: 2 of a unit's move for each tile, and 3 for horses.",
      "Yoshimoto's army is at lunch, and then it will have the rain in its faces. Nearly all of it stands still for two turns, and does not hit back when it is attacked until the end of turn 4. Only the samurai of Ii Naomori and Matsui Munenobu, on the road in front, are ready for you. Go now.",
      'There is a black cloud in the west. Bows and matchlocks do less damage in the rain, and spears do not mind.',
      'You need not take the hill if you can get him. If his household guard is destroyed, Yoshimoto is dead, and his army goes home. Leave somebody at Nakajima: Okabe Motonobu sits in Narumi Castle, in the top left, behind your back.',
      "VICTORY: Destroy Yoshimoto's Household, or take Yoshimoto's Camp (it takes two or more turns), or reduce the Imagawa army below 20% of its strength.",
      'DEFEAT: If you have done none of it by the end of turn 12, if the Imagawa take Nakajima Fort, or if your army falls below 20% of its strength, then you will lose. The first men from the captured forts are back on turn 8.',
    ],
    warlord: [
      'You are Imagawa Yoshimoto, lord of three provinces, and the best-connected man on the East Sea road. You are on your way into Owari with 25,000 men. Two forts have fallen this morning, 300 of the enemy have thrown themselves at your front and died, and you have had songs sung about it.',
      "The songs were good, and nearly nobody is ready. Most of your units stand still for two turns, and do not hit back when they are attacked until the end of turn 4. Only the samurai of Ii Naomori and Matsui Munenobu, on the road in front of you, are awake. The others stand far apart, so gather them once they move.",
      'The Fool of Owari is at Nakajima Fort on the left, with 2,000 men. Most of your army is somewhere else: you have about 5,000 here. Asahina Yasutomo comes back from the captured forts on turn 8, from the bottom of the map.',
      'It will rain. Bows and matchlocks do less damage in it. Behind the enemy, in the top left, Okabe Motonobu holds Narumi Castle for you with two units.',
      'Your own unit is the Household. If it is destroyed you are dead, and your army goes home. You may leave the camp, but somebody has to keep it.',
      "VICTORY: Keep Yoshimoto's Camp and your head until the end of turn 12, or take Nakajima Fort (it takes two or more turns), or reduce the Oda army below 20% of its strength.",
      "DEFEAT: If your Household is destroyed, if the Oda take Yoshimoto's Camp, or if your army falls below 20% of its strength, then you will lose.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Owari Province, June 12, 1560, a little before one. Last night Oda Nobunaga told his advisers nothing, talked about the weather, and sent them to bed. Before dawn he sang a song about how short life is, ate standing up, and rode away. They have been catching up with him ever since.', places: ['Nakajima Fort'] },
        { speaker: 'hayashi-hidesada', text: 'My lord, the road beyond this fort is one man wide, with a paddy on each side. They can see from up there how few we are. I beg you to go back.', to: 'nobunaga' },
        { speaker: 'nobunaga', text: 'Let go of my horse.', to: 'hayashi-hidesada' },
        { speaker: 'mori-yoshinari', text: 'My lord, there are three of us holding on to it.', to: 'nobunaga' },
        { speaker: 'nobunaga', text: 'Listen, all of you! They have marched all night, and fought all morning, and they are worn out. We are fresh! Take no heads. Leave them where they fall. If we win, your families will talk of it for ever.', to: 'mori-yoshinari' },
        { speaker: 'old-ashigaru', text: 'The ones who fought all morning are at the forts. Those up there have been sitting down since ten.', to: 'mori-yoshinari' },
        { speaker: 'mori-yoshinari', text: 'I know. He knows. Pick up your spear.', to: 'old-ashigaru' },
      ],
    },
    {
      id: 'songs',
      trigger: 'turnStart',
      when: (s) => s.active === 'warlord' && s.turn === 1 && !!at(s, 'i_yoshimoto') && !!at(s, 'i_ii'),
      lines: [
        { speaker: 'yoshimoto', text: 'Two forts before breakfast, and 300 of them dead by noon. Nobody under heaven could stand up to me today. Another song!', to: 'ii-naomori', units: ['i_yoshimoto'] },
        { speaker: 'ii-naomori', text: 'My lord, there are more of them coming out of Nakajima. The Fool is with them. I can see his umbrella.', to: 'yoshimoto', places: ['Nakajima Fort'] },
        { speaker: 'yoshimoto', text: 'He has brought an umbrella? Then he is not as stupid as they say. It looks like rain.', to: 'ii-naomori' },
      ],
    },
    {
      id: 'maeda',
      trigger: 'turnStart',
      when: (s) => s.active === 'unifier' && s.turn === 2 && !!at(s, 'o_maeda') && !!at(s, 'o_nobunaga'),
      lines: [
        { speaker: 'nobunaga', text: 'You there! I know that back. I banished that back.', to: 'maeda-toshiie', units: ['o_maeda'] },
        { speaker: 'maeda-toshiie', text: 'Yes, my lord. I am not here, my lord.', to: 'nobunaga' },
        { speaker: 'nobunaga', text: 'Then not be there faster.', to: 'maeda-toshiie' },
      ],
    },
    {
      id: 'the_rain',
      trigger: 'turnStart',
      when: (s) => s.active === 'warlord' && s.turn === 2 && !!at(s, 'i_yoshimoto'),
      lines: [
        { speaker: 'narrator', text: 'The storm breaks. It throws rain and hail into the faces of the Imagawa, and against the backs of the Oda. On the hill a camphor tree falls over that four men could not have reached around.', places: ["Yoshimoto's Camp"] },
        { speaker: 'palanquin-bearer', text: 'My lord, the curtains have blown away. And lunch. And the man with lunch.', to: 'yoshimoto' },
        { speaker: 'yoshimoto', text: 'Nobody attacks in this. Even he would not. It would be very bad manners.', to: 'palanquin-bearer' },
      ],
    },
    {
      id: 'it_clears',
      trigger: 'turnStart',
      when: (s) => s.active === 'unifier' && s.turn === 4 && !!at(s, 'o_nobunaga'),
      lines: [
        { speaker: 'nobunaga', text: 'It is clearing up. Now! At them! AT THEM!', to: 'mori-yoshinari' },
        { speaker: 'mori-yoshinari', text: 'Is that the plan, my lord? We have all been wondering since last night.', to: 'nobunaga' },
        { speaker: 'nobunaga', text: 'That is all of it.', to: 'mori-yoshinari' },
      ],
    },
    {
      id: 'the_quarrel',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'unifier' && Math.abs(u.x - 17) + Math.abs(u.y - 7) <= 3) && !!at(s, 'i_yoshimoto') && !!at(s, 'i_matsui'),
      lines: [
        { speaker: 'yoshimoto', text: 'What is all that shouting? If the men are quarreling over the sake again, tell them that there is enough for everybody.', to: 'matsui-munenobu', units: ['i_yoshimoto'] },
        { speaker: 'matsui-munenobu', text: 'It is not about the sake, my lord.', to: 'yoshimoto' },
      ],
    },
    {
      id: 'first_spear',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 'i_yoshimoto'); return !!u && u.hp < 50 && !!at(s, 'o_nobunaga'); },
      lines: [
        { speaker: 'hattori-koheita', text: 'I have got him! First spear! Hattori Koheita! Will somebody please write that down!', to: 'mori-shinsuke', units: ['i_yoshimoto'] },
        { speaker: 'mori-shinsuke', text: 'He has cut you in the knee.', to: 'hattori-koheita' },
        { speaker: 'hattori-koheita', text: 'Write down the spear first!', to: 'mori-shinsuke' },
      ],
    },
    {
      id: 'palanquin',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 'i_yoshimoto'); return !!u && !!at(s, 'i_standard') && u.hp < 80 && Math.abs(u.x - 17) + Math.abs(u.y - 7) >= 2; },
      lines: [
        { speaker: 'palanquin-bearer', text: 'My lord, you have forgotten your palanquin!', to: 'yoshimoto', units: ['i_yoshimoto'] },
        { speaker: 'yoshimoto', text: 'Keep it! I feel like walking! Quickly!', to: 'palanquin-bearer' },
      ],
    },
    {
      id: 'asahina_back',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'asahina-yasutomo', text: 'We have taken Washizu, my lord, and have come back for the songs.', to: 'yoshimoto', units: ['i_asahina', 'i_asahinayari'] },
        { speaker: 'ieyasu', text: 'I shall stay at Otaka with the rice, if nobody minds, and wait. I am good at it.', to: 'asahina-yasutomo' },
      ],
    },
    {
      id: 'oda_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'unifier') < 0.55 && !!at(s, 'o_nobunaga') && !!at(s, 'o_hayashi'),
      lines: [
        { speaker: 'hayashi-hidesada', text: 'My lord, I should like it to be remembered that I advised against this.', to: 'nobunaga' },
        { speaker: 'nobunaga', text: 'You advise against everything. It is why I keep you. When you like something, I shall start to worry.', to: 'hayashi-hidesada', units: ['o_nobunaga'] },
      ],
    },
    {
      id: 'imagawa_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'warlord') < 0.6 && !!at(s, 'i_yoshimoto') && !!at(s, 'i_matsui'),
      lines: [
        { speaker: 'matsui-munenobu', text: 'We should go back a little, my lord. The other 20,000 cannot be far away.', to: 'yoshimoto', units: ['i_yoshimoto'] },
        { speaker: 'yoshimoto', text: 'I have 25,000 men. I counted them. Why are there never more than six of them where I am?', to: 'matsui-munenobu' },
      ],
    },
  ],

  outro: {
    unifier: [
      { speaker: 'nobunaga', text: 'Is that his sword? It is a good sword. I shall have it shortened, and wear it.', to: 'mori-shinsuke' },
      { speaker: 'narrator', text: "So it was in the real battle. When the rain stopped, the Oda ran up the hill, and the Imagawa van fell back into its own camp. Yoshimoto left his palanquin behind and withdrew with 300 men around him. After four or five attacks there were 50. Hattori Koheita speared him and was cut in the knee, and Mori Shinsuke took his head.", places: ["Yoshimoto's Camp"] },
      { speaker: 'okabe-motonobu', text: 'I shall give you Narumi Castle when you give me back my lord. Not before.', to: 'nobunaga' },
      { speaker: 'narrator', text: "Nobunaga sent him Yoshimoto's head, with an escort, and Okabe took it home. The Imagawa never recovered." },
      { speaker: 'ieyasu', text: 'My own castle of Okazaki is empty. The Imagawa have run away from it. Well. If they are throwing it away, I had better pick it up.', to: 'asahina-yasutomo' },
      { speaker: 'narrator', text: 'Matsudaira Motoyasu was seventeen, and had grown up as a hostage of the Imagawa. Two years later he and Nobunaga were allies. He changed his name to Tokugawa Ieyasu, and forty years after Okehazama all of Japan was his.' },
    ],
    warlord: [
      { speaker: 'yoshimoto', text: 'So that was the Fool of Owari. A pity. I should have liked to ask him what the plan was. Is there any lunch left?', to: 'matsui-munenobu' },
      { speaker: 'narrator', text: "In the real battle there was no more lunch. When the rain stopped, the Oda ran up the hill, and the Imagawa van fell back into its own camp. Yoshimoto left his palanquin behind and withdrew with 300 men around him, then with 50. He cut the first man who reached him in the knee. The second took his head.", places: ["Yoshimoto's Camp"] },
      { speaker: 'narrator', text: 'His son Ujizane had a gift for poetry and for kicking a ball, and lost all three provinces within nine years. He outlived nearly everybody in this story, and was still being asked to write poems.' },
      { speaker: 'ieyasu', text: 'I was at Otaka the whole time, with the rice. I waited until I was quite sure. Then I went home.', to: 'asahina-yasutomo' },
      { speaker: 'narrator', text: 'Matsudaira Motoyasu was seventeen, and had grown up as a hostage of the Imagawa. He changed his name to Tokugawa Ieyasu, and forty years after Okehazama all of Japan was his.' },
    ],
  },
};
