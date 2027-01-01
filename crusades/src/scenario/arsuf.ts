// Battle of Arsuf, September 7, 1191
//
// One tile is about 600 meters. North is up: the Crusaders march down the coast from the Rochetaillée, the stream at the top, to Arsuf, at the
// bottom. Their column was some two miles long, and is drawn out here over the whole march. One unit is about 1,000 men on foot, 100 to 200 knights
// or 1,000 riders of Saladin's.
//
// Sources: Baha ad-Din, who rode with Saladin that day (The Life of Saladin, Palestine Pilgrims' Text Society, 1897); the Itinerary of King Richard
// and Ambroise, who marched with the Crusaders (in T. A. Archer, The Crusade of Richard I, 1888, and J. A. Giles, Chronicles of the Crusades); and
// Richard's letter of October 1, 1191 (Archer).
//
// Where they disagree, or say nothing:
// - Numbers. The Itinerary has 100,000 Crusaders and 300,000 Turks, which nobody believes. Modern writers have about 11,000 to 25,000 Crusaders,
//   1,200 of them knights, and some 25,000 to 35,000 under Saladin. Each side has 26 units here.
// - Who marched where. The order is the Itinerary's: Templars in front, then Bretons and Angevins, King Guy with the Poitevins, Normans and English
//   with the standard, and the Hospitallers last. It names the French lords but not their place: they are between the standard and the Hospitallers here.
// - Who had Saladin's wings: Baha ad-Din names those who stood firm, and not where. Taqi al-Din in the north and al-Adil in the south are this game's guess.
// - Whether Richard had meant to charge later. The Itinerary says that six trumpets were to give the signal, and that two knights spoiled it. Baha
//   ad-Din saw nothing go wrong with it.
// - Saladin's losses: 32 emirs and 7,000 others in the Itinerary. Baha ad-Din gives no number, and says that the losses were great on both sides.
// The Bedouin on horses, the foot in Saladin's second line and the crossbowmen among them are this game's estimate.
//
// Real, from the chroniclers, in this game's words: what Garnier de Nablus asks and what Richard answers; the 17 men beside the standard;
// that an apple could not have been thrown down between the ranks; the ten arrows. All other dialog is made up.
//
// Map legend:  .=plain  ==road  f=woods  h=hillock  ~=Rochetaillée  F=ford  S=marsh  r=orchard  t=town  w=sea  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const holds = (s: GameState, id: string, side: Side) => s.objectives.some((o) => o.id === id && o.owner === side);
const wait = (untilTurn: number, radius = 1): Extract<AIOrder, { kind: 'hold' }> => ({ kind: 'hold', radius, untilTurn });
/** The crusaders were to hold until six trumpets sounded, and no commander here sends them off before their turn. */
const march = (untilTurn: number): AIOrder => ({ ...wait(untilTurn), fixed: true });
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });

