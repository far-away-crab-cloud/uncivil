// The Hydaspes, in the Punjab, 326 BC
//
// One tile is roughly 250 yards. The Hydaspes is the Jhelum. Porus held the far bank with his elephants, and no horse would
// swim toward them. Alexander left Craterus in the camp opposite, marched seventeen miles upstream in a thunderstorm at night,
// and crossed by a wooded island with part of the army. The battle here begins when he has come down the bank and found Porus
// drawn up across his way. The Macedonians come from the left as in the other battles: they are marching downstream, so the
// river is on their right, along the bottom of the map, and Craterus's camp is beyond it, opposite the ford.
//
// The Macedonian order of battle is Arrian's (Anabasis 5.12.2, 5.13.4, 5.16.3): the Royal Squadron, the cavalry regiments of
// Hephaestion, Perdiccas, Demetrius and Coenus, the horse from Bactria and Sogdiana, the Dahae horse archers, the Hypaspists,
// two brigades of the phalanx, the archers and the Agrianians. Seleucus, Antigenes and Tauron commanded the foot. Craterus had
// his own regiment, the brigades of Alcetas and Polyperchon and 5,000 Indians from Taxila, with orders to cross only when the
// elephants had gone from the bank in front of him (5.11.3 to 5.11.4).
//
// What the writers do not agree on:
//   - When. Arrian gives the Athenian month Munychion, April or May (5.19.3), and also says that it was after the summer
//     solstice, when the rivers were in flood (5.9.4). Both cannot be right. The battle is dated May here, with the rain.
//   - Porus's army. Arrian: 4,000 horse, 300 chariots, 200 elephants and 30,000 foot (5.15.4). Diodorus: 50,000 foot, 3,000
//     horse, more than 1,000 chariots and 130 elephants (17.87.2). Curtius: 30,000 foot, 300 chariots and 85 elephants (8.13.6).
//     Plutarch: 20,000 foot and 2,000 horse (Alexander 62.1).
//   - Porus's son. Ptolemy said he was sent ahead with 2,000 horse and 120 chariots, and was killed; Aristobulus said 60
//     chariots, and that he could have stopped the crossing and did not (Arrian 5.14.3 to 5.15.2). He is dead before this
//     battle begins.
//   - What Coenus did. Arrian sends him "to the right" with two regiments (5.16.3). Whether that is the Indian right, round
//     behind their line, or Alexander's own right, has been argued ever since. Here he starts opposite the Indian right, at the
//     top of the map.
//   - Losses. Arrian: nearly 20,000 Indian foot and 3,000 horse, all the chariots, and 310 Macedonians (5.18.2 to 5.18.3).
//     Diodorus: 12,000 Indians killed and 9,000 taken, with 80 elephants, and nearly 1,000 Macedonians (17.89.1 to 17.89.3).
//   - Bucephalus. He died of his wounds (Plutarch 61.1, as most said) or of old age, at thirty (Onesicritus, in the same place).
//
// The chariots are the kind the game has: Porus's carried six men each and had no scythes (Curtius 8.14.2 to 8.14.3). They
// stuck in the mud after the storm, which the soft ground here does to them.
//
// What ends it here: Porus's elephant, the unit his army cannot fight on without (`heart`). He does not run as Darius did, so
// it has to be destroyed. The end of turn 10 with Porus still fighting is an Indian victory: that limit is the game's, for
// an army that has not slept, with a river in flood behind it.
//
// Dialog is dramatized. That Porus was wounded in the right shoulder, the one place his armour left bare, that he drove at
// Taxiles with a javelin when Taxiles was sent to him, and what he and Alexander said to each other afterwards, are Arrian's
// (5.18.4 to 5.19.3). That the elephants, crowded together, did as much harm to their own side and backed away "like ships
// backing water" is Arrian's too (5.17.5 to 5.17.7). The rest is made up.
//
// Main sources: Arrian, Anabasis 5.8 to 5.19; Curtius 8.13 to 8.14; Diodorus 17.87 to 17.89; Plutarch, Alexander 60 to 62;
// A. B. Bosworth, A Historical Commentary on Arrian's History of Alexander, volume 2 (1995).
//
// Map legend:  .=plain  f=woods  u=soft ground  w=the Hydaspes  F=the ford by the camps  t=Porus's camp  *=Porus's standard

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const guard = (x: number, y: number, radius = 1, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });

export const HYDASPES: Scenario = {
  id: 'hydaspes-326bc',
  title: 'The Hydaspes',
  date: 'May, 326 BC',
  blurb:
    'Porus, a king in the Punjab, has refused to submit, and holds the far bank of the Hydaspes with two hundred elephants. King Alexander has crossed seventeen miles upstream, at night, in a thunderstorm, with a third of his army. ' +
    'Porus has turned to meet him. The horses have never seen an elephant, and have made their opinion clear.',
  // the second side here is not Persian
  sides: {
    persia: { name: 'Indian', they: 'the Indians', many: true, theirs: "the Indians'", heads: 'Indians', cause: 'Indian army', brief: 'Ind.', letter: 'I', home: 'In the Punjab' },
  },
  terrainNames: { water: 'the Hydaspes', ford: 'the ford', town: "Porus's camp", woods: 'woods', mud: 'ground soft with rain', objective: 'objective' },
  width: 22,
  height: 13,
  map: [
    '....ff..........ff....',
    '......................',
    '.........u............',
    '......................',
    '..........uu..........',
    '................*.....',
    '.........u............',
    '......................',
    '..........u........tt.',
    '......................',
    'uuuuuuuuuuuuuuuuuuuuuu',
    'wwwwwwwwwwwwwwwwFFwwww',
    'wwwwwwwwwwwwwwwwFFwwww',
  ],
  labels: [
    { text: 'The Hydaspes', aka: ['the river', 'the water'], x: 6, y: 11.5, area: [[0, 11, 21, 12, 'w']] },
    { text: 'The ford', aka: ['the crossing'], x: 16.5, y: 11.2, area: [[16, 11, 17, 12]] },
    { text: 'The soft ground', aka: ['the mud', 'the bank'], x: 4, y: 10, area: [[0, 10, 21, 10]] },
    { text: "Porus's camp", aka: ['the camp'], x: 19.5, y: 8.6, area: [[19, 8, 20, 8]] },
  ],
  firstSide: 'macedon',
  turnLimit: 10,
  // from nine in the morning, after a night's march and a crossing, to two in the afternoon
  clock: { from: 9, each: 0.5 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [{ id: 'standard', name: "Porus's standard", x: 16, y: 5, owner: 'persia', capturedBy: 'macedon' }],
  heart: {
    persia: { unit: 'p_porus', lost: 'Porus has been hit in the right shoulder, the one place his armour left bare, and his elephant has turned away at last. The Indians who are still standing have seen it.' },
  },
  nightfall: 'It is afternoon, and Porus is still on his elephant in the middle of his line. King Alexander has an army that has not slept since the night before last, and a river in flood behind it.',

  units: [
    // ---- Macedon: Coenus, with two regiments of cavalry, opposite the Indian right (the top of the map): Arrian 5.16.3 ----
    { id: 'm_coenus', side: 'macedon', type: 'lancer', name: "Coenus's Regiment", leader: 'Coenus', x: 5, y: 1 },
    { id: 'm_demetrius', side: 'macedon', type: 'lancer', name: "Demetrius's Regiment", leader: 'Demetrius, son of Althaemenes', x: 5, y: 2 },
    // ---- the foot, under Seleucus, Antigenes and Tauron: 5.13.4, 5.16.3 ----
    { id: 'm_agrianians', side: 'macedon', type: 'javelin', name: 'Agrianians', leader: 'Officers of the Agrianians', x: 6, y: 3 },
    { id: 'm_cleitus', side: 'macedon', type: 'pike', name: "Cleitus's Phalanx", leader: 'Cleitus the White', x: 5, y: 4 },
    { id: 'm_antigenes', side: 'macedon', type: 'pike', name: "Coenus's Phalanx", leader: 'Antigenes', x: 5, y: 5, under: 'the brigade Coenus raised, led today by Antigenes while Coenus is with the cavalry' },
    { id: 'm_hypaspists', side: 'macedon', type: 'guard', name: 'Hypaspists', leader: 'Seleucus', x: 5, y: 6 },
    { id: 'm_archers', side: 'macedon', type: 'archer', name: 'Archers', leader: 'Tauron', x: 6, y: 5 },
    // ---- the cavalry of the right, by the river (the bottom of the map), with the king: 5.12.2, 5.16.2 to 5.16.4 ----
    { id: 'm_perdiccas', side: 'macedon', type: 'lancer', name: "Perdiccas's Regiment", leader: 'Perdiccas', x: 5, y: 7 },
    { id: 'm_hephaestion', side: 'macedon', type: 'lancer', name: "Hephaestion's Regiment", leader: 'Hephaestion', x: 5, y: 8 },
    { id: 'm_royal', side: 'macedon', type: 'lancer', name: 'Royal Squadron', leader: 'Alexander, on Bucephalus', x: 5, y: 9 },
    { id: 'm_bactrians', side: 'macedon', type: 'lighthorse', name: 'Bactrian and Sogdian Horse', leader: 'Officers of the Bactrians', x: 4, y: 8 },
    // sent ahead to shoot at the Indian left before the charge (5.16.4)
    { id: 'm_dahae', side: 'macedon', type: 'horsearcher', name: 'Dahae Horse Archers', leader: 'Officers of the Dahae', x: 7, y: 9 },

    // ---- The Indians: the elephants, a hundred feet apart in front of the whole line: Arrian 5.15.5 ----
    { id: 'p_elephants1', side: 'persia', type: 'elephant', name: 'Elephants, Right', leader: 'Officers of King Porus', x: 13, y: 3, order: guard(13, 3, 1) },
    { id: 'p_elephants2', side: 'persia', type: 'elephant', name: 'Elephants, Middle', leader: 'Officers of King Porus', x: 13, y: 5, order: guard(13, 5, 1) },
    { id: 'p_elephants3', side: 'persia', type: 'elephant', name: 'Elephants, Left', leader: 'Officers of King Porus', x: 13, y: 7, order: guard(13, 7, 1) },
    // ---- the foot behind them, in the gaps, with bows as tall as a man: 5.15.5 to 5.15.7; Arrian, Indica 16 ----
    { id: 'p_foot1', side: 'persia', type: 'levy', name: 'Indian Foot, First', leader: 'Officers of King Porus', x: 14, y: 2, order: guard(14, 2, 1) },
    { id: 'p_bows1', side: 'persia', type: 'archer', name: 'Indian Bowmen, Right', leader: 'Officers of King Porus', x: 14, y: 3, order: guard(14, 3, 1) },
    { id: 'p_foot2', side: 'persia', type: 'levy', name: 'Indian Foot, Second', leader: 'Officers of King Porus', x: 14, y: 4, order: guard(14, 4, 1) },
    { id: 'p_bows2', side: 'persia', type: 'archer', name: 'Indian Bowmen, Middle', leader: 'Officers of King Porus', x: 14, y: 5, order: guard(14, 5, 1) },
    { id: 'p_foot3', side: 'persia', type: 'levy', name: 'Indian Foot, Third', leader: 'Officers of King Porus', x: 14, y: 6, order: guard(14, 6, 1) },
    { id: 'p_bows3', side: 'persia', type: 'archer', name: 'Indian Bowmen, Left', leader: 'Officers of King Porus', x: 14, y: 7, order: guard(14, 7, 1) },
    { id: 'p_foot4', side: 'persia', type: 'levy', name: 'Indian Foot, Fourth', leader: 'Officers of King Porus', x: 14, y: 8, order: guard(14, 8, 1) },
    // ---- the wings: cavalry, with the chariots in front of it: 5.15.7 ----
    { id: 'p_chariots1', side: 'persia', type: 'chariot', name: 'War Chariots, Right', leader: 'Officers of King Porus', x: 13, y: 1, under: 'six men to a chariot: two with shields, two archers and two drivers who throw javelins, as Curtius counts them' },
    { id: 'p_horse1', side: 'persia', type: 'lighthorse', name: 'Indian Horse, Right', leader: 'Officers of King Porus', x: 14, y: 1, order: guard(14, 1, 2) },
    { id: 'p_horse2', side: 'persia', type: 'lighthorse', name: 'Indian Horse, Right Reserve', leader: 'Officers of King Porus', x: 15, y: 1, order: guard(15, 1, 2) },
    { id: 'p_chariots2', side: 'persia', type: 'chariot', name: 'War Chariots, Left', leader: 'Officers of King Porus', x: 13, y: 9, under: 'six men to a chariot: two with shields, two archers and two drivers who throw javelins, as Curtius counts them' },
    { id: 'p_horse3', side: 'persia', type: 'lighthorse', name: 'Indian Horse, Left', leader: 'Officers of King Porus', x: 14, y: 9, order: guard(14, 9, 2) },
    { id: 'p_horse4', side: 'persia', type: 'lighthorse', name: 'Indian Horse, Left Reserve', leader: 'Officers of King Porus', x: 15, y: 9, order: guard(15, 9, 2) },
    // ---- Porus, on the largest elephant, behind the middle: 5.18.4 to 5.18.5; Plutarch 60.12 to 60.13 ----
    { id: 'p_porus', side: 'persia', type: 'elephant', name: "Porus's Elephant", leader: 'Porus', x: 16, y: 5, order: stay(0) },
    // ---- the elephants left on the bank, to keep Craterus where he was: 5.15.3 to 5.15.4 ----
    { id: 'p_bank', side: 'persia', type: 'elephant', name: 'Elephants on the Bank', leader: 'Officers of King Porus', x: 17, y: 9, order: guard(17, 9, 1) },
  ],

  // Craterus crosses when the elephants have their hands full: Arrian 5.18.1
  reinforcements: [
    {
      turn: 6,
      side: 'macedon',
      from: 'south',
      eventId: 'craterus_crosses',
      units: [
        { id: 'm_craterus', side: 'macedon', type: 'lancer', name: "Craterus's Regiment", leader: 'Craterus', x: 16, y: 11 },
        { id: 'm_alcetas', side: 'macedon', type: 'pike', name: "Alcetas's Phalanx", leader: 'Alcetas', x: 17, y: 11 },
        { id: 'm_polyperchon', side: 'macedon', type: 'pike', name: "Polyperchon's Phalanx", leader: 'Polyperchon', x: 16, y: 12 },
        { id: 'm_taxila', side: 'macedon', type: 'levy', name: 'Indians of Taxila', leader: 'Taxiles', x: 17, y: 12, under: 'five thousand men of the king of Taxila, who had made his peace with King Alexander and had a quarrel with Porus of his own' },
      ],
    },
  ],

  characters: [
    { id: 'alexander', name: 'Alexander', title: 'King of Macedon', side: 'macedon', face: 'alexander', units: ['m_royal'], inPerson: true, bonus: { kind: 'attack', name: 'Leads the charge himself' } },
    { id: 'coenus', name: 'Coenus', title: 'Commander of two regiments of cavalry', side: 'macedon', face: 'coenus', units: ['m_coenus', 'm_demetrius'], bonus: { kind: 'attack', name: 'Sent round the far wing' } },
    { id: 'hephaestion', name: 'Hephaestion', title: 'Commander of a regiment of cavalry', side: 'macedon', face: 'hephaestion', units: ['m_hephaestion'] },
    { id: 'perdiccas', name: 'Perdiccas', title: 'Commander of a regiment of cavalry', side: 'macedon', face: 'perdiccas', units: ['m_perdiccas'] },
    { id: 'seleucus', name: 'Seleucus', title: 'Commander of the Hypaspists', side: 'macedon', face: 'seleucus', units: ['m_hypaspists', 'm_cleitus', 'm_antigenes'], bonus: { kind: 'defend', name: 'Opens the ranks for an elephant, and closes them behind it' } },
    { id: 'craterus', name: 'Craterus', title: 'General, commanding the camp across the river', side: 'macedon', face: 'craterus', units: ['m_craterus', 'm_alcetas', 'm_polyperchon'] },
    { id: 'taxiles', name: 'Taxiles', title: 'King of Taxila', side: 'macedon', face: 'taxiles', units: ['m_taxila'] },
    { id: 'porus', name: 'Porus', title: 'King of the land between the Hydaspes and the Acesines', side: 'persia', face: 'porus', units: ['p_porus'], inPerson: true, at: "Porus's standard", bonus: { kind: 'defend', name: 'Does not leave the field' } },
    { id: 'mahout', name: 'Driver of the elephants', title: '', side: 'persia', face: 'mahout', units: ['p_elephants1', 'p_elephants2', 'p_elephants3', 'p_bank'] },
    { id: 'herald', name: 'Herald of the Macedonians', title: '', side: 'macedon', face: 'herald' },
    { id: 'narrator', name: '326 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Alexander, King of Macedon. You have crossed the Hydaspes at night with a third of your army, and King Porus has turned his whole line to meet you. The river is along the bottom of the map.',
      'His elephants stand in front of his foot. A horse will not go near one: your cavalry beside an elephant has 2 less Nerve, so keep your horsemen away from them and send them at his cavalry on the two wings.',
      'The elephants are for your foot. A brigade of the phalanx takes 30% less damage from an enemy in the tile in front of it. An elephant that is hit hard may rout, and a routed elephant runs through its own side\'s units beside it.',
      'It rained all night. On soft ground a unit moves slowly, and chariots cannot cross it at all. The whole bank of the river is soft.',
      'General Craterus is in the camp across the river with the rest of the army. He comes over the ford on turn 6, at the bottom right of the map, behind the Indian line.',
      "VICTORY: If Porus's Elephant is destroyed, the Indians give up and you have won at once. You also win if your infantry captures Porus's standard (it takes two or more turns), or if you reduce the Indian army below 20% of its strength.",
      'DEFEAT: If your army falls below 20% of its strength, or if King Porus is still fighting at the end of turn 10, then you will lose.',
    ],
    persia: [
      'You are Porus, king of the land beyond the Hydaspes. Alexander of Macedon crossed the river in the night, upstream, with part of his army. Your son went to stop him with the chariots, and has not come back. The river is along the bottom of the map.',
      'Your elephants stand in front of your foot. His horses will not come near them: cavalry beside an elephant has 2 less Nerve. Keep the elephants in front of the line and close to each other, and his horsemen have nowhere to charge.',
      'An elephant that is hit hard may rout, and a routed elephant runs through the units of its own side beside it. Do not crowd your foot against them.',
      'It rained all night. Your chariots cannot cross soft ground at all, and do full damage only in their first attack. Use each of them once, on dry ground.',
      'The rest of his army is in the camp across the river, under Craterus. It comes over the ford on turn 6, at the bottom right of the map, behind your line. The elephants you left on the bank are there to meet it.',
      "You are on your elephant behind the middle of the line. VICTORY: If you are still fighting at the end of turn 10, or if you reduce the Macedonian army below 20% of its strength, then you have won.",
      "DEFEAT: If Porus's Elephant is destroyed, your army gives up, and you have lost at once. You also lose if Macedonian infantry captures your standard, or if your army falls below 20% of its strength.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'The east bank of the Hydaspes, a morning in the rains. King Alexander crossed in the night, seventeen miles upstream, behind a wooded island, in a thunderstorm that covered the noise. He found out on the far side that it was another island.', places: ['The Hydaspes'] },
        { speaker: 'narrator', text: 'The son of King Porus came up with two thousand horsemen and the chariots, to throw the Macedonians back into the river. The chariots sank to their axles. He was killed with four hundred of his men.', places: ['The soft ground'] },
        { speaker: 'coenus', text: 'King Alexander, he has put an elephant every hundred feet, the whole length of his line, and his foot between them. From here it looks like a city wall with towers.', to: 'alexander' },
        { speaker: 'alexander', text: 'Then we will not go in by the wall, Coenus. Take your two regiments to his far wing. When his cavalry turns to face me, come in behind it.', to: 'coenus' },
      ],
    },
    {
      id: 'porus_orders',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 1,
      lines: [
        { speaker: 'mahout', text: 'King Porus, the horses over there can smell the elephants already. Half of them are trying to go back across the river by themselves.', to: 'porus' },
        { speaker: 'porus', text: 'Then keep the elephants where the horses can smell them. He has come a long way to fight on foot.', to: 'mahout' },
      ],
    },
    {
      id: 'chariots_spent',
      trigger: 'afterAction',
      when: (s) => ['p_chariots1', 'p_chariots2'].some((id) => { const u = at(s, id); return !u || u.routed || u.hp < 50; }),
      lines: [
        { speaker: 'narrator', text: 'The chariots carry six men each, and after a night of rain they are too heavy for the ground. Those that get moving cannot turn. The Macedonians shoot the drivers.', places: ['The soft ground'] },
      ],
    },
    {
      id: 'elephants_turn',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'persia' && u.type === 'elephant' && u.id !== 'p_porus' && u.routed) || ['p_elephants1', 'p_elephants2', 'p_elephants3'].some((id) => !at(s, id)),
      lines: [
        { speaker: 'narrator', text: 'The elephants have been driven in on each other, and many have lost their drivers. They trample whoever is nearest, and the nearest are Indians. Then they begin to back away, slowly, facing the enemy, like ships backing water.' },
        { speaker: 'mahout', text: 'King Porus, the elephants will not go forward any more. They have not said so, but I have known them a long time.', to: 'porus' },
      ],
    },
    {
      id: 'craterus_crosses',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'craterus', text: 'King Alexander, the elephants have gone from the bank in front of me, as you said they would. I am crossing with everything, and my men have slept.', to: 'alexander', places: ['The ford'] },
        { speaker: 'taxiles', text: 'General Craterus, I have known King Porus all my life. I would like to be there when he is asked to surrender.', to: 'craterus' },
      ],
    },
    {
      id: 'porus_near',
      trigger: 'afterAction',
      when: (s) => { const p = at(s, 'p_porus'); return !!p && s.units.some((u) => u.side === 'macedon' && !u.routed && Math.abs(u.x - p.x) + Math.abs(u.y - p.y) <= 2); },
      lines: [
        { speaker: 'narrator', text: 'King Porus is a very tall man on a very tall elephant, and can be seen from all over the field. He is throwing javelins from its back. His wings have gone, and he has not looked round to see.', places: ["Porus's standard"] },
      ],
    },
    {
      id: 'macedon_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.5,
      lines: [
        { speaker: 'seleucus', text: 'King Alexander, half of the men who crossed with us are down. The elephants do not tire as quickly as we were told.', to: 'alexander' },
        { speaker: 'alexander', text: 'Go for the drivers, Seleucus. An elephant with nobody on it has no quarrel with us.', to: 'seleucus' },
      ],
    },
    {
      id: 'persia_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5,
      lines: [
        { speaker: 'mahout', text: 'King Porus, half of the army is gone, and the horsemen are behind us now as well as in front.', to: 'porus' },
        { speaker: 'porus', text: 'Then there is no need to turn the elephant round. Whichever way it faces, there are Macedonians.', to: 'mahout' },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'narrator', text: 'King Taxiles is sent to bring King Porus in, and rides up to the wounded elephant. Porus drives at him with a javelin, and Taxiles leaves faster than he came. A second messenger, an old friend, does better.' },
      { speaker: 'alexander', text: 'King Porus, how do you wish to be treated?', to: 'porus' },
      { speaker: 'porus', text: 'As a king.', to: 'alexander' },
      { speaker: 'narrator', text: 'In the real battle King Alexander broke the Indian cavalry on both wings and drove it in among the elephants, which did as much harm to their own side. Porus fought until he was wounded. King Alexander gave him back his kingdom, and added to it. Bucephalus died after the battle, and has a city named after him.' },
    ],
    persia: [
      { speaker: 'porus', text: 'Send to King Alexander that he may bury his dead, and that the river is behind him when he has finished.', to: 'mahout' },
      { speaker: 'mahout', text: 'I will send someone, King Porus. The elephants would like to know if they can lie down now.', to: 'porus' },
      { speaker: 'narrator', text: 'In the real battle King Alexander broke the Indian cavalry on both wings and drove it in among the elephants, which did as much harm to their own side. Porus fought until he was wounded, and was given his kingdom back. Two months later, on the next river but two, the Macedonian army refused to go any further.' },
    ],
  },
};
