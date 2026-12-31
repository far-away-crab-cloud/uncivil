// The battle of Rivoli, January 14, 1797
//
// One tile is about 400 meters. North is up. Rivoli is on a small plateau with a ring of low steep hills around its north side, the heights of
// Trambasore. The Austrians come down on it from the valley of Caprino at the top left. On the right the Adige runs through a gorge, and the only road that
// guns and horses can use comes out of that gorge at the inn of Osteria. A unit is 1,000 to 2,000 men, a quarter of that on horses, or the guns of a division.
//
// Order of battle: the English Wikipedia's "Battle of Rivoli order of battle", which cites Boycott-Brown, Fiebeger, Nafziger and Smith. The course of the
// day: its "Battle of Rivoli", and napoleon-empire.org, which has more about the ground and the hours.
//
// Where they disagree, or say nothing:
// - Strengths. 19,000 to 23,000 French, as they came up, and 28,000 Austrians, who are counted by brigade.
// - Losses. The French lost 3,000 to 5,000. The Austrians lost 12,000 to 14,000 in the two days, most of them prisoners.
// - Lasalle's charge: with 26 horsemen (Wikipedia) or 200 (napoleon-empire.org). The first number is the famous one.
// - Whether Joubert's or Berthier's or Leclerc's men threw the column back into the gorge: all of them had a part in it.
// - The places of the 29th, 33rd and 85th regiments are this game's guess. The page about Alvinczi says that his men were mostly recruits.
//
// Real, in this game's words: that Bonaparte got there at two in the morning, and had Joubert attack before dawn without waiting for Masséna; that Masséna's men
// marched all night; that Lusignan came out behind the French, and that Bonaparte said "Those are ours" (as the French tell it); the powder wagons that blew up in the crowded gorge; that Vukassovich shot at the battle from the other side of a river that he could not
// cross; and that Lusignan got away over Lake Garda. The rest of the dialog is made up.
//
// Map legend:  .=fields  ==road  f=woods  h=hill  R=cliff  ^=mountain  ~=the Adige and the Tasso  B=bridge  F=ford  t=village  o=chapel  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const wait = (untilTurn: number, radius = 1): AIOrder => ({ kind: 'hold', radius, untilTurn });
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });
const guard = (x: number, y: number, radius: number): AIOrder => ({ kind: 'defend', x, y, radius });