export const ARSUF: Scenario = {
  id: 'arsuf-1191',
  title: 'Arsuf',
  date: 'September 7, 1191',
  blurb:
    'King Richard the Lionheart is marching down the coast from Acre to Jaffa, with the sea on his right and the army of Saladin on his left. ' +
    'For two weeks Saladin has tried to make the column come apart. Today, five miles short of the town of Arsuf, he tries with everything he has.',
  terrainNames: { river: 'Stream', water: 'The sea', swamp: 'Marsh', hill: 'Hillock', corn: 'Orchards', objective: 'Objective' },
  coast: true,
  // September, after five months without rain. The Crusaders were afraid that somebody would set fire to the wood
  dryWoods: true,
  cliffs: [{ kind: 'clay', area: [2, 1, 3, 11] }],
  width: 22,
  height: 15,
  map: [
    'ww~F~~~~SSS......ff...',
    'ww=..............fff..',
    'ww=.......h.....ffff..',
    'ww=..............ffff.',
    'ww=.......h.....fffff.',
    'ww*=............ffff..',
    'ww.=.........h.fffff..',
    'ww.=....h.....*hffff..',
    'ww.=..........h.fffff.',
    'ww.=.....h......fffff.',
    'ww=...............ffff',
    'ww=r.......h.....fff..',
    'www=rr............ff..',
    'www*trr...h........f..',
    'www=rr................',
  ],
  labels: [
    { text: 'Rochetaillée', aka: ['the stream'], x: 6, y: 0, area: [[2, 0, 7, 0, '~F']] },
    { text: 'The baggage', x: 2, y: 5, area: [[2, 5, 2, 5]] },
    { text: 'The sea', x: 0.5, y: 8, area: [[0, 0, 2, 14, 'w']] },
    { text: 'Wood of Arsuf', aka: ['the wood', 'the woods'], x: 18, y: 5, area: [[15, 0, 21, 13, 'f']] },
    { text: "Saladin's hillock", x: 14, y: 7, area: [[13, 6, 15, 8, 'h*']] },
    { text: 'Arsuf', x: 3, y: 13, area: [[3, 13, 4, 13]] },
    { text: 'The orchards', aka: ['orchards'], x: 5, y: 12, area: [[3, 11, 6, 14, 'r']] },
  ],
  firstSide: 'ayyubid',
  // how good these are for their kind, from -3 to 3 (src/engine/veterans.ts)
  quality: {},
  chief: { crusader: 'richard', ayyubid: 'saladin' },
  // 40 minutes a turn, from the third hour of the day, about nine, to five in the afternoon
  clock: { from: 9, each: 2 / 3 },
  turnLimit: 12,
  turnLimitWinner: 'ayyubid',
  nightfall: "It is five in the afternoon. The Crusaders have not driven Saladin's army away, and it will be there again tomorrow.",
  skies: { 1: 'clear', 2: 'clear', 3: 'clear', 4: 'clear', 5: 'clear' },
  needsAll: ['crusader'],
  routThreshold: { crusader: 0.2, ayyubid: 0.2 },
  objectives: [
    { id: 'arsuf', name: 'Arsuf', x: 3, y: 13, owner: 'ayyubid', capturedBy: 'crusader' },
    { id: 'hillock', name: "Saladin's hillock", x: 14, y: 7, owner: 'ayyubid', capturedBy: 'crusader', worth: 6 },
    { id: 'baggage', name: 'The baggage', x: 2, y: 5, owner: 'crusader', capturedBy: 'ayyubid' },
  ],

  units: [
    // ---- the van: the Templars, and the turcopoles ----
    { id: 'c_templars', side: 'crusader', type: 'brother', name: 'Knights Templar', leader: 'Robert de Sablé', x: 3, y: 10, order: march(4) },
    { id: 'c_templefoot', side: 'crusader', type: 'spearman', name: 'Sergeants of the Temple', leader: 'A commander of the Temple', x: 4, y: 9, order: march(5) },
    { id: 'c_vancross', side: 'crusader', type: 'crossbow', name: 'Crossbowmen of the Van', leader: 'A master of crossbowmen', x: 5, y: 10, order: stay() },
    { id: 'c_turcopoles', side: 'crusader', type: 'mountedbow', name: 'Turcopoles', leader: 'The Turcopolier of the Temple', x: 4, y: 11, order: stay(3) },
    // ---- the second body: Bretons and Angevins ----
    { id: 'c_bretons', side: 'crusader', type: 'knight', name: 'Knights of Brittany and Anjou', leader: 'A lord of Anjou', x: 3, y: 9, order: march(4) },
    { id: 'c_angevinfoot', side: 'crusader', type: 'spearman', name: 'Spearmen of Anjou', leader: 'A lord of Anjou', x: 5, y: 9, order: march(5) },
    // ---- the third: King Guy with the Poitevins ----
    { id: 'c_poitevins', side: 'crusader', type: 'knight', name: 'Knights of Poitou', leader: 'King Guy', x: 3, y: 8, order: march(4) },
    { id: 'c_poitoucross', side: 'crusader', type: 'crossbow', name: 'Crossbowmen of Poitou', leader: 'A master of crossbowmen', x: 5, y: 8, order: stay() },
    { id: 'c_poitoufoot', side: 'crusader', type: 'spearman', name: 'Spearmen of Poitou', leader: 'King Guy', x: 5, y: 7, order: march(5) },
    // ---- the fourth: Normans and English round the standard, and Richard, who rode up and down the column ----
    { id: 'c_standard', side: 'crusader', type: 'standard', name: 'The Royal Standard', leader: 'The Norman guard of the standard', x: 3, y: 6, order: stay() },
    { id: 'c_normans', side: 'crusader', type: 'knight', name: 'Knights of Normandy and England', leader: 'Robert of Leicester', x: 4, y: 6, order: march(5) },
    { id: 'c_englishfoot', side: 'crusader', type: 'spearman', name: 'Spearmen of England', leader: 'Robert of Leicester', x: 5, y: 6, order: march(5) },
    { id: 'c_englishbow', side: 'crusader', type: 'bowman', name: 'Bowmen of England', leader: 'A master of bowmen', x: 4, y: 7, order: stay() },
    { id: 'c_richard', side: 'crusader', type: 'knight', people: 'king', name: "Richard's Household Knights", leader: 'King Richard', x: 4, y: 8, order: march(4) },
    // ---- the French lords, and the foot of Henry of Champagne on the landward side ----
    { id: 'c_desbarres', side: 'crusader', type: 'knight', name: 'Knights of France', leader: 'William des Barres', x: 3, y: 4, order: march(4) },
    { id: 'c_burgundy', side: 'crusader', type: 'knight', name: 'Knights of Burgundy', leader: 'Hugh of Burgundy', x: 4, y: 5, order: march(4) },
    { id: 'c_champagnefoot', side: 'crusader', type: 'spearman', name: 'Spearmen of Champagne', leader: 'Henry of Champagne', x: 5, y: 5, order: march(5) },
    { id: 'c_champagnecross', side: 'crusader', type: 'crossbow', name: 'Crossbowmen of Champagne', leader: 'Henry of Champagne', x: 5, y: 4, order: stay() },
    { id: 'c_flemings', side: 'crusader', type: 'knight', name: 'Knights of Flanders', leader: 'James of Avesnes', x: 4, y: 3, order: march(4) },
    // "after losing their good steeds" they marched on with the foot, and shot at the enemy with whatever they were given
    { id: 'c_unhorsed', side: 'crusader', type: 'footknight', name: 'Knights Without Horses', leader: 'Robert of Dreux', x: 4, y: 4, order: stay() },
    // ---- the rear: the Hospitallers, with most of the day in front of them ----
    { id: 'c_hospital', side: 'crusader', type: 'brother', people: 'hospital', name: 'Knights Hospitaller', leader: 'Garnier de Nablus', x: 3, y: 2, order: march(3) },
    { id: 'c_hospital2', side: 'crusader', type: 'knight', name: 'Knights of the Rear', leader: 'Baldwin Carew', x: 3, y: 3, order: march(3) },
    { id: 'c_hospfoot', side: 'crusader', type: 'spearman', name: 'Sergeants of the Hospital', leader: 'A commander of the Hospital', x: 5, y: 3, order: march(4) },
    { id: 'c_rearcross', side: 'crusader', type: 'crossbow', name: 'Crossbowmen of the Rear', leader: 'A master of crossbowmen', x: 5, y: 2, order: stay() },
    { id: 'c_rearfoot', side: 'crusader', type: 'spearman', name: 'Spearmen of the Rear', leader: 'A sergeant of the rear', x: 4, y: 1, order: stay() },
    { id: 'c_rearbow', side: 'crusader', type: 'bowman', name: 'Bowmen of the Rear', leader: 'A master of bowmen', x: 3, y: 1, order: stay() },

    // ---- Saladin's right, in the north, against the rear of the column ----
    { id: 's_turk1', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, Right, First', leader: 'A chief of the Turkomans', x: 10, y: 1 },
    { id: 's_turk2', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, Right, Second', leader: 'A chief of the Turkomans', x: 10, y: 3 },
    { id: 's_nubian1', side: 'ayyubid', type: 'bowman', name: 'Nubian Archers, Right', leader: 'A captain of the Nubians', x: 9, y: 2 },
    { id: 's_taqi', side: 'ayyubid', type: 'mamluk', name: "Taqi al-Din's Yellow Banners", leader: 'Taqi al-Din', x: 12, y: 1, order: wait(3, 2) },
    { id: 's_hama', side: 'ayyubid', type: 'mamluk', name: 'Horsemen of Hama', leader: 'Taqi al-Din', x: 12, y: 3, order: wait(3, 2) },
    { id: 's_kurds', side: 'ayyubid', type: 'raider', name: "Musek's Kurds", leader: 'Musek', x: 12, y: 2, order: wait(2, 2) },
    { id: 's_rightfoot', side: 'ayyubid', type: 'spearman', name: 'Foot of the Right Wing', leader: 'An emir of the right wing', x: 14, y: 2, order: wait(4) },
    // ---- the center, with Saladin on the edge of the wood ----
    { id: 's_turk3', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, Center, First', leader: 'A chief of the Turkomans', x: 10, y: 5 },
    { id: 's_turk4', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, Center, Second', leader: 'A chief of the Turkomans', x: 10, y: 7 },
    { id: 's_nubian2', side: 'ayyubid', type: 'bowman', name: 'Nubian Archers, Center', leader: 'A captain of the Nubians', x: 9, y: 6 },
    { id: 's_qaimaz', side: 'ayyubid', type: 'mamluk', name: "Qaimaz's Horsemen", leader: 'Qaimaz an-Najmi', x: 12, y: 5, order: wait(3, 2) },
    { id: 's_afdal', side: 'ayyubid', type: 'mamluk', name: "Al-Afdal's Horsemen", leader: 'Al-Afdal', x: 12, y: 7, order: wait(4, 2) },
    { id: 's_centercross', side: 'ayyubid', type: 'crossbow', name: 'Crossbowmen of the Center', leader: 'An emir of the center', x: 12, y: 6, order: stay() },
    { id: 's_centerfoot', side: 'ayyubid', type: 'spearman', name: 'Foot of the Center, First', leader: 'An emir of the center', x: 13, y: 7, order: stay() },
    { id: 's_centerfoot2', side: 'ayyubid', type: 'spearman', name: 'Foot of the Center, Second', leader: 'An emir of the center', x: 13, y: 8, order: stay() },
    { id: 's_guard', side: 'ayyubid', type: 'mamluk', people: 'sultan', name: "The Sultan's Guard", leader: 'Saladin', x: 14, y: 6, order: stay(2) },
    { id: 's_drums', side: 'ayyubid', type: 'standard', name: "Saladin's Banners and Drums", leader: 'The master of the drums', x: 14, y: 7, order: stay(0) },
    { id: 's_halqa', side: 'ayyubid', type: 'mamluk', name: 'Royal Mamluks', leader: 'An emir of the Royal Mamluks', x: 14, y: 8, order: stay(3) },
    // ---- the left, in the south, against the van ----
    { id: 's_turk5', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, Left, First', leader: 'A chief of the Turkomans', x: 10, y: 9 },
    { id: 's_turk6', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, Left, Second', leader: 'A chief of the Turkomans', x: 10, y: 11 },
    { id: 's_nubian3', side: 'ayyubid', type: 'bowman', name: 'Nubian Archers, Left', leader: 'A captain of the Nubians', x: 9, y: 10 },
    { id: 's_adil', side: 'ayyubid', type: 'mamluk', name: "Al-Adil's Horsemen", leader: 'Al-Adil', x: 12, y: 9, order: wait(4, 2) },
    { id: 's_egypt', side: 'ayyubid', type: 'mamluk', name: 'Horsemen of Egypt', leader: 'Al-Adil', x: 12, y: 11, order: wait(3, 2) },
    { id: 's_mosul', side: 'ayyubid', type: 'mamluk', name: 'Horsemen of Mosul', leader: 'Ala al-Din', x: 12, y: 10, order: wait(3, 2) },
    { id: 's_bedouin', side: 'ayyubid', type: 'raider', people: 'bedouin', name: 'Bedouin Riders', leader: 'A sheikh of the Bedouin', x: 11, y: 13 },
    { id: 's_leftfoot', side: 'ayyubid', type: 'spearman', name: 'Foot of the Left Wing', leader: 'An emir of the left wing', x: 13, y: 11, order: wait(4) },
  ],

  reinforcements: [],

  characters: [
    { id: 'richard', name: 'King Richard', title: 'King of England, commander of the army', side: 'crusader', units: ['c_richard'], inPerson: true, king: true, bonus: { kind: 'attack', name: 'The Lionheart' } },
    { id: 'burgundy', name: 'Hugh of Burgundy', title: 'Duke of Burgundy, the French', side: 'crusader', units: ['c_burgundy'] },
    { id: 'guy', name: 'King Guy', title: 'King of Jerusalem, without Jerusalem', side: 'crusader', units: ['c_poitevins', 'c_poitoufoot', 'c_poitoucross'] },
    { id: 'garnier', name: 'Garnier de Nablus', title: 'Master of the Hospital', side: 'crusader', units: ['c_hospital', 'c_hospfoot', 'c_rearcross', 'c_rearfoot'], bonus: { kind: 'defend', name: 'It must be endured' } },
    { id: 'sable', name: 'Robert de Sablé', title: 'Master of the Temple', side: 'crusader', units: ['c_templars', 'c_templefoot'], bonus: { kind: 'defend', name: 'Always in the van' } },
    { id: 'champagne', name: 'Henry of Champagne', title: 'Count of Champagne, the landward side', side: 'crusader', units: ['c_champagnefoot', 'c_champagnecross'], bonus: { kind: 'defend', name: 'The wall of the column' } },
    { id: 'avesnes', name: 'James of Avesnes', title: 'The Flemings', side: 'crusader', units: ['c_flemings'], bonus: { kind: 'attack', name: 'The best knight in the army' } },
    { id: 'des-barres', name: 'William des Barres', title: 'The knights of France', side: 'crusader', units: ['c_desbarres'], bonus: { kind: 'attack', name: 'The third charge' } },
    { id: 'leicester', name: 'Robert of Leicester', title: 'Earl of Leicester, by the standard', side: 'crusader', units: ['c_normans', 'c_englishfoot'] },
    { id: 'dreux', name: 'Robert of Dreux', title: 'Count of Dreux', side: 'crusader', units: ['c_unhorsed'] },
    { id: 'beauvais', name: 'Philip of Beauvais', title: 'Bishop of Beauvais, in armor', side: 'crusader', at: 'c_unhorsed' },
    { id: 'carew', name: 'Baldwin Carew', title: "A knight of the king's", side: 'crusader', units: ['c_hospital2'] },
    { id: 'humphrey', name: 'Humphrey of Toron', title: "The king's interpreter", side: 'crusader', at: 'c_richard' },
    { id: 'ambroise', name: 'Ambroise', title: 'A Norman who is writing it all down', side: 'crusader', at: 'c_standard' },
    // the next three are made up
    { id: 'old-sergeant', name: 'Old Sergeant', title: 'Spearmen of the Rear', side: 'crusader', at: 'c_rearfoot' },
    { id: 'arbalester', name: 'Crossbowman', title: 'Crossbowmen of the Rear', side: 'crusader', at: 'c_rearcross' },
    { id: 'washerwoman', name: 'Washerwoman', title: 'With the baggage', side: 'crusader', at: { x: 2, y: 5 } },

    { id: 'saladin', name: 'Saladin', title: 'Sultan of Egypt and Syria', side: 'ayyubid', units: ['s_guard', 's_halqa', 's_drums'], inPerson: true, king: true, bonus: { kind: 'defend', name: 'Seventeen men and a drum' } },
    { id: 'al-adil', name: 'Al-Adil', title: "Saladin's brother", side: 'ayyubid', units: ['s_adil', 's_egypt'], bonus: { kind: 'defend', name: 'He stood' } },
    { id: 'taqi-al-din', name: 'Taqi al-Din', title: "Saladin's nephew", side: 'ayyubid', units: ['s_taqi', 's_hama'], bonus: { kind: 'attack', name: 'The yellow banners' } },
    { id: 'al-afdal', name: 'Al-Afdal', title: "Saladin's eldest son", side: 'ayyubid', units: ['s_afdal'] },
    { id: 'ala-al-din', name: 'Ala al-Din', title: 'The horsemen of Mosul', side: 'ayyubid', units: ['s_mosul'] },
    { id: 'musek', name: 'Musek', title: 'Grand emir of the Kurds', side: 'ayyubid', units: ['s_kurds'], bonus: { kind: 'march', name: 'Down from the mountains' } },
    { id: 'qaimaz', name: 'Qaimaz an-Najmi', title: 'An emir who does not run', side: 'ayyubid', units: ['s_qaimaz'] },
    { id: 'baha-al-din', name: 'Baha al-Din', title: 'Judge of the army, and its historian', side: 'ayyubid', at: 's_drums' },
    // the next four are made up
    { id: 'drummer-on-camel', name: 'Drummer', title: 'On the camel by the banners', side: 'ayyubid', at: 's_drums' },
    { id: 'turkoman-chief', name: 'Turkoman Chief', title: 'Mounted bowmen', side: 'ayyubid', units: ['s_turk1', 's_turk2'] },
    { id: 'bedouin-scout', name: 'Bedouin Scout', title: 'Bedouin Riders', side: 'ayyubid', units: ['s_bedouin'] },
    { id: 'archer-captain', name: 'Archer Captain', title: 'Nubian archers', side: 'ayyubid', units: ['s_nubian1', 's_nubian2', 's_nubian3'] },
    { id: 'narrator', name: '1191', title: '', side: 'neutral' },
  ],

  briefing: {
    crusader: [
      "You are Richard, King of England. Acre fell to you in July. Now your army marches south along the shore to Jaffa, the harbor for Jerusalem. The sea is on your right, at the left edge of the map. Saladin's army is on your left, in front of the wood of Arsuf.",
      'Your column faces him in two rows. The spearmen and crossbowmen stand on the outside, as a wall. The knights ride behind them, with the baggage and the Royal Standard between them and the sea. The Templars, under Robert de Sablé, lead the march in the south. The Hospitallers, under Garnier de Nablus, close it in the north.',
      'The Turkomans are bowmen on horses. They ride up, shoot from 2 tiles away, and go back to where they came from. You will not catch them. Your crossbowmen can shoot back at them, and your spearmen can stand it.',
      "Your knights are the best heavy horsemen there are, and their charge does 35% more damage. It has to hit something that stays: the horsemen and the men on foot behind the Turkomans, and Saladin's own guard on his hillock, in the middle of the map. A knight who charges too soon stands alone in front of all of them.",
      'Keep the units beside the Royal Standard steady, and do not leave the baggage without anybody. Horsemen cannot take an objective, but knights can get down from their horses and do it on foot.',
      "VICTORY: Take Arsuf, at the bottom left, and Saladin's hillock, in the middle of the map, with men on foot (each takes two or more turns), and hold both at once. You also win if you reduce Saladin's army below 20% of its strength, but it cannot break until you have begun to take one of the two.",
      'DEFEAT: If the Ayyubids take the baggage, by the shore, or if your army falls below 20% of its strength, or if you do not hold both places by the end of turn 12, then you will lose.',
    ],
    ayyubid: [
      'You are Saladin, Sultan of Egypt and Syria. King Richard took Acre in July. In August he had more than 2,600 of its garrison, who were his prisoners, put to death in front of your army. Now he is marching down the coast for Jaffa, and then for Jerusalem.',
      'His column is at the left edge of the map, with its back to the sea. His men on foot make a wall, and his knights are behind it. As long as the wall stands, he can walk to Jaffa. It has to come apart.',
      'You have six units of Turkomans, bowmen on horses. Each can ride up to 3 tiles, shoot from 2 tiles away, and is then back where it started, out of reach. Send all of them at one or two units at the north end of the column, where the Hospitallers are. That is the rear of his march.',
      'Behind them are the emirs with their horsemen: your nephew Taqi al-Din on the right, in the north, and your brother al-Adil on the left. They wear mail, and can shoot or go in. Do not leave them standing in the open in front of knights with room to charge.',
      'You are on the hillock at the edge of the wood, in the middle of the map, beside your banners and drums. Units next to them are steadier. If all goes wrong, that is where the army comes together again.',
      "VICTORY: Take the baggage, by the shore in the top left of the map, with men on foot (it takes two or more turns), or reduce the Crusader army below 20% of its strength. You also win if the Crusaders do not hold both Arsuf and your hillock by the end of turn 12.",
      'DEFEAT: If the Crusaders hold Arsuf, at the bottom left, and your hillock at the same time, or if your army falls below 20% of its strength, then you will lose. Your army cannot break until the Crusaders have begun to take one of the two.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'The coast of Palestine, September 7, 1191, about nine in the morning. The army of King Richard has marched sixty miles from Acre in two weeks. It is hot, and everybody is wearing felt.', places: ['The sea'] },
        { speaker: 'ambroise', text: 'I am writing that the knights ride so close together that nobody could throw an apple to the ground between them.', to: 'richard' },
        { speaker: 'richard', text: 'Good. Write also that nobody is to charge until I say so. Six trumpets: two in front, two in the middle, two at the back. Write it large.', to: 'ambroise' },
        { speaker: 'saladin', text: 'He is five miles from Arsuf. The ground is open here, and behind us there is a wood to fall back to. We will not find a better place. Beat the drums.', to: 'al-adil', places: ['Wood of Arsuf', 'Arsuf'], units: ['s_drums'] },
        { speaker: 'drummer-on-camel', text: 'Yes, my lord. The camel has asked whether today it could be the trumpets.', to: 'saladin' },
      ],
    },
    {
      id: 'arrows',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn === 1 && !!at(s, 'c_rearfoot') && !!at(s, 'c_rearcross'),
      lines: [
        { speaker: 'arbalester', text: 'Sergeant, you have an arrow in your back. You have four.', to: 'old-sergeant', units: ['c_rearfoot'] },
        { speaker: 'old-sergeant', text: 'They are in my coat, lad. I am some way further in. Keep walking, and tell me when it is ten.', to: 'arbalester' },
        { speaker: 'narrator', text: "Baha al-Din, who watched from Saladin's side, really did see men on foot march on with ten arrows in their felt, as if nothing had happened. He was impressed, and says so." },
      ],
    },
    {
      // the Itinerary, book 4, chapter 19
      id: 'endure',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn === 2 && !!at(s, 'c_hospital') && !!at(s, 'c_richard'),
      lines: [
        { speaker: 'garnier', text: 'My lord king, they are pressing us hard at the rear, and we are losing our horses one after another without striking a blow. We shall be ashamed of it for ever. Let us charge.', to: 'richard', units: ['c_hospital'] },
        { speaker: 'richard', text: 'My good Master, it has to be endured. Nobody can be everywhere.', to: 'garnier' },
        { speaker: 'garnier', text: 'I have told my brothers that it has to be endured. They have asked me by whom.', to: 'richard' },
      ],
    },
    {
      id: 'too-soon',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn === 3 && !!at(s, 'c_hospital2') && !!at(s, 'c_hospital'),
      lines: [
        { speaker: 'carew', text: 'My lord, I am not charging. My horse is walking toward the enemy, quickly, and I am on it.', to: 'garnier', units: ['c_hospital2'] },
        { speaker: 'narrator', text: 'In the real battle two knights could not stand it any longer, and rode at the enemy before the trumpets: the Marshal of the Hospital, and Baldwin Carew. Everybody behind them thought that this was the signal.' },
        { speaker: 'richard', text: 'Then it is the signal. Sound all six. If they are going, they are not going alone.', to: 'ambroise' },
      ],
    },
    {
      id: 'turkomans',
      trigger: 'turnStart',
      when: (s) => s.active === 'ayyubid' && s.turn === 2 && !!(at(s, 's_turk1') || at(s, 's_turk2')),
      lines: [
        { speaker: 'turkoman-chief', text: 'We ride up, we shoot, we ride back. They stand there and shout at us to come and fight like men.', to: 'taqi-al-din', units: ['s_turk1', 's_turk2'] },
        { speaker: 'taqi-al-din', text: 'And what do you answer?', to: 'turkoman-chief' },
        { speaker: 'turkoman-chief', text: 'Nothing, my lord. By then we are a long way off.', to: 'taqi-al-din' },
      ],
    },
    {
      id: 'crossbows',
      trigger: 'turnStart',
      when: (s) => s.active === 'ayyubid' && s.turn === 3 && s.units.some((u) => u.side === 'ayyubid' && u.type === 'mountedbow' && u.hp < 70),
      lines: [
        { speaker: 'archer-captain', text: 'Their crossbowmen shoot as far as the Turkomans do, my lord, and harder.', to: 'saladin' },
        { speaker: 'saladin', text: 'Then shoot at the crossbowmen first, from 3 tiles away, where they cannot answer you. The Turkomans can have what is left.', to: 'archer-captain', units: ['s_nubian1', 's_nubian2', 's_nubian3'] },
      ],
    },
    {
      id: 'baggage_near',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.units.some((u) => u.side === 'ayyubid' && !u.routed && Math.abs(u.x - 2) + Math.abs(u.y - 5) <= 2),
      lines: [
        { speaker: 'washerwoman', text: 'There are riders among the baggage carts. I have hit one with a wet shirt, but there are more of them than I have shirts.', to: 'leicester', places: ['The baggage'] },
        { speaker: 'leicester', text: 'Hold on, mistress. The Normans are coming.', to: 'washerwoman' },
        { speaker: 'washerwoman', text: 'I have washed for the Normans, my lord. I would sooner have the spearmen.', to: 'leicester' },
      ],
    },
    {
      id: 'arsuf_taken',
      trigger: 'afterAction',
      when: (s) => holds(s, 'arsuf', 'crusader') && !holds(s, 'hillock', 'crusader') && !!at(s, 'c_templars'),
      lines: [
        { speaker: 'sable', text: 'My lord king, the van is in Arsuf. There is shade, there is water, and there are figs. My brothers have asked whether the rest of the army is coming.', to: 'richard', places: ['Arsuf'], units: ['c_templefoot'] },
        { speaker: 'richard', text: "It will, Master Robert, when Saladin has let go of it. Keep the town. I want his hillock too, and what is standing on it.", to: 'sable', places: ["Saladin's hillock"] },
      ],
    },
    {
      id: 'seventeen',
      trigger: 'turnStart',
      when: (s) => s.active === 'ayyubid' && s.turn >= 4 && !!at(s, 's_drums') && !!at(s, 's_guard') && left(s, 'ayyubid') < 0.7,
      lines: [
        { speaker: 'baha-al-din', text: 'My lord, I went to the left wing for safety, and it had run away. I went to the right wing, and it had run away faster. So I have come here. I have counted, and we are seventeen.', to: 'saladin', units: ['s_guard', 's_drums'] },
        { speaker: 'saladin', text: 'Then we are not alone. Keep the drums beating. A man who hears them knows that he has somewhere to come back to.', to: 'baha-al-din' },
        { speaker: 'narrator', text: 'This is how Baha al-Din tells it himself. The drums went on, the riders who had fled heard them, and were ashamed, and by the afternoon there was an army round the banners again.' },
      ],
    },
    {
      id: 'hillock_threat',
      trigger: 'turnStart',
      when: (s) => s.active === 'ayyubid' && !!at(s, 's_afdal') && !!at(s, 's_guard') && s.units.some((u) => u.side === 'crusader' && !u.routed && Math.abs(u.x - 14) + Math.abs(u.y - 7) <= 3),
      lines: [
        { speaker: 'al-afdal', text: 'Father, their knights are in front of the banners. There is one with a red beard who seems to be enjoying himself.', to: 'saladin' },
        { speaker: 'saladin', text: 'That is their king. I have sent him fruit when he was ill, and ice. I should like it to be known that I meant it kindly.', to: 'al-afdal' },
      ],
    },
    {
      id: 'richard_near',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn >= 5 && !!at(s, 'c_richard') && at(s, 'c_richard')!.x >= 9,
      lines: [
        { speaker: 'humphrey', text: 'My lord king, you are in front of the front.', to: 'richard', units: ['c_richard'] },
        { speaker: 'richard', text: 'I know, Humphrey. I can see much better from here.', to: 'humphrey' },
      ],
    },
    {
      id: 'ayyubid_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'ayyubid') < 0.5 && !!at(s, 's_adil'),
      lines: [
        { speaker: 'al-adil', text: 'Brother, half of the army is in the wood, and has gone there without orders.', to: 'saladin', places: ['Wood of Arsuf'] },
        { speaker: 'saladin', text: 'Then that is where our second line is. The Franks will not follow into the trees. They think that it is a trap.', to: 'al-adil' },
      ],
    },
    {
      id: 'crusader_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'crusader') < 0.5 && !!at(s, 'c_burgundy') && !!at(s, 'c_richard'),
      lines: [
        { speaker: 'burgundy', text: 'King Richard, half of the army is down. If anybody asks, the march along the coast was your idea.', to: 'richard' },
        { speaker: 'richard', text: 'And if we win, Duke Hugh?', to: 'burgundy' },
        { speaker: 'burgundy', text: 'Then I was in favor of it.', to: 'richard' },
      ],
    },
  ],

  outro: {
    crusader: [
      { speaker: 'ambroise', text: 'I have written that the king was everywhere. Is that right, my lord?', to: 'richard' },
      { speaker: 'richard', text: 'I told Garnier that nobody can be. Leave it in.', to: 'ambroise' },
      { speaker: 'narrator', text: 'This is how the real battle went. The knights at the rear charged before the signal, and the whole line of horsemen followed them. They scattered the wings and the center of Saladin\'s army, stopped, were attacked again, and charged twice more, up to the hillocks before the wood. There the Crusaders turned back, for fear of an ambush. James of Avesnes was killed, with some hundreds of others. Saladin lost far more, and had his army together again within days, but did not offer Richard a battle in the open after that.', places: ['Wood of Arsuf'] },
      { speaker: 'narrator', text: 'Richard took Jaffa, came within sight of the hills of Jerusalem twice, and turned back both times, because he could have taken the city but not kept it.' },
    ],
    ayyubid: [
      { speaker: 'baha-al-din', text: 'My lord, I shall write that the wall was broken. May I put in that I was brave?', to: 'saladin' },
      { speaker: 'saladin', text: 'Put in that you were here. For most people that was enough today.', to: 'baha-al-din' },
      { speaker: 'narrator', text: "In the real battle it went the other way. The knights of the rear charged before the signal, the others followed, and three charges scattered Saladin's army as far as the wood. He stood by his banners with seventeen men and had the drums beaten until his soldiers came back. Afterward he sat in the shade of a cloth and would not be consoled, had the wounded brought to him, and gave his own horses to men who had lost theirs." },
      { speaker: 'narrator', text: 'He lost the battle and kept Jerusalem. In September 1192 he and Richard made a truce: the coast for the Crusaders, the city for Saladin, and the road open to pilgrims.' },
    ],
  },
};
