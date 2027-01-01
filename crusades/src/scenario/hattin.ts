// Battle of Hattin, July 4, 1187
//
// One tile is about 400 meters. North is up: the army has come from the springs of Saffuriya, off the left edge, and Tiberias and the Sea of Galilee
// are on the right. The lake is nearer than it should be: from the Horns it is five miles. A unit of knights is 60 to 230, one of the others
// 1,000 to 2,600.
//
// Sources: Baha ad-Din (The Life of Saladin, chapter 35, Palestine Pilgrims' Text Society, 1897); the Itinerary of the Pilgrims and Acts of King
// Richard, book 1, chapter 5; the Book of the Conquest of the Holy Land by Saladin (De Expugnatione), by somebody who was wounded in Jerusalem that
// year; Ibn al-Athir, who had the story of the tent from al-Afdal himself; and the English Wikipedia's article on the battle.
//
// Where they disagree, or say nothing:
// - The day. Baha ad-Din has the fighting begin on the Friday and end on the Saturday. This battle is the Saturday, after the night without water.
// - Numbers. Some 1,200 knights and 15,000 to 18,000 on foot are the usual modern estimate for the king. For Saladin it goes from 20,000 to 40,000,
//   12,000 of them regular horsemen.
// - Who was where. Count Raymond led the front, the king and the relic of the Cross were in the middle, and the Templars at the rear: that is in the
//   Conquest. Balian and Joscelin were at the rear too. Saladin had Taqi al-Din on his right, which was the north, and Gokbori on his left. The names
//   and places of the other units are this game's guess.
// - The water. The village of Hattin has a spring, and its brook goes down to the lake. Whether the army was making for it or for Tiberias when it was
//   stopped is not agreed on: here either will do.
// - The fires. Dry grass and thistles were set on fire, Baha ad-Din says around the hill, others say up the wind in the morning. Here some brush burns
//   between the armies at the start.
// - Raymond rode at Taqi al-Din, who opened his line, let him through and closed it again. Some called him a traitor for it, then and later. Balian,
//   Reginald and Joscelin got away as well.
//
// Real, in this game's words: that Raymond advised the king to leave Tiberias alone, though his own wife was in its castle; that Gerard went back to the
// king at night and changed his mind; the camels with water from the lake; that the men on foot climbed the Horns and would not come down; and what
// al-Afdal shouted, and what his father answered. What happened to the prisoners is told at the end as it was. The rest of the dialog is made up.
//
// Map legend:  .=plain  ==road  f=dry brush  h=hill  ~=brook  w=the lake  t=town  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const wait = (untilTurn: number, radius = 1): AIOrder => ({ kind: 'hold', radius, untilTurn });
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });

