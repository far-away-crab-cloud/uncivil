// The battle of the Pyramids, July 21, 1798
//
// One tile is about 400 meters. North is up. The Nile runs down the right side, with Cairo beyond it. The French come south along its west bank, toward
// Embabeh, a village on the bank with ditches and guns around it. The desert is on the left. The pyramids that the battle is named for are nine miles to the
// southwest, off the map. A French unit is half of a division, 2,000 men in a square; a unit of Mamluks is 800 or 900 horsemen.
//
// Order of battle, strengths and course: the English Wikipedia's "Battle of the Pyramids" (after Chandler, Herold, Strathern and others) and napoleon-empire.org.
//
// Where they disagree, or say nothing:
// - The men in Embabeh. 15,000 (Chandler) to 54,000. There may have been that many people in it. How many of them were soldiers is another matter.
// - The guns there: 30 or 40. All of them stood on frames that could not be turned.
// - Losses. The French lost 29 killed and 260 wounded. The other side lost some thousands: nobody counted, and many drowned.
// - What the villages looked like, and the ditches: one bank with guns in it, here.
//
// Real, in this game's words: the five squares, each a whole division six ranks deep with its guns at the corners and its baggage inside; the great charge at
// half past three on Desaix and Reynier; that Ibrahim Bey watched from the other bank; that Ayyub Bey was killed; and that Murad Bey was cut on the cheek.
// "From the top of those pyramids forty centuries look down on you" was probably thought of later, on Saint Helena. "Donkeys and scholars to the middle" is a
// soldiers' story: the expedition had brought 160 scholars, and the soldiers had found a use for the donkeys. The rest of the dialog is made up.
//
// Map legend:  .=sand and fields  ==road  f=palms  h=dune  w=the Nile  W=earthworks  t=village  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';
import { dressed } from '@core/war/peoples';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const wait = (untilTurn: number, radius = 1): AIOrder => ({ kind: 'hold', radius, untilTurn });
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });
const guard = (x: number, y: number, radius: number): AIOrder => ({ kind: 'defend', x, y, radius });

