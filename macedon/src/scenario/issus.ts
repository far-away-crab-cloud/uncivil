// Issus, on the coast of Cilicia, November, 333 BC
//
// One tile is roughly 250 yards. The two armies had marched past each other on opposite sides of the Amanus mountains, and
// Darius had come down onto the coast behind Alexander, who turned round and marched back north to meet him. So here north is
// on the right: the Macedonians come from the left as in the other battles, the sea (which was on their left hand) is along the
// top of the map, and the mountains (on their right) along the bottom. Alexander and the right wing are at the bottom, as always.
//
// The Macedonian order of battle is Arrian's (Anabasis 2.8.1 to 2.9.4). He names five brigades of the phalanx and says that
// Craterus commanded the infantry of the left: Craterus's own brigade is taken to have stood there too, as it did everywhere
// else. The Thessalians began on the right and were sent round behind the phalanx to the left, once it was seen that nearly all
// of the Persian cavalry was by the sea (2.9.1): here they begin on the left. That one of their squadrons was from Pharsalus is
// known from Gaugamela (3.11.10), not from here.
//
// What the writers do not agree on:
//   - Where. The Pinarus is either the Payas or the Deli Çay, seven miles apart. Callisthenes, who was there, gave the plain
//     fourteen stades from the sea to the hills, a mile and a half (Polybius 12.17), which fits the Payas better.
//   - Numbers. Arrian and Plutarch give Darius 600,000 men, Diodorus and Justin 500,000, Curtius 312,000. Arrian's 30,000 hired
//     Greeks and 60,000 Cardaces (2.8.5 to 2.8.6) could not have stood in a mile and a half, as Polybius already said. Modern
//     estimates of the whole army run from 50,000 to 100,000, and of the Greeks from 10,000 to 12,000. Alexander had 30,000 to 40,000.
//   - The Cardaces. Arrian calls them hoplites; others take them for light infantry. They broke at the first charge either way.
//   - The Persian commanders. Arrian names none but Darius. Nabarzanes with the cavalry by the sea, Thymondas with the Greeks
//     and Aristomedes with the foot on the left are Curtius's (3.9.1 to 3.9.3), and Oxathres before the chariot is Diodorus's
//     (17.34.2) and Curtius's (3.11.8). The armored horse is Curtius's too (3.11.15).
//   - The stockade. Arrian has Darius fence the bank with a palisade where it was not steep (2.10.1). Nobody else mentions it.
//   - Who wounded Alexander in the thigh. Chares said Darius himself; Plutarch doubts it, because Alexander's own letter about
//     the battle did not say (Alexander 20.8 to 20.9).
//
// What ends it here: the Great King's flight (`heart`), as at Gaugamela. Evening, with Darius still across the only road to
// Macedon, is a Persian victory.
//
// Dialog is dramatized. That Amyntas, a Macedonian who had gone over to Darius, advised him to stay on the plain at Sochi, and
// that the courtiers said otherwise, is Arrian's (2.6.3 to 2.6.6). Alexander's order to Parmenion not to let go of the sea is
// Arrian's (2.8.4). That the horses of the Great King's chariot were wounded and nearly carried him into the enemy, and that a
// second chariot was brought, is Diodorus's (17.34.6). What Alexander says in the Great King's tent is as Plutarch gives it
// (20.13). The story of the Great King's mother and Hephaestion is told by Arrian, who does not vouch for it (2.12.6 to 2.12.8).
// The rest is made up.
//
// Main sources: Arrian, Anabasis 2.6 to 2.13; Curtius 3.8 to 3.12; Diodorus 17.32 to 17.37; Plutarch, Alexander 20 to 21;
// Polybius 12.17 to 12.22; A. B. Bosworth, A Historical Commentary on Arrian's History of Alexander, volume 1 (1980).
//
// Map legend:  .=plain  w=the sea  h=mountainside, steep bank  F=Pinarus, waded  W=stockade  t=Issus  *=Darius's chariot  ^=the mountains

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const guard = (x: number, y: number, radius = 1, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });

