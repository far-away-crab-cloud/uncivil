// The battle of Waterloo, June 18, 1815
//
// One tile is about 300 meters. North is up. The road from Charleroi to Brussels runs up the middle. The Allies stand behind a low ridge across it, with the crossroads of
// Mont-Saint-Jean at their backs and three farms in front: Hougoumont, La Haye Sainte and Papelotte. The French come from the south. Plancenoit is behind
// their right, and the Prussians come out of the woods to the east of it. An infantry unit is a brigade, or a French division, of 1,900 to 5,300 men.
//
// Strengths and course of the day: the English Wikipedia's "Battle of Waterloo" and "Order of battle of the Waterloo campaign". Some of the smaller Allied brigades
// are put together. The gunners are this game's estimate.
//
// Where they disagree, or say nothing:
// - Numbers. The French had about 73,000 men, Wellington 68,000 to 74,000, and the Prussians some 50,000 by evening, of whom not all fought.
// - Losses. The French lost 24,000 to 26,000 killed and wounded, Wellington 15,000 to 17,000, the Prussians about 7,000.
// - When La Haye Sainte fell: at some time between four and half past six.
// - Who beat the Guard at the end, the 1st Foot Guards or the 52nd. It is better not to ask either of them.
// - What General Cambronne said. "The Guard dies, it does not surrender" was written by a journalist. The other thing, which is one word, he denied too.
//
// Real, in this game's words: that it had rained all night and the French waited for the ground to dry; that the gate of Hougoumont was broken in and shut again by hand; that the German riflemen in
// La Haye Sainte ran out of cartridges; that the Union Brigade and the Household Cavalry broke a whole French corps, and then did not stop; that Ney led the cavalry against squares
// for two hours; that Plancenoit changed hands several times; that Marshal Grouchy was at Wavre with 33,000 men, and stayed there; and that Wellington and
// Blücher met on the road at about nine.
// Told afterward, and doubtful: Napoleon calling Wellington a bad general at breakfast; Wellington asking for night or the Prussians; Picton in a top hat;
// Uxbridge's words about his leg; Marshal Grouchy's strawberries.
//
// Map legend:  .=trampled rye  ==road  f=woods  h=ridge, rise  t=town, walled farm  o=farm  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';
import { dressed } from '@core/war/peoples';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const guard = (x: number, y: number, radius: number, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, ...(untilTurn ? { untilTurn } : {}) });

