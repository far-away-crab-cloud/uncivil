// The great battle of Acre, October 4, 1189
//
// One tile is about 250 meters. North is up: Acre is at the bottom left on its point of land, and the sea is beyond it. The Crusaders' camp is on
// Mount Turon, east of the city, and Saladin's tents are on the hill of al-Ayadiya at the right. The river Belus runs along the bottom. The two camps
// are nearer to each other than they should be. A unit of knights is 100 to 300, one of the others 1,000 to 3,000.
//
// Sources: Baha ad-Din, who sat on his horse and watched it (The Life of Saladin, chapter 60, Palestine Pilgrims' Text Society, 1897); the Itinerary
// of the Pilgrims and Acts of King Richard, book 1, chapters 29 and 30; and the English Wikipedia's article on the siege.
//
// Where they disagree, or say nothing:
// - Numbers. Nobody counted. Baha ad-Din says 2,000 horsemen and 30,000 men on foot had come to the siege by then, and modern estimates are lower.
//   Saladin had about as many, and perhaps 3,000 to 5,000 more in the city.
// - Losses. The Itinerary has 1,500 of the Crusaders dead, Baha ad-Din between 4,000 and 7,000. He names 150 dead on Saladin's side, "unknown youths",
//   and a few well-known men.
// - Who was where. Saladin's line is Baha ad-Din's, from Taqi al-Din by the sea to the old mamluks of Shirkuh by the river. Of the Crusaders he only
//   knows the king in the middle, with the Gospels carried in front of him. The rest is this game's guess.
// - The sortie. The Itinerary says that the garrison came out on the side that was not besieged, went around, and took the Templars in the back.
//
// Real, in this game's words: that Taqi al-Din went back to draw the Crusaders on, that his uncle took it for a defeat and sent him men from the
// middle, and that the middle then broke; that some of those who ran did not stop before Damascus; that three men were killed at Saladin's tent, a water
// carrier among them; that he waited until the Crusaders turned around; that the Germans ran after a loose horse, and others thought that they were
// running away; that Andrew of Brienne was killed, and that his brother rode past him; that a knight gave James of Avesnes his own horse; and that Guy
// got Conrad out, who wanted his crown. The rest of the dialog is made up.
//
// Map legend:  .=plain  ==road  f=olive trees  h=hill  ~=the river  F=ford  w=the sea  M=the walls of Acre  t=houses  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const wait = (untilTurn: number, radius = 1): Extract<AIOrder, { kind: 'hold' }> => ({ kind: 'hold', radius, untilTurn });
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });
/** The turn on which the garrison comes out. */
const SORTIE = 4;
const GARRISON = ['s_qaraqush', 's_haija', 's_garrison'];