export const RIVOLI: Scenario = {
  id: 'rivoli-1797',
  title: 'Rivoli',
  date: 'January 14, 1797',
  blurb:
    'General Bonaparte is twenty-seven, and has been beating Austrian armies in Italy since April. This is the fourth that has been sent to save Mantua from him. ' +
    'It is coming down from the Alps in six columns at once, and has nearly three times as many men as he has on the spot at dawn.',
  sides: {
    allies: { name: 'Austrian', they: 'the Austrians', theirs: "the Austrians'", heads: 'Austrians', cause: 'Austrian army', brief: 'Austria', letter: 'A', people: 'austria', home: 'In Vienna' },
  },
  terrainNames: { river: 'River', rock: 'Cliff of the gorge', mountain: 'Monte Baldo', town: 'Village', house: 'San Marco chapel', objective: 'Objective' },
  width: 22,
  height: 15,
  map: [
    '....f...^^^^^^hR=~.hh.',
    '.t=......^^^^^hR=~..h.',
    '~~B~~~~F~~~..hhR=~....',
    '..=.........hhhR=~..=.',
    '..=..f......f.hR=~..=.',
    '..===....hh..hoR=~..=.',
    '.h..=hhhhhh..h.R=~h.=.',
    'h...=hhh..hhh..R=~h.=.',
    '....==......f.=*=~h.=.',
    'hh...=.hh...===..~..=.',
    '.....======*=.f..~~.=.',
    '.hh..=.....t=...h.~.=.',
    '..hh.=..f...=.....~~=.',
    '==t===..hh..===....~=.',
    '.....=......f.=....~=.',
  ],
  labels: [
    { text: 'Caprino', x: 1, y: 1 },
    { text: 'The Tasso', aka: ['the brook'], x: 5, y: 2, area: [[0, 2, 10, 2, '~BF']] },
    { text: 'Monte Baldo', x: 11, y: 0, area: [[8, 0, 13, 1, '^']] },
    { text: 'San Marco', aka: ['the chapel of San Marco', 'San Marco chapel'], x: 14, y: 5 },
    { text: 'Trambasore Heights', aka: ['the heights'], x: 7, y: 6, area: [[5, 5, 12, 7, 'h']] },
    { text: 'Osteria', aka: ['the inn at Osteria', 'the gorge'], x: 15, y: 8 },
    { text: 'Rivoli', x: 11, y: 10, area: [[11, 10, 11, 11]] },
    { text: 'Affi', x: 2, y: 13 },
    { text: 'Monte Pipolo', x: 2.5, y: 11.5, area: [[1, 11, 3, 12, 'h']] },
    { text: 'The Adige', x: 17, y: 4, area: [[17, 0, 19, 14, '~']] },
  ],
  firstSide: 'france',
  // Masséna's regiments and Joubert's light infantry had fought since April. Alvinczi's army was largely new recruits, with few officers who had seen a war:
  // that is all of the line here. His grenadiers, light companies, border infantry, horse and guns are not counted among them.
  quality: {
    f_32nd: 1, f_18th: 1, f_75th: 1, f_4th: 1, f_17th: 1,
    a_liptay1: -1, a_liptay2: -1, a_koblos1: -1, a_koblos2: -1, a_ocskay1: -1, a_reuss2: -1, a_reuss3: -1, a_lus1: -1, a_lus2: -1,
  },
  chief: { france: 'napoleon', allies: 'alvinczi' },
  // from the first light, when Joubert had already been at it for two hours, to dusk
  clock: { from: 7, each: 1 },
  climate: { city: 'Verona', month: 0, high: 43, low: 30, wetDays: 7, snowDays: 2, sun: 0.35 },
  skies: { 1: 'clear', 2: 'clear' },
  turnLimit: 11,
  turnLimitWinner: 'france',
  nightfall: 'It is getting dark. The French still have the plateau, and more of them are coming up the road from Verona every hour.',
  noRoutWhileWaiting: ['france'],
  routThreshold: { france: 0.2, allies: 0.2 },
  objectives: [
    { id: 'rivoli', name: 'Rivoli', x: 11, y: 10, owner: 'france', capturedBy: 'allies' },
    { id: 'osteria', name: 'Osteria', x: 15, y: 8, owner: 'france', capturedBy: 'allies' },
  ],
  needsAll: ['allies'],

  units: [
    // ---- Joubert's division, which has been here for two days ----
    { id: 'f_4th', side: 'france', type: 'voltigeur', name: '4th Light Infantry', leader: 'Gen. Honoré Vial', x: 14, y: 5, order: guard(14, 5, 2) },
    { id: 'f_17th', side: 'france', type: 'voltigeur', name: '17th Light Infantry', leader: 'Gen. Honoré Vial', x: 13, y: 5, order: guard(13, 6, 2) },
    { id: 'f_33rd', side: 'france', type: 'fusilier', name: '33rd Regiment of the Line', leader: 'Colonel of the 33rd', x: 10, y: 5, order: guard(10, 6, 2) },
    { id: 'f_14th', side: 'france', type: 'fusilier', name: '14th Regiment of the Line', leader: 'Gen. Horace Sandos', x: 9, y: 5, order: guard(9, 6, 2) },
    { id: 'f_85th', side: 'france', type: 'fusilier', name: '85th Regiment of the Line', leader: 'Colonel of the 85th', x: 7, y: 6, order: guard(7, 7, 2) },
    { id: 'f_29th', side: 'france', type: 'voltigeur', name: '29th Light Infantry', leader: 'Gen. Louis Lebley', x: 5, y: 6, order: guard(5, 7, 2) },
    { id: 'f_39th', side: 'france', type: 'fusilier', name: '39th Regiment of the Line', leader: 'Colonel of the 39th', x: 15, y: 8, order: stay(0) },
    { id: 'f_guns1', side: 'france', type: 'fieldgun', name: "Joubert's Guns", leader: 'Gunners of the division', x: 8, y: 7, order: stay(1) },
    { id: 'f_guns2', side: 'france', type: 'horsegun', name: 'The Battery of Fifteen', leader: 'Gunners of the reserve', x: 13, y: 9, order: guard(13, 9, 1) },
    { id: 'f_leclerc', side: 'france', type: 'dragoon', name: "Leclerc's Dragoons", leader: 'Gen. Charles Leclerc', x: 12, y: 10, order: guard(12, 9, 3) },
    { id: 'f_lasalle', side: 'france', type: 'hussar', name: '22nd Chasseurs', leader: 'Major Antoine Lasalle', x: 10, y: 9, order: guard(11, 8, 4) },

    // ---- the middle: three columns without guns or horses, down from Monte Baldo over the footpaths ----
    { id: 'a_liptay1', side: 'allies', type: 'fusilier', people: 'austria', name: "Liptay's Brigade, First", leader: 'Gen. Anton Liptay', x: 4, y: 3 },
    { id: 'a_liptay2', side: 'allies', type: 'fusilier', people: 'austria', name: "Liptay's Brigade, Second", leader: 'Gen. Anton Liptay', x: 5, y: 3 },
    { id: 'a_liptay3', side: 'allies', type: 'voltigeur', people: 'austria', name: "Liptay's Light Companies", leader: 'Gen. Anton Liptay', x: 3, y: 4 },
    { id: 'a_koblos1', side: 'allies', type: 'fusilier', people: 'austria', name: "Koblos's Brigade, First", leader: 'Gen. Samuel Koblos', x: 8, y: 3 },
    { id: 'a_koblos2', side: 'allies', type: 'fusilier', people: 'austria', name: "Koblos's Brigade, Second", leader: 'Gen. Samuel Koblos', x: 9, y: 3 },
    { id: 'a_koblos3', side: 'allies', type: 'guardsman', people: 'austria', name: "Koblos's Grenadiers", leader: 'Gen. Samuel Koblos', x: 8, y: 1 },
    { id: 'a_ocskay1', side: 'allies', type: 'fusilier', people: 'austria', name: "Ocskay's Brigade, First", leader: 'Gen. Joseph Ocskay', x: 12, y: 3 },
    { id: 'a_ocskay2', side: 'allies', type: 'voltigeur', people: 'austria', name: "Ocskay's Border Infantry", leader: 'Gen. Joseph Ocskay', x: 13, y: 3 },
    // ---- the road through the gorge ----
    { id: 'a_reuss1', side: 'allies', type: 'guardsman', people: 'austria', name: 'Grenadiers of the Main Column', leader: 'Prince Heinrich of Reuss', x: 16, y: 5, order: wait(3, 1) },
    { id: 'a_reuss2', side: 'allies', type: 'fusilier', people: 'austria', name: "Reuss's Brigade, First", leader: 'Prince Heinrich of Reuss', x: 16, y: 4, order: wait(3, 1) },
    { id: 'a_reuss3', side: 'allies', type: 'fusilier', people: 'austria', name: "Reuss's Brigade, Second", leader: 'Gen. Peter Quosdanovich', x: 16, y: 3, order: wait(3, 1) },
    { id: 'a_horse', side: 'allies', type: 'dragoon', people: 'austria', name: "Quosdanovich's Dragoons", leader: 'Gen. Peter Quosdanovich', x: 16, y: 2, order: wait(3, 1) },
    { id: 'a_guns', side: 'allies', type: 'horsegun', people: 'austria', name: "Quosdanovich's Guns", leader: 'Gunners of the main column', x: 16, y: 1, order: wait(3, 1) },
    // ---- on the wrong side of the river ----
    { id: 'a_vuk1', side: 'allies', type: 'fieldgun', people: 'austria', name: "Vukassovich's Guns, First", leader: 'Gen. Josef Vukassovich', x: 18, y: 7, order: stay(1) },
    { id: 'a_vuk2', side: 'allies', type: 'fieldgun', people: 'austria', name: "Vukassovich's Guns, Second", leader: 'Gen. Josef Vukassovich', x: 18, y: 8, order: stay(1) },
  ],
  reinforcements: [
    {
      // Masséna's men had marched since the afternoon before
      turn: 3, side: 'france', from: 'south', eventId: 'massena_comes',
      units: [
        { id: 'f_32nd', side: 'france', type: 'fusilier', name: '32nd Regiment of the Line', leader: 'Gen. André Masséna', x: 14, y: 14 },
        { id: 'f_18th', side: 'france', type: 'fusilier', name: '18th Regiment of the Line', leader: 'Gen. Jean-Charles Monnier', x: 13, y: 14 },
        { id: 'f_75th', side: 'france', type: 'fusilier', name: '75th Regiment of the Line', leader: 'Gen. Guillaume Brune', x: 14, y: 13 },
        { id: 'f_25th', side: 'france', type: 'fusilier', name: '25th Regiment of the Line', leader: 'Gen. Guillaume Brune', x: 13, y: 13 },
      ],
    },
    {
      turn: 5, side: 'allies', from: 'west', eventId: 'lusignan_comes',
      units: [
        { id: 'a_lus1', side: 'allies', type: 'fusilier', people: 'austria', name: "Lusignan's Brigade, First", leader: 'Gen. Franz Lusignan', x: 0, y: 13 },
        { id: 'a_lus2', side: 'allies', type: 'fusilier', people: 'austria', name: "Lusignan's Brigade, Second", leader: 'Gen. Franz Lusignan', x: 0, y: 12 },
        { id: 'a_lus3', side: 'allies', type: 'voltigeur', people: 'austria', name: "Lusignan's Light Companies", leader: 'Gen. Franz Lusignan', x: 0, y: 11 },
      ],
    },
    {
      turn: 8, side: 'france', from: 'south', eventId: 'rey_comes',
      units: [
        { id: 'f_59th', side: 'france', type: 'fusilier', name: '59th Regiment, First Half', leader: 'Gen. Gabriel Rey', x: 5, y: 14 },
        { id: 'f_59th2', side: 'france', type: 'fusilier', name: '59th Regiment, Second Half', leader: 'Gen. Gabriel Rey', x: 5, y: 13 },
        { id: 'f_12th', side: 'france', type: 'voltigeur', name: '12th Light Infantry', leader: 'Gen. Gabriel Rey', x: 4, y: 14 },
      ],
    },
  ],

  characters: [
    { id: 'napoleon', name: 'General Bonaparte', title: 'Commander of the Army of Italy, aged 27', side: 'france', face: 'bonaparte', at: 'f_guns2', units: ['f_guns2', 'f_guns1'], bonus: { kind: 'guns', name: 'Began as a gunner' } },
    { id: 'joubert', name: 'General Joubert', title: 'Division. He was meant to be a lawyer', side: 'france', units: ['f_33rd', 'f_14th', 'f_85th', 'f_29th', 'f_39th', 'f_4th', 'f_17th'], bonus: { kind: 'defend', name: 'On foot, with a musket' } },
    { id: 'massena', name: 'General Masséna', title: 'Division, all night on the road', side: 'france', at: { x: 14, y: 14 }, units: ['f_32nd', 'f_18th', 'f_75th', 'f_25th'], bonus: { kind: 'attack', name: 'Wide awake' } },
    { id: 'berthier', name: 'General Berthier', title: 'Chief of staff', side: 'france', at: 'f_guns2' },
    { id: 'leclerc', name: 'General Leclerc', title: 'Cavalry', side: 'france', units: ['f_leclerc'] },
    { id: 'lasalle', name: 'Major Lasalle', title: '22nd Chasseurs, aged 21', side: 'france', units: ['f_lasalle'], bonus: { kind: 'attack', name: 'Twenty-six men and a pipe' } },
    { id: 'rey', name: 'General Rey', title: 'Reserve division, a little late', side: 'france', at: { x: 5, y: 14 }, units: ['f_59th', 'f_59th2', 'f_12th'] },

    { id: 'alvinczi', name: 'General Alvinczi', title: 'Commander of the Austrian army, aged 61', side: 'allies', at: 'a_koblos1' },
    { id: 'koblos', name: 'General Koblos', title: 'Third Column', side: 'allies', units: ['a_koblos1', 'a_koblos2', 'a_koblos3'], bonus: { kind: 'attack', name: 'Up the middle' } },
    { id: 'liptay', name: 'General Liptay', title: 'Second Column', side: 'allies', units: ['a_liptay1', 'a_liptay2', 'a_liptay3'], bonus: { kind: 'attack', name: 'Around the left' } },
    { id: 'ocskay', name: 'General Ocskay', title: 'Fourth Column', side: 'allies', units: ['a_ocskay1', 'a_ocskay2'] },
    { id: 'quosdanovich', name: 'General Quosdanovich', title: 'Fifth Column, with all the guns and horses', side: 'allies', units: ['a_reuss1', 'a_reuss2', 'a_reuss3', 'a_horse', 'a_guns'], bonus: { kind: 'attack', name: 'Up out of the gorge' } },
    { id: 'lusignan', name: 'General Lusignan', title: 'First Column, going the long way around', side: 'allies', at: { x: 0, y: 12 }, units: ['a_lus1', 'a_lus2', 'a_lus3'], bonus: { kind: 'march', name: 'Behind them already' } },
    { id: 'vukassovich', name: 'General Vukassovich', title: 'Sixth Column, on the other side of the river', side: 'allies', units: ['a_vuk1', 'a_vuk2'] },
    { id: 'narrator', name: '1797', title: '', side: 'neutral' },
  ],

  briefing: {
    france: [
      'You are General Bonaparte. You are twenty-seven, and you got to Rivoli at two o\'clock this morning. The Austrians have come down from the Alps to save their garrison in Mantua. General Joubert has one division here, on the heights of Trambasore in the middle of the map. There are about 28,000 Austrians around him.',
      'Three of their columns are in the valley at the top left. They have no guns and no horses with them, because there are only footpaths behind them.',
      'All of those are on the road at the bottom of the gorge, on the right. The only way up from there is by the inn of Osteria. Keep a unit in it and the battery of fifteen guns behind it, and that column cannot get out.',
      'General Masséna\'s four regiments have marched all night, and come in at the bottom on turn 3. The day before yesterday General Lusignan set off around your left with a whole column. He will be behind you on turn 5, at the bottom left. General Rey should be behind him on turn 8.',
      'The Austrian guns beyond the river cannot get at you, or you at them, but they can reach Osteria.',
      'VICTORY: Keep either Rivoli or Osteria until the end of turn 11, when it gets dark, or reduce the Austrian army below 20% of its strength.',
      'DEFEAT: If the Austrians hold both Rivoli and Osteria at once, or if your army falls below 20% of its strength after all your reinforcements have come, then you will lose.',
    ],
    allies: [
      'You are General Alvinczi. You are sixty-one, and this is the fourth time that an army has been sent to save Mantua, where 20,000 men are eating their horses. There is one French division on the heights in front of you, and you have six columns around it.',
      'Three of the columns are with you in the valley at the top left. Most of the men are recruits from the autumn, and have hardly any officers. They carry the heights of Trambasore, in the middle of the map, or nobody does.',
      'General Quosdanovich has the grenadiers, the guns and the horses on the road through the gorge, on the right. He can come up only by the inn of Osteria, one unit behind another. If you take San Marco chapel above it from the other side, he will find it a good deal easier.',
      'General Lusignan has gone the long way around with 4,500 men. He comes out behind the French on turn 5, at the bottom left. General Vukassovich is on the far bank of the Adige, and can only help with his guns.',
      'Be quick. General Masséna was seen on the road from Verona last night, and should be here on turn 3.',
      'VICTORY: Take both Rivoli and Osteria with infantry (each takes two or more turns), and hold them at once, or reduce the French army below 20% of its strength after all of it has come.',
      'DEFEAT: If the French still have one of the two at the end of turn 11, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'The plateau of Rivoli, above Lake Garda, the fourteenth of January, 1797. General Joubert was about to give it up last night. Then General Bonaparte arrived, at two in the morning, and looked at the campfires.', places: ['Rivoli'] },
        { speaker: 'napoleon', text: 'I count five camps, General Joubert. They are in a half circle around you, and not one of them can help another. You will attack now.', to: 'joubert' },
        { speaker: 'joubert', text: 'Now? It is dark, General Bonaparte, and there are three of them to each of us.', to: 'napoleon' },
        { speaker: 'napoleon', text: 'In the dark they do not know that. General Masséna will be here for breakfast.', to: 'joubert' },
        { speaker: 'berthier', text: 'Whose breakfast, General Bonaparte? I have to put it in the order.', to: 'napoleon' },
      ],
    },
    {
      id: 'plan',
      trigger: 'turnStart',
      when: (s) => s.active === 'allies' && s.turn === 1 && !!at(s, 'a_koblos1') && !!at(s, 'a_vuk1'),
      lines: [
        { speaker: 'alvinczi', text: 'Six columns, gentlemen, and all of them arrive at the same place at the same time.', to: 'koblos' },
        { speaker: 'koblos', text: 'General Vukassovich is on the other side of the river, General Alvinczi.', to: 'alvinczi', units: ['a_vuk1', 'a_vuk2'] },
        { speaker: 'alvinczi', text: 'Five columns. And General Vukassovich will wave.', to: 'koblos' },
      ],
    },
    {
      id: 'gorge',
      trigger: 'turnStart',
      when: (s) => s.active === 'allies' && s.turn === 4 && !!at(s, 'a_reuss1') && !!at(s, 'a_guns'),
      lines: [
        { speaker: 'quosdanovich', text: 'I have 7,000 men, all the horses and all the guns, and a road as wide as one wagon. The man at the front is fighting. The rest of us are being told about it.', to: 'alvinczi', units: ['a_reuss1', 'a_reuss2', 'a_reuss3', 'a_horse', 'a_guns'], places: ['Osteria'] },
      ],
    },
    {
      id: 'massena_comes',
      trigger: 'turnStart',
      when: () => false, // fired by his arrival
      lines: [
        { speaker: 'massena', text: 'All night on the road, and no soup. The men would like to sit down. I have told them that the Austrians have the chairs.', to: 'napoleon', units: ['f_32nd', 'f_18th', 'f_75th', 'f_25th'] },
        { speaker: 'napoleon', text: 'Give me the 32nd, General Masséna. With the 32nd I do not have to look behind me.', to: 'massena' },
        { speaker: 'berthier', text: 'You may want to look behind you a little, General Bonaparte.', to: 'napoleon' },
      ],
    },
    {
      id: 'lusignan_comes',
      trigger: 'turnStart',
      when: () => false, // fired by his arrival
      lines: [
        { speaker: 'lusignan', text: 'Two days over the mountains, and here is the road to Verona, with nobody on it! General Bonaparte is surrounded. Beat the drums, so that he knows it.', to: '', units: ['a_lus1', 'a_lus2', 'a_lus3'], places: ['Affi'] },
        { speaker: 'joubert', text: 'General Bonaparte, there are Austrians behind us.', to: 'napoleon' },
        { speaker: 'napoleon', text: 'Those are ours, General Joubert. They only do not know it yet.', to: 'joubert' },
      ],
    },
    {
      id: 'caissons',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'allies' && u.x >= 12 && u.x <= 16 && u.y >= 7 && u.y <= 10) && !!at(s, 'f_lasalle') && !!at(s, 'f_leclerc'),
      lines: [
        { speaker: 'leclerc', text: 'They are coming up out of the gorge! Major Lasalle, how many men have you got?', to: 'lasalle', places: ['Osteria'] },
        { speaker: 'lasalle', text: 'Twenty-six, General Leclerc.', to: 'leclerc', units: ['f_lasalle'] },
        { speaker: 'leclerc', text: 'And how many of them are there?', to: 'lasalle' },
        { speaker: 'lasalle', text: 'I never ask until afterward. It spoils the pipe.', to: 'leclerc' },
      ],
    },
    {
      id: 'rey_comes',
      trigger: 'turnStart',
      when: () => false, // fired by his arrival
      lines: [
        { speaker: 'rey', text: 'General Bonaparte, I have come up behind the Austrians who are behind you.', to: 'napoleon', units: ['f_59th', 'f_59th2', 'f_12th'] },
        { speaker: 'berthier', text: 'Is anybody behind General Rey? I should like to finish this map.', to: 'napoleon' },
      ],
    },
    {
      id: 'allies_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'allies') < 0.5 && !!at(s, 'a_vuk1'),
      lines: [
        { speaker: 'alvinczi', text: 'Which of my columns still answers?', to: 'vukassovich' },
        { speaker: 'vukassovich', text: 'Mine does, General Alvinczi! We are in perfect order! We have not lost a man! We are still on the other side of the river!', to: 'alvinczi', units: ['a_vuk1', 'a_vuk2'] },
      ],
    },
    {
      id: 'france_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'france') < 0.45,
      lines: [
        { speaker: 'joubert', text: 'My horse is dead, and I have taken a musket. If we go back now, General Bonaparte, where is it that we go back to?', to: 'napoleon' },
        { speaker: 'napoleon', text: 'I looked at that last night. There is no such place.', to: 'joubert' },
      ],
    },
  ],

  outro: {
    france: [
      { speaker: 'napoleon', text: 'General Joubert, the rest is yours. There is another Austrian army on its way to Mantua, and I should like to be there first.', to: 'joubert' },
      { speaker: 'massena', text: 'He means us. Get up, all of you. It is only thirty miles.', to: '' },
      { speaker: 'narrator', text: 'This is how the real battle went. The column in the gorge was driven back down on top of itself when two powder wagons blew up in it. The middle broke next, and then there was time for General Lusignan. By the next evening the Austrians had lost some 14,000 men of 28,000, most of them prisoners, and the French between 3,000 and 5,000.', places: ['Osteria'] },
      { speaker: 'narrator', text: 'General Masséna\'s men fought all day, marched for two nights and a day, and took a second Austrian army outside Mantua on January 16. The town gave up on February 2. In April Austria asked for a truce, sixty miles from Vienna.' },
    ],
    allies: [
      { speaker: 'alvinczi', text: 'Six columns, at the same place, at the same time.', to: 'koblos' },
      { speaker: 'koblos', text: 'Five, General Alvinczi. General Vukassovich is asking whether somebody could send a boat.', to: 'alvinczi' },
      { speaker: 'narrator', text: 'In the real battle the French threw the main column back into its gorge, when two powder wagons blew up in the middle of it. Then they broke the center, and then they surrounded General Lusignan, who had come to surround them. By the next evening the Austrians had lost some 14,000 men of 28,000, and the French between 3,000 and 5,000.', places: ['Osteria'] },
      { speaker: 'narrator', text: 'Mantua gave up on February 2, 1797. In April Austria asked for a truce, sixty miles from Vienna. General Alvinczi was not blamed, and ended as a field marshal.' },
    ],
  },
};