export const ISSUS: Scenario = {
  id: 'issus-333bc',
  title: 'Issus',
  date: 'November, 333 BC',
  blurb:
    'Darius, the Great King of Persia, has come to deal with Alexander himself. The two armies have marched past each other on opposite sides of a mountain range, and the Great King has come down onto the coast behind the Macedonians, across their only road home. ' +
    'He has chosen a plain a mile and a half wide, between the sea and the mountains. Most of his army is standing behind the rest of it.',
  terrainNames: { water: 'the sea', ford: 'Pinarus, knee deep', town: 'Issus', hill: 'steep ground', fort: 'stockade', objective: 'objective' },
  width: 22,
  height: 15,
  map: [
    'wwwwwwwwwwwwwwwwwwwwww',
    '............F......tt.',
    '............F.........',
    '............F.........',
    '............Fh........',
    '............FW........',
    '............Fh........',
    '............Fh..*.....',
    '............FW........',
    '............Fh........',
    '............Fh........',
    '............F.........',
    '............F.........',
    'hh........hhF....hhh..',
    '^^^^^^^^hhhhF^^^^^^^^^',
  ],
  labels: [
    { text: 'Pinarus', aka: ['the stream', 'the river'], x: 12, y: 1.2, area: [[12, 1, 12, 14]] },
    { text: 'The sea', aka: ['the Gulf of Issus', 'the water'], x: 5, y: 0, area: [[0, 0, 21, 0]] },
    { text: 'The stockade', aka: ['the palisade', 'the stakes'], x: 13.6, y: 4.6, area: [[13, 5, 13, 8, 'W']] },
    { text: 'The mountainside', aka: ['the hillside', 'the spur'], x: 10.5, y: 13.6, area: [[10, 13, 11, 14, 'h']] },
    { text: 'Issus', aka: ['the town'], x: 19.5, y: 1.6, area: [[19, 1, 20, 1]] },
  ],
  firstSide: 'macedon',
  chief: { macedon: 'alexander', persia: 'darius' },
  turnLimit: 10,
  // from two in the afternoon to five, when it is dark there in November
  clock: { from: 14, each: 0.3 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [{ id: 'chariot', name: "Darius's chariot", x: 16, y: 7, owner: 'persia', capturedBy: 'macedon' }],
  heart: {
    persia: { unit: 'p_kinsmen', lost: 'The Great King has left his chariot, his shield and his bow, and fled on a horse. His army has seen him go.', routs: true },
  },
  nightfall: 'It is dark, and the Great King is still in his chariot behind the Pinarus, across the only road to Macedon. King Alexander has the sea on one side of him, the mountains on the other, and nothing to eat.',

  units: [
    // ---- Macedon, the left wing under Parmenion, by the sea (the top of the map): Arrian 2.8.9, 2.9.1 to 2.9.3 ----
    { id: 'm_allied', side: 'macedon', type: 'lighthorse', name: 'Allied Greek Horse', leader: 'Officers of the allies', x: 9, y: 1, order: guard(9, 1, 2) },
    { id: 'm_thessalians', side: 'macedon', type: 'lancer', name: 'Thessalians', leader: 'Philip, son of Menelaus', x: 9, y: 2, order: guard(9, 2, 2) },
    { id: 'm_pharsalus', side: 'macedon', type: 'lancer', name: 'Thessalians of Pharsalus', leader: 'Officers of the Thessalians', x: 8, y: 2, order: guard(8, 2, 2) },
    { id: 'm_cretans', side: 'macedon', type: 'archer', name: 'Cretan Archers', leader: 'Officers of the Cretans', x: 10, y: 3, order: guard(10, 3, 2) },
    { id: 'm_thracians', side: 'macedon', type: 'javelin', name: 'Thracian Javelineers', leader: 'Sitalces', x: 9, y: 3, order: guard(9, 3, 2) },
    // ---- the phalanx, six brigades, from left to right ----
    { id: 'm_craterus', side: 'macedon', type: 'pike', name: "Craterus's Phalanx", leader: 'Craterus', x: 9, y: 4 },
    { id: 'm_meleager', side: 'macedon', type: 'pike', name: "Meleager's Phalanx", leader: 'Meleager', x: 9, y: 5 },
    // (the son of Seleucus, who was killed here with 120 Macedonians of note: Arrian 2.10.7)
    { id: 'm_ptolemy', side: 'macedon', type: 'pike', name: "Ptolemy's Phalanx", leader: 'Ptolemy, son of Seleucus', x: 9, y: 6 },
    { id: 'm_amyntas', side: 'macedon', type: 'pike', name: "Amyntas's Phalanx", leader: 'Amyntas, son of Andromenes', x: 9, y: 7 },
    { id: 'm_perdiccas', side: 'macedon', type: 'pike', name: "Perdiccas's Phalanx", leader: 'Perdiccas', x: 9, y: 8 },
    { id: 'm_coenus', side: 'macedon', type: 'pike', name: "Coenus's Phalanx", leader: 'Coenus', x: 9, y: 9 },
    // ---- the right wing under Alexander, by the mountains (the bottom of the map) ----
    { id: 'm_hypaspists', side: 'macedon', type: 'guard', name: 'Hypaspists', leader: 'Nicanor', x: 9, y: 10 },
    { id: 'm_companions', side: 'macedon', type: 'lancer', name: 'Companions', leader: 'Philotas', x: 9, y: 11 },
    { id: 'm_royal', side: 'macedon', type: 'hero', name: 'Royal Squadron', leader: 'Cleitus the Black', x: 9, y: 12 },
    { id: 'm_archers', side: 'macedon', type: 'archer', name: 'Macedonian Archers', leader: 'Antiochus', x: 10, y: 11 },
    { id: 'm_prodromoi', side: 'macedon', type: 'lighthorse', name: 'Scouts and Paeonians', leader: 'Protomachus', x: 10, y: 12 },
    // sent against the Persians on the mountainside (2.9.2)
    { id: 'm_agrianians', side: 'macedon', type: 'javelin', name: 'Agrianians', leader: 'Attalus', x: 8, y: 13 },
    // ---- behind the whole line (2.9.3) ----
    { id: 'm_mercs', side: 'macedon', type: 'hoplite', name: 'Greek Mercenaries', leader: 'Officers of the mercenaries', x: 7, y: 7 },

    // ---- Persia, the cavalry by the sea (the top of the map): Arrian 2.8.10; Curtius 3.9.1, 3.11.15 ----
    { id: 'p_nabarzanes', side: 'persia', type: 'lancer', name: "Nabarzanes's Horse", leader: 'Nabarzanes', x: 13, y: 1, order: guard(10, 1, 2) },
    { id: 'p_persians', side: 'persia', type: 'lancer', name: 'Persian Horse', leader: 'Officers of the Persians', x: 13, y: 2, order: guard(10, 2, 2) },
    { id: 'p_armoured', side: 'persia', type: 'lancer', name: 'Armored Horse', leader: 'Officers of the Great King', x: 13, y: 3, under: 'riders and horses covered in plates of iron, as Curtius describes them', order: guard(10, 3, 2) },
    { id: 'p_medes', side: 'persia', type: 'lighthorse', name: 'Median Horse', leader: 'Officers of the Medes', x: 14, y: 2, order: guard(10, 2, 3) },
    { id: 'p_archers1', side: 'persia', type: 'archer', name: 'Persian Archers, Right', leader: 'Officers of the archers', x: 14, y: 3, order: guard(14, 3, 1) },
    // ---- the center, behind the steep bank and the stockade: Arrian 2.8.5 to 2.8.6 ----
    { id: 'p_cardaces1', side: 'persia', type: 'levy', name: 'Cardaces, Right', leader: 'Officers of the Cardaces', x: 13, y: 4, order: guard(13, 4, 1) },
    { id: 'p_greeks1', side: 'persia', type: 'hoplite', name: 'Hired Greeks, First', leader: 'Thymondas, son of Mentor', x: 13, y: 5, order: guard(13, 5, 1) },
    { id: 'p_greeks2', side: 'persia', type: 'hoplite', name: 'Hired Greeks, Second', leader: 'Amyntas, son of Antiochus', x: 13, y: 6, order: guard(13, 6, 1) },
    { id: 'p_greeks3', side: 'persia', type: 'hoplite', name: 'Hired Greeks, Third', leader: 'Bianor of Acarnania', x: 13, y: 7, order: guard(13, 7, 1) },
    { id: 'p_greeks4', side: 'persia', type: 'hoplite', name: 'Hired Greeks, Fourth', leader: 'Officers of the hired Greeks', x: 13, y: 8, order: guard(13, 8, 1) },
    { id: 'p_cardaces2', side: 'persia', type: 'levy', name: 'Cardaces, Middle', leader: 'Officers of the Cardaces', x: 13, y: 9, order: guard(13, 9, 1) },
    { id: 'p_cardaces3', side: 'persia', type: 'levy', name: 'Cardaces, Left', leader: 'Officers of the Cardaces', x: 13, y: 10, order: guard(13, 10, 1) },
    // ---- the left wing, toward the mountains: Curtius 3.9.3, 3.9.5 ----
    { id: 'p_archers2', side: 'persia', type: 'archer', name: 'Persian Archers, Left', leader: 'Officers of the archers', x: 13, y: 11, order: guard(13, 11, 1) },
    { id: 'p_aristomedes', side: 'persia', type: 'levy', name: "Aristomedes's Foot", leader: 'Aristomedes of Pherae', x: 13, y: 12, order: guard(13, 12, 1) },
    { id: 'p_hyrcanians', side: 'persia', type: 'lighthorse', name: 'Hyrcanian Horse', leader: 'Officers of the Hyrcanians', x: 14, y: 12, order: guard(14, 12, 2) },
    // the men sent along the mountainside, who got behind the Macedonian right and did nothing there (Arrian 2.8.7, 2.9.2)
    { id: 'p_hill1', side: 'persia', type: 'levy', name: 'Men on the Mountainside', leader: 'Officers of the Great King', x: 10, y: 14, order: stay(2) },
    { id: 'p_hill2', side: 'persia', type: 'javelin', name: 'Mountainside Javelineers', leader: 'Officers of the Great King', x: 11, y: 13, order: stay(2) },
    // ---- the Great King, behind the middle of the line: Arrian 2.8.11; Diodorus 17.34.2 ----
    { id: 'p_kinsmen', side: 'persia', type: 'hero', name: "King's Kinsmen", leader: 'Darius, the Great King', x: 16, y: 7, order: stay(0) },
    { id: 'p_oxathres', side: 'persia', type: 'lancer', name: 'Horse Guard', leader: 'Oxathres', x: 15, y: 7, order: guard(15, 7, 1) },
    { id: 'p_apple', side: 'persia', type: 'guard', name: 'Apple Bearers', leader: 'Officers of the royal guard', x: 14, y: 7, under: 'the spear butts of the royal guard are golden apples', order: guard(14, 7, 1) },
  ],

  reinforcements: [],

  characters: [
    { id: 'alexander', name: 'Alexander', title: 'King of Macedon', side: 'macedon', face: 'alexander', units: ['m_royal'], inPerson: true, bonus: { kind: 'attack', name: 'Leads the charge himself' } },
    { id: 'parmenion', name: 'Parmenion', title: 'General, commanding the left wing', side: 'macedon', face: 'parmenion', units: ['m_thessalians', 'm_pharsalus', 'm_allied', 'm_cretans', 'm_thracians'], bonus: { kind: 'defend', name: 'Sixty-six years old, and never yet surprised' } },
    { id: 'philotas', name: 'Philotas', title: 'Commander of the Companion cavalry', side: 'macedon', face: 'philotas', units: ['m_companions'] },
    { id: 'cleitus', name: 'Cleitus the Black', title: 'Commander of the Royal Squadron', side: 'macedon', face: 'cleitus', units: ['m_royal'] },
    { id: 'nicanor', name: 'Nicanor', title: 'Commander of the Hypaspists', side: 'macedon', face: 'nicanor', units: ['m_hypaspists'] },
    { id: 'craterus', name: 'Craterus', title: 'Commander of the infantry of the left', side: 'macedon', face: 'craterus', units: ['m_craterus', 'm_meleager', 'm_ptolemy'] },
    { id: 'coenus', name: 'Coenus', title: 'Commander of a brigade of the phalanx', side: 'macedon', face: 'coenus', units: ['m_coenus'] },
    { id: 'darius', name: 'Darius', title: 'Great King of Persia', side: 'persia', face: 'darius', units: ['p_kinsmen', 'p_apple'], inPerson: true, at: "Darius's chariot" },
    { id: 'nabarzanes', name: 'Nabarzanes', title: 'Commander of the cavalry by the sea', side: 'persia', face: 'nabarzanes', units: ['p_nabarzanes', 'p_persians', 'p_armoured', 'p_medes'], bonus: { kind: 'attack', name: 'Nearly all of the cavalry, in one place' } },
    { id: 'oxathres', name: 'Oxathres', title: 'Brother of the Great King', side: 'persia', face: 'oxathres', units: ['p_oxathres'], bonus: { kind: 'defend', name: 'Stands in front of his brother' } },
    { id: 'thymondas', name: 'Thymondas', title: 'Commander of the hired Greeks', side: 'persia', face: 'thymondas', units: ['p_greeks1', 'p_greeks3', 'p_greeks4'] },
    { id: 'amyntas', name: 'Amyntas', title: 'A Macedonian in the Great King\'s service', side: 'persia', face: 'amyntas', units: ['p_greeks2'] },
    { id: 'herald', name: 'Herald of the Macedonians', title: '', side: 'macedon', face: 'herald' },
    { id: 'persian-herald', name: 'Herald of the Great King', title: '', side: 'persia', face: 'persian-herald' },
    { id: 'narrator', name: '333 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Alexander, King of Macedon. Darius, the Great King of Persia, is behind the Pinarus with his army, across your only road home. The sea is at the top of the map and the mountains are at the bottom: he cannot get round you, and has no room to use his numbers.',
      'The Pinarus can be waded anywhere. A tile of it takes 2 of a unit\'s movement, and a unit standing in the water has no cover.',
      'The middle of his bank is steep, which gives whoever stands on it 2 stars of cover, and in two places he has built a stockade, which gives 3 and which horses can only cross slowly. The Greeks he has hired stand there. His bank is level at the bottom of the map, in front of you, where his archers and his levies are.',
      'Your phalanx is in the middle: six brigades with pikes. An enemy that attacks one from the tile in front of it does 30% less damage. An enemy at its side or behind it does much more, so do not let the brigades come apart at the stream.',
      'Nearly all of his cavalry is at the top of the map, by the sea, and will cross the Pinarus against General Parmenion, who has the Thessalians. He needs to last until you are through.',
      'There are Persians on the mountainside to the right of your line, a little behind it. The Agrianians are there to deal with them.',
      "VICTORY: If the King's Kinsmen are destroyed or routed, the Great King flees and you have won at once. You also win if your infantry captures Darius's chariot (it takes two or more turns), or if you reduce the Persian army below 20% of its strength.",
      'DEFEAT: If your army falls below 20% of its strength, or if the Great King is still in his chariot at the end of turn 10, when it is dark, then you will lose.',
    ],
    persia: [
      'You are Darius, the Great King of Persia. You have come down onto the coast behind Alexander of Macedon and cut his only road home. He has turned round, and is in front of you on the other bank of the Pinarus.',
      'The plain is a mile and a half wide, with the sea at the top of the map and the mountains at the bottom. Your army is far larger than his, and most of it has no room to stand in the line.',
      'The middle of your bank is steep, which gives whoever stands on it 2 stars of cover, and the two stockades give 3. The Greeks you have hired hold it. His phalanx will come at them: an attack on a brigade of it from the tile in front does 30% less damage, so come at its sides while it climbs out of the stream.',
      'Nearly all of your cavalry is at the top of the map, by the sea, under Nabarzanes. There is room for horses there. Send it across the Pinarus against the Thessalians, and behind his phalanx if it breaks them.',
      'Your left, at the bottom of the map, is archers and levies on level ground, and Alexander is opposite it with the Companions. The men you sent along the mountainside are behind his right wing.',
      "You are in your chariot behind the middle, with the King's Kinsmen. VICTORY: If you are still there at the end of turn 10, when it is dark, or if you reduce the Macedonian army below 20% of its strength, then you have won.",
      "DEFEAT: If the King's Kinsmen are destroyed or routed, your army sees you go, and you have lost at once. You also lose if Macedonian infantry captures your chariot, or if your army falls below 20% of its strength.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'The coast of Cilicia, an afternoon in November. For two days the armies have marched past each other on opposite sides of the mountains. The Great King has come down behind the Macedonians, and stands across their road home, behind a stream called the Pinarus.', places: ['Pinarus'] },
        { speaker: 'parmenion', text: 'King Alexander, the sea is on my left and the mountains are on your right, and there is a mile and a half between them. Whatever he has brought, he cannot get round us here.', to: 'alexander', places: ['The sea'] },
        { speaker: 'alexander', text: 'Parmenion, he had a plain in Syria wide enough for all of it, and he left it to come and look for me. Keep your left on the water, whatever happens.', to: 'parmenion', places: ['The sea'] },
        { speaker: 'narrator', text: 'The Great King had been advised to stay on his plain, by a Macedonian who had gone over to him. His courtiers had said that King Alexander was hiding in the mountains and would be trampled by the cavalry. They were more pleasant to listen to.' },
      ],
    },
    {
      id: 'amyntas_said',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 1,
      lines: [
        { speaker: 'darius', text: 'Nabarzanes, take the cavalry across the stream by the sea, and break his left wing. There is room for horses there.', to: 'nabarzanes', places: ['The sea'] },
        { speaker: 'amyntas', text: 'Great King, I said at Sochi that he would come to you wherever you were. I am glad to have been right about it. I had hoped to be right about it at Sochi.', to: 'darius' },
      ],
    },
    {
      id: 'by_the_sea',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'persia' && u.type === 'lancer' && !u.routed && u.x <= 11 && u.y <= 4),
      lines: [
        { speaker: 'narrator', text: 'The Persian cavalry is across the Pinarus by the sea, armored men on armored horses. The Thessalians give way in front of it and come back at its sides, which is how Thessalians fight.', places: ['The sea'], units: ['m_thessalians'] },
      ],
    },
    {
      id: 'the_mountainside',
      trigger: 'afterAction',
      when: (s) => ['p_hill1', 'p_hill2'].some((id) => { const u = at(s, id); return !u || u.routed || u.hp < 70; }),
      lines: [
        { speaker: 'narrator', text: 'The Persians on the mountainside have gone higher up it, and are watching from there. They were sent to get behind the Macedonian right wing. They got there, and nobody had told them what came next.', places: ['The mountainside'] },
      ],
    },
    {
      id: 'the_gap',
      trigger: 'afterAction',
      when: (s) => s.units.filter((u) => u.side === 'macedon' && u.type === 'pike' && u.hp < 60).length >= 2,
      lines: [
        { speaker: 'narrator', text: 'The phalanx has come apart at the stream. The right of it went ahead with the king, the left could not climb the bank, and the Greeks in Persian pay have got into the gap. Greeks and Macedonians have wanted to do this to each other for some time.', places: ['The stockade'] },
        { speaker: 'craterus', text: 'King Alexander, the hired Greeks are in among my brigades. I would be glad of whatever is on the far side of them, as soon as it can turn round.', to: 'alexander' },
      ],
    },
    {
      id: 'darius_near',
      trigger: 'afterAction',
      when: (s) => { const k = at(s, 'p_kinsmen'); return !!k && s.units.some((u) => u.side === 'macedon' && !u.routed && Math.abs(u.x - k.x) + Math.abs(u.y - k.y) <= 2); },
      lines: [
        { speaker: 'oxathres', text: 'Great King, my horsemen are in front of your chariot, and they will stay there. The horses of the chariot have been hit, and want to be somewhere else.', to: 'darius', places: ["Darius's chariot"] },
        { speaker: 'darius', text: 'Oxathres, have the other chariot brought up. The lighter one.', to: 'oxathres' },
      ],
    },
    {
      id: 'macedon_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.5,
      lines: [
        { speaker: 'parmenion', text: 'King Alexander, half of the army is down, and the Great King is still between us and Macedon.', to: 'alexander' },
        { speaker: 'alexander', text: 'Then he is standing in the right place to be asked for the road, Parmenion.', to: 'parmenion' },
      ],
    },
    {
      id: 'persia_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5,
      lines: [
        { speaker: 'nabarzanes', text: 'Great King, half of the men in the line are gone. The rest of the army would like to take their place, and cannot get past the ones who are running away.', to: 'darius' },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'narrator', text: 'That evening King Alexander is shown the Great King\'s tent: the bath, the gold basins, the couches, the table laid for dinner, the smell of spices.' },
      { speaker: 'alexander', text: 'So this, it seems, is what it is to be a king.', to: 'parmenion' },
      { speaker: 'narrator', text: 'In the real battle King Alexander broke the Persian left wing and turned on the hired Greeks, who had got into a gap in the phalanx. The Great King fled in his chariot, and then on a horse, leaving his shield, his bow and his cloak. His mother, his wife and his children were taken in the camp. The next morning, it is said, his mother bowed to Hephaestion, who was the taller, and King Alexander told her that she had made no mistake: Hephaestion was an Alexander too.' },
    ],
    persia: [
      { speaker: 'darius', text: 'Nabarzanes, he has the sea on one side of him, the mountains on the other and my army in front. Tell him that I will hear his envoys in the morning.', to: 'nabarzanes' },
      { speaker: 'nabarzanes', text: 'I will tell him, Great King. He did not strike me as a man who sends envoys.', to: 'darius' },
      { speaker: 'narrator', text: 'In the real battle the Persian left wing broke at the first charge, and the Great King fled when the Macedonians came near his chariot. His cavalry by the sea, which was winning, rode off when it heard. His family was taken in the camp. Some 8,000 of the hired Greeks marched away in good order, found ships at Tripolis, and burned the ones they did not need.' },
    ],
  },
};
