// Chaeronea, in Boeotia, 338 BC
//
// One tile is roughly 150 yards. Philip of Macedon had come into central Greece, and Athens and Thebes, old enemies of each
// other, had made an alliance against him at the urging of Demosthenes. Their line ran for about two miles across the plain,
// from the hills by the town of Chaeronea to the river Cephisus. The Macedonians come from the left as in the other battles,
// which is from the north-west: the river is along the top of the map, and the town and its hills along the bottom.
//
// Very little is told of the battle itself, and that little late:
//   - Diodorus (16.85.5 to 16.86.6) has the numbers and the outline: Philip with more than 30,000 foot and 2,000 horse; Philip
//     on one wing with picked men, Alexander, who was eighteen, on the other with the most experienced generals beside him;
//     Alexander the first to break the line in front of him; more than 1,000 Athenians killed and 2,000 taken, and many
//     Boeotians. He does not say which wing was which.
//   - Plutarch says that Alexander was the first to break into the Sacred Band of the Thebans (Alexander 9.2), which stood on
//     the right of the Greek line by the river (Pelopidas 18.5). So Alexander is on the Macedonian left here, by the river, and
//     Philip on the right, facing the Athenians.
//   - Polyaenus (4.2.2 and 4.2.7) says that Philip gave ground on purpose, the Athenians followed, Stratocles shouting that
//     they should chase him to Macedonia, and Philip turned on them from higher ground when they were out of order and tired.
//     Most modern accounts are built on this, with Alexander going into the gap it left. It is a book of stratagems written
//     five hundred years later.
//   - Whether Alexander led cavalry is not said by anybody. It has been taken for granted since the nineteenth century, and
//     doubted since the twentieth: horsemen did not break unbroken hoplites. He has the Companions here, as tradition has it.
//   - How many Greeks there were. Justin says that the Athenians far outnumbered the Macedonians (9.3.9); modern estimates are
//     about 35,000. Who stood in the middle is taken from the list of allies in Demosthenes (On the Crown 237): Achaeans,
//     Corinthians, Megarians, Euboeans and others.
//   - The Sacred Band was 300 men. 254 skeletons were found in the enclosure under the stone lion, in seven rows. Whether the
//     lion marks the Thebans or the Macedonians is argued too.
//   - The day. Plutarch gives the seventh of Metageitnion (Camillus 19.5), which is put on August 2 or September 1.
//
// The names of Philip's brigade commanders on the day are not recorded. The brigades are named for the districts they were
// raised in, as Diodorus names them seven years later at Gaugamela (17.57.2).
//
// What ends it here: the Greeks win if they still hold the road to Thebes at the end of turn 9. That limit is the game's.
//
// Dialog is dramatized. Real, or told as real: that Demosthenes fought in the ranks, ran, and left behind a shield with "Good
// fortune" on it in gold (Plutarch, Demosthenes 20.2); what Philip said over the Sacred Band (Plutarch, Pelopidas 18.5); that
// he walked among the dead drunk, chanting the opening of Demosthenes's decrees (Demosthenes 20.3), and what the prisoner
// Demades said to him (Diodorus 16.87.1 to 16.87.2); "The Athenians do not know how to win" (Polyaenus 4.2.2).
//
// Main sources: Diodorus 16.84 to 16.87; Plutarch, Alexander 9, Demosthenes 17 to 20, Pelopidas 18; Polyaenus 4.2.2, 4.2.7;
// Justin 9.3; Pausanias 9.40.10; N. G. L. Hammond, "The Two Battles of Chaeronea", Klio 31 (1938).
//
// Map legend:  .=plain  f=woods  h=the hills of Chaeronea  t=Chaeronea  w=the Cephisus  *=the road to Thebes  ^=Mount Thurium

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const guard = (x: number, y: number, radius = 1, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });

