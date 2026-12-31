// The battle of Sekigahara, October 21, 1600 (the 15th day of the 9th month of Keicho 5)
//
// One tile is about 250 meters. North is up. The valley is two and a half miles long, with Mount Ibuki to the north and Mount Nangu to the southeast. In real life Nangu is farther off, and Ieyasu could not see the
// Mori from where he was. A unit is some 600 to 6,000 men.
//
// Sources: the English and the Japanese Wikipedia on the battle and on the people in it. Nearly all that everybody knows about this day was written by the winner's grandchildren, and since about 2000 Japanese historians have taken
// a good deal of it apart.
//
// Where they disagree, or say nothing:
// - Numbers. The West is given about 80,000, and the East 75,000 to 104,000. The game takes the lists by lord.
// - The time. By the usual account it began at eight, when the fog lifted, and was decided at noon. Some letters of the time have it begin at ten, and over quickly.
// - Kobayakawa. By the usual account he sat on Mount Matsuo until noon, unable to make up his mind, and Ieyasu had him shot at to help him. No letter of the time says so: he may have changed sides as soon as it began, and the shots are
//   first told of much later. The game has the usual account as a rule: he goes with whoever is winning when he has to decide, or as soon as he is shot at.
// - Kikkawa had made a secret agreement with Ieyasu, and kept the Mori on Mount Nangu. That is in letters. The answer about the lunch is a later story.
// - The other four lords beside Otani, who changed sides after Kobayakawa: they are said to have made their deals with Todo Takatora some days before. Here they look at who is winning too, and are two units.
//
// Real, in this game's words, or as it is told of them: that Otani told Ishida that he was not liked, and then came with him all the same; that Ii Naomasa rode past Fukushima, who had been promised the first shot, and said that he was
// only looking; that Shimazu Yoshihiro would not move, because Ishida's messenger had given him the order from the saddle; that Shima Sakon was shot early on; that Otani had expected Kobayakawa to come, and held him three times; that the Shimazu
// left at the end through the middle of the enemy, and that Ii was shot when he went after them; that Ieyasu's son Hidetada was late with 38,000 men.
// Otani Yoshitsugu was ill for years, and nearly blind, and was carried on a litter. Nothing here makes fun of that.
// The rest of the dialog is made up.
//
// Map legend:  .=grass and stubble  ==road  f=woods  h=hill  ^=mountain  W=palisade  o=farm  t=houses  ~=deep water  F=brook  B=bridge  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd && !u.waits).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });
const HIDEAKI = ['k_hideaki', 'k_kiba', 'k_teppo', 'k_yari'];
/** Which way Kobayakawa has gone, once he has. */
const hideaki = (s: GameState): Side | null => {
  const u = s.units.find((v) => HIDEAKI.includes(v.id));
  return u && !u.waits ? u.side : null;
};

