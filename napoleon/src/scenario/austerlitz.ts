// Battle of Austerlitz, December 2, 1805
//
// One tile is about 700 meters, from north to south a little more, so that the field fits the board; one unit is a brigade, or the guns of
// a corps. North is up. The places are laid out by the
// coordinates of the villages of today, from the Santon in the north to the ponds in the south. The Goldbach could be jumped, but the
// marsh beside it made the villages the real crossings (Furse), so on the map it is crossed at its bridges and one ford only.
//
// Order of battle: Wikipedia's "Austerlitz order of battle", which cites Duffy and Smith, checked against Stutterheim (1807, an
// Austrian general who fought there), Danilevsky (1844, from the Russian papers), Thiers and Furse (1905). Strengths differ widely:
// 65,000 to 80,000 French and 73,000 to 95,000 Allies. The French here have 27 units and the Allies 31.
//
// Where the sources disagree:
// - Whether the trap was planned. The bulletin, Thiers and Furse say that Napoleon weakened his right and gave up the Pratzen as bait. Garnier
//   says that he still expected an attack along the Olmütz road on the evening before, and the written order of 8:30 PM names no trap.
//   His proclamation of December 1 does say that the enemy will offer his flank if he marches to turn the French right.
// - When Soult went up the Pratzen: 7:30 to 9:00. Here the French computer sends him on turn 3, about 8:20.
// - How many drowned in the ponds: 20,000 in Napoleon's bulletin, some hundreds or fewer by most later writers, and two or three bodies,
//   28 to 30 guns and 150 horses when the ponds were drained. The game counts nobody drowned.
// - Whether there was snow: there was none on the ground (Furse). It rained, or snowed, the night after.
// The guards on both sides, Oudinot's grenadiers and half of Bernadotte's corps hardly fought or fought late: the computer keeps them back.
//
// Real lines, in our translation: "Before tomorrow evening that army is mine" (30th Bulletin), "It will be enough to say, I was at the
// battle of Austerlitz" (proclamation of December 3), the Tsar and Kutuzov about the parade ground (Prince Volkonsky, in Danilevsky),
// "Less than twenty minutes" (Thiébault, one late source), Langeron's question and Weyrother's answer, and "You see enemies
// everywhere" (Langeron, a hostile witness). All other dialog is made up.
//
// Map legend:  .=fields  ==road  f=woods  h=hill  ~=Goldbach and Littawa  w=ponds  F=ford  B=bridge  t=village  o=castle, chapel, post house  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const holds = (s: GameState, id: string, side: Side) => s.objectives.some((o) => o.id === id && o.owner === side);
const wait = (untilTurn: number, radius = 1): Extract<AIOrder, { kind: 'hold' }> => ({ kind: 'hold', radius, untilTurn });
/** A wait that is history itself, which no commander cuts short: Soult's men in the mist, and Kutuzov keeping the Fourth Column on the heights. */
const wait3: AIOrder = { ...wait(3), fixed: true };
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });

export const AUSTERLITZ: Scenario = {
  id: 'austerlitz-1805',
  title: 'Austerlitz',
  date: 'December 2, 1805',
  blurb:
    'The Emperor Napoleon has marched from the English Channel to Moravia, and has let the Russians and Austrians have the best hill on the field. They have more men and two emperors with them. ' +
    'They mean to come down from the hill, get around his right and cut him off from Vienna. He is counting on it.',
  terrainNames: { river: 'Marshy brook', water: 'Pond', town: 'Village', house: 'Farm buildings', objective: 'Objective' },
  width: 22,
  height: 15,
  map: [
    '.......~h.t..f.o..f...',
    '=======B==============',
    '....=.h~.....t=.......',
    '....*..~......=.......',
    '....===Bt==t..=.......',
    '......tB=.hh..======t.',
    '......~~=.h*h...=.....',
    '.....tB==t.h....t.....',
    '.ff..~~.hh...t.......~',
    '.ff.~~..*h..........~~',
    '....Fo..hh........~~~.',
    '*===Bt...h.t....~~~...',
    '..=.~...o....~~~~.....',
    '..==Bt==t====B========',
    '..www=wwww~~~~........',
  ],
  labels: [
    { text: 'Santon', x: 8, y: 0, area: [[8, 0, 8, 0]] },
    { text: 'Bosenitz', x: 10, y: 0, area: [[10, 0, 10, 0]] },
    { text: 'Olmütz road', aka: ['the high road'], x: 17, y: 1, area: [[0, 1, 21, 1]] },
    { text: 'Zuran', x: 6, y: 2, area: [[6, 2, 6, 2]] },
    { text: 'Holubitz', x: 13, y: 2, area: [[13, 2, 13, 2]] },
    { text: 'Schlapanitz', x: 4, y: 3, area: [[4, 3, 4, 3]] },
    { text: 'Girzikowitz', x: 8, y: 4, area: [[8, 4, 8, 4]] },
    { text: 'Blaziowitz', x: 11, y: 4, area: [[11, 4, 11, 4]] },
    { text: 'Puntowitz', x: 6, y: 5, area: [[6, 5, 6, 5]] },
    { text: 'Austerlitz', x: 20, y: 5, area: [[20, 5, 20, 5]] },
    { text: 'Stare Vinohrady', x: 11, y: 6, area: [[11, 6, 11, 6]] },
    { text: 'Kobelnitz', x: 5, y: 7, area: [[5, 7, 5, 7]] },
    { text: 'Pratzen', x: 9, y: 7, area: [[9, 7, 9, 7]] },
    { text: 'Krzenowitz', x: 16, y: 7, area: [[16, 7, 16, 7]] },
    { text: 'Pratzeberg', x: 8, y: 9, area: [[8, 9, 8, 9]] },
    { text: 'Pratzen Heights', aka: ['the heights'], x: 10, y: 8, area: [[8, 5, 12, 11, 'h*']] },
    { text: 'Goldbach', x: 7, y: 4, area: [[4, 0, 7, 14, '~F']] },
    { text: 'Sokolnitz', x: 5, y: 11, area: [[5, 10, 5, 11]] },
    { text: 'Vienna road', x: 0.5, y: 11, area: [[0, 11, 0, 11]] },
    { text: 'Telnitz', x: 5, y: 13, area: [[5, 13, 5, 13]] },
    { text: 'Aujest', x: 8, y: 13, area: [[8, 13, 8, 13]] },
    { text: 'Satschan pond', aka: ['the ponds'], x: 7.5, y: 14, area: [[2, 14, 9, 14, 'w']] },
  ],
  firstSide: 'allies',
  // how good these are for their kind, from -3 to 3 (src/engine/veterans.ts)
  quality: {
    // Friant's men came some 70 miles in two days, and went straight into the fight
    f_heudelet: 1, f_lochet: 1, f_kister: 1,
  },
  // the plan was Weyrother's and the wish to fight the Tsar's: Kutuzov had the command and did not use it (Danilevsky, Langeron)
  chief: { france: 'napoleon', allies: 'tsar' },
  // 40 minutes a turn, from the march of the columns at seven to dark, soon after four
  clock: { from: 7, each: 2 / 3 },
  turnLimit: 14,
  turnLimitWinner: 'allies',
  nightfall: 'Night falls at half past four. The French have not taken the Pratzen Heights, and the Prussians are a day nearer.',
  dark: { until: 2, cut: 0.35, fog: true },
  skies: { 3: 'clear', 4: 'clear', 5: 'clear', 11: 'cloudy' },
  needsAll: ['france'],
  noRoutWhileWaiting: ['france'],
  routThreshold: { france: 0.2, allies: 0.2 },
  objectives: [
    { id: 'pratzeberg', name: 'Pratzeberg', x: 8, y: 9, owner: 'allies', capturedBy: 'france' },
    { id: 'vinohrady', name: 'Stare Vinohrady', x: 11, y: 6, owner: 'allies', capturedBy: 'france' },
    { id: 'vienna-road', name: 'Vienna road', x: 0, y: 11, owner: 'france', capturedBy: 'allies', worth: 6 },
    { id: 'schlapanitz', name: 'Schlapanitz', x: 4, y: 3, owner: 'france', capturedBy: 'allies' },
  ],

  units: [
    // ---- France: Soult's Fourth Corps. Saint-Hilaire and Vandamme are over the brook in the fog, as they were by seven ----
    { id: 'f_morand', side: 'france', type: 'voltigeur', name: "Morand's Brigade", leader: 'Gen. Charles Morand', x: 8, y: 6, order: wait3 },
    { id: 'f_thiebault', side: 'france', type: 'fusilier', name: "Thiébault's Brigade", leader: 'Gen. Paul Thiébault', x: 7, y: 7, order: wait3 },
    { id: 'f_vare', side: 'france', type: 'fusilier', name: "Varé's Brigade", leader: 'Gen. Louis Varé', x: 8, y: 5, order: wait3 },
    { id: 'f_schiner', side: 'france', type: 'voltigeur', name: "Schiner's Brigade", leader: 'Gen. Joseph Schiner', x: 10, y: 4, order: wait3 },
    { id: 'f_ferey', side: 'france', type: 'fusilier', name: "Ferey's Brigade", leader: 'Gen. Claude Ferey', x: 9, y: 4, order: wait3 },
    { id: 'f_candras', side: 'france', type: 'fusilier', name: "Candras's Brigade", leader: 'Gen. Jacques Candras', x: 8, y: 4, order: wait3 },
    { id: 'f_guns4', side: 'france', type: 'fieldgun', name: "Twelve-Pounders of Soult's Corps", leader: 'Gunners of the Fourth Corps', x: 6, y: 5, order: wait(4) },
    // Legrand has the whole brook from Kobelnitz to Telnitz
    { id: 'f_levasseur', side: 'france', type: 'fusilier', name: "Levasseur's Brigade", leader: 'Gen. Victor Levasseur', x: 5, y: 7, order: stay(2) },
    { id: 'f_merle', side: 'france', type: 'voltigeur', name: "Merle's Brigade", leader: 'Gen. Pierre Merle', x: 5, y: 11, order: stay() },
    { id: 'f_fery', side: 'france', type: 'fusilier', name: '3rd Regiment of the Line', leader: 'Gen. Jean-Baptiste Féry', x: 5, y: 13, order: stay() },
    { id: 'f_margaron', side: 'france', type: 'hussar', name: "Margaron's Light Horse", leader: 'Gen. Pierre Margaron', x: 3, y: 12, order: stay(3) },
    // ---- France: Lannes on the left, by the high road ----
    { id: 'f_claparede', side: 'france', type: 'voltigeur', name: "Claparède's Brigade", leader: 'Gen. Michel Claparède', x: 9, y: 0, order: stay() },
    { id: 'f_santon', side: 'france', type: 'fieldgun', name: 'Guns on the Santon', leader: 'Gunners of the Fifth Corps', x: 8, y: 0, order: stay(0) },
    { id: 'f_beker', side: 'france', type: 'fusilier', name: "Beker's Brigade", leader: 'Gen. Nicolas Beker', x: 9, y: 1, order: wait(4) },
    { id: 'f_valhubert', side: 'france', type: 'fusilier', name: "Valhubert's Brigade", leader: 'Gen. Roger Valhubert', x: 8, y: 2, order: wait(4) },
    { id: 'f_demont', side: 'france', type: 'fusilier', name: "Demont's Brigade", leader: 'Gen. Joseph Demont', x: 9, y: 2, order: wait(4) },
    { id: 'f_debilly', side: 'france', type: 'fusilier', name: "Debilly's Brigade", leader: 'Gen. Jean-Louis Debilly', x: 9, y: 3, order: wait(4) },
    // ---- France: Murat's cavalry ----
    { id: 'f_kellermann', side: 'france', type: 'hussar', name: "Kellermann's Hussars", leader: 'Gen. François Kellermann', x: 10, y: 3, order: wait(4, 2) },
    { id: 'f_nansouty', side: 'france', type: 'cuirassier', name: "Nansouty's Cuirassiers", leader: 'Gen. Étienne Nansouty', x: 8, y: 3, order: wait(4, 2) },
    { id: 'f_hautpoul', side: 'france', type: 'cuirassier', name: "D'Hautpoul's Cuirassiers", leader: "Gen. Jean d'Hautpoul", x: 6, y: 1, order: wait(4, 2) },
    { id: 'f_walther', side: 'france', type: 'dragoon', name: "Walther's Dragoons", leader: 'Gen. Frédéric Walther', x: 5, y: 1, order: wait(4, 2) },
    // ---- France: Bernadotte, and the reserve about the Zuran ----
    { id: 'f_rivaud', side: 'france', type: 'fusilier', name: "Rivaud's Division", leader: 'Gen. Olivier Rivaud', x: 6, y: 4, order: wait(4) },
    { id: 'f_drouet', side: 'france', type: 'fusilier', name: "Drouet's Division", leader: 'Gen. Jean-Baptiste Drouet', x: 5, y: 4, order: wait(5) },
    { id: 'f_guard', side: 'france', type: 'guardsman', name: 'Grenadiers and Chasseurs of the Guard', leader: 'Marshal Jean-Baptiste Bessières', x: 6, y: 2, order: wait(6) },
    { id: 'f_guardhorse', side: 'france', type: 'hussar', name: 'Horse of the Guard', leader: 'Gen. Jean Rapp', x: 6, y: 3, order: wait(5, 2) },
    { id: 'f_guardguns', side: 'france', type: 'horsegun', name: 'Horse Guns of the Guard', leader: 'Gunners of the Guard', x: 5, y: 3, order: wait(5, 2) },
    { id: 'f_oudinot', side: 'france', type: 'guardsman', name: "Oudinot's Grenadiers", leader: 'Gen. Nicolas Oudinot', x: 5, y: 2, order: wait(6) },

    // ---- Allies: Kienmayer's Austrians, out in front of the left wing ----
    { id: 'a_szeklers', side: 'allies', type: 'voltigeur', people: 'austria', name: 'Szekler Border Infantry', leader: 'Gen. Georg Carneville', x: 7, y: 13 },
    { id: 'a_hussars', side: 'allies', type: 'hussar', people: 'austria', name: "Kienmayer's Hussars", leader: 'Lt. Field Marshal Michael von Kienmayer', x: 7, y: 12 },
    // ---- Allies: the first three columns, on their way down from the heights ----
    { id: 'a_lowis', side: 'allies', type: 'fusilier', name: "Löwis's Brigade", leader: 'Gen. Friedrich von Löwis', x: 8, y: 12 },
    { id: 'a_urusov', side: 'allies', type: 'fusilier', name: "Urusov's Brigade", leader: 'Gen. Alexander Urusov', x: 9, y: 13 },
    { id: 'a_kiev', side: 'allies', type: 'guardsman', name: 'Kiev Grenadiers', leader: 'Lt. Gen. Dmitry Dokhturov', x: 9, y: 12 },
    { id: 'a_guns1', side: 'allies', type: 'fieldgun', name: 'Guns of the First Column', leader: 'Gunners of the First Column', x: 10, y: 13 },
    { id: 'a_jagers', side: 'allies', type: 'voltigeur', name: '8th Jaegers', leader: 'Colonel of the 8th Jaegers', x: 7, y: 11 },
    { id: 'a_olsufiev', side: 'allies', type: 'fusilier', name: "Olsufiev's Brigade", leader: 'Gen. Zakhar Olsufiev', x: 7, y: 10 },
    { id: 'a_skamensky', side: 'allies', type: 'fusilier', name: "S. Kamensky's Brigade", leader: 'Gen. Sergei Kamensky', x: 8, y: 10 },
    { id: 'a_muller', side: 'allies', type: 'fusilier', name: "Müller's Brigade", leader: 'Gen. Ivan Müller', x: 7, y: 9 },
    { id: 'a_wimpfen', side: 'allies', type: 'fusilier', name: "Wimpfen's Brigade", leader: 'Lt. Gen. Ignaty Przhebishevsky', x: 9, y: 9 },
    { id: 'a_guns3', side: 'allies', type: 'fieldgun', name: 'Guns of the Third Column', leader: 'Gunners of the Third Column', x: 9, y: 10 },
    // ---- Allies: the fourth column, held up behind the village by the cavalry that crossed its road ----
    { id: 'a_repninsky', side: 'allies', type: 'fusilier', name: "Repninsky's Brigade", leader: 'Gen. Sergei Repninsky', x: 11, y: 8, order: wait3 },
    { id: 'a_berg', side: 'allies', type: 'fusilier', name: "Berg's Brigade", leader: 'Gen. Grigory Berg', x: 12, y: 7, order: wait3 },
    { id: 'a_rottermund', side: 'allies', type: 'fusilier', people: 'austria', name: "Rottermund's Brigade", leader: 'Gen. Franz Rottermund', x: 12, y: 8, order: wait3 },
    { id: 'a_jurczek', side: 'allies', type: 'fusilier', people: 'austria', name: "Jurczek's Brigade", leader: 'Gen. Franz von Jurczek', x: 13, y: 7, order: wait3 },
    { id: 'a_guns4', side: 'allies', type: 'fieldgun', people: 'austria', name: 'Guns of the Fourth Column', leader: 'Gunners of the Fourth Column', x: 13, y: 8, order: wait3 },
    // ---- Allies: Liechtenstein's cavalry, riding back to where it should have been ----
    { id: 'a_hohenlohe', side: 'allies', type: 'cuirassier', people: 'austria', name: "Hohenlohe's Cuirassiers", leader: 'Prince Friedrich of Hohenlohe', x: 13, y: 5, order: wait(5, 2) },
    { id: 'a_uhlans', side: 'allies', type: 'hussar', name: "Grand Duke Constantine's Uhlans", leader: 'Gen. Yegor Meller-Zakomelsky', x: 12, y: 4, order: wait(5, 2) },
    { id: 'a_uvarov', side: 'allies', type: 'dragoon', name: "Uvarov's Horse", leader: 'Lt. Gen. Fyodor Uvarov', x: 13, y: 4, order: wait(5, 2) },
    // ---- Allies: Bagration on the high road ----
    { id: 'a_dolgorukov', side: 'allies', type: 'voltigeur', name: "Dolgorukov's Jaegers", leader: 'Prince Mikhail Dolgorukov', x: 13, y: 2, order: wait(5) },
    { id: 'a_nkamensky', side: 'allies', type: 'fusilier', name: 'Arkhangelgorod Regiment', leader: 'Gen. Nikolai Kamensky', x: 14, y: 1, order: wait(5) },
    { id: 'a_engelhardt', side: 'allies', type: 'fusilier', name: "Engelhardt's Brigade", leader: 'Prince Pyotr Bagration', x: 14, y: 2, order: wait(5) },
    { id: 'a_wittgenstein', side: 'allies', type: 'hussar', name: "Wittgenstein's Hussars", leader: 'Gen. Peter Wittgenstein', x: 14, y: 0, order: wait(5, 2) },
    { id: 'a_voropaitsky', side: 'allies', type: 'dragoon', name: "Voropaitsky's Horse", leader: 'Gen. Voropaitsky', x: 15, y: 2, order: wait(5, 2) },
    { id: 'a_cossacks', side: 'allies', type: 'cossack', name: "Chaplits's Cossacks", leader: 'Gen. Yefim Chaplits', x: 13, y: 0, order: wait(5, 2) },
    { id: 'a_guns5', side: 'allies', type: 'horsegun', name: "Bagration's Horse Guns", leader: 'Gunners of the right wing', x: 15, y: 1, order: wait(5, 2) },
    // ---- Allies: the Russian Imperial Guard, coming up as the reserve ----
    { id: 'a_preobrazhensky', side: 'allies', type: 'guardsman', name: 'Preobrazhensky Guards', leader: 'Grand Duke Constantine', x: 15, y: 4, order: wait(6) },
    { id: 'a_semenovsky', side: 'allies', type: 'guardsman', name: 'Semenovsky and Izmailovsky Guards', leader: 'Lt. Gen. Pyotr Maliutin', x: 16, y: 4, order: wait(6) },
    { id: 'a_horseguards', side: 'allies', type: 'dragoon', name: 'Horse Guards', leader: 'Lt. Gen. Andrei Kologrivov', x: 16, y: 3, order: wait(6, 2) },
    { id: 'a_guardhussars', side: 'allies', type: 'hussar', name: 'Guard Hussars', leader: 'Lt. Gen. Andrei Kologrivov', x: 17, y: 3, order: wait(6, 2) },
    { id: 'a_guardguns', side: 'allies', type: 'horsegun', name: 'Horse Guns of the Russian Guard', leader: 'Gunners of the Russian Guard', x: 17, y: 4, order: wait(6, 2) },
  ],

  reinforcements: [
    {
      // Davout marched 70 miles in two days. His men came in by the hour, and were in action from about nine
      turn: 3, side: 'france', from: 'west',
      units: [
        { id: 'f_bourcier', side: 'france', type: 'dragoon', name: "Bourcier's Dragoons", leader: 'Gen. François Bourcier', x: 0, y: 13, order: stay(4) },
        { id: 'f_heudelet', side: 'france', type: 'fusilier', name: "Friant's Men (Heudelet)", leader: 'Gen. Étienne Heudelet', x: 0, y: 12, order: { kind: 'defend', x: 3, y: 13, radius: 2 } },
      ],
    },
    {
      turn: 4, side: 'france', from: 'west',
      units: [
        { id: 'f_lochet', side: 'france', type: 'fusilier', name: "Friant's Men (Lochet)", leader: 'Gen. Louis Friant', x: 0, y: 10, order: { kind: 'defend', x: 3, y: 11, radius: 2 } },
        { id: 'f_kister', side: 'france', type: 'fusilier', name: "Friant's Men (Kister)", leader: 'Gen. Georges Kister', x: 0, y: 11, order: { kind: 'defend', x: 3, y: 10, radius: 2 } },
      ],
    },
  ],

  characters: [
    { id: 'napoleon', name: 'Emperor Napoleon', title: 'Emperor of the French', side: 'france', at: 'f_guard', king: true, units: ['f_guard', 'f_oudinot'] },
    { id: 'berthier', name: 'Marshal Berthier', title: 'Chief of staff', side: 'france', at: 'f_guard' },
    { id: 'soult', name: 'Marshal Soult', title: 'Fourth Corps', side: 'france', units: ['f_thiebault', 'f_guns4', 'f_vare', 'f_levasseur'], bonus: { kind: 'attack', name: 'Up the Pratzen' } },
    { id: 'saint-hilaire', name: 'General Saint-Hilaire', title: 'Division, Fourth Corps', side: 'france', units: ['f_morand', 'f_thiebault'] },
    { id: 'vandamme', name: 'General Vandamme', title: 'Division, Fourth Corps', side: 'france', units: ['f_ferey', 'f_schiner', 'f_candras'], bonus: { kind: 'attack', name: 'Straight at them' } },
    { id: 'legrand', name: 'General Legrand', title: 'Division, Fourth Corps', side: 'france', units: ['f_merle', 'f_fery'], bonus: { kind: 'defend', name: 'Every village twice' } },
    { id: 'davout', name: 'Marshal Davout', title: 'Third Corps', side: 'france', at: { x: 0, y: 12 }, units: ['f_heudelet', 'f_bourcier'], bonus: { kind: 'defend', name: 'The Iron Marshal' } },
    { id: 'friant', name: 'General Friant', title: 'Division, Third Corps', side: 'france', at: { x: 0, y: 10 }, units: ['f_lochet', 'f_kister'], bonus: { kind: 'march', name: 'Seventy miles in two days' } },
    { id: 'lannes', name: 'Marshal Lannes', title: 'Fifth Corps', side: 'france', units: ['f_beker', 'f_valhubert', 'f_demont', 'f_debilly', 'f_claparede'], bonus: { kind: 'attack', name: 'Always in front' } },
    { id: 'murat', name: 'Marshal Murat', title: 'Cavalry Reserve', side: 'france', units: ['f_nansouty', 'f_hautpoul', 'f_walther', 'f_kellermann'], bonus: { kind: 'march', name: 'The best-dressed man in the army' } },
    { id: 'bernadotte', name: 'Marshal Bernadotte', title: 'First Corps', side: 'france', units: ['f_rivaud', 'f_drouet'] },
    { id: 'bessieres', name: 'Marshal Bessières', title: 'Imperial Guard', side: 'france', units: ['f_guard'] },
    { id: 'rapp', name: 'General Rapp', title: "The Emperor's aide", side: 'france', units: ['f_guardhorse'], bonus: { kind: 'attack', name: 'Bareheaded, with the Mamelukes' } },
    { id: 'oudinot', name: 'General Oudinot', title: 'Grenadier Division', side: 'france', units: ['f_oudinot'] },
    // the next two are made up
    { id: 'grenadier', name: 'Sergeant of the Guard', title: 'Twelve campaigns', side: 'france', at: 'f_guard' },
    { id: 'drummer-boy', name: 'Drummer', title: '36th Regiment of the Line', side: 'france', at: 'f_thiebault' },

    { id: 'tsar', name: 'Tsar Alexander', title: 'Emperor of Russia', side: 'allies', at: 'a_berg', king: true },
    { id: 'kutuzov', name: 'General Kutuzov', title: 'Commander of the Allied army', side: 'allies', units: ['a_repninsky', 'a_berg'], bonus: { kind: 'defend', name: 'In no hurry' } },
    { id: 'francis', name: 'Emperor Francis', title: 'Emperor of Austria', side: 'allies', at: 'a_jurczek' },
    { id: 'weyrother', name: 'General Weyrother', title: 'Austrian chief of staff', side: 'allies', at: 'a_rottermund' },
    { id: 'miloradovich', name: 'General Miloradovich', title: 'Fourth Column, the Russians', side: 'allies', at: 'a_repninsky' },
    { id: 'kollowrat', name: 'General Kollowrat', title: 'Fourth Column, the Austrians', side: 'allies', units: ['a_rottermund', 'a_jurczek'] },
    { id: 'buxhowden', name: 'General Buxhöwden', title: 'Left wing', side: 'allies', units: ['a_lowis', 'a_urusov'] },
    { id: 'dokhturov', name: 'General Dokhturov', title: 'First Column', side: 'allies', units: ['a_kiev'], bonus: { kind: 'defend', name: 'Last to leave' } },
    { id: 'langeron', name: 'General Langeron', title: 'Second Column', side: 'allies', units: ['a_olsufiev', 'a_skamensky', 'a_jagers'] },
    { id: 'przhebishevsky', name: 'General Przhebishevsky', title: 'Third Column', side: 'allies', units: ['a_wimpfen', 'a_muller'] },
    { id: 'kienmayer', name: 'General Kienmayer', title: 'Advance guard of the left wing', side: 'allies', units: ['a_hussars', 'a_szeklers'] },
    { id: 'liechtenstein', name: 'Prince Liechtenstein', title: 'Fifth Column, the cavalry', side: 'allies', units: ['a_hohenlohe', 'a_uhlans', 'a_uvarov'] },
    { id: 'bagration', name: 'Prince Bagration', title: 'Right wing', side: 'allies', units: ['a_engelhardt', 'a_nkamensky', 'a_dolgorukov', 'a_wittgenstein'], bonus: { kind: 'defend', name: 'The rear guard of an army' } },
    { id: 'constantine', name: 'Grand Duke Constantine', title: 'Russian Imperial Guard', side: 'allies', units: ['a_preobrazhensky', 'a_semenovsky', 'a_horseguards'] },
    { id: 'narrator', name: '1805', title: '', side: 'neutral' },
  ],

  briefing: {
    france: [
      'You are Napoleon, Emperor of the French. In front of you, across the Goldbach brook, is the army of two emperors, Alexander of Russia and Francis of Austria. It is larger than yours, and it is on the Pratzen Heights, the best ground on the field, which you had the day before yesterday and gave up.',
      'Your right wing, at the bottom of the map, looks weak because it is. General Legrand has one regiment in the village of Telnitz and one brigade in Sokolnitz. The Allies mean to break through there, reach the Vienna road at the left edge of the map, and cut you off.',
      'The more of them go down to do it, the fewer are left on the heights. The divisions of General Saint-Hilaire and General Vandamme, of Marshal Soult\'s corps, are at the foot of the slope, in the fog. The fog lifts after turn 2. Until then, fire from 2 tiles away or more does 35% less damage.',
      'Marshal Davout has marched seventy miles in two days to join you. His men come in at the bottom left on turns 3 and 4. Hold Telnitz and Sokolnitz until then. If you lose them, hold the bridges behind them: guns, horses and men can cross the Goldbach nowhere else but at one ford.',
      'On your left, at the top of the map, Marshal Lannes has the high road and Marshal Murat the cavalry. Prince Bagration is opposite. Do not let him past the hill called the Santon.',
      'The Guard and General Oudinot\'s grenadiers are beside you on the Zuran, a hill in the top left. They are the best infantry you have. Send them where the day will be decided.',
      'VICTORY: Take both ends of the Pratzen Heights, the Pratzeberg in the south and Stare Vinohrady in the north, with infantry (each takes two or more turns), and hold both at once. You also win if you reduce the Allied army below 20% of its strength.',
      'DEFEAT: If the Allies take the Vienna road or the village of Schlapanitz, behind the middle of your line, or if your army falls below 20% of its strength, or if you do not have both ends of the heights by the end of turn 14, then you will lose. Your army cannot break while Marshal Davout is still on his way.',
    ],
    allies: [
      'You command the army of two emperors, Alexander of Russia and Francis of Austria. General Kutuzov would sooner have waited. The Tsar Alexander would not. You have more men than Napoleon, you have the Pratzen Heights in the middle of the map, and he seems to be about to retreat.',
      'The plan is General Weyrother\'s. The first three columns, under General Buxhöwden, are already coming down from the heights in the bottom half of the map. They are to take the villages of Telnitz and Sokolnitz, cross the Goldbach there, and get behind the French. Beyond it, at the left edge of the map, is the Vienna road.',
      'The French have very little in those villages this morning. They will have more soon: Marshal Davout is reported on the road from Vienna. Be quick.',
      'General Langeron has asked what happens if the French attack the heights while the columns are in the valley. General Weyrother has answered that this case is not foreseen. The fourth column, with General Kutuzov, is all that is left there. The fog in the valley lifts after turn 2.',
      'Prince Bagration has the high road at the top of the map, and Prince Liechtenstein the cavalry between him and the heights. Behind them comes the Russian Imperial Guard, which is your reserve.',
      'The Goldbach can be crossed only at its bridges and at the ford by Sokolnitz castle. Guns on the heights fire 1 tile farther.',
      'VICTORY: Take the Vienna road at the left edge of the map, or the village of Schlapanitz in the top left, with infantry (it takes two or more turns), or reduce the French army below 20% of its strength. You also win if the French do not have both ends of the Pratzen Heights by the end of turn 14: night falls, and the Prussians are on their way to you.',
      'DEFEAT: If the French hold the Pratzeberg and Stare Vinohrady, the two ends of the heights, at the same time, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Moravia, the second of December, 1805, before seven in the morning. The Allied army is on the Pratzen Heights, under the stars. The French are in the valley, under the fog.', places: ['Pratzen Heights'] },
        { speaker: 'narrator', text: "General Weyrother read out his plan at one o'clock last night. It took a long time. General Kutuzov, who commands the army, slept through most of it." },
        { speaker: 'langeron', text: 'General Weyrother, we are all to go down into the valley on the left. What do we do if the enemy attacks us on the heights?', to: 'weyrother', places: ['Pratzen Heights'] },
        { speaker: 'weyrother', text: 'That case is not foreseen.', to: 'langeron' },
        { speaker: 'napoleon', text: 'I watched them yesterday, moving across my front to get around my right. Before tomorrow evening, I said, that army is mine.', to: 'berthier' },
        { speaker: 'berthier', text: 'You did, sire. I have had it copied out six times, with the hour on it.', to: 'napoleon' },
      ],
    },
    {
      id: 'telnitz',
      trigger: 'turnStart',
      when: (s) => s.active === 'france' && s.turn === 1 && !!at(s, 'f_fery'),
      lines: [
        { speaker: 'legrand', text: 'Marshal Soult, I have one regiment in Telnitz, and I believe that I can hear the whole Russian army in front of it. I cannot see them. I hope that they cannot see how few we are.', to: 'soult', places: ['Telnitz'], units: ['f_fery'] },
        { speaker: 'soult', text: 'Hold it as long as you can, General Legrand, and then hold the bridge behind it. Marshal Davout is coming to you from Vienna.', to: 'legrand' },
      ],
    },
    {
      // Prince Volkonsky stood beside them
      id: 'parade_ground',
      trigger: 'turnStart',
      when: (s) => s.active === 'allies' && s.turn === 2 && !!(at(s, 'a_berg') || at(s, 'a_repninsky')),
      lines: [
        { speaker: 'tsar', text: 'Why do you not begin, General Kutuzov? We are not on the parade ground, where one does not start until all the regiments have come up.', to: 'kutuzov' },
        { speaker: 'kutuzov', text: 'Sire, that is just why I do not begin: because we are not on the parade ground. But if you order it.', to: 'tsar' },
      ],
    },
    {
      id: 'sun',
      trigger: 'turnStart',
      when: (s) => s.active === 'france' && s.turn === 2,
      lines: [
        { speaker: 'narrator', text: 'The sun comes up over the Pratzen Heights, large and red. The French will talk about it for the rest of their lives. In the valley the fog is still thick enough to lose a division in, and two divisions are lost in it on purpose.', places: ['Pratzen Heights'] },
        { speaker: 'napoleon', text: 'Marshal Soult, how long do you need to get your divisions to the top of the Pratzen?', to: 'soult' },
        { speaker: 'soult', text: 'Less than twenty minutes, sire. They are at the foot of it, in the fog, where the enemy cannot see them.', to: 'napoleon', units: ['f_morand', 'f_thiebault', 'f_vare', 'f_ferey', 'f_candras', 'f_schiner'] },
        { speaker: 'napoleon', text: 'Then we will give the enemy another quarter of an hour. When he is making a mistake, it would be rude to stop him.', to: 'soult' },
      ],
    },
    {
      id: 'fog_lifts',
      trigger: 'turnStart',
      when: (s) => s.active === 'allies' && s.turn === 3 && !!at(s, 'a_repninsky') && ['f_morand', 'f_thiebault', 'f_vare'].some((id) => !!at(s, id)),
      lines: [
        { speaker: 'miloradovich', text: 'General Kutuzov, the fog is going, and there are French at the foot of the hill. A great many. They have drums.', to: 'kutuzov', units: ['f_morand', 'f_thiebault', 'f_vare'] },
        { speaker: 'kutuzov', text: 'Then the case has now been foreseen. Turn the column to face them, General Miloradovich.', to: 'miloradovich' },
      ],
    },
    {
      id: 'davout_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'france' && s.turn >= 3 && !!at(s, 'f_heudelet'),
      lines: [
        { speaker: 'davout', text: 'Third Corps, or as much of it as could keep up. We left Vienna two days ago and have come seventy miles. The rest are on the road behind me, asleep, and still walking.', units: ['f_heudelet', 'f_bourcier'] },
        { speaker: 'friant', text: 'My three brigades will be here by the hour, Marshal Davout. I have counted those who arrived with the colors. It did not take long.', to: 'davout' },
      ],
    },
    {
      id: 'up_the_pratzen',
      trigger: 'afterAction',
      when: (s) => holds(s, 'pratzeberg', 'france') || holds(s, 'vinohrady', 'france'),
      lines: [
        { speaker: 'saint-hilaire', text: 'Sire, we have one end of the heights. There are Russians in front of us, and Russians behind us in the valley, who have just found out where we are.', to: 'napoleon', places: ['Pratzen Heights'] },
        { speaker: 'napoleon', text: 'Then the Allied army is in two halves, and you are standing on the join. Take the other end.', to: 'saint-hilaire' },
      ],
    },
    {
      id: 'guard_duel',
      trigger: 'turnStart',
      when: (s) => s.active === 'allies' && s.turn === 7 && !!at(s, 'a_preobrazhensky') && !!at(s, 'a_horseguards') && !!at(s, 'f_guardhorse'),
      lines: [
        { speaker: 'constantine', text: 'The Guard was to be the reserve today, and to have nobody in front of it. There seem to be some French in front of it.', units: ['a_preobrazhensky', 'a_semenovsky', 'a_horseguards'] },
        { speaker: 'narrator', text: 'In the real battle the Russian Horse Guards rode down a battalion of the 4th Regiment and took its eagle, the only one that Napoleon lost that day. He sent General Rapp at them with the horsemen of his own Guard. Rapp came back with a saber cut on his head and a Russian prince.' },
        { speaker: 'rapp', text: 'Sire, the horses are saddled, and the men have asked twice whether they are here to watch.', to: 'napoleon', units: ['f_guardhorse'] },
      ],
    },
    {
      id: 'left_behind',
      trigger: 'turnStart',
      when: (s) => s.active === 'allies' && s.turn >= 6 && (holds(s, 'pratzeberg', 'france') || holds(s, 'vinohrady', 'france')) && !!at(s, 'a_kiev'),
      lines: [
        { speaker: 'langeron', text: 'General Buxhöwden, the French are on the heights behind us.', to: 'buxhowden', places: ['Pratzen Heights'] },
        { speaker: 'buxhowden', text: 'General Langeron, you see enemies everywhere.', to: 'langeron' },
        { speaker: 'dokhturov', text: 'I see them too, General Buxhöwden. They are waving a flag at us.', to: 'buxhowden' },
      ],
    },
    {
      id: 'bridges',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'allies' && !u.routed && u.x <= 3 && u.y >= 9),
      lines: [
        { speaker: 'przhebishevsky', text: 'We are over the Goldbach! There is nothing in front of us but fields, General Buxhöwden, and the Vienna road.', to: 'buxhowden', places: ['Vienna road'] },
        { speaker: 'davout', text: 'There is me.', to: '' },
      ],
    },
    {
      id: 'guard_grumbles',
      trigger: 'turnStart',
      when: (s) => s.active === 'france' && s.turn === 8 && at(s, 'f_guard')?.hp === 100,
      lines: [
        { speaker: 'grenadier', text: 'We put on our parade uniforms this morning, sire, by order. We have now stood in them for five hours, and nobody has got them dirty.', to: 'napoleon', units: ['f_guard'] },
        { speaker: 'napoleon', text: 'The Guard decides the battle, Sergeant. Sometimes it does so by standing where everybody can see it.', to: 'grenadier' },
        { speaker: 'narrator', text: 'In the real battle twenty battalions of the French reserve did not fire a shot. The Guard wept with rage, says the bulletin, which is not a reliable witness, but the Guard was known to complain.' },
      ],
    },
    {
      id: 'allies_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'allies') < 0.5,
      lines: [
        { speaker: 'francis', text: 'Tsar Alexander, I have lost to this man five times, and I believe that I know the signs.', to: 'tsar' },
        { speaker: 'tsar', text: 'General Weyrother, what does the plan say about this?', to: 'weyrother' },
        { speaker: 'weyrother', text: 'It is on page nine, sire. Page nine is about the pursuit.', to: 'tsar' },
      ],
    },
    {
      id: 'france_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'france') < 0.5,
      lines: [
        { speaker: 'berthier', text: 'Sire, half of the army is down, and Paris is 700 miles behind us.', to: 'napoleon' },
        { speaker: 'napoleon', text: 'Then do not send the bulletin yet, Berthier. Change the numbers.', to: 'berthier' },
      ],
    },
  ],

  outro: {
    france: [
      { speaker: 'napoleon', text: 'Soldiers, I am pleased with you. When you are home again, it will be enough to say, "I was at the battle of Austerlitz," and people will answer, "There is a brave man."' },
      { speaker: 'drummer-boy', text: 'I was at the battle of Austerlitz, sire.', to: 'napoleon' },
      { speaker: 'napoleon', text: 'I know. You are standing on it.', to: 'drummer-boy' },
      { speaker: 'narrator', text: 'This is how the real battle went. The French took the Pratzen Heights in the morning, held them against the Russian Guard, and came down on the backs of the three columns in the valley. Some 9,000 French were killed or wounded. The Allies lost about 27,000 or more, and near 180 guns.' },
      { speaker: 'narrator', text: 'Ice on the ponds broke under men and guns who were trying to get away. Napoleon\'s bulletin says that 20,000 drowned. When the ponds were emptied a few days later, two or three bodies were found, and a great many horses. "To lie like a bulletin" became a saying in his own army.' },
      { speaker: 'narrator', text: 'Austria made peace before the end of the month, and the Russians went home.' },
    ],
    allies: [
      { speaker: 'tsar', text: 'General Kutuzov, I told you that they were about to retreat.', to: 'kutuzov' },
      { speaker: 'kutuzov', text: 'You did, sire. You were only a day early.', to: 'tsar' },
      { speaker: 'weyrother', text: 'I should like it noted that everything went according to the plan.', to: '' },
      { speaker: 'langeron', text: 'Not one thing did, General Weyrother.', to: 'weyrother' },
      { speaker: 'narrator', text: 'In the real battle the French took the Pratzen Heights while the Allied left was down in the valley, and broke the army in two. The Tsar Alexander, who had never lost a battle because he had never been in one, was found that evening under a tree, weeping. General Kutuzov was given the army again seven years later, to stop the same man on the road to Moscow, and was then allowed to take his time.' },
    ],
  },
};