export const CHAERONEA: Scenario = {
  id: 'chaeronea-338bc',
  title: 'Chaeronea',
  date: 'August 2, 338 BC',
  blurb:
    'King Philip of Macedon has come south with the army he has spent twenty years on. Athens and Thebes, who have agreed about nothing in living memory, have agreed about him, and stand across the plain of Chaeronea, between the hills and the river. ' +
    "The king's son Alexander is eighteen, and has the left wing.",
  // the second side here is not Persian
  sides: {
    persia: { name: 'Greek', they: 'the Greeks', many: true, theirs: "the Greeks'", heads: 'Greeks', cause: 'Greek alliance', brief: 'Greek', letter: 'G', home: 'In Athens and Thebes' },
  },
  terrainNames: { water: 'the Cephisus', hill: 'the hills of Chaeronea', town: 'Chaeronea', woods: 'woods', objective: 'objective' },
  width: 22,
  height: 13,
  map: [
    'wwwwwwwwwwwwwwwwwwwwww',
    '......................',
    '..f...............f...',
    '......................',
    '......................',
    '......................',
    '...................*..',
    '......................',
    '......................',
    '..........f...........',
    '.h....................',
    'hhh..hh....hhthhhhh...',
    '^^^^^^^^^^^^^^^^^^^^^^',
  ],
  labels: [
    { text: 'The Cephisus', aka: ['the river', 'the water'], x: 8, y: 0, area: [[0, 0, 21, 0]] },
    { text: 'Chaeronea', aka: ['the town'], x: 13.5, y: 11.6, area: [[13, 11, 13, 11]] },
    { text: 'The hills', aka: ['the hillside', 'the high ground'], x: 5, y: 12, area: [[0, 10, 21, 12, 'h']] },
    { text: 'The road to Thebes', aka: ['the road', 'the camp'], x: 19.5, y: 6.6, area: [[19, 6, 19, 6]] },
  ],
  firstSide: 'macedon',
  // how good these are for their kind, from -3 to 3 (src/engine/veterans.ts)
  quality: {
    // the Sacred Band died where it stood (Plutarch, Pelopidas 18), and Philip's men had fought for years while the Athenians had not (Diodorus 16.85, Polyaenus 4.2.7)
    p_sacred: 2, p_athens1: -1, p_athens2: -1, p_athens3: -1,
  },
  chief: { macedon: 'philip', persia: 'theagenes' },
  turnLimit: 9,
  // from sunrise to the middle of the morning, in August
  clock: { from: 6, each: 0.5 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [{ id: 'road', name: 'The road to Thebes', x: 19, y: 6, owner: 'persia', capturedBy: 'macedon' }],
  nightfall: 'The sun is high, and the Greeks still stand between King Philip and the road to Thebes. Twenty years of drill have bought him a morning in a field in Boeotia.',

  units: [
    // ---- Macedon: the left, by the river, under the king's son: Diodorus 16.86.1; Plutarch, Alexander 9.2 ----
    { id: 'm_companions', side: 'macedon', type: 'hero', name: 'Companion Cavalry', leader: 'Alexander', x: 5, y: 1 },
    { id: 'm_companions2', side: 'macedon', type: 'lancer', name: 'Companion Cavalry, Second', leader: 'Officers of King Philip', x: 5, y: 2, under: 'the most experienced generals stood beside the prince, Diodorus says, and does not name them' },
    // ---- the phalanx, named for where each brigade was raised: who led them that day is not recorded ----
    { id: 'm_elimiotis', side: 'macedon', type: 'pike', name: 'Phalanx of Elimiotis', leader: 'Officers of King Philip', x: 6, y: 3 },
    { id: 'm_orestis', side: 'macedon', type: 'pike', name: 'Phalanx of Orestis', leader: 'Officers of King Philip', x: 6, y: 4 },
    { id: 'm_lyncestis', side: 'macedon', type: 'pike', name: 'Phalanx of Lyncestis', leader: 'Officers of King Philip', x: 6, y: 5 },
    { id: 'm_tymphaea', side: 'macedon', type: 'pike', name: 'Phalanx of Tymphaea', leader: 'Officers of King Philip', x: 6, y: 6 },
    { id: 'm_lower', side: 'macedon', type: 'pike', name: 'Phalanx of Lower Macedonia', leader: 'Officers of King Philip', x: 6, y: 7 },
    // ---- the right, facing the Athenians, under the king: 16.86.1 ----
    { id: 'm_guards', side: 'macedon', type: 'guard', name: 'Royal Guards', leader: 'Philip', x: 6, y: 8, under: 'the picked men whom Diodorus puts with the king: the Hypaspists of later years' },
    { id: 'm_guards2', side: 'macedon', type: 'guard', name: 'Royal Guards, Second', leader: 'Officers of King Philip', x: 6, y: 9 },
    { id: 'm_javelins', side: 'macedon', type: 'javelin', name: 'Javelineers', leader: 'Officers of King Philip', x: 6, y: 10 },
    { id: 'm_archers', side: 'macedon', type: 'archer', name: 'Archers', leader: 'Officers of King Philip', x: 5, y: 9 },

    // ---- The Greeks, from the river to the town. The Thebans had the right: Plutarch, Pelopidas 18.5 ----
    { id: 'p_sacred', side: 'persia', type: 'hoplite', name: 'Sacred Band', leader: 'Theagenes', x: 13, y: 1, order: guard(13, 1, 0), under: 'three hundred picked men of Thebes, kept at the public cost, who had not lost a battle in forty years' },
    { id: 'p_thebans1', side: 'persia', type: 'hoplite', name: 'Thebans, First', leader: 'Officers of the Thebans', x: 13, y: 2, order: guard(13, 2, 1) },
    { id: 'p_thebans2', side: 'persia', type: 'hoplite', name: 'Thebans, Second', leader: 'Officers of the Thebans', x: 13, y: 3, order: guard(13, 3, 1) },
    { id: 'p_boeotians', side: 'persia', type: 'hoplite', name: 'Boeotians', leader: 'Officers of the Boeotians', x: 13, y: 4, order: guard(13, 4, 1) },
    // ---- the allies in the middle: Demosthenes, On the Crown 237 ----
    { id: 'p_achaeans', side: 'persia', type: 'hoplite', name: 'Achaeans', leader: 'Officers of the Achaeans', x: 13, y: 5, order: guard(13, 5, 1) },
    { id: 'p_corinthians', side: 'persia', type: 'hoplite', name: 'Corinthians', leader: 'Officers of the Corinthians', x: 13, y: 6, order: guard(13, 6, 1) },
    { id: 'p_euboeans', side: 'persia', type: 'levy', name: 'Euboeans and Megarians', leader: 'Officers of the allies', x: 13, y: 7, order: guard(13, 7, 1) },
    // ---- the Athenians on the left, by the town: they follow when the enemy gives ground (Polyaenus 4.2.2) ----
    { id: 'p_athens1', side: 'persia', type: 'hoplite', name: 'Athenians, First', leader: 'Lysicles', x: 13, y: 8, order: { kind: 'attack' } },
    { id: 'p_athens2', side: 'persia', type: 'hoplite', name: 'Athenians, Second', leader: 'Stratocles', x: 13, y: 9, order: { kind: 'attack' } },
    { id: 'p_athens3', side: 'persia', type: 'hoplite', name: 'Athenians, Third', leader: 'Chares', x: 13, y: 10, order: { kind: 'attack' } },
    { id: 'p_light', side: 'persia', type: 'javelin', name: 'Light Troops', leader: 'Officers of the Athenians', x: 12, y: 11, order: guard(12, 11, 1) },
    { id: 'p_reserve', side: 'persia', type: 'levy', name: 'Camp Guard', leader: 'Officers of the allies', x: 19, y: 6, order: guard(19, 6, 0) },
  ],

  reinforcements: [],

  characters: [
    { id: 'philip', name: 'Philip', title: 'King of Macedon', side: 'macedon', face: 'philip', units: ['m_guards', 'm_guards2'], inPerson: true, king: true, bonus: { kind: 'defend', name: 'Gives ground in good order' } },
    { id: 'alexander', name: 'Alexander', title: "The king's son, commanding the left wing", side: 'macedon', face: 'alexander', units: ['m_companions', 'm_companions2'], inPerson: true, bonus: { kind: 'attack', name: 'Leads the charge himself' } },
    { id: 'theagenes', name: 'Theagenes', title: 'General of the Thebans', side: 'persia', face: 'theagenes', units: ['p_sacred', 'p_thebans1', 'p_thebans2', 'p_boeotians'], inPerson: true, bonus: { kind: 'defend', name: 'The Sacred Band does not give ground' } },
    { id: 'chares', name: 'Chares', title: 'General of the Athenians', side: 'persia', face: 'chares', units: ['p_athens3', 'p_athens1', 'p_athens2', 'p_light'], inPerson: true },
    { id: 'demosthenes', name: 'Demosthenes', title: 'Orator, in the ranks of the Athenians', side: 'persia', face: 'demosthenes' },
    { id: 'herald', name: 'Herald of the Macedonians', title: '', side: 'macedon', face: 'herald' },
    { id: 'narrator', name: '338 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Philip, King of Macedon. Athens and Thebes stand across the plain between you and the road to Thebes. The river Cephisus is along the top of the map, and the hills of Chaeronea along the bottom.',
      'Their line is hoplites from end to end, with a river on one side and hills on the other. There is no way round it. It has to be opened.',
      'Your phalanx is in the middle: five brigades with pikes. An enemy that attacks one from the tile in front of it does 30% less damage. An enemy at its side or behind it does much more, so keep the brigades side by side.',
      'The Athenians, at the bottom, are citizens who have not fought a battle in years, and they will come forward after anything that gives ground. A unit on a hill has 2 stars of cover. The hills are behind your right wing.',
      'Your son Alexander has the Companion Cavalry on the left, by the river, facing the Thebans. Cavalry does little to the front of unbroken hoplites. It is for the gap, when there is one.',
      "VICTORY: If your infantry captures the road to Thebes (it takes two or more turns), or if you reduce the Greek army below 20% of its strength, then you have won.",
      'DEFEAT: If your army falls below 20% of its strength, or if the Greeks still hold the road at the end of turn 9, then you will lose.',
    ],
    persia: [
      'You command the Greeks: the Thebans and Boeotians by the river, at the top of the map, the Athenians by the town of Chaeronea, at the bottom, and the allies between them. King Philip of Macedon is in front of you.',
      'Your line reaches from the river to the hills, and cannot be gone round while it holds. Keep it whole. A unit that goes forward alone leaves a gap, and his cavalry is waiting by the river for one.',
      'His phalanx is in the middle. An attack on a brigade of it from the tile in front does 30% less damage, and your spears are half the length of its pikes. Hold it in front and come at its sides if it comes apart.',
      'King Philip is on his right, facing the Athenians, and is known to give ground on purpose. A unit on a hill has 2 stars of cover: do not follow him up one.',
      'The Sacred Band of Thebes is at the end of your line, by the river. It has not lost a battle in forty years.',
      'VICTORY: If you still hold the road to Thebes at the end of turn 9, or if you reduce the Macedonian army below 20% of its strength, then you have won.',
      'DEFEAT: If Macedonian infantry captures the road to Thebes, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'The plain of Chaeronea, in Boeotia, at sunrise in the summer of 338 BC. The Greeks have had weeks to choose their ground, and have chosen two miles of it, with a river at one end and a town on a hill at the other.', places: ['The Cephisus', 'Chaeronea'] },
        { speaker: 'narrator', text: 'Demosthenes of Athens, who talked the two cities into this alliance, is standing in the ranks with a spear. His shield has "Good fortune" on it in letters of gold.' },
        { speaker: 'philip', text: 'Alexander, you have the left, and the Thebans. The men beside you have done this before. Listen to them until the moment comes, and then do not.', to: 'alexander' },
        { speaker: 'alexander', text: 'And the Athenians, father?', to: 'philip' },
        { speaker: 'philip', text: 'The Athenians do not know how to win. I am going to let them try.', to: 'alexander' },
      ],
    },
    {
      id: 'greek_orders',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 1,
      lines: [
        { speaker: 'chares', text: 'Theagenes, the Athenians are ready. Some of them have been ready since the assembly voted, and have talked about nothing else.', to: 'theagenes' },
        { speaker: 'theagenes', text: 'Keep them in the line, Chares. That is all I ask of Athens today, and it is more than Thebes has ever had from her.', to: 'chares' },
      ],
    },
    {
      id: 'athenians_follow',
      trigger: 'afterAction',
      when: (s) => ['p_athens1', 'p_athens2', 'p_athens3'].some((id) => (at(s, id)?.x ?? 99) <= 9),
      lines: [
        { speaker: 'narrator', text: 'The Athenians have come a long way forward of their own line. Their general Stratocles is shouting that they must not stop until they have shut the enemy up in Macedonia.' },
        { speaker: 'philip', text: 'There. Now they are tired, and out of order, and a quarter of a mile from their friends.' },
      ],
    },
    {
      id: 'sacred_band',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 'p_sacred'); return !u || u.routed || u.hp < 40; },
      lines: [
        { speaker: 'narrator', text: 'The Sacred Band of Thebes is three hundred men, and has stood at the end of the line where it was put. It is being killed there. Nobody has been seen to turn round.', places: ['The Cephisus'] },
      ],
    },
    {
      id: 'macedon_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.5,
      lines: [
        { speaker: 'alexander', text: 'Father, half of the army is down, and they are still in their line.', to: 'philip' },
        { speaker: 'philip', text: 'Then they have learned something since I last looked. So must we, and quickly.', to: 'alexander' },
      ],
    },
    {
      id: 'persia_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5,
      lines: [
        { speaker: 'chares', text: 'Theagenes, half of our men are gone, and I cannot find Demosthenes.', to: 'theagenes' },
        { speaker: 'theagenes', text: 'Look further back, Chares. Then come and stand here.', to: 'chares' },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'narrator', text: 'King Philip walks over the field that evening, with wine in him, chanting the first line of every decree that sent these men here: "Demosthenes, son of Demosthenes, of Paeania, moves as follows." An Athenian prisoner tells him that fortune has cast him as Agamemnon, and he is playing the fool. He stops.' },
      { speaker: 'narrator', text: 'Then he comes to where the three hundred of the Sacred Band lie, all with their wounds in front.' },
      { speaker: 'philip', text: 'May he die badly, whoever thinks that these men did or suffered anything shameful.' },
      { speaker: 'narrator', text: 'In the real battle the Athenians followed King Philip as he gave ground, and Alexander broke through the Thebans by the river. A thousand Athenians were killed and two thousand taken. Demosthenes ran with the rest, and left his shield. A stone lion stands where the Sacred Band was buried.' },
    ],
    persia: [
      { speaker: 'demosthenes', text: 'Men of Athens, I told you that he could be beaten. I would like it remembered that I told you several times.' },
      { speaker: 'theagenes', text: 'He was in the third rank, Chares. I looked.', to: 'chares' },
      { speaker: 'narrator', text: 'In the real battle the Athenians followed King Philip as he gave ground, and Alexander broke through the Thebans by the river. A thousand Athenians were killed and two thousand taken, and the Sacred Band died where it stood. No Greek city fought a battle as its own master again for a long time.' },
    ],
  },
};