export const SEKIGAHARA: Scenario = {
  id: 'sekigahara-1600',
  title: 'Sekigahara',
  date: 'October 21, 1600',
  blurb:
    'Hideyoshi is dead, and his heir is seven. Tokugawa Ieyasu is looking after the boy\'s country, more and more as if it were his own. Ishida Mitsunari has raised half of Japan against him. They meet in a valley, in ' +
    'the fog, with 160,000 men. A good many of them have not decided yet whose side they are on.',
  sides: {
    unifier: { name: 'East', they: 'the East', theirs: "the East's", heads: 'East', cause: 'Army of the East', brief: 'East', letter: 'E', home: 'In Edo', people: 'tokugawa' },
    warlord: { name: 'West', they: 'the West', theirs: "the West's", heads: 'West', cause: 'Army of the West', brief: 'West', letter: 'W', home: 'In Osaka', people: 'ishida' },
  },
  terrainNames: { town: 'Houses', woods: 'Woods', objective: 'Objective', river: 'Deep water', ford: 'Brook' },
  width: 22,
  height: 15,
  map: [
    'ff^fhff=.f.hf..ffh.f..',
    'f^hhhh.=f....f...~....',
    '^fhh*hW=......f..~~.f.',
    'f..h.WW=........f.~F~~',
    '.......==....o.....f..',
    '.f..h...==t....o.....f',
    'f..hhh.o.==tt.........',
    '..f......t============',
    '.f.hhh....=t=..h*h....',
    '====B======.==..hh....',
    '....F....o..f=.o..f.ff',
    'f.h.F........==..fhhh^',
    '.fh.Ff.fhhh..f==.hhh^^',
    'f^.fF.fhhhhf..f=ffhhh^',
    '^.f.F..fhhff...=f^hhhf',
  ],
  labels: [
    { text: 'Mount Sasao', aka: ['Sasao'], x: 4, y: 2, area: [[2, 1, 6, 3]] },
    { text: 'Mount Tenma', aka: ['Tenma'], x: 4, y: 6, area: [[3, 5, 5, 8]] },
    { text: 'Mount Matsuo', aka: ['Matsuo'], x: 8, y: 13, area: [[6, 12, 11, 14]] },
    { text: 'Mount Nangu', aka: ['Nangu'], x: 19, y: 12, area: [[17, 11, 21, 14]] },
    { text: 'Momokubari', x: 16, y: 8, area: [[15, 8, 17, 9]] },
    { text: 'Sekigahara', aka: ['the village'], x: 11, y: 7, area: [[9, 5, 12, 8]] },
  ],
  firstSide: 'unifier',
  quality: { i_sakon: 1, s_yoshihiro: 1, s_teppo: 1, o_otani: 1, t_ii: 1, t_honda: 1, f_masanori: 1, w_wakisaka: -1, w_ogawa: -1 },
  chief: { unifier: 'ieyasu', warlord: 'ishida-mitsunari' },
  // from eight in the morning until two
  clock: { from: 8, each: 0.45 },
  skies: { 1: 'fog', 3: 'cloudy', 7: 'clear' },
  dark: { until: 2, cut: 0.35, fog: true },
  wavering: [
    { name: 'Kobayakawa Hideaki', units: HIDEAKI, decides: 6, behind: 'over', joins: 'comes down from Mount Matsuo for the West', goes: 'comes down from Mount Matsuo, for the East', why: 'Waiting on Mount Matsuo to see who wins', people: 'unifier' },
    { name: 'The lords beside Otani', units: ['w_wakisaka', 'w_ogawa'], decides: 7, behind: 'over', joins: 'fight for the West', goes: 'turn their spears around, and are with the East', why: 'Looking up at Mount Matsuo', people: 'unifier' },
    { name: 'The army of the Mori', units: ['m_kikkawa', 'm_hidemoto', 'm_ankokuji'], decides: 7, behind: 'watch', joins: 'has finished its lunch, and comes down from Mount Nangu', goes: 'goes over', why: 'Having lunch on Mount Nangu until the West is ahead' },
  ],
  turnLimit: 14,
  turnLimitWinner: 'warlord',
  nightfall: 'It is two in the afternoon, and the West is still there. Every lord who has not come yet will hear of it by tomorrow, and there are a great many of them. The army that Ieyasu\'s son was to bring is still in the mountains.',
  routThreshold: { unifier: 0.2, warlord: 0.2 },
  objectives: [
    { id: 'sasao', name: 'Mount Sasao', x: 4, y: 2, owner: 'warlord', capturedBy: 'unifier' },
    { id: 'momokubari', name: 'Momokubari', x: 16, y: 8, owner: 'unifier', capturedBy: 'warlord' },
  ],
  heart: {
    unifier: { unit: 't_ieyasu', lost: 'Tokugawa Ieyasu has been killed. He had waited for this day for forty years, and half of his lords go home to think about it.' },
    // Ishida got away in the real battle, and the West had other lords: whoever is after him has to take his hill
  },

  units: [
    // ---- Ieyasu, at Momokubari ----
    { id: 't_ieyasu', side: 'unifier', type: 'kiba', people: 'ieyasu', name: "Ieyasu's Horse Guards", leader: 'Tokugawa Ieyasu', x: 16, y: 8 },
    { id: 't_fan', side: 'unifier', type: 'umajirushi', name: 'The Golden Fan', leader: 'Whoever is strongest today', x: 15, y: 8 },
    { id: 't_guard', side: 'unifier', type: 'hatamoto', name: "Ieyasu's Foot Guards", leader: 'Murakoshi Naoyoshi', x: 16, y: 7 },
    { id: 't_yari', side: 'unifier', type: 'yari', name: 'Spears of Edo', leader: 'A captain from Edo', x: 15, y: 7 },
    { id: 't_teppo', side: 'unifier', type: 'teppo', name: 'Gunners of Edo', leader: 'A captain from Edo', x: 14, y: 8 },
    { id: 't_honda', side: 'unifier', type: 'samurai', people: 'ieyasu', name: "Honda Tadakatsu's Men", leader: 'Honda Tadakatsu', x: 13, y: 9 },
    // ---- the first line, from the north ----
    { id: 'f_kuroda', side: 'unifier', type: 'samurai', name: "Kuroda Nagamasa's Men", leader: 'Kuroda Nagamasa', x: 11, y: 3 },
    { id: 'f_kurodateppo', side: 'unifier', type: 'teppo', name: "Kuroda Nagamasa's Gunners", leader: 'Kuroda Nagamasa', x: 11, y: 2 },
    { id: 'f_hosokawa', side: 'unifier', type: 'samurai', name: "Hosokawa Tadaoki's Men", leader: 'Hosokawa Tadaoki', x: 11, y: 4 },
    { id: 'f_kato', side: 'unifier', type: 'yari', name: "Kato Yoshiaki's Spears", leader: 'Kato Yoshiaki', x: 11, y: 5 },
    { id: 't_ii', side: 'unifier', type: 'kiba', people: 'ii', name: "Ii Naomasa's Red Horsemen", leader: 'Ii Naomasa', x: 12, y: 7 },
    { id: 't_tadayoshi', side: 'unifier', type: 'samurai', people: 'ii', name: "Matsudaira Tadayoshi's Men", leader: 'Matsudaira Tadayoshi', x: 13, y: 7 },
    { id: 'f_masanori', side: 'unifier', type: 'samurai', name: "Fukushima Masanori's Men", leader: 'Fukushima Masanori', x: 10, y: 8 },
    { id: 'f_fukushimayari', side: 'unifier', type: 'yari', name: 'Spears of Kiyosu', leader: 'Fukushima Masanori', x: 11, y: 8 },
    { id: 'f_todo', side: 'unifier', type: 'samurai', name: "Todo Takatora's Men", leader: 'Todo Takatora', x: 10, y: 10 },
    { id: 'f_kyogoku', side: 'unifier', type: 'yari', name: "Kyogoku Takatomo's Spears", leader: 'Kyogoku Takatomo', x: 11, y: 10 },
    // ---- the rear, watching Mount Nangu ----
    { id: 't_ikeda', side: 'unifier', type: 'yari', name: "Ikeda Terumasa's Spears", leader: 'Ikeda Terumasa', x: 17, y: 9, order: stay(2) },

    // ---- Ishida, on Mount Sasao ----
    { id: 'i_ishida', side: 'warlord', type: 'hatamoto', name: "Ishida's Household", leader: 'Ishida Mitsunari', x: 4, y: 2, order: stay(1) },
    { id: 'i_banner', side: 'warlord', type: 'umajirushi', name: 'The White Banner', leader: 'Whoever is strongest today', x: 5, y: 2, order: stay(2) },
    { id: 'i_sakon', side: 'warlord', type: 'yari', name: "Shima Sakon's Spears", leader: 'Shima Sakon', x: 7, y: 3 },
    { id: 'i_gamo', side: 'warlord', type: 'yari', name: "Gamo Yorisato's Spears", leader: 'Gamo Yorisato', x: 7, y: 2 },
    { id: 'i_teppo', side: 'warlord', type: 'teppo', people: 'warlord', name: "Ishida's Cannon and Gunners", leader: 'A captain from Sawayama', x: 6, y: 2 },
    // ---- the Shimazu, who have not been asked politely ----
    { id: 's_yoshihiro', side: 'warlord', type: 'samurai', people: 'warlord', name: "Shimazu Yoshihiro's Men", leader: 'Shimazu Yoshihiro', x: 5, y: 4, order: stay(2) },
    { id: 's_teppo', side: 'warlord', type: 'teppo', name: 'Gunners of Satsuma', leader: 'Shimazu Toyohisa', x: 6, y: 4, order: stay(2) },
    // ---- the middle ----
    { id: 'y_konishi', side: 'warlord', type: 'samurai', people: 'warlord', name: "Konishi Yukinaga's Men", leader: 'Konishi Yukinaga', x: 6, y: 5 },
    { id: 'y_konishiteppo', side: 'warlord', type: 'teppo', people: 'warlord', name: "Konishi Yukinaga's Gunners", leader: 'Konishi Yukinaga', x: 5, y: 6 },
    { id: 'u_hideie', side: 'warlord', type: 'samurai', people: 'warlord', name: "Ukita Hideie's Men", leader: 'Ukita Hideie', x: 6, y: 8 },
    { id: 'u_akashi', side: 'warlord', type: 'yari', name: "Akashi Takenori's Spears", leader: 'Akashi Takenori', x: 7, y: 8 },
    { id: 'u_teppo', side: 'warlord', type: 'teppo', people: 'warlord', name: "Ukita Hideie's Gunners", leader: 'Ukita Hideie', x: 6, y: 7 },
    { id: 'u_yari', side: 'warlord', type: 'yari', name: 'Spears of Okayama', leader: 'Ukita Hideie', x: 7, y: 7 },
    // ---- Otani, across the road ----
    { id: 'o_otani', side: 'warlord', type: 'samurai', name: "Otani Yoshitsugu's Men", leader: 'Otani Yoshitsugu', x: 5, y: 10 },
    { id: 'o_toda', side: 'warlord', type: 'yari', name: "Toda Katsushige's Spears", leader: 'Toda Katsushige', x: 6, y: 9 },
    // ---- those who have not decided ----
    { id: 'w_wakisaka', side: 'warlord', type: 'yari', name: "Wakisaka Yasuharu's Spears", leader: 'Wakisaka Yasuharu', x: 6, y: 11 },
    { id: 'w_ogawa', side: 'warlord', type: 'yari', name: "Ogawa Suketada's Spears", leader: 'Ogawa Suketada', x: 7, y: 11 },
    { id: 'k_hideaki', side: 'warlord', type: 'samurai', people: 'warlord', name: "Kobayakawa Hideaki's Men", leader: 'Kobayakawa Hideaki', x: 8, y: 13 },
    { id: 'k_kiba', side: 'warlord', type: 'kiba', people: 'warlord', name: 'Horsemen of Chikuzen', leader: 'Inaba Masanari', x: 9, y: 13 },
    { id: 'k_teppo', side: 'warlord', type: 'teppo', people: 'warlord', name: 'Gunners of Chikuzen', leader: 'Hiraoka Yorikatsu', x: 8, y: 12 },
    { id: 'k_yari', side: 'warlord', type: 'yari', name: 'Spears of Chikuzen', leader: 'Matsuno Shigemoto', x: 9, y: 12 },
    { id: 'm_kikkawa', side: 'warlord', type: 'samurai', people: 'warlord', name: "Kikkawa Hiroie's Men", leader: 'Kikkawa Hiroie', x: 18, y: 11 },
    { id: 'm_hidemoto', side: 'warlord', type: 'samurai', people: 'warlord', name: "Mori Hidemoto's Men", leader: 'Mori Hidemoto', x: 19, y: 12 },
    { id: 'm_ankokuji', side: 'warlord', type: 'yari', name: "Ankokuji Ekei's Spears", leader: 'Ankokuji Ekei', x: 18, y: 13 },
  ],
  reinforcements: [],

  characters: [
    { id: 'ieyasu', face: 'ieyasu-1600', name: 'Tokugawa Ieyasu', title: 'Fifty-seven. Has written 155 letters since August', side: 'unifier', units: ['t_ieyasu', 't_fan', 't_guard', 't_yari', 't_teppo', 't_ikeda'], inPerson: true, king: true, bonus: { kind: 'defend', name: 'Has waited longer than this' } },
    { id: 'fukushima-masanori', name: 'Fukushima Masanori', title: 'Grew up with Hideyoshi. Hates Ishida. Is to go first', side: 'unifier', units: ['f_masanori', 'f_fukushimayari'], bonus: { kind: 'attack', name: 'The first spear' } },
    { id: 'ii-naomasa', name: 'Ii Naomasa', title: 'Is only going to have a look', side: 'unifier', units: ['t_ii', 't_tadayoshi'], bonus: { kind: 'attack', name: 'The red devils' } },
    { id: 'kuroda-nagamasa', name: 'Kuroda Nagamasa', title: "Kanbei's son. Has written letters too", side: 'unifier', units: ['f_kuroda', 'f_kurodateppo'], bonus: { kind: 'attack', name: 'For Ishida in person' } },
    { id: 'hosokawa-tadaoki', name: 'Hosokawa Tadaoki', title: 'Has never forgiven anybody anything', side: 'unifier', units: ['f_hosokawa', 'f_kato'] },
    { id: 'honda-tadakatsu', name: 'Honda Tadakatsu', title: 'Antlers. Still without a scratch', side: 'unifier', units: ['t_honda'], bonus: { kind: 'defend', name: 'Never been wounded' } },
    { id: 'todo-takatora', name: 'Todo Takatora', title: 'This is his seventh master', side: 'unifier', units: ['f_todo', 'f_kyogoku'] },

    { id: 'ishida-mitsunari', name: 'Ishida Mitsunari', title: 'The best administrator in Japan. It is not the same thing', side: 'warlord', units: ['i_ishida', 'i_banner', 'i_gamo', 'i_teppo'], inPerson: true, king: true, bonus: { kind: 'defend', name: 'Everything on the list' } },
    { id: 'shima-sakon', name: 'Shima Sakon', title: 'Ishida gave him half his income to come. It was cheap', side: 'warlord', units: ['i_sakon'], bonus: { kind: 'attack', name: 'His voice alone' } },
    { id: 'shimazu-yoshihiro', name: 'Shimazu Yoshihiro', title: 'Sixty-five. Is here, and does not say for whom', side: 'warlord', units: ['s_yoshihiro', 's_teppo'], bonus: { kind: 'defend', name: 'We fight our own battle' } },
    { id: 'konishi-yukinaga', name: 'Konishi Yukinaga', title: 'A merchant\'s son, an admiral, and a lord', side: 'warlord', units: ['y_konishi', 'y_konishiteppo'] },
    { id: 'ukita-hideie', name: 'Ukita Hideie', title: 'Twenty-eight. Has brought more men than anybody', side: 'warlord', units: ['u_hideie', 'u_akashi', 'u_teppo', 'u_yari'], bonus: { kind: 'defend', name: 'For Hideyoshi\'s son' } },
    { id: 'otani-yoshitsugu', name: 'Otani Yoshitsugu', title: 'Thinks that Ishida will lose. Came because he is his friend', side: 'warlord', units: ['o_otani', 'o_toda'], bonus: { kind: 'defend', name: 'Knew it, and came' } },
    { id: 'kobayakawa-hideaki', name: 'Kobayakawa Hideaki', title: 'Eighteen, with 15,000 men and two promises', side: 'warlord', units: HIDEAKI },
    { id: 'kikkawa-hiroie', name: 'Kikkawa Hiroie', title: 'Stands in front of the Mori, on purpose', side: 'warlord', units: ['m_kikkawa'] },
    { id: 'mori-hidemoto', name: 'Mori Hidemoto', title: 'Would like to go down. Is having lunch', side: 'warlord', units: ['m_hidemoto', 'm_ankokuji'] },
    { id: 'narrator', name: '1600', title: '', side: 'neutral' },
  ],

  briefing: {
    unifier: [
      'You are Tokugawa Ieyasu, fifty-seven years old. You were a hostage at five. You have served, waited, lost once, and outlived Nobunaga and Hideyoshi. Everything between you and Japan is in this valley, on the left, in the fog.',
      'Your camp is at Momokubari. Fukushima, Ii and the others are in front of it, around the village of Sekigahara. Ishida Mitsunari is on Mount Sasao, at the top left. Konishi and Ukita hold the middle, and Otani the road to Kyoto.',
      'Units with three dots over them have not decided. They take no orders, and count for neither army. On turn 6 Kobayakawa, on Mount Matsuo, looks at which army has more of its strength left: if it is yours, his four units come over to you. The two lords beside Otani do the same on turn 7. If the West is ahead, they fight you.',
      'If you attack one of them, they make up their minds at once. That is good if you are ahead.',
      'The Mori, on Mount Nangu behind you, never come over. From turn 7 on they come down on your back as soon as the West is ahead. Until then they are having lunch.',
      "VICTORY: Take Mount Sasao (it takes two or more turns), or reduce the West below 20% of its strength.",
      'DEFEAT: If you have done none of it by the end of turn 14, if your own Horse Guards are destroyed, if the West takes Momokubari, or if your army falls below 20% of its strength, then you will lose.',
    ],
    warlord: [
      'You are Ishida Mitsunari. You ran Japan for Hideyoshi, and ran it well. He has a son of seven, and Tokugawa Ieyasu has sworn to look after him, and is looking after the country instead. You have raised the West against him, 80,000 men. You know exactly how many bowls of rice that is.',
      'You are on Mount Sasao, at the top left, with Shima Sakon in front of you. The Shimazu, Konishi and Ukita stand south of you, and your friend Otani across the road to Kyoto. Ieyasu is at Momokubari, on the right, behind his first line.',
      'Units with three dots over them have not decided. They take no orders, and count for neither army. On turn 6 Kobayakawa, on Mount Matsuo, looks at which army has more of its strength left. If it is yours, or both have as much, his four units fight for you. If not, they go over to Ieyasu. The two lords beside Otani do the same on turn 7.',
      'The Mori, on Mount Nangu, are behind Ieyasu. From turn 7 on they come down as soon as you are ahead. Until then Kikkawa stands in their way, and says that they are having lunch.',
      'So look after your men in the first five turns, and let the East come to you.',
      "VICTORY: Take Momokubari (it takes two or more turns), or destroy Ieyasu's Horse Guards, or reduce the East below 20% of its strength, or keep Mount Sasao until the end of turn 14.",
      'DEFEAT: If the East takes Mount Sasao, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Sekigahara, October 21, 1600, eight in the morning. It has rained all night, and now there is fog. Two armies have marched into the same valley in the dark, and at dawn some of them had asked each other the way.' },
        { speaker: 'fukushima-masanori', text: 'Halt! Nobody goes past me. I have been promised the first shot. I have it in writing.', to: 'ii-naomasa', units: ['f_masanori'], places: ['Sekigahara'] },
        { speaker: 'ii-naomasa', text: 'Lord Fukushima! Good morning. This is Lord Ieyasu\'s son. He has never seen a battle, and we are only going to have a look.', to: 'fukushima-masanori', units: ['t_ii', 't_tadayoshi'] },
        { speaker: 'fukushima-masanori', text: 'With thirty men?', to: 'ii-naomasa' },
        { speaker: 'ii-naomasa', text: 'He is very curious.', to: 'fukushima-masanori' },
      ],
    },
    {
      id: 'west_begins',
      trigger: 'turnStart',
      when: (s) => s.active === 'warlord' && s.turn === 1,
      lines: [
        { speaker: 'ishida-mitsunari', text: 'I have written to a hundred and eight lords. I have answers from ninety-nine. We stand on three sides of him. Nobody has ever been in a better position, I have looked it up.', to: 'otani-yoshitsugu', places: ['Mount Sasao'] },
        { speaker: 'otani-yoshitsugu', text: 'You are the cleverest man I know, and nobody likes you. I told you so in July, and then I went home and came back. Watch Mount Matsuo.', to: 'ishida-mitsunari', units: ['o_otani'], places: ['Mount Matsuo'] },
      ],
    },
    {
      id: 'shimazu',
      trigger: 'turnStart',
      when: (s) => s.active === 'warlord' && s.turn === 3 && !!at(s, 's_yoshihiro') && !!at(s, 'i_ishida'),
      lines: [
        { speaker: 'ishida-mitsunari', text: 'Lord Shimazu! I have sent you a man with an order to attack.', to: 'shimazu-yoshihiro' },
        { speaker: 'shimazu-yoshihiro', text: 'He shouted it from his horse. In Satsuma we get off first. Today everybody fights his own battle, Lord Ishida, and I am fighting mine here.', to: 'ishida-mitsunari', units: ['s_yoshihiro'] },
      ],
    },
    {
      id: 'lunch',
      trigger: 'turnStart',
      when: (s) => s.active === 'warlord' && s.turn === 4 && !!at(s, 'm_hidemoto')?.waits,
      lines: [
        { speaker: 'mori-hidemoto', text: 'I can hear guns. Kikkawa, you are standing in front of 15,000 men who would like to come past.', to: 'kikkawa-hiroie', units: ['m_hidemoto'], places: ['Mount Nangu'] },
        { speaker: 'kikkawa-hiroie', text: 'It is very foggy, my lord. And my men are just having their lunch.', to: 'mori-hidemoto', units: ['m_kikkawa'] },
        { speaker: 'mori-hidemoto', text: 'It is ten in the morning. What am I to tell Lord Ishida?', to: 'kikkawa-hiroie' },
        { speaker: 'kikkawa-hiroie', text: 'That yours are having it too.', to: 'mori-hidemoto' },
      ],
    },
    {
      id: 'waiting_for_hideaki',
      trigger: 'turnStart',
      when: (s) => s.active === 'unifier' && s.turn === 5 && !!at(s, 'k_hideaki')?.waits && !!at(s, 't_ieyasu'),
      lines: [
        { speaker: 'ieyasu', text: 'What is the boy doing up there? He promised me. He promised them too, but he promised me first.', to: 'kuroda-nagamasa', places: ['Mount Matsuo'] },
        { speaker: 'narrator', text: 'When Tokugawa Ieyasu does not like how a thing is going, he bites his nails. He has nearly finished them.' },
        { speaker: 'ieyasu', text: 'Somebody might shoot at him a little. Not to hurt him. To help him think.', to: 'kuroda-nagamasa', units: ['t_teppo'] },
      ],
    },
    {
      id: 'hideaki_over',
      trigger: 'turnStart',
      when: (s) => hideaki(s) === 'unifier',
      lines: [
        { speaker: 'kobayakawa-hideaki', text: 'I have decided. The enemy is... over there. Those. Lord Otani.', to: 'narrator', units: HIDEAKI, places: ['Mount Matsuo'] },
        { speaker: 'narrator', text: 'Kobayakawa Hideaki, eighteen years old, nephew of the late Hideyoshi, who had made him a great lord, is with the East.' },
      ],
    },
    {
      id: 'hideaki_joins',
      trigger: 'turnStart',
      when: (s) => hideaki(s) === 'warlord',
      lines: [
        { speaker: 'kobayakawa-hideaki', text: 'I have decided. We are for the West! We have always been for the West. Write that down, and put yesterday\'s date on it.', to: 'narrator', units: HIDEAKI, places: ['Mount Matsuo'] },
        { speaker: 'narrator', text: 'In the other camp Tokugawa Ieyasu has run out of nails.' },
      ],
    },
    {
      id: 'mori_come',
      trigger: 'turnStart',
      when: (s) => { const u = at(s, 'm_hidemoto'); return !!u && !u.waits; },
      lines: [
        { speaker: 'mori-hidemoto', text: 'Lunch is over, Kikkawa. Stand aside, or come along.', to: 'kikkawa-hiroie', units: ['m_hidemoto'], places: ['Mount Nangu'] },
        { speaker: 'kikkawa-hiroie', text: 'I had only just got them to sit down.', to: 'mori-hidemoto' },
      ],
    },
    {
      id: 'east_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'unifier') < 0.5 && !!at(s, 't_ieyasu') && !!at(s, 't_honda'),
      lines: [
        { speaker: 'ieyasu', text: 'And where is my son Hidetada, with 38,000 men?', to: 'honda-tadakatsu', units: ['t_ieyasu'] },
        { speaker: 'honda-tadakatsu', text: 'Besieging a small castle in the mountains, my lord. It was rude to him.', to: 'ieyasu' },
      ],
    },
    {
      id: 'west_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'warlord') < 0.45 && !!at(s, 'i_ishida') && !!at(s, 'i_sakon'),
      lines: [
        { speaker: 'ishida-mitsunari', text: 'It was all correct, Sakon. I have gone through it again. The numbers, the hills, the roads. There is no mistake in it anywhere.', to: 'shima-sakon', units: ['i_ishida'] },
        { speaker: 'shima-sakon', text: 'No, my lord. There are only people in it.', to: 'ishida-mitsunari' },
      ],
    },
  ],

  outro: {
    unifier: [
      { speaker: 'ieyasu', text: 'Bring me my helmet. After a victory one ties the strings.', to: 'honda-tadakatsu' },
      { speaker: 'narrator', text: 'So it was in the real battle. For hours neither side could move the other. Then Kobayakawa came down from Mount Matsuo against the West. Otani Yoshitsugu had expected it, and held him, until the lords beside him turned around as well. He died there. By two it was over.', places: ['Mount Matsuo'] },
      { speaker: 'narrator', text: 'The Shimazu had not moved all day. Now they were alone in the middle of the enemy, and went home straight through him, past Ieyasu\'s own camp. Some eighty of 1,500 got back to Satsuma. The Mori had never finished their lunch.', places: ['Mount Nangu'] },
      { speaker: 'narrator', text: 'Ishida Mitsunari was caught in the mountains after six days, and executed in Kyoto, with Konishi and Ankokuji. In 1603 Tokugawa Ieyasu became shogun, the first for thirty years. His family kept the office until 1867, and there was peace for most of it.' },
    ],
    warlord: [
      { speaker: 'ishida-mitsunari', text: 'Put it in the list, Sakon: one battle, won. And next to it, whom we have to thank. Yes, Kobayakawa too, whatever he did.', to: 'shima-sakon' },
      { speaker: 'narrator', text: 'In the real battle neither side could move the other for hours. Then Kobayakawa came down from Mount Matsuo against the West. Otani Yoshitsugu had expected it, and held him, until the lords beside him turned around as well. He died there. The Mori never came down at all.', places: ['Mount Matsuo', 'Mount Nangu'] },
      { speaker: 'narrator', text: 'Ishida Mitsunari was caught in the mountains after six days, and executed in Kyoto. In 1603 Tokugawa Ieyasu became shogun, the first for thirty years. His family kept the office until 1867. They had fifteen years to go before they had finished with Hideyoshi\'s son.' },
    ],
  },
};