export const ACRE: Scenario = {
  id: 'acre-1189',
  title: 'Acre',
  date: 'October 4, 1189',
  blurb:
    'King Guy is besieging Acre. Saladin is besieging King Guy. The people of Acre are watching both from the wall. ' +
    'After five weeks of this the Crusaders come down from their hill to settle it.',
  sides: { ayyubid: { home: 'In Damascus' } },
  terrainNames: { woods: 'Olive trees', hill: 'Hill', river: 'River Belus', ford: 'Ford', water: 'The sea', wall: 'Wall of Acre', town: 'Houses of Acre', objective: 'Objective' },
  width: 22,
  height: 15,
  map: [
    'ww......h.......h.....',
    'ww......hh.......h....',
    'ww...ff...........hh..',
    'w.....f............h..',
    'w......=========......',
    'w..======......====...',
    'wMM=MMM.=........h=hh.',
    'wMt=.tM.hh.......hh*hh',
    'wM.=t.M.=*==...==hhhhh',
    'wMt=..M.hh.=====..hh..',
    'wM..t.M...............',
    'wMMMMMM...........f...',
    'wwwwwwwww........ff...',
    'wwwwwwwwwww~~~F~~~~~~~',
    'wwwwwwwwwwww..........',
  ],
  labels: [
    { text: 'Acre', x: 3.5, y: 10, area: [[2, 7, 5, 10, 't=.']] },
    { text: 'Mount Turon', aka: ['the camp on Mount Turon', 'the Crusader camp'], x: 9, y: 8, area: [[8, 7, 9, 9, 'h*=']] },
    { text: "Saladin's Tent", aka: ['the tent', 'the hill of al-Ayadiya'], x: 19, y: 7, area: [[17, 6, 21, 9, 'h*']] },
    { text: 'The Belus', aka: ['the river'], x: 16, y: 13, area: [[11, 13, 21, 13, '~F']] },
  ],
  scenery: [{ kind: 'tents', x: 20, y: 5 }, { kind: 'tents', x: 7, y: 7 }],
  firstSide: 'crusader',
  quality: { c_templars: 1, c_hospital: 1, s_guard: 1, s_asadiya: 1, s_diyarbakr: -1, s_servants: -1, c_pilgrims: -1 },
  chief: { crusader: 'guy', ayyubid: 'saladin' },
  // the attack came at the fourth hour after sunrise, and it was over by the afternoon prayer
  clock: { from: 9.5, each: 0.5 },
  climate: { city: 'Acre', month: 9, high: 82, low: 65, wetDays: 1, snowDays: 0, sun: 0.85 },
  turnLimit: 12,
  turnLimitWinner: 'ayyubid',
  nightfall: 'It is time for the afternoon prayer, and Saladin is still in front of Acre. The Crusaders go back up their hill, and begin to dig a very deep ditch around it.',
  routThreshold: { crusader: 0.2, ayyubid: 0.2 },
  objectives: [
    { id: 'tent', name: "Saladin's Tent", x: 19, y: 7, owner: 'ayyubid', capturedBy: 'crusader' },
    { id: 'turon', name: 'Mount Turon', x: 9, y: 8, owner: 'crusader', capturedBy: 'ayyubid' },
  ],

  units: [
    // ---- the left, by the sea ----
    { id: 'c_templars', side: 'crusader', type: 'brother', name: 'Knights Templar', leader: 'Gerard de Ridefort', x: 11, y: 2 },
    { id: 'c_landgrave', side: 'crusader', type: 'knight', name: 'Knights of Thuringia', leader: 'Landgrave Louis', x: 11, y: 3 },
    { id: 'c_germans', side: 'crusader', type: 'spearman', name: 'Germans on Foot', leader: 'A sergeant of Thuringia', x: 12, y: 3 },
    { id: 'c_pisans', side: 'crusader', type: 'crossbow', name: 'Pisans and Genoese', leader: 'A captain from Genoa', x: 12, y: 2 },
    // ---- the middle ----
    { id: 'c_king', side: 'crusader', type: 'knight', name: "The King's Knights", leader: 'King Guy', x: 11, y: 6 },
    { id: 'c_gospels', side: 'crusader', type: 'standard', name: 'The Gospels under Their Canopy', leader: 'Four strong men', x: 11, y: 7 },
    { id: 'c_conrad', side: 'crusader', type: 'knight', name: 'Knights of Tyre', leader: 'Conrad of Montferrat', x: 11, y: 5 },
    { id: 'c_andrew', side: 'crusader', type: 'knight', name: 'Knights of Champagne', leader: 'Andrew of Brienne', x: 11, y: 8 },
    { id: 'c_foot1', side: 'crusader', type: 'spearman', name: 'French on Foot', leader: 'A sergeant from Champagne', x: 12, y: 7 },
    { id: 'c_foot2', side: 'crusader', type: 'spearman', name: 'Men of the Kingdom', leader: 'A sergeant of Tyre', x: 12, y: 6 },
    { id: 'c_bows1', side: 'crusader', type: 'crossbow', name: 'Crossbowmen of the Middle', leader: 'A master of crossbowmen', x: 12, y: 5 },
    // ---- the right, by the river ----
    { id: 'c_hospital', side: 'crusader', type: 'brother', people: 'hospital', name: 'Knights Hospitaller', leader: 'A commander of the Hospital', x: 11, y: 10 },
    { id: 'c_avesnes', side: 'crusader', type: 'knight', name: 'Knights of Flanders', leader: 'James of Avesnes', x: 11, y: 11 },
    { id: 'c_danes', side: 'crusader', type: 'spearman', name: 'Danes and Frisians', leader: 'A Danish ship\'s captain', x: 12, y: 10 },
    { id: 'c_bows2', side: 'crusader', type: 'bowman', name: 'Archers of the Bishop', leader: 'The Bishop of Beauvais', x: 12, y: 9 },
    // ---- the camp ----
    { id: 'c_geoffrey', side: 'crusader', type: 'footknight', name: 'Guard of the Camp', leader: 'Geoffrey of Lusignan', x: 9, y: 8, order: stay(1) },
    { id: 'c_pilgrims', side: 'crusader', type: 'spearman', name: 'Pilgrims in the Ditch', leader: 'A pilgrim from London', x: 7, y: 9, order: stay(1) },

    // ---- the right wing, from the sea inward ----
    { id: 's_taqi', side: 'ayyubid', type: 'mamluk', name: "Taqi al-Din's Horsemen", leader: 'Taqi al-Din', x: 15, y: 1, order: wait(2, 2) },
    { id: 's_qaimaz', side: 'ayyubid', type: 'mamluk', name: "Qaimaz's Horsemen", leader: 'Qaimaz an-Najmi', x: 16, y: 2, order: wait(2, 2) },
    { id: 's_turk1', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, First', leader: 'A chief of the Turkomans', x: 15, y: 2 },
    { id: 's_nablus', side: 'ayyubid', type: 'mamluk', name: 'Horsemen of Nablus', leader: 'Husam al-Din', x: 16, y: 3, order: wait(3, 1) },
    { id: 's_diyarbakr', side: 'ayyubid', type: 'raider', name: 'Horsemen of Diyar Bakr', leader: 'Qutb al-Din', x: 16, y: 4, order: wait(3, 1) },
    // ---- the middle ----
    { id: 's_mosul', side: 'ayyubid', type: 'mamluk', name: 'Horsemen of Mosul', leader: 'Zahir al-Din', x: 16, y: 5, order: wait(3, 1) },
    { id: 's_afdal', side: 'ayyubid', type: 'mamluk', name: "Al-Afdal's Horsemen", leader: 'Al-Afdal', x: 16, y: 6, order: wait(3, 1) },
    { id: 's_isa', side: 'ayyubid', type: 'raider', name: "Isa's Kurds", leader: 'Isa al-Hakkari', x: 16, y: 7, order: wait(3, 1) },
    { id: 's_guard', side: 'ayyubid', type: 'mamluk', people: 'sultan', name: "The Sultan's Guard", leader: 'Saladin', x: 17, y: 6, order: stay(2) },
    { id: 's_drums', side: 'ayyubid', type: 'standard', name: "Saladin's Banners and Drums", leader: 'The master of the drums', x: 18, y: 7, order: stay(1) },
    { id: 's_bow1', side: 'ayyubid', type: 'bowman', name: 'Archers of the Center', leader: 'A captain of archers', x: 17, y: 7, order: stay(1) },
    { id: 's_servants', side: 'ayyubid', type: 'spearman', name: 'Servants of the Tents', leader: 'The head of the kitchens', x: 19, y: 7, order: stay(0) },
    // ---- the left wing, down to the river ----
    { id: 's_mashtub', side: 'ayyubid', type: 'mamluk', name: 'Horsemen of al-Mashtub', leader: 'Al-Mashtub', x: 16, y: 8, order: wait(3, 1) },
    { id: 's_sinjar', side: 'ayyubid', type: 'spearman', name: 'Men of Sinjar', leader: 'An emir of Sinjar', x: 16, y: 9, order: wait(3, 1) },
    { id: 's_gokbori', side: 'ayyubid', type: 'mamluk', name: "Gokbori's Horsemen", leader: 'Gokbori', x: 16, y: 10, order: wait(3, 1) },
    { id: 's_turk2', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, Second', leader: 'A chief of the Turkomans', x: 15, y: 10 },
    { id: 's_asadiya', side: 'ayyubid', type: 'mamluk', name: "Shirkuh's Old Mamluks", leader: 'An emir of the Asadiya', x: 16, y: 11, order: wait(3, 1) },
    // ---- the garrison of Acre ----
    { id: 's_wall1', side: 'ayyubid', type: 'wallguard', name: 'Guards of the East Wall', leader: 'An emir of the garrison', x: 6, y: 8, order: { kind: 'defend', x: 6, y: 8, radius: 1 } },
    { id: 's_qaraqush', side: 'ayyubid', type: 'spearman', name: "Qaraqush's Men", leader: 'Qaraqush', x: 3, y: 7, order: { ...wait(SORTIE, 0), fixed: true } },
    { id: 's_haija', side: 'ayyubid', type: 'mamluk', name: "Abu al-Haija's Horsemen", leader: 'Abu al-Haija', x: 3, y: 6, order: { ...wait(SORTIE, 0), fixed: true } },
    { id: 's_garrison', side: 'ayyubid', type: 'bowman', name: 'Archers of the Garrison', leader: 'A captain of archers', x: 3, y: 8, order: { ...wait(SORTIE, 0), fixed: true } },
  ],
  reinforcements: [],

  characters: [
    { id: 'guy', name: 'King Guy', title: 'King of Jerusalem, which he has lost', side: 'crusader', units: ['c_king', 'c_foot2', 'c_gospels'], inPerson: true, king: true, bonus: { kind: 'defend', name: 'Nothing left to lose' } },
    { id: 'conrad', name: 'Conrad of Montferrat', title: 'Lord of Tyre, who would make a better king. Ask him', side: 'crusader', units: ['c_conrad'], bonus: { kind: 'attack', name: 'Saved Tyre' } },
    { id: 'geoffrey', name: 'Geoffrey of Lusignan', title: "The king's eldest brother, with the camp", side: 'crusader', units: ['c_geoffrey', 'c_pilgrims'], bonus: { kind: 'defend', name: 'Holds the camp' } },
    { id: 'gerard', name: 'Gerard de Ridefort', title: 'Master of the Temple. Saladin let him go, too', side: 'crusader', units: ['c_templars'], bonus: { kind: 'attack', name: 'Still not counting' } },
    { id: 'louis', name: 'Landgrave Louis', title: 'Landgrave of Thuringia', side: 'crusader', units: ['c_landgrave', 'c_germans'] },
    { id: 'andrew', name: 'Andrew of Brienne', title: 'Said to be the best knight in France', side: 'crusader', units: ['c_andrew', 'c_foot1'] },
    { id: 'avesnes', name: 'James of Avesnes', title: 'From Flanders, and first in line', side: 'crusader', units: ['c_avesnes', 'c_danes'] },
    { id: 'beauvais', name: 'Bishop of Beauvais', title: 'More at home in a camp than in a cloister', side: 'crusader', units: ['c_bows2'] },

    { id: 'saladin', name: 'Saladin', title: 'Sultan of Egypt and Syria', side: 'ayyubid', units: ['s_guard', 's_drums', 's_bow1'], inPerson: true, king: true, bonus: { kind: 'attack', name: 'Waits until they turn' } },
    { id: 'taqi-al-din', name: 'Taqi al-Din', title: "Saladin's nephew, by the sea", side: 'ayyubid', units: ['s_taqi', 's_qaimaz'], bonus: { kind: 'march', name: 'Only pretending' } },
    { id: 'al-afdal', name: 'Al-Afdal', title: "Saladin's eldest son", side: 'ayyubid', units: ['s_afdal', 's_mosul'] },
    { id: 'isa', name: 'Isa al-Hakkari', title: 'A judge, in a mail shirt', side: 'ayyubid', units: ['s_isa'] },
    { id: 'mashtub', name: 'Al-Mashtub', title: 'First among the Kurds. The name means Scarface', side: 'ayyubid', units: ['s_mashtub', 's_sinjar'] },
    { id: 'gokbori', name: 'Gokbori', title: 'Lord of Harran, by the river', side: 'ayyubid', units: ['s_gokbori', 's_asadiya'], bonus: { kind: 'attack', name: 'The Blue Wolf' } },
    { id: 'qaraqush', name: 'Qaraqush', title: 'He built the walls of Cairo, and has mended those of Acre', side: 'ayyubid', units: ['s_qaraqush', 's_wall1', 's_garrison'], bonus: { kind: 'defend', name: 'His own wall' } },
    { id: 'abu-al-haija', name: 'Abu al-Haija', title: 'Commander in Acre, and a very large man', side: 'ayyubid', units: ['s_haija'] },
    { id: 'baha-al-din', name: 'Baha al-Din', title: 'Judge of the army, who is writing all this down', side: 'ayyubid', at: 's_drums' },
    { id: 'narrator', name: '1189', title: '', side: 'neutral' },
  ],

  briefing: {
    crusader: [
      'You are King Guy. Saladin let you go, on your word never to fight him again. A priest has told you that such a word does not count. So you have marched to Acre with everybody you could find, and have been besieging it since August. Every ship brings more people from Europe.',
      'Acre is at the bottom left. Your camp is on Mount Turon, beside it. Saladin came to help the city, and has put his army around you, on the right. His own tent is on the hill behind it.',
      'His line is widest in the middle, and thinnest there too. The horsemen of Diyar Bakr, just north of his center, are new to this, and break easily. Send your crossbowmen and men on foot up first, and your knights through the gap.',
      `The garrison of Acre has a gate at the top of the city. On turn ${SORTIE} it comes out, and goes for your camp or for your backs. Only your brother Geoffrey is there to stop it, with a few pilgrims.`,
      "VICTORY: Take Saladin's Tent with men on foot (it takes two or more turns), or reduce the Ayyubid army below 20% of its strength.",
      'DEFEAT: If the Ayyubids take Mount Turon, if your army falls below 20% of its strength, or if Saladin still holds his tent at the end of turn 12, then you will lose.',
    ],
    ayyubid: [
      'You are Saladin. After Hattin you let King Guy go. He had given his word that he would leave the country. Now he is besieging Acre with half of Europe, and you are besieging him.',
      'Acre is at the bottom left, with your garrison in it. The Crusader camp is beside it, on Mount Turon. Your army stands in a long line from the sea at the top to the river at the bottom, with your own tent on the hill behind it.',
      'This morning they are coming down in full array. Their knights hit hard once. Let them come on, give way where you must, and strike when they are scattered and going home.',
      'Your garrison has a gate at the top of the city, and it is yours to send out whenever you like. There are only a few men between it and the camp.',
      'The horsemen of Diyar Bakr, north of your center, are green. Do not leave them alone in front of knights.',
      'VICTORY: Take Mount Turon with men on foot (it takes two or more turns), or reduce the Crusader army below 20% of its strength. You also win if you still hold your tent at the end of turn 12.',
      'DEFEAT: If the Crusaders take your tent, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Outside Acre, October 4, 1189. The Crusaders are around the city, and Saladin is around the Crusaders. In the quiet weeks the two camps have got used to each other. They talk, sing and dance together between fights, and once had their boys wrestle for a prize.', places: ['Acre', 'Mount Turon'] },
        { speaker: 'guy', text: 'Today we go down there and finish it. My lord of Montferrat, will you ride beside me?', to: 'conrad' },
        { speaker: 'conrad', text: 'Beside you, certainly. We can talk about behind you when it is clear who is king.', to: 'guy' },
        { speaker: 'geoffrey', text: 'And I stay with the baggage. I am the eldest, you know. I have often wondered how that happened.', to: 'guy', units: ['c_geoffrey'] },
      ],
    },
    {
      id: 'line',
      trigger: 'turnStart',
      when: (s) => s.active === 'ayyubid' && s.turn === 1 && !!at(s, 's_drums') && !!at(s, 's_guard'),
      lines: [
        { speaker: 'baha-al-din', text: 'Their foot are keeping step with their horses, my lord. For a while they were even in front. I have never seen that before.', to: 'saladin' },
        { speaker: 'saladin', text: 'Write it down, and stay on the hill, judge. You are the only one who knows where we were standing.', to: 'baha-al-din' },
      ],
    },
    {
      id: 'taqi_goes_back',
      trigger: 'turnStart',
      when: (s) => s.active === 'ayyubid' && s.turn === 3 && !!at(s, 's_taqi') && !!at(s, 's_guard'),
      lines: [
        { speaker: 'taqi-al-din', text: 'Tell my uncle that I am not running away! I am drawing them on. It is meant to look like this!', to: 'saladin', units: ['s_taqi'] },
        { speaker: 'saladin', text: 'Then he does it very well. I had already sent him half of the center.', to: 'baha-al-din' },
      ],
    },
    {
      id: 'sortie',
      trigger: 'turnStart',
      when: (s) => s.active === 'ayyubid' && s.turn === SORTIE && GARRISON.filter((id) => at(s, id)).length >= 2,
      lines: [
        { speaker: 'qaraqush', text: 'They have all gone to see my master, and left the back door to me. Open the gate.', to: 'abu-al-haija', units: GARRISON },
        { speaker: 'abu-al-haija', text: 'Somebody help me onto my horse. Somebody else help the horse.', to: 'qaraqush' },
      ],
    },
    {
      id: 'sortie_seen',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn === SORTIE + 1 && GARRISON.some((id) => at(s, id)) && !!at(s, 'c_geoffrey'),
      lines: [
        { speaker: 'geoffrey', text: 'Guy! The city has come out! I have two hundred knights and a man from London who came to see the tombs!', to: 'guy', units: ['c_geoffrey', 'c_pilgrims'], places: ['Mount Turon'] },
      ],
    },
    {
      id: 'loose_horse',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn === 6 && !!at(s, 'c_landgrave') && !!at(s, 'c_templars'),
      lines: [
        { speaker: 'louis', text: 'Halt! Why is everybody running?', to: '' , units: ['c_germans'] },
        { speaker: 'gerard', text: 'There was a loose horse, Landgrave. Your men went after it. My men thought that yours were running away.', to: 'louis' },
        { speaker: 'louis', text: 'It was a very good horse.', to: 'gerard' },
      ],
    },
    {
      id: 'at_the_tent',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'crusader' && u.x >= 17 && u.y >= 5 && u.y <= 9) && !!at(s, 's_guard') && !!at(s, 's_isa'),
      lines: [
        { speaker: 'isa', text: 'My lord, they are at your tent. There are six of us here, and one is the cook.', to: 'saladin', places: ["Saladin's Tent"] },
        { speaker: 'saladin', text: 'Then we wait. Sooner or later they will want to go home, and they will have to turn around to do it.', to: 'isa' },
      ],
    },
    {
      id: 'runaways',
      trigger: 'afterAction',
      when: (s) => left(s, 'ayyubid') < 0.6 && !!at(s, 's_mashtub') && !!at(s, 's_gokbori'),
      lines: [
        { speaker: 'mashtub', text: 'Where are the men of Diyar Bakr?', to: 'gokbori' },
        { speaker: 'gokbori', text: 'Somebody saw them at the bridge by Tiberias. They were asking the way to Damascus.', to: 'mashtub' },
      ],
    },
    {
      id: 'crusader_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'crusader') < 0.55 && !!at(s, 'c_king') && !!at(s, 'c_conrad'),
      lines: [
        { speaker: 'guy', text: 'Conrad! Take my hand! Get up behind me!', to: 'conrad', units: ['c_king', 'c_conrad'] },
        { speaker: 'conrad', text: 'You are saving my life? You know that I will still want your crown tomorrow.', to: 'guy' },
        { speaker: 'guy', text: 'Everybody does. Get on.', to: 'conrad' },
      ],
    },
  ],

  outro: {
    crusader: [
      { speaker: 'guy', text: 'I have Saladin\'s tent! Look at it! It has rooms!', to: 'geoffrey', places: ["Saladin's Tent"] },
      { speaker: 'narrator', text: "In the real battle they got that far as well. A few of them climbed up to Saladin's tent, killed three men there, found nothing else and turned around to go home. Then he came down after them, with everybody he had been able to collect, and they ran all the way back to their camp." },
      { speaker: 'narrator', text: 'Gerard de Ridefort was killed, and so was Andrew of Brienne. The siege went on for almost two years more, and more people died of hunger and fever than in all its battles. Acre surrendered on July 12, 1191, after King Philip of France and King Richard of England had come.', places: ['Acre'] },
      { speaker: 'narrator', text: "On August 20 Richard thought that Saladin was too slow in paying for the prisoners. He had about 2,700 of them, the garrison of Acre, led out in ropes in front of Saladin's army and killed." },
    ],
    ayyubid: [
      { speaker: 'saladin', text: 'Call them back. Nobody is to follow them into the ditch. And somebody ride to Damascus, and tell the men of Diyar Bakr that we have won.', to: 'al-afdal' },
      { speaker: 'narrator', text: "So it was in the real battle. Saladin's center broke, and the Crusaders reached his tent. He waited until they turned around, and hit them on the way home. He had the dead thrown into the river, and it carried them down to the Crusader camp, which got its water there.", places: ['The Belus'] },
      { speaker: 'narrator', text: 'But the camp was still there, and so was the siege. It lasted almost two years more. Acre surrendered on July 12, 1191, after King Philip of France and King Richard of England had come.', places: ['Acre', 'Mount Turon'] },
      { speaker: 'narrator', text: "On August 20 Richard thought that Saladin was too slow in paying for the prisoners. He had about 2,700 of them, the garrison of Acre, led out in ropes in front of Saladin's army and killed." },
    ],
  },
};