export const WATERLOO: Scenario = dressed({
  id: 'waterloo-1815',
  title: 'Waterloo',
  date: 'June 18, 1815',
  blurb:
    'The Emperor Napoleon is back, after ten months on an island, and has until dark to beat the Duke of Wellington. It has rained all night. The Prussians, whom he beat two days ago, ' +
    'are supposed to be running away. They are, but in the wrong direction.',
  sides: {
    allies: { name: 'Allied', they: 'the Allies', theirs: "the Allies'", heads: 'Allies', cause: 'Allied army', brief: 'Allies', letter: 'A', people: 'britain', home: 'In London and Berlin' },
  },
  terrainNames: { plain: 'Trampled rye', hill: 'Ridge', town: 'Village or walled farm', house: 'Farm', objective: 'Objective' },
  width: 22,
  height: 15,
  map: [
    '..........=...........',
    '....f.....*....f......',
    '..........=...........',
    '.hh.hhhhhh=hhhhhhh....',
    '======================',
    '..........*....t......',
    '.....f....=.....o.o...',
    '.....ft...=...........',
    '.....ff...=.......fff.',
    '...h.....h=h......ffff',
    '..h.......=o....f..ff.',
    '..........=...f.......',
    '..........=...t.......',
    '....f.....=..f........',
    '..........=...........',
  ],
  labels: [
    { text: 'Mont-Saint-Jean', x: 10, y: 1, area: [[10, 1, 10, 1]] },
    { text: 'La Haye Sainte', x: 10, y: 5, area: [[10, 5, 10, 5]] },
    { text: 'Hougoumont', x: 6, y: 7, area: [[6, 7, 6, 7]] },
    { text: 'Papelotte', x: 15, y: 5, area: [[15, 5, 16, 6, 'to']] },
    { text: 'Frichermont', x: 18, y: 6, area: [[18, 6, 18, 6]] },
    { text: 'La Belle Alliance', x: 11, y: 10, area: [[11, 10, 11, 10]] },
    { text: 'Plancenoit', x: 14, y: 12, area: [[14, 12, 14, 12]] },
    { text: 'Paris Wood', aka: ['the wood'], x: 19, y: 9, area: [[18, 8, 21, 10, 'f']] },
  ],
  firstSide: 'france',
  // The French army was made of men who had come back to it by themselves, nearly all of them old soldiers. Of Wellington's only some 7,000 had been in Spain, and a
  // good half were militia or had been in uniform for some weeks, like many of the Prussians
  quality: {
    f_grenadiers: 2, f_chasseurs: 2, f_guyot: 1, f_lefebvre: 1, f_guns4: 1, f_foy: 1, f_foy2: 1, f_bachelu: 1, f_quiot: 1, f_quiot2: 1, f_donzelot: 1, f_donzelot2: 1, f_marcognet: 1, f_milhaud: 1, f_kellermann: 1,
    a_maitland: 1, a_byng: 1, a_kempt: 1, a_baring: 1, a_kielmansegge: -1, a_vincke: -1, a_bylandt: -1, a_trip: -1, a_dutch: -1, a_brunswick: -1, p_ryssel: -1, p_hiller: -1,
  },
  chief: { france: 'napoleon', allies: 'wellington' },
  clock: { from: 11.5, each: 0.75 },
  climate: { city: 'Brussels', month: 5, high: 66, low: 52, wetDays: 12, snowDays: 0, sun: 0.3 },
  turnLimit: 13,
  turnLimitWinner: 'allies',
  nightfall: 'It is past nine, and dark. The Prussians are on the Brussels road, and the Duke of Wellington is still on his ridge.',
  noRoutWhileWaiting: ['allies'],
  routThreshold: { france: 0.2, allies: 0.2 },
  objectives: [
    { id: 'mont-saint-jean', name: 'Mont-Saint-Jean', x: 10, y: 1, owner: 'allies', capturedBy: 'france' },
    { id: 'la-haye-sainte', name: 'La Haye Sainte', x: 10, y: 5, owner: 'allies', capturedBy: 'france' },
  ],
  needsAll: ['france'],

  units: [
    // ---- Reille, before Hougoumont ----
    { id: 'f_jerome', side: 'france', type: 'fusilier', name: "Bauduin's Brigade", leader: 'Prince Jérôme Bonaparte', x: 5, y: 9 },
    { id: 'f_soye', side: 'france', type: 'fusilier', name: "Soye's Brigade", leader: 'Prince Jérôme Bonaparte', x: 6, y: 9 },
    { id: 'f_foy', side: 'france', type: 'fusilier', name: "Foy's First Brigade", leader: 'Gen. Maximilien Foy', x: 7, y: 9 },
    { id: 'f_foy2', side: 'france', type: 'fusilier', name: "Foy's Second Brigade", leader: 'Gen. Maximilien Foy', x: 8, y: 10 },
    { id: 'f_bachelu', side: 'france', type: 'fusilier', name: "Bachelu's Division", leader: 'Gen. Gilbert Bachelu', x: 8, y: 9 },
    { id: 'f_pire', side: 'france', type: 'hussar', name: "Piré's Light Horse", leader: 'Gen. Hippolyte Piré', x: 3, y: 8 },
    { id: 'f_guns1', side: 'france', type: 'fieldgun', name: "Reille's Guns", leader: 'Gunners of the Second Corps', x: 7, y: 8 },
    // ---- d'Erlon, east of the road ----
    { id: 'f_quiot', side: 'france', type: 'fusilier', name: "Quiot's First Brigade", leader: 'Gen. Joachim Quiot', x: 11, y: 9 },
    { id: 'f_quiot2', side: 'france', type: 'fusilier', name: "Quiot's Second Brigade", leader: 'Gen. Charles Bourgeois', x: 9, y: 10 },
    { id: 'f_donzelot', side: 'france', type: 'fusilier', name: "Donzelot's First Brigade", leader: 'Gen. François Donzelot', x: 12, y: 9 },
    { id: 'f_donzelot2', side: 'france', type: 'fusilier', name: "Donzelot's Second Brigade", leader: 'Gen. François Donzelot', x: 12, y: 10 },
    { id: 'f_marcognet', side: 'france', type: 'fusilier', name: "Marcognet's Division", leader: 'Gen. Pierre Marcognet', x: 13, y: 9 },
    { id: 'f_durutte', side: 'france', type: 'fusilier', name: "Durutte's Division", leader: 'Gen. Pierre Durutte', x: 14, y: 9 },
    { id: 'f_jacquinot', side: 'france', type: 'hussar', name: "Jacquinot's Lancers", leader: 'Gen. Charles Jacquinot', x: 16, y: 9 },
    { id: 'f_guns2', side: 'france', type: 'fieldgun', name: 'Grand Battery, West', leader: 'Gen. Jean-Jacques Desvaux', x: 11, y: 8 },
    { id: 'f_guns3', side: 'france', type: 'fieldgun', name: 'Grand Battery, East', leader: 'Gen. Jean-Jacques Desvaux', x: 12, y: 8 },
    { id: 'f_guns5', side: 'france', type: 'horsegun', name: 'Horse Guns of the Cavalry', leader: 'Gunners of the cavalry corps', x: 13, y: 8 },
    // ---- the cavalry, and Lobau ----
    { id: 'f_milhaud', side: 'france', type: 'cuirassier', name: "Milhaud's Cuirassiers", leader: 'Gen. Édouard Milhaud', x: 13, y: 10 },
    { id: 'f_kellermann', side: 'france', type: 'cuirassier', name: "Kellermann's Cuirassiers", leader: 'Gen. François Kellermann', x: 7, y: 10 },
    { id: 'f_lefebvre', side: 'france', type: 'hussar', name: 'Light Horse of the Guard', leader: 'Gen. Charles Lefebvre-Desnouettes', x: 14, y: 10 },
    { id: 'f_guyot', side: 'france', type: 'dragoon', name: 'Heavy Horse of the Guard', leader: 'Gen. Claude Guyot', x: 6, y: 10 },
    { id: 'f_simmer', side: 'france', type: 'fusilier', name: "Simmer's Division", leader: 'Gen. François Simmer', x: 9, y: 11, order: guard(10, 11, 2, 5) },
    { id: 'f_jeanin', side: 'france', type: 'fusilier', name: "Jeanin's Division", leader: 'Gen. Jean-Baptiste Jeanin', x: 9, y: 12, order: guard(10, 12, 2, 5) },
    { id: 'f_domon', side: 'france', type: 'hussar', name: "Domon's and Subervie's Horse", leader: 'Gen. Jean-Siméon Domon', x: 11, y: 12, order: guard(14, 11, 4, 6) },
    // ---- the Guard ----
    { id: 'f_young', side: 'france', type: 'voltigeur', name: 'Young Guard', leader: 'Gen. Guillaume Duhesme', x: 11, y: 13, order: guard(11, 13, 2, 7) },
    { id: 'f_grenadiers', side: 'france', type: 'guardsman', name: 'Grenadiers of the Old Guard', leader: 'Gen. Louis Friant', x: 10, y: 13, order: guard(10, 12, 1, 9) },
    { id: 'f_chasseurs', side: 'france', type: 'guardsman', name: 'Chasseurs of the Old Guard', leader: 'Gen. Pierre Cambronne', x: 9, y: 13, order: guard(9, 12, 1, 9) },
    { id: 'f_guns4', side: 'france', type: 'horsegun', name: 'Horse Guns of the Guard', leader: 'Gunners of the Guard', x: 10, y: 12, order: guard(10, 10, 2, 5) },

    // ---- the farms ----
    { id: 'a_macdonell', side: 'allies', type: 'guardsman', name: 'Light Companies in Hougoumont', leader: 'Lt. Col. James Macdonell', x: 6, y: 7, order: { kind: 'hold', radius: 0 } },
    { id: 'a_baring', side: 'allies', type: 'voltigeur', name: "Baring's German Riflemen", leader: 'Maj. George Baring', x: 10, y: 5, order: { kind: 'hold', radius: 0 } },
    { id: 'a_nassau', side: 'allies', type: 'fusilier', name: "Saxe-Weimar's Nassauers", leader: 'Prince Bernhard of Saxe-Weimar', x: 15, y: 5, order: guard(15, 5, 1) },
    // ---- the right, behind the ridge ----
    { id: 'a_byng', side: 'allies', type: 'guardsman', name: "Byng's Foot Guards", leader: 'Gen. John Byng', x: 6, y: 4, order: guard(6, 5, 2) },
    { id: 'a_maitland', side: 'allies', type: 'guardsman', name: "Maitland's Foot Guards", leader: 'Gen. Peregrine Maitland', x: 7, y: 3, order: guard(7, 3, 1) },
    { id: 'a_halkett', side: 'allies', type: 'fusilier', name: "Halkett's Brigade", leader: 'Gen. Colin Halkett', x: 8, y: 3, order: guard(8, 3, 1) },
    { id: 'a_kielmansegge', side: 'allies', type: 'fusilier', name: "Kielmansegge's Hanoverians", leader: 'Gen. Friedrich von Kielmansegge', x: 9, y: 3, order: guard(9, 3, 1) },
    { id: 'a_ompteda', side: 'allies', type: 'fusilier', name: "Ompteda's German Legion", leader: 'Col. Christian von Ompteda', x: 9, y: 4, order: guard(9, 4, 1) },
    { id: 'a_guns1', side: 'allies', type: 'fieldgun', name: 'Guns of the Right', leader: 'Gunners of the First Corps', x: 8, y: 4, order: guard(8, 3, 1) },
    // ---- the left ----
    { id: 'a_kempt', side: 'allies', type: 'voltigeur', name: "Kempt's Brigade and the 95th Rifles", leader: 'Gen. James Kempt', x: 11, y: 4, order: guard(11, 4, 1) },
    { id: 'a_bylandt', side: 'allies', type: 'fusilier', name: "Bylandt's Dutch and Belgians", leader: 'Gen. Willem van Bylandt', x: 12, y: 4, order: guard(12, 4, 1) },
    { id: 'a_pack', side: 'allies', type: 'fusilier', name: "Pack's Highlanders", leader: 'Gen. Denis Pack', x: 12, y: 3, order: guard(12, 3, 1) },
    { id: 'a_vincke', side: 'allies', type: 'fusilier', name: "Best's and Vincke's Hanoverians", leader: 'Col. Karl Best', x: 14, y: 3, order: guard(14, 3, 1) },
    { id: 'a_guns2', side: 'allies', type: 'fieldgun', name: 'Guns of the Left', leader: 'Gunners of the Reserve', x: 13, y: 3, order: guard(13, 3, 1) },
    { id: 'a_vivian', side: 'allies', type: 'hussar', name: "Vivian's and Vandeleur's Light Horse", leader: 'Gen. Hussey Vivian', x: 16, y: 3, order: guard(16, 4, 2) },
    // ---- in reserve ----
    { id: 'a_somerset', side: 'allies', type: 'cuirassier', name: 'Household Brigade', leader: 'Lord Edward Somerset', x: 9, y: 2, order: guard(10, 3, 3) },
    { id: 'a_ponsonby', side: 'allies', type: 'dragoon', name: 'Union Brigade', leader: 'Gen. William Ponsonby', x: 11, y: 2, order: guard(12, 3, 3) },
    { id: 'a_trip', side: 'allies', type: 'dragoon', name: "Trip's Dutch Carabiniers", leader: 'Gen. Albert Trip', x: 8, y: 1 },
    { id: 'a_grant', side: 'allies', type: 'hussar', name: "Grant's and Dörnberg's Light Horse", leader: 'Gen. Colquhoun Grant', x: 5, y: 2, order: guard(6, 3, 3) },
    { id: 'a_lambert', side: 'allies', type: 'fusilier', name: "Lambert's Brigade", leader: 'Gen. John Lambert', x: 10, y: 1, order: guard(10, 2, 2) },
    { id: 'a_adam', side: 'allies', type: 'voltigeur', name: "Adam's Light Brigade", leader: 'Gen. Frederick Adam', x: 4, y: 2, order: guard(6, 3, 2) },
    { id: 'a_plat', side: 'allies', type: 'fusilier', name: "Du Plat's German Legion", leader: 'Col. Georg du Plat', x: 3, y: 2, order: guard(5, 3, 2) },
    { id: 'a_brunswick', side: 'allies', type: 'fusilier', name: 'Brunswickers', leader: 'Col. Elias Olfermann', x: 6, y: 2, order: guard(7, 3, 2) },
    { id: 'a_dutch', side: 'allies', type: 'fusilier', name: "Chassé's Dutch and Belgians", leader: 'Gen. David Chassé', x: 1, y: 4, order: guard(3, 4, 2, 5) },
    { id: 'a_guns3', side: 'allies', type: 'horsegun', name: 'Royal Horse Artillery', leader: 'Lt. Col. Augustus Frazer', x: 7, y: 2, order: guard(7, 3, 1) },
  ],
  reinforcements: [
    {
      turn: 8, side: 'allies', from: 'east', eventId: 'prussians_come',
      units: [
        { id: 'p_losthin', side: 'allies', people: 'prussia', type: 'fusilier', name: "Losthin's Brigade", leader: 'Gen. Friedrich von Losthin', x: 21, y: 8 },
        { id: 'p_hiller', side: 'allies', people: 'prussia', type: 'fusilier', name: "Hiller's Brigade", leader: 'Col. Johann Hiller', x: 21, y: 10 },
        { id: 'p_horse', side: 'allies', people: 'prussia', type: 'hussar', name: "Prince Wilhelm's Horse", leader: 'Prince Wilhelm of Prussia', x: 21, y: 9 },
        { id: 'p_guns', side: 'allies', people: 'prussia', type: 'fieldgun', name: "Bülow's Guns", leader: 'Gunners of the Fourth Corps', x: 21, y: 11 },
      ],
    },
    {
      turn: 9, side: 'allies', from: 'east',
      units: [
        { id: 'p_hacke', side: 'allies', people: 'prussia', type: 'fusilier', name: "Hacke's Brigade", leader: 'Gen. Karl von Hacke', x: 21, y: 9 },
        { id: 'p_ryssel', side: 'allies', people: 'prussia', type: 'fusilier', name: "Ryssel's Brigade", leader: 'Gen. Friedrich von Ryssel', x: 21, y: 10 },
      ],
    },
    {
      turn: 10, side: 'allies', from: 'east',
      units: [
        { id: 'p_tippelskirch', side: 'allies', people: 'prussia', type: 'fusilier', name: "Tippelskirch's Brigade", leader: 'Gen. Georg von Pirch', x: 21, y: 11 },
        { id: 'p_krafft', side: 'allies', people: 'prussia', type: 'fusilier', name: "Krafft's Brigade", leader: 'Gen. Georg von Pirch', x: 21, y: 12 },
      ],
    },
    {
      turn: 11, side: 'allies', from: 'east', eventId: 'ziethen_comes',
      units: [
        { id: 'p_steinmetz', side: 'allies', people: 'prussia', type: 'fusilier', name: "Steinmetz's Brigade", leader: 'Gen. Karl von Steinmetz', x: 21, y: 4 },
        { id: 'p_roder', side: 'allies', people: 'prussia', type: 'dragoon', name: "Röder's Horse", leader: 'Gen. Friedrich von Röder', x: 21, y: 5 },
      ],
    },
  ],

  characters: [
    { id: 'napoleon', name: 'Emperor Napoleon', title: 'Emperor of the French again, for the last eighty days', side: 'france', at: 'f_guns4', king: true, units: ['f_guns2', 'f_guns3', 'f_guns4'], bonus: { kind: 'guns', name: "The Emperor's daughters" } },
    { id: 'ney', name: 'Marshal Ney', title: 'Commands the attack, and nearly everything else', side: 'france', at: 'f_quiot', units: ['f_milhaud', 'f_kellermann', 'f_lefebvre', 'f_guyot'], bonus: { kind: 'attack', name: 'Five horses in one day' } },
    { id: 'erlon', name: "General d'Erlon", title: 'First Corps. Marched about all day on the sixteenth', side: 'france', units: ['f_quiot', 'f_quiot2', 'f_donzelot', 'f_donzelot2', 'f_marcognet', 'f_durutte'], bonus: { kind: 'attack', name: 'Straight up the hill' } },
    { id: 'reille', name: 'General Reille', title: 'Second Corps, before Hougoumont', side: 'france', units: ['f_jerome', 'f_soye', 'f_foy', 'f_foy2', 'f_bachelu'] },
    { id: 'lobau', name: 'General Lobau', title: 'Sixth Corps, in reserve', side: 'france', units: ['f_simmer', 'f_jeanin', 'f_domon'], bonus: { kind: 'defend', name: 'My sheep is a lion' } },
    { id: 'cambronne', name: 'General Cambronne', title: 'Chasseurs of the Old Guard. A man of few words', side: 'france', units: ['f_chasseurs', 'f_grenadiers'], bonus: { kind: 'defend', name: 'One word' } },
    { id: 'grouchy', name: 'Marshal Grouchy', title: 'Following the Prussians, at Wavre', side: 'france', at: { x: 21, y: 0 } },

    { id: 'wellington', name: 'The Duke of Wellington', title: 'Commander of the Allied army. Welly, but not to his face', side: 'allies', at: 'a_maitland', units: ['a_maitland', 'a_halkett', 'a_adam', 'a_kielmansegge'], bonus: { kind: 'defend', name: 'On the other side of the hill' } },
    { id: 'uxbridge', name: 'Lord Uxbridge', title: 'All the cavalry', side: 'allies', units: ['a_somerset', 'a_vivian', 'a_grant'], bonus: { kind: 'attack', name: 'At a gallop' } },
    { id: 'picton', name: 'General Picton', title: 'Fifth Division. His luggage has not come', side: 'allies', units: ['a_kempt', 'a_pack', 'a_vincke'], bonus: { kind: 'attack', name: 'Umbrella and top hat' } },
    { id: 'ponsonby', name: 'General Ponsonby', title: 'Union Brigade: English, Scots and Irish', side: 'allies', units: ['a_ponsonby'], bonus: { kind: 'attack', name: 'Does not stop' } },
    { id: 'orange', name: 'The Prince of Orange', title: 'First Corps, aged 22', side: 'allies', units: ['a_bylandt', 'a_ompteda', 'a_trip'] },
    { id: 'hill', name: 'Lord Hill', title: 'Second Corps. The men call him Daddy', side: 'allies', units: ['a_plat', 'a_dutch'] },
    { id: 'macdonell', name: 'Colonel Macdonell', title: 'Has the keys of Hougoumont', side: 'allies', units: ['a_macdonell'], bonus: { kind: 'defend', name: 'Shuts the gate' } },
    { id: 'baring', name: 'Major Baring', title: "King's German Legion, in La Haye Sainte", side: 'allies', units: ['a_baring'], bonus: { kind: 'defend', name: 'To the last cartridge' } },
    { id: 'blucher', name: 'Marshal Blücher', title: 'Commander of the Prussian army, aged 72', side: 'allies', at: { x: 21, y: 10 }, units: ['p_tippelskirch', 'p_krafft'], bonus: { kind: 'march', name: 'Marshal Forwards' } },
    { id: 'gneisenau', name: 'General Gneisenau', title: 'His chief of staff. Does the thinking', side: 'allies', at: { x: 21, y: 9 } },
    { id: 'bulow', name: 'General Bülow', title: 'Prussian Fourth Corps', side: 'allies', at: { x: 21, y: 8 }, units: ['p_losthin', 'p_hiller', 'p_hacke', 'p_ryssel'], bonus: { kind: 'attack', name: 'By way of Plancenoit' } },
    { id: 'ziethen', name: 'General Zieten', title: 'Prussian First Corps', side: 'allies', at: { x: 21, y: 4 }, units: ['p_steinmetz', 'p_roder'] },
    { id: 'narrator', name: '1815', title: '', side: 'neutral' },
  ],

  briefing: {
    france: [
      'You are Emperor Napoleon. In March you came back from Elba with a thousand men, and the King left Paris without finishing his dinner. Now all Europe is coming for you, and you mean to beat it one army at a time. Two days ago it was the Prussians. Today it is the English.',
      'The Duke of Wellington stands behind a ridge across the road to Brussels. You cannot see how many there are, which is why he stands there. In front of him are three farms with walls. Hougoumont, on the left, is only meant to keep him busy. La Haye Sainte, on the road, is the one that you need.',
      'General d\'Erlon goes up on the right, General Reille on the left, and Marshal Ney commands it all. You have more guns than the enemy and better cavalry, and behind you there is the Guard. It has never failed.',
      'Marshal Grouchy is following the Prussians with 33,000 men, so that they cannot come here. If somebody comes out of the wood on the right this afternoon, it will be Marshal Grouchy.',
      'VICTORY: Take both La Haye Sainte and Mont-Saint-Jean with infantry (each takes two or more turns) and hold them at once, or reduce the Allied army below 20% of its strength after all of it has come.',
      'DEFEAT: If the Allies still have one of the two at the end of turn 13, when it gets dark, or if your army falls below 20% of its strength, then you will lose.',
    ],
    allies: [
      'You are the Duke of Wellington. A third of your army is British. The rest are Germans, Dutch and Belgians, and a good many of them were in the other army a year ago. You have called it an infamous army, and you have it standing behind a ridge, where the French cannot see it and it cannot see the French.',
      'Colonel Macdonell is in Hougoumont, Major Baring in La Haye Sainte, and the Nassauers are in Papelotte. Let the French break their teeth on the walls. Keep the crossroads at Mont-Saint-Jean, for behind it there is only a forest and one road.',
      'Lord Uxbridge has the cavalry. It is the best-mounted in Europe, and has never been known to come back when it is called.',
      'Marshal Blücher has promised to come. He is seventy-two, and had a horse fall on him on Friday. General Bülow should be out of the wood on the left on turn 8, more of them on turns 9 and 10, and General Zieten beside you on turn 11. Until then you stay where you are.',
      'VICTORY: Still hold Mont-Saint-Jean or La Haye Sainte at the end of turn 13, or reduce the French army below 20% of its strength.',
      'DEFEAT: If the French hold both Mont-Saint-Jean and La Haye Sainte at once, or if your army falls below 20% of its strength after all your reinforcements have come, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'South of Waterloo, a Sunday, the eighteenth of June, 1815. It has rained all night, and nobody has slept. The French have waited until half past eleven for the ground to dry. It has not.', places: ['Mont-Saint-Jean'] },
        { speaker: 'ney', text: 'I have fought Wellington in Spain, Sire. When he stands behind a hill it is best to leave him there.', to: 'napoleon' },
        { speaker: 'napoleon', text: 'Because he beat you, Marshal Ney, you think that he is a great general. He is a bad general with bad troops, and this will be no more trouble than breakfast.', to: 'ney' },
        { speaker: 'reille', text: 'What was wrong with breakfast, Sire?', to: 'napoleon' },
        { speaker: 'napoleon', text: 'It was late.', to: 'reille' },
      ],
    },
    {
      id: 'welly',
      trigger: 'turnStart',
      when: (s) => s.active === 'allies' && s.turn === 1,
      lines: [
        { speaker: 'uxbridge', text: 'I am second in command, and thought that I might ask what your plans are, in case anything should happen to you.', to: 'wellington' },
        { speaker: 'wellington', text: 'Who will attack first today, I or Bonaparte?', to: 'uxbridge' },
        { speaker: 'uxbridge', text: 'Bonaparte.', to: 'wellington' },
        { speaker: 'wellington', text: 'He has not told me his plans. So how can you expect me to tell you mine?', to: 'uxbridge' },
        { speaker: 'hill', text: 'He means that we stay here, Uxbridge. Old Welly always means that we stay here.', to: 'uxbridge' },
      ],
    },
    {
      id: 'gate',
      trigger: 'turnStart',
      when: (s) => s.active === 'allies' && s.turn >= 2 && !!at(s, 'a_macdonell') && s.units.some((u) => u.side === 'france' && Math.abs(u.x - 6) + Math.abs(u.y - 7) <= 1),
      lines: [
        { speaker: 'macdonell', text: 'There is a Frenchman in the yard with an axe. He seems to have come through the gate.', to: 'wellington', places: ['Hougoumont'] },
        { speaker: 'macdonell', text: 'We have shut it again. There were ten of us pushing on this side and rather more on that one. The ones who were already in are staying.', to: 'wellington', units: ['a_macdonell'] },
      ],
    },
    {
      id: 'picton_top_hat',
      trigger: 'turnStart',
      when: (s) => s.active === 'allies' && s.turn === 3 && !!at(s, 'a_kempt') && !!at(s, 'a_ponsonby'),
      lines: [
        { speaker: 'picton', text: 'Where is my confounded uniform? I cannot fight the French Emperor in a top hat!', to: 'orange' },
        { speaker: 'orange', text: 'It is a very good top hat, General Picton.', to: 'picton' },
        { speaker: 'uxbridge', text: 'Ponsonby, when they come over the ridge, ride them down. Then come back.', to: 'ponsonby' },
        { speaker: 'ponsonby', text: 'What was the last part?', to: 'uxbridge', units: ['a_ponsonby'] },
      ],
    },
    {
      id: 'cavalry',
      trigger: 'turnStart',
      when: (s) => s.active === 'france' && s.turn === 6 && !!at(s, 'f_milhaud'),
      lines: [
        { speaker: 'ney', text: 'They are running away! I saw wagons going back. All the cavalry, after me!', to: 'erlon', units: ['f_milhaud', 'f_kellermann', 'f_lefebvre', 'f_guyot'] },
        { speaker: 'erlon', text: 'Those were ambulances, Marshal Ney. And should somebody not bring some infantry?', to: 'ney' },
        { speaker: 'ney', text: 'There is no time! That is my third horse!', to: 'erlon' },
      ],
    },
    {
      id: 'prussians_come',
      trigger: 'turnStart',
      when: () => false, // fired by the arrival of Bülow
      lines: [
        { speaker: 'gneisenau', text: 'There is the French right, Marshal Blücher. They are not looking.', to: 'blucher', places: ['Plancenoit'] },
        { speaker: 'blucher', text: 'Forwards, children! I have given Wellington my word. You would not have me break my word?', to: 'bulow' },
        { speaker: 'bulow', text: 'You smell of garlic, Marshal Blücher.', to: 'blucher' },
        { speaker: 'blucher', text: 'It is an ointment. Gin, garlic and rhubarb, for the horse that fell on me. Forwards!', to: 'bulow', units: ['p_losthin', 'p_hiller'] },
        { speaker: 'lobau', text: 'There are troops coming out of the wood, Sire. It must be Marshal Grouchy.', to: 'napoleon', places: ['Paris Wood'] },
        { speaker: 'napoleon', text: 'Tell everybody that it is Marshal Grouchy. Then go and stop him.', to: 'lobau' },
      ],
    },
    {
      id: 'strawberries',
      trigger: 'turnStart',
      when: (s) => s.active === 'france' && s.turn === 9,
      lines: [
        { speaker: 'grouchy', text: 'We are at Wavre, exactly as ordered. We can hear a great many guns in the west. I have told my generals that it is probably thunder, and to pass the strawberries.' },
      ],
    },
    {
      id: 'ziethen_comes',
      trigger: 'turnStart',
      when: () => false, // fired by his arrival
      lines: [
        { speaker: 'ziethen', text: 'Is this the English left? We have been marching since noon, and somebody told us that you were all running away.', to: 'picton' },
        { speaker: 'wellington', text: 'Not at all, General Zieten. We have been standing still since half past eleven. It is much harder.', to: 'ziethen' },
      ],
    },
    {
      id: 'the_guard',
      trigger: 'turnStart',
      when: (s) => s.active === 'france' && s.turn === 10 && !!at(s, 'f_chasseurs') && !!at(s, 'f_grenadiers'),
      lines: [
        { speaker: 'napoleon', text: 'General Cambronne, the Guard will advance.', to: 'cambronne', places: ['Mont-Saint-Jean'] },
        { speaker: 'cambronne', text: 'It always has, Sire. It says so on the hats.', to: 'napoleon', units: ['f_chasseurs', 'f_grenadiers'] },
      ],
    },
    {
      id: 'france_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'france') < 0.42 && s.turn > 5,
      lines: [
        { speaker: 'ney', text: 'Come and see how a Marshal of France dies!', to: 'erlon' },
        { speaker: 'erlon', text: 'I should come away if I were you, Marshal Ney. If they catch us, they will hang us both.', to: 'ney' },
      ],
    },
    {
      id: 'allies_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'allies') < 0.5 && s.turn > 4 && s.turn < 11,
      lines: [
        { speaker: 'orange', text: 'Half of my men are gone. May I go back a little?', to: 'wellington' },
        { speaker: 'wellington', text: 'No. Hard pounding, this. We shall see who can pound the longest.', to: 'orange' },
        { speaker: 'hill', text: 'And if you are killed, what are our orders?', to: 'wellington' },
        { speaker: 'wellington', text: 'To stay here until the last man. Then you may please yourselves.', to: 'hill' },
      ],
    },
  ],

  outro: {
    france: [
      { speaker: 'ney', text: 'The road to Brussels is open, Sire.', to: 'napoleon', places: ['Mont-Saint-Jean'] },
      { speaker: 'napoleon', text: 'Then we shall have a late supper there. And who was that in the wood?', to: 'lobau' },
      { speaker: 'lobau', text: 'It was not Marshal Grouchy, Sire.', to: 'napoleon' },
      { speaker: 'narrator', text: 'In the real battle Hougoumont held all day. General d\'Erlon\'s attack was ridden down by the British heavy cavalry, and the cavalry then rode too far. Marshal Ney charged the squares for two hours. La Haye Sainte fell in the evening, when its garrison had no cartridges left. By then the Prussians were in Plancenoit. At half past seven the Guard went up the ridge, and came down again.', places: ['La Haye Sainte', 'Plancenoit'] },
      { speaker: 'narrator', text: 'The French lost some 25,000 men killed and wounded, the Duke of Wellington 15,000 to 17,000, and the Prussians about 7,000. Four days later the Emperor Napoleon gave up the throne for the second time. They sent him to a much smaller island, much farther away.' },
    ],
    allies: [
      { speaker: 'blucher', text: 'My dear comrade! What an affair!', to: 'wellington', places: ['La Belle Alliance'] },
      { speaker: 'wellington', text: 'It has been a close-run thing, Marshal Blücher. You are rather late.', to: 'blucher' },
      { speaker: 'uxbridge', text: 'By God, I have lost my leg.', to: 'wellington' },
      { speaker: 'wellington', text: 'By God, so you have.', to: 'uxbridge' },
      { speaker: 'narrator', text: 'This is how the real battle went. Hougoumont held all day. General d\'Erlon\'s attack was ridden down by the British heavy cavalry, which then rode too far. Marshal Ney charged the squares for two hours. La Haye Sainte fell in the evening, when its garrison had no cartridges left. By then the Prussians were in Plancenoit. At half past seven the Guard went up the ridge, and came down again, and the French army came apart.', places: ['La Haye Sainte', 'Plancenoit'] },
      { speaker: 'narrator', text: 'The French lost some 25,000 men killed and wounded, the Duke of Wellington 15,000 to 17,000, and the Prussians about 7,000. Four days later the Emperor Napoleon gave up the throne for the second time. The village in which Lord Uxbridge\'s leg was buried showed the grave to visitors for years. The Duke of Wellington never fought another battle, and said that he hoped to God that he had not to.' },
    ],
  },
});