export const PYRAMIDS: Scenario = dressed({
  id: 'pyramids-1798',
  title: 'The Pyramids',
  date: 'July 21, 1798',
  blurb:
    'General Bonaparte has brought an army to Egypt, and has marched it for two weeks through the sand in woolen coats. In front of Cairo wait the Mamluks, ' +
    'who have ruled here for five hundred years, and are the best horsemen that anybody has ever seen. The French have formed five squares, with the baggage in the middle.',
  sides: {
    allies: { name: 'Mamluk', they: 'the Mamluks', theirs: "the Mamluks'", heads: 'Mamluks', cause: 'army of the beys', brief: 'Beys', letter: 'M', people: 'egypt', home: 'In Cairo' },
  },
  kindNames: { allies: { cuirassier: 'Horsemen in Mail', hussar: 'Horsemen', cossack: 'Bedouins', fusilier: 'Villagers with Muskets', voltigeur: 'Albanian Muskets', guardsman: 'Janissaries', fieldgun: 'Guns' } },
  terrainNames: { plain: 'Sand and fields', woods: 'Palms', hill: 'Dune', water: 'The Nile', works: 'Earthworks', objective: 'Objective' },
  sand: true,
  squares: ['france'],
  width: 22,
  height: 15,
  map: [
    '...............=..ww..',
    '......f........=f.ww..',
    '...............=..ww..',
    '..h............=..ww..',
    '.hh.......f....=..ww..',
    '..h............=f.ww..',
    '......f*.......=..ww..',
    '......t........=..ww..',
    '...............=..ww.t',
    '.......f.....WW=WWww.t',
    '.h...........W==*tww.t',
    'hh.........f.W=t.fww..',
    '.h............=..fww..',
    '.........f....=...ww..',
    '..............=.f.ww..',
  ],
  labels: [
    { text: 'Biktil', x: 6, y: 7, area: [[6, 6, 7, 7, 't*']] },
    { text: 'Embabeh', aka: ['the village on the river'], x: 16, y: 10, area: [[15, 10, 17, 11, 't*']] },
    { text: 'The Nile', aka: ['the river'], x: 18.5, y: 4, area: [[18, 0, 19, 14, 'w']] },
    { text: 'Cairo', x: 21, y: 8, area: [[21, 8, 21, 10]] },
    { text: 'The desert', x: 1, y: 11, area: [[0, 10, 1, 12, 'h']] },
  ],
  firstSide: 'france',
  // The 85th (Reynier), the 25th and 75th (Dugua), the 22nd Light (Vial), and the 4th Light, 18th and 32nd (Bon) had been at Rivoli.
  // The Mamluks were bought as boys and did nothing but ride and fight; the men behind the earthworks were largely villagers who had been told to come
  quality: {
    f_reynier1: 1, f_dugua1: 1, f_dugua2: 1, f_vial1: 1, f_bon: 1, f_rampon: 1,
    a_murad: 2, a_guard: 1, a_ayyub: 1, a_elders: 1, a_villagers1: -2, a_villagers2: -2, a_guns1: -1, a_guns2: -1, a_guns3: -1,
  },
  chief: { france: 'napoleon', allies: 'murad' },
  clock: { from: 14.5, each: 0.5 },
  climate: { city: 'Cairo', month: 6, high: 95, low: 72, wetDays: 0, snowDays: 0, sun: 0.95 },
  skies: { 1: 'clear', 2: 'clear' },
  turnLimit: 10,
  turnLimitWinner: 'allies',
  nightfall: 'The sun goes down behind the pyramids. The beys still hold the bank of the river, and the French have drunk the last of their water.',
  routThreshold: { france: 0.2, allies: 0.2 },
  objectives: [
    { id: 'embabeh', name: 'Embabeh', x: 16, y: 10, owner: 'allies', capturedBy: 'france' },
    { id: 'biktil', name: 'Biktil', x: 7, y: 6, owner: 'allies', capturedBy: 'france' },
  ],
  needsAll: ['france'],

  units: [
    // ---- the right leads, and each square to its left is a little behind ----
    { id: 'f_desaix1', side: 'france', type: 'fusilier', name: "Desaix's Square, Front", leader: 'Gen. Louis Desaix', x: 5, y: 3 },
    { id: 'f_desaix2', side: 'france', type: 'fusilier', name: "Desaix's Square, Rear", leader: 'Gen. Louis Desaix', x: 5, y: 2 },
    { id: 'f_guns1', side: 'france', type: 'horsegun', name: "Desaix's Guns", leader: 'Gunners at the corners', x: 6, y: 2 },
    { id: 'f_reynier1', side: 'france', type: 'fusilier', name: "Reynier's Square, Front", leader: 'Gen. Jean Reynier', x: 8, y: 2 },
    { id: 'f_reynier2', side: 'france', type: 'fusilier', name: "Reynier's Square, Rear", leader: 'Gen. Jean Reynier', x: 8, y: 1 },
    { id: 'f_guns2', side: 'france', type: 'horsegun', name: "Reynier's Guns", leader: 'Gunners at the corners', x: 9, y: 1 },
    { id: 'f_dugua1', side: 'france', type: 'fusilier', name: "Dugua's Square, Front", leader: 'Gen. Charles Dugua', x: 11, y: 1 },
    { id: 'f_dugua2', side: 'france', type: 'fusilier', name: "Dugua's Square, Rear", leader: 'Gen. Charles Dugua', x: 11, y: 0 },
    { id: 'f_guns3', side: 'france', type: 'horsegun', name: "Dugua's Guns", leader: 'Gunners at the corners', x: 12, y: 0 },
    { id: 'f_vial1', side: 'france', type: 'fusilier', name: "Vial's Square, Front", leader: 'Gen. Honoré Vial', x: 14, y: 1 },
    { id: 'f_vial2', side: 'france', type: 'fusilier', name: "Vial's Square, Rear", leader: 'Gen. Honoré Vial', x: 14, y: 0 },
    { id: 'f_bon', side: 'france', type: 'fusilier', name: "Bon's Square", leader: 'Gen. Louis André Bon', x: 17, y: 1 },
    { id: 'f_rampon', side: 'france', type: 'fusilier', name: "Rampon's Column", leader: 'Gen. Antoine Rampon', x: 17, y: 0 },
    { id: 'f_guns4', side: 'france', type: 'horsegun', name: "Bon's Guns", leader: 'Gunners at the corners', x: 16, y: 0 },

    // ---- the horse, between Embabeh and the desert ----
    { id: 'a_murad', side: 'allies', type: 'cuirassier', name: "Murad Bey's Own", leader: 'Murad Bey', x: 9, y: 9, order: wait(2, 1) },
    { id: 'a_guard', side: 'allies', type: 'cuirassier', name: "Murad Bey's Household", leader: 'Murad Bey', x: 8, y: 9, order: wait(2, 1) },
    { id: 'a_ayyub', side: 'allies', type: 'cuirassier', name: "Ayyub Bey's Mamluks", leader: 'Ayyub Bey', x: 5, y: 8, order: wait(2, 1) },
    { id: 'a_elders', side: 'allies', type: 'cuirassier', name: 'Mamluks of the Older Houses', leader: 'The beys', x: 11, y: 9, order: wait(2, 1) },
    { id: 'a_young1', side: 'allies', type: 'hussar', name: 'Young Mamluks, First', leader: 'The officers of the beys', x: 4, y: 9, order: wait(2, 1) },
    { id: 'a_young2', side: 'allies', type: 'hussar', name: 'Young Mamluks, Second', leader: 'The officers of the beys', x: 7, y: 10, order: wait(2, 1) },
    { id: 'a_young3', side: 'allies', type: 'hussar', name: 'Young Mamluks, Third', leader: 'The officers of the beys', x: 10, y: 10, order: wait(2, 1) },
    { id: 'a_bedouin1', side: 'allies', type: 'cossack', name: 'Bedouins, First', leader: 'Sheikhs of the desert', x: 2, y: 8 },
    { id: 'a_bedouin2', side: 'allies', type: 'cossack', name: 'Bedouins, Second', leader: 'Sheikhs of the desert', x: 1, y: 7 },
    // ---- in and around the village ----
    { id: 'a_janissaries', side: 'allies', type: 'guardsman', name: 'Janissaries of Cairo', leader: 'Their agha', x: 16, y: 10, order: stay(0) },
    { id: 'a_albanians', side: 'allies', type: 'voltigeur', name: 'Albanian Infantry', leader: 'Their captains', x: 17, y: 9, order: guard(16, 10, 2) },
    { id: 'a_villagers1', side: 'allies', type: 'fusilier', name: 'Villagers of the Delta', leader: 'Nobody in particular', x: 14, y: 11, order: guard(15, 10, 2) },
    { id: 'a_villagers2', side: 'allies', type: 'fusilier', name: 'Villagers of the Nile', leader: 'Nobody in particular', x: 6, y: 7, order: guard(7, 6, 1) },
    { id: 'a_guns1', side: 'allies', type: 'fieldgun', name: 'Guns of Embabeh, North', leader: 'Gunners from the river boats', x: 16, y: 9, order: stay(0) },
    { id: 'a_guns2', side: 'allies', type: 'fieldgun', name: 'Guns of Embabeh, Corner', leader: 'Gunners from the river boats', x: 13, y: 9, order: stay(0) },
    { id: 'a_guns3', side: 'allies', type: 'fieldgun', name: 'Guns of Embabeh, West', leader: 'Gunners from the river boats', x: 13, y: 11, order: stay(0) },
  ],
  reinforcements: [],

  characters: [
    { id: 'napoleon', name: 'General Bonaparte', title: 'Commander of the Army of the Orient', side: 'france', face: 'bonaparte', at: 'f_dugua1', units: ['f_guns1', 'f_guns2', 'f_guns3', 'f_guns4'], bonus: { kind: 'guns', name: 'Began as a gunner' } },
    { id: 'berthier', name: 'General Berthier', title: 'Chief of staff, and in love', side: 'france', at: 'f_dugua1' },
    { id: 'desaix', name: 'General Desaix', title: 'On the right, and in front', side: 'france', units: ['f_desaix1', 'f_desaix2'], bonus: { kind: 'defend', name: 'Not to be hurried' } },
    { id: 'reynier', name: 'General Reynier', title: 'Next to him. He was meant to be an engineer', side: 'france', units: ['f_reynier1', 'f_reynier2'] },
    { id: 'dugua', name: 'General Dugua', title: 'In the center, with the headquarters', side: 'france', units: ['f_dugua1', 'f_dugua2'] },
    { id: 'bon', name: 'General Bon', title: 'On the left, by the river', side: 'france', units: ['f_bon', 'f_vial1', 'f_vial2'] },
    { id: 'rampon', name: 'General Rampon', title: 'Leads the column at Embabeh', side: 'france', units: ['f_rampon'], bonus: { kind: 'attack', name: 'Over the bank' } },

    { id: 'murad', name: 'Murad Bey', title: 'Lord of Egypt, or of half of it', side: 'allies', units: ['a_murad', 'a_guard', 'a_young2', 'a_young3'], bonus: { kind: 'attack', name: 'First into it' } },
    { id: 'ayyub', name: 'Ayyub Bey', title: 'In front of everybody else', side: 'allies', units: ['a_ayyub', 'a_young1'], bonus: { kind: 'march', name: 'The best horse in Egypt' } },
    { id: 'ibrahim', name: 'Ibrahim Bey', title: 'Lord of the other half, on the other bank', side: 'allies', at: { x: 20, y: 9 } },
    { id: 'jabarti', name: 'al-Jabarti', title: 'Historian, in Cairo', side: 'allies', at: { x: 21, y: 7 } },
    { id: 'narrator', name: '1798', title: '', side: 'neutral' },
  ],

  briefing: {
    france: [
      'You are General Bonaparte. You have taken Alexandria, and have marched for two weeks up the Nile in July. Cairo is on the right of the map, on the other bank. Between you and it is Murad Bey, with some 6,000 of the best horsemen in the world, and whoever he could find to stand behind the earthworks of Embabeh.',
      'Your five divisions fight in squares. A square has no side and no rear, and no charge goes home on it: horsemen do 30% less to it. Guns do 25% more.',
      'So keep the squares next to each other in the open, where the horsemen are, and let them come. Do not stand about in front of the guns of Embabeh. They cannot be moved, and they cannot fire at what is beside them.',
      'There is a village of villagers at Biktil, on the way of your right. General Desaix would like it for the shade.',
      'VICTORY: Take both Embabeh and Biktil with infantry (each takes two or more turns), and hold them at once, or reduce the Mamluk army below 20% of its strength.',
      'DEFEAT: If you do not hold both at the end of turn 10, when it gets dark, or if your army falls below 20% of its strength, then you will lose.',
    ],
    allies: [
      'You are Murad Bey. You share Egypt with Ibrahim Bey, who has the other half of the army on the other bank of the Nile, where he can see very well. Somebody called Bonaparte has landed at Alexandria. He has come on foot.',
      'You have six thousand Mamluks. Each of them has a horse, a carbine, four pistols and a saber, and most of his money on him. Nobody has ever stood against them in the open.',
      'The French have made boxes of themselves. A box has no side and no rear, and your horsemen do 30% less to it. Guns do 25% more. So attack a box that the guns of Embabeh have been shooting at, go for one with everybody, and ride down their guns, which are no boxes.',
      'The guns in Embabeh cannot be moved. The men with them are mostly villagers, who have been told that they are soldiers.',
      'VICTORY: Keep either Embabeh or Biktil until the end of turn 10, when it gets dark, or reduce the French army below 20% of its strength.',
      'DEFEAT: If the French hold both at once, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'The west bank of the Nile, across from Cairo, the twenty-first of July, 1798. The army had been marching since two in the morning. It is the afternoon, and there is no shade.', places: ['The Nile', 'Cairo'] },
        { speaker: 'napoleon', text: 'Soldiers! From the top of those pyramids forty centuries look down on you!', to: '' },
        { speaker: 'desaix', text: 'They are nine miles away, General Bonaparte. Can they see us from there?', to: 'napoleon' },
        { speaker: 'berthier', text: 'Shall I write that down, General Bonaparte, or will you think of it later?', to: 'napoleon' },
        { speaker: 'napoleon', text: 'Later. Form squares! Donkeys and scholars to the middle!', to: 'berthier' },
      ],
    },
    {
      id: 'melons',
      trigger: 'turnStart',
      when: (s) => s.active === 'allies' && s.turn === 1 && !!at(s, 'a_ayyub'),
      lines: [
        { speaker: 'murad', text: 'They have come to Egypt without horses. What are they, a delivery?', to: 'ayyub' },
        { speaker: 'ayyub', text: 'They stand in boxes, Murad Bey. With their faces outward.', to: 'murad', units: ['f_desaix1', 'f_reynier1'] },
        { speaker: 'murad', text: 'Then nobody will have to turn them around. I will ride through them as one rides through a field of melons.', to: 'ayyub' },
        { speaker: 'ibrahim', text: 'I shall be watching from here, Murad Bey, on my side of the river. I would not take any of the glory from you.', to: 'murad', places: ['The Nile'] },
      ],
    },
    {
      id: 'charge',
      trigger: 'turnStart',
      when: (s) => s.active === 'france' && s.turn === 3 && !!at(s, 'f_desaix1') && !!at(s, 'f_reynier1'),
      lines: [
        { speaker: 'reynier', text: 'I count six thousand of them, all in silk, and all coming here. It is the most beautiful thing that I have ever seen.', to: 'desaix', units: ['f_reynier1'] },
        { speaker: 'desaix', text: 'Tell your men to look at it until it is fifty paces off, General Reynier, and then to stop looking.', to: 'reynier', units: ['f_desaix1'] },
      ],
    },
    {
      id: 'embabeh_nears',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'france' && Math.abs(u.x - 16) + Math.abs(u.y - 10) <= 3) && !!at(s, 'f_rampon') && s.units.some((u) => u.id.startsWith('a_guns')),
      lines: [
        { speaker: 'rampon', text: 'General Bon, their guns are nailed to frames! They all point at where we were!', to: 'bon', places: ['Embabeh'] },
        { speaker: 'bon', text: 'Then for heaven\'s sake do not go back there, General Rampon.', to: 'rampon' },
      ],
    },
    {
      id: 'allies_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'allies') < 0.5,
      lines: [
        { speaker: 'murad', text: 'Ibrahim Bey! Now would be the time to cross the river!', to: 'ibrahim' },
        { speaker: 'ibrahim', text: 'I was thinking the same thing, Murad Bey. But in the other direction.', to: 'murad' },
        { speaker: 'jabarti', text: 'I am writing all of this down. Neither of them is going to like it.', to: '' },
      ],
    },
    {
      id: 'france_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'france') < 0.6 && !!at(s, 'f_dugua1'),
      lines: [
        { speaker: 'dugua', text: 'They have ridden up and thrown their pistols at us, General Bonaparte. The empty ones. I have been hit by some very good silver.', to: 'napoleon', units: ['f_dugua1'] },
        { speaker: 'napoleon', text: 'Close up, General Dugua. A square with a hole in it is only a crowd.', to: 'dugua' },
      ],
    },
  ],

  outro: {
    france: [
      { speaker: 'berthier', text: 'The soldiers are fishing, General Bonaparte. With bent bayonets. Every Mamluk had his fortune in his belt.', to: 'napoleon', places: ['The Nile'] },
      { speaker: 'napoleon', text: 'Write to Paris that the army is in good spirits. And that I have conquered Egypt.', to: 'berthier' },
      { speaker: 'berthier', text: 'All of it? We have only seen the edge.', to: 'napoleon' },
      { speaker: 'narrator', text: 'This is how the real battle went. The Mamluks charged General Desaix and General Reynier, rode around the squares, and were shot from every side. Then General Bon\'s men stormed Embabeh. The French had 29 killed. The beys lost some thousands, a great many of them drowned in the Nile.', places: ['Embabeh'] },
      { speaker: 'narrator', text: 'General Bonaparte was in Cairo three days later. After another week a British admiral called Nelson found his fleet, and sank it. The army could not go home. General Bonaparte did, a year later, without telling it.' },
    ],
    allies: [
      { speaker: 'murad', text: 'Melons, Ibrahim Bey.', to: 'ibrahim' },
      { speaker: 'ibrahim', text: 'We have done it! What a day, Murad Bey! I hardly know how we managed it!', to: 'murad' },
      { speaker: 'jabarti', text: 'I was going to write that he stood on the other bank. I think I still shall.', to: '' },
      { speaker: 'narrator', text: 'In the real battle the Mamluks charged General Desaix and General Reynier, rode around the squares, and were shot from every side. Then General Bon\'s men stormed Embabeh. The French had 29 killed. The beys lost some thousands, a great many of them drowned in the Nile.', places: ['Embabeh'] },
      { speaker: 'narrator', text: 'Murad Bey got away to the south with a cut on his cheek, and General Desaix chased him up and down the Nile for a year without catching him. Ibrahim Bey went to Syria. The French were out of Egypt in three years. So, before long, were the beys.' },
    ],
  },
});
