// The Granicus, in Hellespontine Phrygia, May, 334 BC
//
// One tile is roughly 300 yards. East is on the right, as at Gaugamela: the Macedonians came from the Hellespont in the west, and
// the satraps waited on the east bank. So the Macedonian right wing, where Alexander rode, is at the bottom of the map, and
// Parmenion's left wing at the top. The river could be waded along its whole length, but its far bank was steep (Arrian 1.13.4,
// 1.14.4): here every tile of it but the two ends is a ford, and the bank behind it is high ground.
//
// The Macedonian order of battle is Arrian's (Anabasis 1.14.1 to 1.14.3). He names Craterus's brigade twice, on the right and on
// the left of the phalanx, which is taken for a slip of the pen: here it stands once, on the left. The Greek allies and the
// mercenaries on foot are not in his line, and are not here.
//
// What the writers do not agree on:
//   - When. Arrian has Alexander attack at once, late in the day, against Parmenion's advice (1.13). Diodorus has him wait and
//     cross at dawn, unopposed, and fight on the far side (17.19). This battle is Arrian's.
//   - The Persian line. Arrian gives the commanders (1.12.8) and puts the cavalry along the bank with the Greeks in Persian pay
//     on higher ground behind it (1.14.4). Which people stood where is Diodorus's (17.19.4): Memnon and Arsames on the left,
//     then Arsites with the Paphlagonians and Spithridates with the Hyrcanians, and on the right the Medes, Rheomithres and the
//     Bactrians. The horse of Niphates and of Petines are named after two commanders on Arrian's list, whose men nobody names.
//   - Numbers. Arrian: 20,000 Persian horse and nearly 20,000 hired Greeks on foot. Diodorus: 10,000 horse and 100,000 foot.
//     Modern estimates of the Greeks run from 4,000 to 6,000. Alexander had some 13,000 foot and 5,000 horse on the field.
//   - Who struck Alexander. Arrian: Rhoesaces cut through his helmet, and Spithridates had his arm raised behind him when
//     Cleitus cut it off at the shoulder (1.15.7). Diodorus gives the two brothers the other way round (17.20).
//   - The Greeks in Persian pay. Plutarch says they asked for terms and Alexander refused (16.13); Arrian that they stood where
//     they were, "more from amazement than from steady resolve" (1.16.2), and were cut down but for 2,000 prisoners.
//
// What ends it here: evening, with the satraps still on their bank, is a Persian victory. The attack began late in the day.
//
// Dialog is dramatized. What Alexander says to Parmenion before the battle is Arrian's report of it (1.13.6), in other words,
// and Memnon's advice and Arsites's answer are Arrian's too (1.12.9 to 1.12.10). The words on the armor sent to Athens are as
// Arrian gives them (1.16.7). That the Macedonian kings did not go to war in the month of Daesius, and what Alexander did about
// it, is Plutarch's (16.2). The rest is made up.
//
// Main sources: Arrian, Anabasis 1.12 to 1.16; Plutarch, Alexander 16; Diodorus 17.18 to 17.21;
// A. B. Bosworth, A Historical Commentary on Arrian's History of Alexander, volume 1 (1980).
//
// Map legend:  .=plain  h=high ground  ~=Granicus, too deep  F=Granicus, waded  t=village  *=the ridge where the hired Greeks stand

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const guard = (x: number, y: number, radius = 1, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });

export const GRANICUS: Scenario = {
  id: 'granicus-334bc',
  title: 'The Granicus',
  date: 'May, 334 BC',
  blurb:
    'Alexander of Macedon is twenty-one, and has been in Asia for a few weeks. The satraps of the western provinces have gathered their cavalry and the Greeks in their pay behind a river called the Granicus, three days from the Hellespont. ' +
    'It is late in the afternoon. General Parmenion thinks that the river will still be there in the morning.',
  terrainNames: { river: 'Granicus, too deep to wade', ford: 'Granicus, waist deep', town: 'village', hill: 'high ground', objective: 'objective' },
  width: 22,
  height: 15,
  map: [
    '..........~...........',
    '..........Fh.......tt.',
    'h.........Fh..........',
    'hh........Fh..........',
    '..........F....hh.....',
    '..........Fh...hh.....',
    '..........Fh...hh.....',
    '..........Fh...h*.....',
    '..........Fh...hh.....',
    '..........F....hh.....',
    'h.........Fh...hh.....',
    'hh........Fh..........',
    'h.........Fh..........',
    '..........Fh..........',
    '..........~...........',
  ],
  labels: [
    { text: 'Granicus', aka: ['the river', 'the stream'], x: 10, y: 0.2, area: [[10, 0, 10, 14]] },
    { text: 'The far bank', aka: ['the bank', 'their bank', 'the east bank'], x: 11.5, y: 13.6, area: [[11, 1, 11, 13, 'h']] },
    { text: 'The ridge', aka: ['the high ground behind the river'], x: 16, y: 3.6, area: [[15, 4, 16, 10]] },
  ],
  firstSide: 'macedon',
  chief: { macedon: 'alexander', persia: 'arsites' },
  turnLimit: 9,
  // from four in the afternoon to about half past seven, when the sun sets there in May
  clock: { from: 16, each: 0.4 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [{ id: 'ridge', name: 'The ridge', x: 16, y: 7, owner: 'persia', capturedBy: 'macedon' }],
  nightfall: 'It is dark, and the satraps are still on their bank of the Granicus. General Parmenion said that the river would still be there in the morning. So will they.',

  units: [
    // ---- Macedon, the right wing under Alexander (the bottom of the map): Arrian 1.14.1 ----
    { id: 'm_archers', side: 'macedon', type: 'archer', name: 'Macedonian Archers', leader: 'Officers of the archers', x: 8, y: 13 },
    { id: 'm_agrianians', side: 'macedon', type: 'javelin', name: 'Agrianians', leader: 'Attalus', x: 7, y: 13 },
    { id: 'm_companions', side: 'macedon', type: 'lancer', name: 'Companions', leader: 'Philotas', x: 8, y: 12 },
    { id: 'm_royal', side: 'macedon', type: 'hero', name: 'Royal Squadron', leader: 'Cleitus the Black', x: 7, y: 12 },
    // the squadron that went into the river first, with the scouts and the Paeonians (1.14.6)
    { id: 'm_socrates', side: 'macedon', type: 'lancer', name: "Socrates's Squadron", leader: 'Ptolemy, son of Philip', x: 8, y: 11, under: 'one squadron of the Companions, whose turn it was to lead that day' },
    { id: 'm_prodromoi', side: 'macedon', type: 'lighthorse', name: 'Scouts and Paeonians', leader: 'Amyntas, son of Arrhabaeus', x: 7, y: 11 },
    { id: 'm_hypaspists', side: 'macedon', type: 'guard', name: 'Hypaspists', leader: 'Nicanor', x: 8, y: 10 },
    // ---- the phalanx, six brigades, from right to left ----
    { id: 'm_perdiccas', side: 'macedon', type: 'pike', name: "Perdiccas's Phalanx", leader: 'Perdiccas', x: 8, y: 9 },
    { id: 'm_coenus', side: 'macedon', type: 'pike', name: "Coenus's Phalanx", leader: 'Coenus', x: 8, y: 8 },
    { id: 'm_amyntas', side: 'macedon', type: 'pike', name: "Amyntas's Phalanx", leader: 'Amyntas, son of Andromenes', x: 8, y: 7 },
    { id: 'm_philip', side: 'macedon', type: 'pike', name: "Philip's Phalanx", leader: 'Philip, son of Amyntas', x: 8, y: 6 },
    { id: 'm_meleager', side: 'macedon', type: 'pike', name: "Meleager's Phalanx", leader: 'Meleager', x: 8, y: 5 },
    { id: 'm_craterus', side: 'macedon', type: 'pike', name: "Craterus's Phalanx", leader: 'Craterus', x: 8, y: 4 },
    // ---- the left wing under Parmenion (the top of the map) ----
    { id: 'm_thracians', side: 'macedon', type: 'lighthorse', name: 'Thracian Horse', leader: 'Agathon', x: 8, y: 3 },
    { id: 'm_allied', side: 'macedon', type: 'lighthorse', name: 'Allied Greek Horse', leader: 'Philip, son of Menelaus', x: 8, y: 2 },
    { id: 'm_thessalians', side: 'macedon', type: 'lancer', name: 'Thessalians', leader: 'Calas', x: 8, y: 1 },

    // ---- Persia, the cavalry on the bank, from their left (the bottom of the map): Diodorus 17.19.4 ----
    { id: 'p_memnon', side: 'persia', type: 'lancer', name: "Memnon's Horse", leader: 'Memnon of Rhodes', x: 11, y: 13, order: guard(11, 13, 1) },
    { id: 'p_cilicians', side: 'persia', type: 'lancer', name: 'Cilician Horse', leader: 'Arsames', x: 11, y: 12, order: guard(11, 12, 1) },
    { id: 'p_paphlagonians', side: 'persia', type: 'lighthorse', name: 'Paphlagonians', leader: 'Arsites', x: 11, y: 11, order: guard(11, 11, 1) },
    { id: 'p_hyrcanians', side: 'persia', type: 'lancer', name: 'Hyrcanians', leader: 'Spithridates', x: 11, y: 10, order: guard(11, 10, 1) },
    // the Great King's son-in-law and the nobles round him, who rode at Alexander in a wedge (Arrian 1.15.7)
    { id: 'p_nobles', side: 'persia', type: 'lancer', name: 'Persian Nobles', leader: 'Mithridates', x: 12, y: 11 },
    { id: 'p_niphates', side: 'persia', type: 'lighthorse', name: 'Horse of Niphates', leader: 'Niphates', x: 11, y: 8, order: guard(11, 8, 1) },
    { id: 'p_petines', side: 'persia', type: 'lighthorse', name: 'Horse of Petines', leader: 'Petines', x: 11, y: 6, order: guard(11, 6, 1) },
    { id: 'p_medes', side: 'persia', type: 'lancer', name: 'Medes', leader: 'Officers of the Medes', x: 11, y: 5, order: guard(11, 5, 1) },
    { id: 'p_rheomithres', side: 'persia', type: 'lighthorse', name: 'Horse of Rheomithres', leader: 'Rheomithres', x: 11, y: 3, order: guard(11, 3, 1) },
    { id: 'p_bactrians', side: 'persia', type: 'lancer', name: 'Bactrians', leader: 'Officers of the Bactrians', x: 11, y: 2, order: guard(11, 2, 1) },
    // ---- the Greeks in Persian pay, on the ridge behind (Arrian 1.14.4) ----
    { id: 'p_greeks1', side: 'persia', type: 'hoplite', name: 'Hired Greeks, First', leader: 'Omares', x: 15, y: 5, order: guard(15, 5, 1) },
    { id: 'p_greeks2', side: 'persia', type: 'hoplite', name: 'Hired Greeks, Second', leader: 'Omares', x: 15, y: 6, order: guard(15, 6, 1) },
    { id: 'p_greeks3', side: 'persia', type: 'hoplite', name: 'Hired Greeks, Third', leader: 'Omares', x: 15, y: 8, order: guard(15, 8, 1) },
    { id: 'p_greeks4', side: 'persia', type: 'hoplite', name: 'Hired Greeks, Fourth', leader: 'Omares', x: 15, y: 9, order: guard(15, 9, 1) },
  ],

  reinforcements: [],

  characters: [
    { id: 'alexander', name: 'Alexander', title: 'King of Macedon', side: 'macedon', face: 'alexander', units: ['m_royal'], inPerson: true, bonus: { kind: 'attack', name: 'Leads the charge himself' } },
    { id: 'parmenion', name: 'Parmenion', title: 'General, commanding the left wing', side: 'macedon', face: 'parmenion', units: ['m_thessalians', 'm_allied', 'm_thracians'], bonus: { kind: 'defend', name: 'Sixty-five years old, and never yet surprised' } },
    { id: 'philotas', name: 'Philotas', title: 'Commander of the Companion cavalry', side: 'macedon', face: 'philotas', units: ['m_companions', 'm_socrates'] },
    { id: 'cleitus', name: 'Cleitus the Black', title: 'Commander of the Royal Squadron', side: 'macedon', face: 'cleitus', units: ['m_royal'] },
    { id: 'nicanor', name: 'Nicanor', title: 'Commander of the Hypaspists', side: 'macedon', face: 'nicanor', units: ['m_hypaspists'] },
    { id: 'craterus', name: 'Craterus', title: 'Commander of a brigade of the phalanx', side: 'macedon', face: 'craterus', units: ['m_craterus'] },
    { id: 'coenus', name: 'Coenus', title: 'Commander of a brigade of the phalanx', side: 'macedon', face: 'coenus', units: ['m_coenus'] },
    { id: 'calas', name: 'Calas', title: 'Commander of the Thessalian cavalry', side: 'macedon', face: 'calas', units: ['m_thessalians'] },
    { id: 'memnon', name: 'Memnon', title: 'of Rhodes, general of the hired Greeks', side: 'persia', face: 'memnon', units: ['p_memnon'], bonus: { kind: 'defend', name: 'Has fought Macedonians before, and won' } },
    { id: 'arsites', name: 'Arsites', title: 'Satrap of Hellespontine Phrygia', side: 'persia', face: 'arsites', units: ['p_paphlagonians'] },
    { id: 'spithridates', name: 'Spithridates', title: 'Satrap of Lydia and Ionia', side: 'persia', face: 'spithridates', units: ['p_hyrcanians'], bonus: { kind: 'attack', name: 'Rides for the king himself' } },
    { id: 'mithridates', name: 'Mithridates', title: 'Son-in-law of the Great King', side: 'persia', face: 'mithridates', units: ['p_nobles'] },
    { id: 'arsames', name: 'Arsames', title: 'Satrap of Cilicia', side: 'persia', face: 'arsames', units: ['p_cilicians'] },
    { id: 'rheomithres', name: 'Rheomithres', title: 'Commander of cavalry on the right wing', side: 'persia', face: 'rheomithres', units: ['p_rheomithres', 'p_medes', 'p_bactrians'] },
    { id: 'omares', name: 'Omares', title: 'Commander of the hired Greeks on foot', side: 'persia', face: 'omares', units: ['p_greeks1', 'p_greeks2', 'p_greeks3', 'p_greeks4'] },
    { id: 'herald', name: 'Herald of the Macedonians', title: '', side: 'macedon', face: 'herald' },
    { id: 'persian-herald', name: 'Herald of the Great King', title: '', side: 'persia', face: 'persian-herald' },
    { id: 'narrator', name: '334 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Alexander, King of Macedon. On the far bank of the Granicus are the satraps of the western provinces with their cavalry. Behind them, on the ridge, stand the Greeks they have hired.',
      'The Granicus can be waded from one end of the map to the other, except at its two ends. A tile of the river takes 2 of a unit\'s movement. A unit standing in the water has no cover.',
      'The far bank is high ground, which gives whoever stands on it 2 stars of cover. It is lower in two places, level with the fourth and the ninth row of the map: there your men climb out onto level ground.',
      'Your phalanx is in the middle: six brigades with pikes. An enemy that attacks one from the tile in front of it does 30% less damage. An enemy at its side or behind it does much more.',
      'Your cavalry is on both wings: the Companions and the Royal Squadron with you at the bottom of the map, the Thessalians with General Parmenion at the top. The Persian commanders will ride at the Royal Squadron, because you are with it.',
      'VICTORY: If your infantry captures the ridge (it takes two or more turns), then you have won. You also win if you reduce the Persian army below 20% of its strength, but it cannot break until your infantry has begun to take the ridge.',
      'DEFEAT: If your army falls below 20% of its strength, or if the satraps still hold the ridge at the end of turn 9, when it is dark, then you will lose.',
    ],
    persia: [
      'You are Arsites, Satrap of Hellespontine Phrygia, and this is your province. Alexander of Macedon has crossed into it with some eighteen thousand men, and is on the other bank of the Granicus.',
      'The Granicus can be waded from one end of the map to the other, except at its two ends, but slowly: a tile of it takes 2 of a unit\'s movement. A unit standing in the water has no cover.',
      'Your cavalry stands on your bank, which is high ground and gives 2 stars of cover. It is lower in two places, level with the fourth and the ninth row of the map. Hit his men while they are in the water, and do not go down into it after them.',
      'His phalanx is in the middle. An attack on a brigade of it from the tile in front does 30% less damage: come at its sides as it climbs out.',
      'The Greeks you have hired stand on the ridge behind you, and Memnon of Rhodes, who commands them, is on your left with his own horse. Alexander is opposite him, with the Royal Squadron.',
      'VICTORY: If you still hold the ridge at the end of turn 9, when it is dark, or if you reduce the Macedonian army below 20% of its strength, then you have won.',
      'DEFEAT: If Macedonian infantry captures the ridge, then you will lose. You also lose if your army falls below 20% of its strength, but it cannot break until Macedonian infantry has begun to take the ridge.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Hellespontine Phrygia, three days from the sea, late on an afternoon in May. The Macedonian army has marched all day and has come to a river with the Persians on the other side of it.', places: ['Granicus'] },
        { speaker: 'parmenion', text: 'King Alexander, the banks are steep and the day is nearly over. Camp here. They have no infantry to speak of in front, and will not stay the night so close to ours. We can cross at dawn with nobody watching.', to: 'alexander' },
        { speaker: 'alexander', text: 'Parmenion, I crossed the Hellespont without getting my feet wet. I would be ashamed to be stopped by this.', to: 'parmenion', places: ['Granicus'] },
        { speaker: 'narrator', text: 'It was also the month of Daesius, in which the kings of Macedon did not go to war. King Alexander had dealt with that in the morning, by ordering the month to be called something else.' },
      ],
    },
    {
      id: 'memnon_said',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 1,
      lines: [
        { speaker: 'memnon', text: 'Satrap Arsites, I said at the council that we should burn the crops and fall back, and let him starve in front of us. He has more infantry than we have, and it is better than ours.', to: 'arsites' },
        { speaker: 'arsites', text: 'And I said, Memnon, that I would not see one house burned that belongs to my people. He is a boy with a river in front of him. Hold your bank.', to: 'memnon', places: ['The far bank'] },
      ],
    },
    {
      id: 'in_the_river',
      trigger: 'afterAction',
      when: (s) => s.units.filter((u) => u.side === 'macedon' && u.x === 10).length >= 3,
      lines: [
        { speaker: 'narrator', text: 'The Macedonians are in the Granicus, up to their waists, and the Persians on the bank above them are throwing javelins down into the water.', places: ['Granicus'] },
      ],
    },
    {
      id: 'the_helmet',
      trigger: 'afterAction',
      when: (s) => { const r = at(s, 'm_royal'); return !!r && r.hp < 70 && r.x >= 10; },
      lines: [
        { speaker: 'narrator', text: 'A Persian noble has cut through the helmet of King Alexander, who has killed him for it. A second is behind the king with his arm raised.', units: ['m_royal'] },
        { speaker: 'cleitus', text: 'King Alexander, that arm is on the ground now, and the sword with it. You might look behind you once in a while.', to: 'alexander' },
      ],
    },
    {
      id: 'greeks_wait',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'macedon' && !u.routed && u.x >= 13),
      lines: [
        { speaker: 'narrator', text: 'The hired Greeks on the ridge have not moved since the battle began. Nobody has sent them an order. Most of the men who could have sent one are busy on the bank.', places: ['The ridge'] },
      ],
    },
    {
      id: 'macedon_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.5,
      lines: [
        { speaker: 'parmenion', text: 'King Alexander, half of the army is down, and the river is behind us now as well as in front of us.', to: 'alexander' },
        { speaker: 'alexander', text: 'Then we had better not go back through it, Parmenion.', to: 'parmenion' },
      ],
    },
    {
      id: 'persia_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5,
      lines: [
        { speaker: 'memnon', text: 'Satrap Arsites, half of your cavalry is gone, and he is on our bank. I would not mention the council again, except that I am going to.', to: 'arsites' },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'alexander', text: 'Parmenion, send three hundred sets of Persian armor to Athens, for the temple of Athena. Have it written on them: Alexander, son of Philip, and the Greeks, except the Spartans, from the barbarians who live in Asia.', to: 'parmenion' },
      { speaker: 'parmenion', text: 'Except the Spartans, King Alexander. They will enjoy that in Sparta.', to: 'alexander' },
      { speaker: 'narrator', text: 'In the real battle the Persian cavalry broke once its commanders were dead, and the hired Greeks were surrounded on their ridge: 2,000 of them were sent to Macedon in chains, to work the land. Arrian counts 115 Macedonian dead. Memnon got away. Arsites got away too, and killed himself, because the plan had been his.' },
    ],
    persia: [
      { speaker: 'arsites', text: 'Memnon, you may tell the Great King that the Macedonian came as far as my river.', to: 'memnon' },
      { speaker: 'memnon', text: 'I will, Satrap Arsites. I will leave out what I said at the council.', to: 'arsites' },
      { speaker: 'narrator', text: 'In the real battle King Alexander crossed the Granicus that afternoon, and the satraps lost their cavalry, their hired Greeks and most of their commanders. Sardis opened its gates without a fight. Memnon was given command of the whole coast, and held it for a year, until he died of a fever.' },
    ],
  },
};