export const HATTIN: Scenario = {
  id: 'hattin-1187',
  title: 'Hattin',
  date: 'July 4, 1187',
  blurb:
    'The largest army that the Kingdom of Jerusalem has ever had is on a dry plateau in July. It has not had water since yesterday morning. ' +
    'There is a spring at the village of Hattin and a whole lake behind that, and Saladin is in front of both.',
  sides: { crusader: { people: 'kingdom', home: 'In Jerusalem' }, ayyubid: { home: 'In Damascus' } },
  terrainNames: { river: 'Brook', water: 'Sea of Galilee', hill: 'Hill', woods: 'Dry brush', objective: 'Objective' },
  width: 22,
  height: 15,
  map: [
    '....hh.......hhh...www',
    '...hh.......hhh...wwww',
    '..........=*~~~~~~wwww',
    '.........==........www',
    '........==hhhh.....www',
    '.ff....==.hhhhh....www',
    '.f....==...hhh.f....ww',
    '.....==.ff.f...ff...ww',
    '....==...f.....f....ww',
    '...==...............ww',
    '============........ww',
    '.......tt..=======*www',
    '..h....t..........twww',
    '.hhh..............twww',
    '..hh....ff..........ww',
  ],
  labels: [
    { text: 'The springs of Hattin', aka: ['the spring at Hattin'], x: 11, y: 2 },
    { text: 'The Horns of Hattin', aka: ['the Horns'], x: 12, y: 4, area: [[10, 4, 14, 6, 'h']] },
    { text: 'Tiberias', x: 18, y: 11, area: [[18, 11, 18, 13, 't*']] },
    { text: 'Lubia', x: 7, y: 11, area: [[7, 11, 8, 12, 't']] },
    { text: 'Sea of Galilee', x: 20, y: 7, area: [[18, 0, 21, 14, 'w']] },
  ],
  scenery: [{ kind: 'tents', x: 3, y: 12 }],
  firstSide: 'crusader',
  quality: { c_templars: 1, c_hospital: 1, s_guard: 1, s_halqa: 1, s_taqi: 1, s_volunteers: -1, s_leftfoot: -1 },
  chief: { crusader: 'guy', ayyubid: 'saladin' },
  // 40 minutes a turn, from six in the morning: it was over in the afternoon
  clock: { from: 6, each: 2 / 3 },
  climate: { city: 'the Sea of Galilee', month: 6, high: 100, low: 75, wetDays: 0, snowDays: 0, sun: 0.95 },
  turnLimit: 12,
  turnLimitWinner: 'ayyubid',
  nightfall: 'It is the hottest hour of the day, and the army of the Kingdom has come no nearer to the water. The men on foot sit down where they are.',
  thirst: { side: 'crusader', dry: 1 },
  startFires: [{ x: 8, y: 7 }, { x: 9, y: 7 }, { x: 9, y: 8 }],
  dryWoods: true,
  routThreshold: { crusader: 0.2, ayyubid: 0.2 },
  objectives: [
    { id: 'springs', name: 'The springs of Hattin', x: 11, y: 2, owner: 'ayyubid', capturedBy: 'crusader', worth: 3 },
    { id: 'tiberias', name: 'Tiberias', x: 18, y: 11, owner: 'ayyubid', capturedBy: 'crusader', whole: 300 },
  ],

  units: [
    // ---- the front, under Count Raymond, whose land this is ----
    { id: 'c_raymond', side: 'crusader', type: 'knight', name: 'Knights of Tripoli', leader: 'Raymond of Tripoli', x: 6, y: 8 },
    { id: 'c_tripolifoot', side: 'crusader', type: 'spearman', name: 'Spearmen of Tripoli', leader: 'A sergeant of Tripoli', x: 6, y: 9 },
    { id: 'c_tripolibow', side: 'crusader', type: 'crossbow', name: 'Crossbowmen of Tripoli', leader: 'A master of crossbowmen', x: 5, y: 8 },
    // ---- the middle, with the king and the relic of the Cross ----
    { id: 'c_king', side: 'crusader', type: 'knight', name: "The King's Knights", leader: 'King Guy', x: 4, y: 10 },
    { id: 'c_cross', side: 'crusader', type: 'standard', name: 'The Cross and Its Guard', leader: 'The Bishop of Acre', x: 3, y: 10 },
    { id: 'c_aimery', side: 'crusader', type: 'knight', name: "The Constable's Knights", leader: 'Aimery of Lusignan', x: 5, y: 11 },
    { id: 'c_raynald', side: 'crusader', type: 'knight', name: 'Knights of the Land Beyond the Jordan', leader: 'Raynald of Châtillon', x: 4, y: 8 },
    { id: 'c_royalfoot', side: 'crusader', type: 'spearman', name: 'Spearmen of Jerusalem', leader: 'A sergeant of Jerusalem', x: 5, y: 10 },
    { id: 'c_royalfoot2', side: 'crusader', type: 'spearman', name: 'Spearmen of Acre', leader: 'A sergeant of Acre', x: 5, y: 9 },
    { id: 'c_royalbow', side: 'crusader', type: 'crossbow', name: 'Crossbowmen of Jerusalem', leader: 'A master of crossbowmen', x: 4, y: 11 },
    // ---- the rear, which has been shot at since yesterday ----
    { id: 'c_templars', side: 'crusader', type: 'brother', name: 'Knights Templar', leader: 'Gerard de Ridefort', x: 1, y: 9 },
    { id: 'c_hospital', side: 'crusader', type: 'brother', people: 'hospital', name: 'Knights Hospitaller', leader: 'A commander of the Hospital', x: 2, y: 8 },
    { id: 'c_balian', side: 'crusader', type: 'knight', name: 'Knights of Ibelin', leader: 'Balian of Ibelin', x: 1, y: 11 },
    { id: 'c_sidon', side: 'crusader', type: 'knight', name: 'Knights of Sidon', leader: 'Reginald of Sidon', x: 2, y: 11 },
    { id: 'c_rearfoot', side: 'crusader', type: 'spearman', name: 'Spearmen of Nablus', leader: 'A sergeant of Nablus', x: 1, y: 10 },
    { id: 'c_rearfoot2', side: 'crusader', type: 'spearman', name: 'Spearmen of Tyre', leader: 'A sergeant of Tyre', x: 2, y: 9 },
    { id: 'c_rearbow', side: 'crusader', type: 'crossbow', name: 'Crossbowmen of the Rear', leader: 'A master of crossbowmen', x: 2, y: 10 },
    { id: 'c_turcopoles', side: 'crusader', type: 'mountedbow', name: 'Turcopoles', leader: 'The Turcopolier', x: 3, y: 8 },

    // ---- the right wing, in front of the springs ----
    { id: 's_taqi', side: 'ayyubid', type: 'mamluk', name: "Taqi al-Din's Horsemen", leader: 'Taqi al-Din', x: 9, y: 4, order: wait(2, 2) },
    { id: 's_hama', side: 'ayyubid', type: 'mamluk', name: 'Horsemen of Hama', leader: 'An emir of Hama', x: 10, y: 3, order: wait(3, 2) },
    { id: 's_turk1', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, First', leader: 'A chief of the Turkomans', x: 8, y: 5 },
    { id: 's_turk2', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, Second', leader: 'A chief of the Turkomans', x: 9, y: 6 },
    { id: 's_northfoot', side: 'ayyubid', type: 'spearman', name: 'Spearmen at the Springs', leader: 'An emir of the foot', x: 11, y: 2, order: stay(0) },
    { id: 's_northbow', side: 'ayyubid', type: 'bowman', name: 'Archers at the Springs', leader: 'A captain of archers', x: 11, y: 3, order: stay() },
    // ---- the center, across the road to Tiberias ----
    { id: 's_guard', side: 'ayyubid', type: 'mamluk', people: 'sultan', name: "The Sultan's Guard", leader: 'Saladin', x: 14, y: 10, order: stay(2) },
    { id: 's_drums', side: 'ayyubid', type: 'standard', name: "Saladin's Banners and Drums", leader: 'The master of the drums', x: 14, y: 9, order: stay(1) },
    { id: 's_halqa', side: 'ayyubid', type: 'mamluk', name: 'Royal Mamluks', leader: 'An emir of the guard', x: 13, y: 9, order: wait(4, 2) },
    { id: 's_afdal', side: 'ayyubid', type: 'mamluk', name: "Al-Afdal's Horsemen", leader: 'Al-Afdal', x: 13, y: 8, order: wait(3, 2) },
    { id: 's_centerfoot', side: 'ayyubid', type: 'spearman', name: 'Spearmen of the Center', leader: 'An emir of the foot', x: 12, y: 11, order: wait(3) },
    { id: 's_centerbow', side: 'ayyubid', type: 'bowman', name: 'Archers of the Center', leader: 'A captain of archers', x: 12, y: 10, order: wait(3) },
    { id: 's_turk3', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, Third', leader: 'A chief of the Turkomans', x: 11, y: 9 },
    { id: 's_turk4', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, Fourth', leader: 'A chief of the Turkomans', x: 10, y: 11 },
    // ---- the left wing ----
    { id: 's_gokbori', side: 'ayyubid', type: 'mamluk', name: "Gokbori's Horsemen", leader: 'Gokbori', x: 10, y: 13, order: wait(2, 2) },
    { id: 's_turk5', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, Fifth', leader: 'A chief of the Turkomans', x: 8, y: 13 },
    { id: 's_leftfoot', side: 'ayyubid', type: 'spearman', name: 'Volunteers on Foot', leader: 'An emir of the volunteers', x: 11, y: 12, order: wait(3) },
    { id: 's_volunteers', side: 'ayyubid', type: 'raider', name: 'Volunteers', leader: 'An emir of the volunteers', x: 9, y: 9 },
    // ---- those who watch the castle of Tiberias, where the countess is ----
    { id: 's_tiberias', side: 'ayyubid', type: 'spearman', name: 'Besiegers of the Castle', leader: 'An emir of the foot', x: 18, y: 11, order: stay(0) },
    { id: 's_tiberiasbow', side: 'ayyubid', type: 'bowman', name: 'Archers at the Castle', leader: 'A captain of archers', x: 17, y: 12, order: stay() },
  ],

  reinforcements: [
    {
      turn: 2, side: 'ayyubid', from: 'west', eventId: 'behind',
      units: [
        { id: 's_west1', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, Sixth', leader: 'A chief of the Turkomans', x: 0, y: 8 },
        { id: 's_west2', side: 'ayyubid', type: 'mamluk', name: 'Horsemen of Harran', leader: 'An emir of Harran', x: 0, y: 12 },
      ],
    },
  ],

  characters: [
    { id: 'guy', name: 'King Guy', title: 'King of Jerusalem, for ten months now', side: 'crusader', units: ['c_king'], inPerson: true, king: true, bonus: { kind: 'defend', name: 'Three charges from the hill' } },
    { id: 'raymond', name: 'Raymond of Tripoli', title: 'Count of Tripoli. It is his wife in the castle', side: 'crusader', units: ['c_raymond', 'c_tripolifoot', 'c_tripolibow'], bonus: { kind: 'march', name: 'He got through' } },
    { id: 'gerard', name: 'Gerard de Ridefort', title: 'Master of the Temple', side: 'crusader', units: ['c_templars'], bonus: { kind: 'attack', name: 'He never counted the enemy' } },
    { id: 'aimery', name: 'Aimery of Lusignan', title: "The king's brother, and Constable", side: 'crusader', units: ['c_aimery', 'c_royalfoot'] },
    { id: 'raynald', name: 'Raynald of Châtillon', title: 'Lord of the land beyond the Jordan', side: 'crusader', units: ['c_raynald'], bonus: { kind: 'attack', name: 'Nothing to hope for' } },
    { id: 'balian', name: 'Balian of Ibelin', title: 'Lord of Nablus, at the rear', side: 'crusader', units: ['c_balian', 'c_rearfoot'] },
    { id: 'reginald', name: 'Reginald of Sidon', title: 'Lord of Sidon', side: 'crusader', units: ['c_sidon'] },
    // the next two are made up
    { id: 'old-sergeant', name: 'Old Sergeant', title: 'Spearmen of Acre', side: 'crusader', units: ['c_royalfoot2'] },
    { id: 'arbalester', name: 'Crossbowman', title: 'Crossbowmen of Jerusalem', side: 'crusader', units: ['c_royalbow'] },

    { id: 'saladin', name: 'Saladin', title: 'Sultan of Egypt and Syria', side: 'ayyubid', units: ['s_guard', 's_halqa', 's_drums'], inPerson: true, king: true, bonus: { kind: 'defend', name: 'He could wait' } },
    { id: 'al-afdal', name: 'Al-Afdal', title: "Saladin's eldest son, in his first battle", side: 'ayyubid', units: ['s_afdal'] },
    { id: 'taqi-al-din', name: 'Taqi al-Din', title: "Saladin's nephew, with the right wing", side: 'ayyubid', units: ['s_taqi', 's_hama', 's_northfoot'], bonus: { kind: 'defend', name: 'Between them and the spring' } },
    { id: 'gokbori', name: 'Gokbori', title: 'Lord of Harran. The name means Blue Wolf', side: 'ayyubid', units: ['s_gokbori', 's_west2'], bonus: { kind: 'attack', name: 'The Blue Wolf' } },
    { id: 'imad', name: 'Imad al-Din', title: "Saladin's secretary, who writes everything down", side: 'ayyubid', at: 's_drums' },
    // the next is made up
    { id: 'water-carrier', name: 'Water Carrier', title: 'With seventy camels from the lake', side: 'ayyubid', at: 's_centerfoot' },
    { id: 'narrator', name: '1187', title: '', side: 'neutral' },
  ],

  briefing: {
    crusader: [
      'You are Guy of Lusignan, King of Jerusalem. Yesterday you left the springs of Saffuriya with 20,000 men, to relieve Tiberias, where the wife of Count Raymond is holding out in the castle. You were stopped halfway. Your army has spent the night in armor, without a drop of water.',
      'All your units are thirsty: they have 1 Nerve less, and do 10% less damage. From turn 5 on they are parched: 2 Nerve less, and 20% less damage. A unit that begins its turn beside water has drunk, and is as good as new.',
      'There is water in two places: at the springs of Hattin and along their brook, at the top, and in the lake on the right. Saladin stands in front of both. Taqi al-Din is at the springs with the weaker half of the army. Saladin himself is across the road to Tiberias.',
      'So go soon, and all together. On turn 2 more of his horsemen come up behind you, and close the road back. The Horns, the hill between the two, give cover, but there is nothing to drink up there.',
      'You ride with your knights. If you fall, your whole army makes a nerve check. The relic of the Cross is with you: units beside it are far steadier.',
      'VICTORY: Take the springs of Hattin or Tiberias with men on foot (it takes two or more turns), or reduce the Ayyubid army below 20% of its strength.',
      'DEFEAT: If your army falls below 20% of its strength, or if it has taken neither place by the end of turn 12, then you will lose.',
    ],
    ayyubid: [
      'You are Saladin. For once the whole army of the Kingdom of Jerusalem has come out to you, away from its water, in July. You took Tiberias so that it would. Raynald of Châtillon is with it, who robbed the caravans in the middle of a truce. You have sworn to kill him yourself.',
      'The Crusaders are at the left of the map, and thirsty: they have 1 Nerve less, and do 10% less damage. From turn 5 on they are parched: 2 Nerve less, and 20% less damage. A unit of theirs that begins its turn beside water has drunk, and is as good as new.',
      'So you have time, and they do not. Keep them from the springs of Hattin, at the top, and from Tiberias and the lake, on the right. Your mounted bowmen can ride up, shoot, and be back where they were before anybody answers.',
      'Do not stand in the open in front of their knights. If a charge comes, let it come, and go for the knights when they are alone and tired.',
      'On turn 2 more horsemen reach you from the left, behind the enemy. Your men have camels with water from the lake, and need not think about it.',
      "VICTORY: Reduce the Crusader army below 20% of its strength. If King Guy falls, all of it makes a nerve check. You also win if they have taken neither the springs of Hattin nor Tiberias by the end of turn 12.",
      'DEFEAT: If the Crusaders take the springs of Hattin or Tiberias, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'The plateau west of the Sea of Galilee, July 4, 1187, six in the morning. Two nights ago Count Raymond told the king to stay by the springs of Saffuriya, and to let Tiberias fall. The king agreed. Later that night the Master of the Temple went back to his tent, and in the morning the army marched.', places: ['Tiberias'] },
        { speaker: 'raymond', text: 'Sire, that is my town down there, and my wife is in the castle. I said that I would rather lose them both than this army. I should like somebody to remember that.', to: 'guy', places: ['Tiberias'] },
        { speaker: 'guy', text: 'Everybody remembers it, Raymond. The Master of the Temple remembers it differently.', to: 'raymond' },
        { speaker: 'gerard', text: 'I said that a king who lets a lady wait is no king. I stand by that. I had more to drink when I said it.', to: 'guy' },
      ],
    },
    {
      id: 'camels',
      trigger: 'turnStart',
      when: (s) => s.active === 'ayyubid' && s.turn === 1 && !!at(s, 's_centerfoot') && !!at(s, 's_guard'),
      lines: [
        { speaker: 'water-carrier', text: 'Seventy camels, my lord, all with water from the lake. Some of the men have been pouring it out on the ground, where the Franks can see it.', to: 'saladin', units: ['s_centerfoot'] },
        { speaker: 'saladin', text: 'Tell them to stop. It is a cruel thing to do, and I may want that water by noon.', to: 'water-carrier' },
        { speaker: 'imad', text: 'Shall I write down the first part or the second, my lord?', to: 'saladin' },
      ],
    },
    {
      id: 'behind',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'gokbori', text: 'My men of Harran are on the road behind them. If they want to go home now, they will have to ask.', to: 'saladin', units: ['s_west1', 's_west2'] },
        { speaker: 'balian', text: 'They are behind us as well, sire. I would call the rear the front now, if that would get us any help.', to: 'guy', units: ['c_balian', 'c_rearfoot'] },
      ],
    },
    {
      id: 'thirst_talk',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn === 2 && !!at(s, 'c_royalfoot2') && !!at(s, 'c_royalbow'),
      lines: [
        { speaker: 'arbalester', text: 'Sergeant, I can see the lake from here. All of it.', to: 'old-sergeant', places: ['Sea of Galilee'] },
        { speaker: 'old-sergeant', text: 'Then stop looking, lad. Look at the back of the man in front of you. He is thirsty too, and he is not going on about it.', to: 'arbalester' },
      ],
    },
    {
      id: 'raymond_goes',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn === 3 && !!at(s, 'c_raymond') && !!at(s, 'c_king'),
      lines: [
        { speaker: 'raymond', text: 'The spring at Hattin is an hour from here, sire, and only Taqi al-Din is in front of it. Give me the word, and I will ride at him.', to: 'guy', places: ['The springs of Hattin'], units: ['c_raymond', 's_taqi'] },
        { speaker: 'raynald', text: 'And if he lets you through, count, will you come back for the rest of us?', to: 'raymond' },
        { speaker: 'guy', text: 'My lords. There are 30,000 people here who hate us. It ought to be enough.', to: '' },
      ],
    },
    {
      id: 'parched',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn >= 5 && s.units.filter((u) => u.side === 'crusader' && (u.dry ?? 0) >= 5).length >= 4 && !!at(s, 'c_king') && !!at(s, 'c_aimery'),
      lines: [
        { speaker: 'aimery', text: 'Brother, the men on foot are going up on the Horns. They have not been told to. They say that they are dying of thirst, and cannot fight.', to: 'guy', places: ['The Horns of Hattin'] },
        { speaker: 'guy', text: 'Send to them, in my name, and ask them to come down.', to: 'aimery' },
        { speaker: 'aimery', text: 'I did, and the bishops have too. They have sent back to say that it is very hot.', to: 'guy' },
      ],
    },
    {
      id: 'they_drink',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.units.some((u) => u.side === 'crusader' && !u.dry),
      lines: [
        { speaker: 'narrator', text: 'The first of them have reached water. They lie down in it with their helmets on, and nobody can be got to stand up before he has finished.', places: ['The springs of Hattin'] },
      ],
    },
    {
      id: 'afdal_shouts',
      trigger: 'afterAction',
      when: (s) => s.active === 'ayyubid' && left(s, 'crusader') < 0.5 && !!at(s, 's_afdal') && !!at(s, 's_guard') && !!at(s, 'c_king'),
      lines: [
        { speaker: 'al-afdal', text: 'We have beaten them, Father! We have beaten them!', to: 'saladin', units: ['s_afdal'] },
        { speaker: 'saladin', text: 'Be quiet. We have not beaten them until that tent falls.', to: 'al-afdal', units: ['c_king'] },
      ],
    },
    {
      id: 'ayyubid_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'ayyubid') < 0.6 && !!at(s, 's_guard'),
      lines: [
        { speaker: 'imad', text: 'My lord, you have gone quite white, and you are pulling at your beard.', to: 'saladin', units: ['s_guard'] },
        { speaker: 'saladin', text: 'They are still coming on, Imad, after a night like that. Write down that they are brave. And then have somebody stop them.', to: 'imad' },
      ],
    },
    {
      id: 'ravine',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn >= 6 && left(s, 'crusader') < 0.6 && !!at(s, 'c_sidon') && !!at(s, 'c_balian'),
      lines: [
        { speaker: 'reginald', text: 'Balian, if we ride out at the side there, we may come through. Is that a retreat, or an attack in another direction?', to: 'balian', units: ['c_sidon', 'c_balian'] },
        { speaker: 'balian', text: 'Somebody will have to hold Jerusalem next week, Reginald. We can decide what it was then.', to: 'reginald' },
      ],
    },
  ],

  outro: {
    crusader: [
      { speaker: 'old-sergeant', text: 'Drink slowly, lad. Slowly, I said. That is a horse you are drinking next to.', to: 'arbalester' },
      { speaker: 'guy', text: 'Raymond, you may tell your wife that we are coming.', to: 'raymond', places: ['Tiberias'] },
      { speaker: 'narrator', text: 'In the real battle nobody got to the water but Count Raymond. He rode at Taqi al-Din, who opened his line, let him through and closed it again. Everyone else was driven up onto the Horns. The king charged down from there three times, and once came near to Saladin himself. Then his tent fell.', places: ['The Horns of Hattin'] },
      { speaker: 'narrator', text: 'The relic of the Cross was taken, and the bishop who carried it was killed. There was hardly anybody left in the kingdom to hold its towns. Acre fell five days later. Jerusalem fell in October, after eighty-eight years.' },
    ],
    ayyubid: [
      { speaker: 'saladin', text: 'Bring the king into the shade, and give him something to drink. A king does not kill a king.', to: 'imad' },
      { speaker: 'narrator', text: 'So it was in the real battle. King Guy was brought to Saladin half dead of thirst, and was handed a cup of water cooled with snow. He drank, and passed it on to Raynald. Saladin said that he had not given Raynald that cup, and killed him with his own sword. The king was sent to Damascus, and let go a year later.', places: ['The Horns of Hattin'] },
      { speaker: 'narrator', text: 'Two days later Saladin had the captured Templars and Hospitallers beheaded, about 200 of them. The men on foot were sold: there were so many that the price of a slave in Damascus fell to almost nothing. The relic of the Cross was never seen by its owners again. Jerusalem was his in October.' },
    ],
  },
};
