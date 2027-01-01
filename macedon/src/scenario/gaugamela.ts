// Gaugamela, in Assyria, October 1, 331 BC
//
// One tile is roughly 300 yards. East is on the right. Alexander came down from the low hills in the west, where his camp was; Darius
// waited on a plain that he had had leveled for his chariots (Arrian 3.8.7). So the Macedonian right wing, where Alexander rode,
// is at the bottom of the map, and Parmenion's left wing at the top. A unit is a brigade of the phalanx, a regiment of cavalry, or
// the levy of a province.
//
// The order of battle is Arrian's (Anabasis 3.11 to 3.12), who has the Persian one from a paper captured after the battle, by
// way of Aristobulus. Where the others differ:
//   - The elephants. Arrian's paper lists fifteen in front of the center. Nobody tells of them in the fighting, and they were
//     taken in the Persian camp afterward (3.15.4). They may never have left it. Here there is one unit of them, in the center.
//   - The iron spikes are Curtius's (4.13.36): a deserter told Alexander where they were. Arrian has none.
//   - Numbers. Arrian gives Alexander 7,000 horse and 40,000 foot, which is believed, and Darius 40,000 horse and a million
//     foot, which is not. The Persian army here is larger than the Macedonian by about a third in units, most of that levies.
//   - Losses: Arrian says 100 Macedonians, Curtius 300, Diodorus 500; for the Persians Curtius says 40,000 and Diodorus 90,000.
//   - Darius's flight: Arrian has him flee first, Diodorus and Curtius have him hold until his driver is killed beside him.
//   - The camp. Arrian has Persian and Indian horse ride through a gap in the phalanx to the baggage (3.14.5); Curtius (4.15) and
//     Diodorus (17.59) have Mazaeus send horsemen around the left wing to it. The battle's narration follows the second.
//   - What ends it here. Losing the King's Kinsmen loses the battle for the Persians (`heart`), as the Great King's flight did.
//     The Macedonians have no such unit: with one, the computer's Persians won every game by killing the Royal Squadron.
//
// Dialog is dramatized. The real words in it, as they were reported:
//   Alexander: "I will not steal my victory" (Plutarch, Alexander 31, Perrin's translation), to Parmenion, who wanted to attack by night.
// That Alexander overslept on the morning and had to be woken by Parmenion is Plutarch's too (32), and Parmenion's call for help
// is in Arrian (3.15.1). The rest is made up.
//
// Main sources: Arrian, Anabasis 3.8 to 3.15; Plutarch, Alexander 31 to 33; Curtius 4.12 to 4.16; Diodorus 17.56 to 17.61;
// E. W. Marsden, The Campaign of Gaugamela (1964).
//
// Map legend:  .=leveled plain  h=low hills  ~=Bumodus  F=ford  t=Gaugamela  k=iron spikes  *=Macedonian camp

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const guard = (x: number, y: number, radius = 1, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });
/** The Persian foot stood around the king while the horsemen of both wings rode out and fought, and was brought up only then (Arrian 3.13 and 3.14.1). */
const foot = (x: number, y: number, radius: number, untilTurn: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn, fixed: true });
const stay = (radius = 1): AIOrder => ({ kind: 'hold', radius });

export const GAUGAMELA: Scenario = {
  id: 'gaugamela-331bc',
  title: 'Gaugamela',
  date: 'October 1, 331 BC',
  blurb:
    'Alexander of Macedon is twenty-five, and has taken half of the Persian Empire from Darius, the Great King. Darius has offered him the half he already has, in exchange for peace. ' +
    'Alexander has said no, and marched to Assyria for the rest. Darius is waiting on a plain near the village of Gaugamela, with every man the other half could send.',
  terrainNames: { river: 'Bumodus', ford: 'ford of the Bumodus', town: 'Gaugamela', hill: 'low hills', spikes: 'iron spikes', objective: 'objective' },
  width: 22,
  height: 15,
  map: [
    'hh............~~~F~~~~',
    'h..................tt.',
    'hh....................',
    '......................',
    '......................',
    'h.....................',
    'h.....................',
    '.*....................',
    'h.....................',
    'h.....................',
    '......................',
    '......................',
    'h.....................',
    'hh.......k............',
    'hhh.....kk............',
  ],
  labels: [
    { text: 'Macedonian camp', aka: ['the camp', 'our camp', 'his camp'], x: 1, y: 6.6 },
    { text: 'Gaugamela', aka: ['the village'], x: 19.5, y: 1.9, area: [[19, 1, 20, 1]] },
    { text: 'Bumodus', aka: ['the stream'], x: 17, y: 0.2, area: [[14, 0, 21, 0]] },
    { text: 'Iron spikes', aka: ['the spikes'], x: 8.5, y: 12.6, area: [[8, 13, 9, 14, 'k']] },
  ],
  firstSide: 'macedon',
  // how good these are for their kind, from -3 to 3 (src/engine/veterans.ts)
  quality: {
    // "the old mercenaries", Arrian calls them (3.12)
    m_cleander: 1,
  },
  chief: { macedon: 'alexander', persia: 'darius' },
  turnLimit: 14,
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [
    { id: 'darius', name: 'Darius', unit: 'p_kinsmen', x: 15, y: 7, owner: 'persia', capturedBy: 'macedon' },
    { id: 'camp', name: 'Macedonian camp', x: 1, y: 7, owner: 'macedon', capturedBy: 'persia' },
  ],
  heart: {
    persia: { unit: 'p_kinsmen', lost: "The Great King has turned his chariot and fled, and his army has seen him go.", routs: true },
  },
  nightfall: 'It is evening, and the Great King is still in his chariot in the middle of his army. King Alexander is a long way from Macedon, with nothing to eat but what he can take.',

  units: [
    // ---- Macedon, the right wing under Alexander (the bottom of the map): Arrian 3.11.8 to 3.12.3 ----
    { id: 'm_royal', side: 'macedon', type: 'hero', name: 'Royal Squadron', leader: 'Cleitus the Black', x: 5, y: 12 },
    { id: 'm_companions', side: 'macedon', type: 'lancer', name: 'Companions', leader: 'Philotas', x: 5, y: 11 },
    { id: 'm_hypaspists', side: 'macedon', type: 'guard', name: 'Hypaspists', leader: 'Nicanor', x: 5, y: 10 },
    // ---- the phalanx, six brigades, from right to left ----
    { id: 'm_coenus', side: 'macedon', type: 'pike', name: "Coenus's Phalanx", leader: 'Coenus', x: 5, y: 9 },
    { id: 'm_perdiccas', side: 'macedon', type: 'pike', name: "Perdiccas's Phalanx", leader: 'Perdiccas', x: 5, y: 8 },
    { id: 'm_meleager', side: 'macedon', type: 'pike', name: "Meleager's Phalanx", leader: 'Meleager', x: 5, y: 7 },
    { id: 'm_polyperchon', side: 'macedon', type: 'pike', name: "Polyperchon's Phalanx", leader: 'Polyperchon', x: 5, y: 6 },
    { id: 'm_simmias', side: 'macedon', type: 'pike', name: "Simmias's Phalanx", leader: 'Simmias', x: 5, y: 5, under: 'for his brother Amyntas, who is away recruiting' },
    { id: 'm_craterus', side: 'macedon', type: 'pike', name: "Craterus's Phalanx", leader: 'Craterus', x: 5, y: 4 },
    // ---- the left wing under Parmenion (the top of the map) ----
    { id: 'm_allied', side: 'macedon', type: 'lighthorse', name: 'Allied Greek Horse', leader: 'Erigyius', x: 5, y: 3, order: guard(5, 3, 2, 6) },
    { id: 'm_thessalians', side: 'macedon', type: 'lancer', name: 'Thessalians', leader: 'Philip, son of Menelaus', x: 5, y: 2, order: guard(5, 2, 2, 6) },
    // ---- in front of the right wing, against the chariots ----
    { id: 'm_balacrus', side: 'macedon', type: 'javelin', name: "Balacrus's Javelineers", leader: 'Balacrus', x: 6, y: 11 },
    { id: 'm_archers', side: 'macedon', type: 'archer', name: 'Macedonian Archers', leader: 'Brison', x: 6, y: 10 },
    // ---- the guard of the right flank, bent back ----
    { id: 'm_agrianians', side: 'macedon', type: 'javelin', name: 'Agrianians', leader: 'Attalus', x: 5, y: 13 },
    { id: 'm_prodromoi', side: 'macedon', type: 'lighthorse', name: 'Scouts and Paeonians', leader: 'Aretes', x: 6, y: 13 },
    { id: 'm_menidas', side: 'macedon', type: 'lighthorse', name: 'Mercenary Horse', leader: 'Menidas', x: 7, y: 12 },
    { id: 'm_cleander', side: 'macedon', type: 'hoplite', name: 'Old Mercenaries', leader: 'Cleander', x: 4, y: 13 },
    // ---- the guard of the left flank ----
    { id: 'm_thracians', side: 'macedon', type: 'javelin', name: 'Thracian Javelineers', leader: 'Sitalces', x: 5, y: 1, order: guard(5, 1, 2, 6) },
    { id: 'm_agathon', side: 'macedon', type: 'lighthorse', name: 'Odrysian Horse', leader: 'Agathon', x: 4, y: 1, order: guard(4, 1, 2, 6) },
    // ---- the second line, to face about if the army is surrounded (3.12.1) ----
    { id: 'm_league1', side: 'macedon', type: 'hoplite', name: 'Greek Allies, Right', leader: 'Officers of the League of Corinth', x: 3, y: 9, order: guard(3, 9, 3, 5) },
    { id: 'm_league2', side: 'macedon', type: 'hoplite', name: 'Greek Allies, Left', leader: 'Officers of the League of Corinth', x: 3, y: 5, order: guard(3, 5, 3, 5) },
    // ---- left with the baggage (3.12.5) ----
    { id: 'm_campguard', side: 'macedon', type: 'javelin', name: 'Thracian Camp Guard', leader: 'Officers of the Thracians', x: 2, y: 7, order: stay(1) },

    // ---- Persia, the left wing under Bessus (the bottom of the map): Arrian 3.11.3 to 3.11.7 ----
    { id: 'p_bactrians', side: 'persia', type: 'lancer', name: 'Bactrians', leader: 'Bessus', x: 12, y: 12 },
    { id: 'p_dahae', side: 'persia', type: 'horsearcher', name: 'Dahae', leader: 'Chiefs of the Dahae', x: 12, y: 13 },
    { id: 'p_arachosians', side: 'persia', type: 'lighthorse', name: 'Arachosians', leader: 'Barsaentes', x: 12, y: 11 },
    { id: 'p_persians', side: 'persia', type: 'lancer', name: 'Persian Horse', leader: 'Nobles of Persis', x: 12, y: 10 },
    { id: 'p_cadusians', side: 'persia', type: 'levy', name: 'Susians and Cadusians', leader: 'Oxathres', x: 13, y: 10, order: foot(13, 10, 2, 5) },
    { id: 'p_scythians', side: 'persia', type: 'horsearcher', name: 'Scythians', leader: 'Mauaces', x: 11, y: 12 },
    { id: 'p_vanguard', side: 'persia', type: 'lancer', name: 'Bactrian Vanguard', leader: 'Officers of Bessus', x: 11, y: 13 },
    { id: 'p_chariots1', side: 'persia', type: 'chariot', name: 'Scythed Chariots, Left', leader: 'Drivers of the left wing', x: 10, y: 11 },
    { id: 'p_chariots2', side: 'persia', type: 'chariot', name: 'Scythed Chariots, Left Center', leader: 'Drivers of the left wing', x: 10, y: 10 },
    // ---- the center, under the Great King ----
    { id: 'p_kinsmen', side: 'persia', type: 'hero', name: "King's Kinsmen", leader: 'Darius, the Great King', x: 15, y: 7, order: stay(1) },
    { id: 'p_apple', side: 'persia', type: 'guard', name: 'Apple Bearers', leader: 'Officers of the royal guard', x: 13, y: 7, under: 'the spear butts of the royal guard are golden apples', order: guard(14, 7, 1) },
    { id: 'p_greeks1', side: 'persia', type: 'hoplite', name: 'Greek Mercenaries, Right', leader: 'Patron of Phocis', x: 13, y: 6, order: guard(13, 6, 1) },
    { id: 'p_greeks2', side: 'persia', type: 'hoplite', name: 'Greek Mercenaries, Left', leader: 'Glaucus of Aetolia', x: 13, y: 8, order: guard(13, 8, 1) },
    { id: 'p_carians', side: 'persia', type: 'levy', name: 'Carians', leader: 'Officers of the settlers', x: 12, y: 7, under: 'Carians whom an earlier king moved to Babylonia', order: foot(12, 7, 1, 5) },
    { id: 'p_mardians', side: 'persia', type: 'archer', name: 'Mardian Archers', leader: 'Chiefs of the Mardians', x: 12, y: 6, order: foot(12, 6, 1, 5) },
    { id: 'p_indians', side: 'persia', type: 'lighthorse', name: 'Indian Horse', leader: 'Chiefs of the Indians', x: 12, y: 8 },
    { id: 'p_elephants', side: 'persia', type: 'elephant', name: 'Indian Elephants', leader: 'Mahouts of the Indians', x: 11, y: 7, hp: 60, under: 'fifteen of them, by the Persian order of battle' },
    { id: 'p_chariots3', side: 'persia', type: 'chariot', name: 'Scythed Chariots, Center', leader: 'Drivers of the center', x: 10, y: 7 },
    { id: 'p_babylonians', side: 'persia', type: 'levy', name: 'Babylonians', leader: 'Bupares', x: 14, y: 5, order: foot(14, 5, 2, 6) },
    { id: 'p_uxians', side: 'persia', type: 'levy', name: 'Uxians', leader: 'Officers of Oxathres', x: 14, y: 9, order: foot(14, 9, 2, 6) },
    { id: 'p_redsea', side: 'persia', type: 'levy', name: 'Men of the Red Sea', leader: 'Orontobates', x: 12, y: 9, order: foot(12, 9, 2, 5) },
    // ---- the right wing under Mazaeus (the top of the map) ----
    { id: 'p_syrians', side: 'persia', type: 'lancer', name: 'Syrians and Mesopotamians', leader: 'Mazaeus', x: 12, y: 3 },
    { id: 'p_medes', side: 'persia', type: 'lancer', name: 'Medes', leader: 'Atropates', x: 12, y: 4 },
    { id: 'p_parthians', side: 'persia', type: 'horsearcher', name: 'Parthians and Sacae', leader: 'Phrataphernes', x: 12, y: 2 },
    { id: 'p_hyrcanians', side: 'persia', type: 'lighthorse', name: 'Hyrcanians and Tapurians', leader: 'Officers of Phrataphernes', x: 12, y: 1 },
    { id: 'p_armenians', side: 'persia', type: 'lancer', name: 'Armenians', leader: 'Orontes and Mithraustes', x: 11, y: 3 },
    { id: 'p_cappadocians', side: 'persia', type: 'lighthorse', name: 'Cappadocians', leader: 'Ariaces', x: 11, y: 2 },
    { id: 'p_chariots4', side: 'persia', type: 'chariot', name: 'Scythed Chariots, Right', leader: 'Drivers of the right wing', x: 10, y: 3 },
    { id: 'p_albanians', side: 'persia', type: 'levy', name: 'Albanians and Sacesinians', leader: 'Chiefs of the Albanians', x: 13, y: 2, order: foot(13, 2, 2, 5) },
  ],

  reinforcements: [],

  characters: [
    { id: 'alexander', name: 'Alexander', title: 'King of Macedon', side: 'macedon', face: 'alexander', units: ['m_royal'], inPerson: true, bonus: { kind: 'attack', name: 'Leads the charge himself' } },
    { id: 'parmenion', name: 'Parmenion', title: 'General, commanding the left wing', side: 'macedon', face: 'parmenion', units: ['m_thessalians', 'm_allied', 'm_thracians', 'm_agathon'], bonus: { kind: 'defend', name: 'Seventy years old, and never yet surprised' } },
    { id: 'philotas', name: 'Philotas', title: 'Commander of the Companion cavalry', side: 'macedon', face: 'philotas', units: ['m_companions'] },
    { id: 'cleitus', name: 'Cleitus the Black', title: 'Commander of the Royal Squadron', side: 'macedon', face: 'cleitus', units: ['m_royal'] },
    { id: 'nicanor', name: 'Nicanor', title: 'Commander of the Hypaspists', side: 'macedon', face: 'nicanor', units: ['m_hypaspists'] },
    { id: 'craterus', name: 'Craterus', title: 'Commander of the left of the phalanx', side: 'macedon', face: 'craterus', units: ['m_craterus', 'm_simmias', 'm_polyperchon'] },
    { id: 'coenus', name: 'Coenus', title: 'Commander of a brigade of the phalanx', side: 'macedon', face: 'coenus', units: ['m_coenus', 'm_perdiccas', 'm_meleager'] },
    { id: 'darius', name: 'Darius', title: 'Great King of Persia', side: 'persia', face: 'darius', units: ['p_kinsmen', 'p_apple'], inPerson: true },
    { id: 'bessus', name: 'Bessus', title: 'Satrap of Bactria, commanding the left wing', side: 'persia', face: 'bessus', units: ['p_bactrians', 'p_vanguard', 'p_scythians', 'p_dahae', 'p_arachosians'], bonus: { kind: 'attack', name: 'The best cavalry of the empire' } },
    { id: 'mazaeus', name: 'Mazaeus', title: 'Satrap of Syria, commanding the right wing', side: 'persia', face: 'mazaeus', units: ['p_syrians', 'p_medes', 'p_armenians', 'p_cappadocians', 'p_parthians', 'p_hyrcanians'], bonus: { kind: 'attack', name: 'Knows this ground' } },
    { id: 'patron', name: 'Patron', title: 'of Phocis, commander of the Greek mercenaries', side: 'persia', face: 'patron', units: ['p_greeks1', 'p_greeks2'] },
    // Arrian 3.12.3 and 3.14.1: Aretes led the Scouts, and Menidas the mercenary horse that opened the fight on the right
    { id: 'aretes', name: 'Aretes', title: 'Commander of the Scouts', side: 'macedon', face: 'aretes', units: ['m_prodromoi'] },
    { id: 'menidas', name: 'Menidas', title: 'Commander of the mercenary horse', side: 'macedon', face: 'menidas', units: ['m_menidas'] },
    // Diodorus 17.61.3 and Arrian 3.15.2: Hephaestion was wounded in the battle. Diodorus calls him the commander of the bodyguards.
    { id: 'hephaestion', name: 'Hephaestion', title: "One of the king's Companions", side: 'macedon', face: 'hephaestion' },
    // nobody's names are known: the two who read out the news after the battle
    { id: 'herald', name: 'Herald of the Macedonians', title: '', side: 'macedon', face: 'herald' },
    { id: 'persian-herald', name: 'Herald of the Great King', title: '', side: 'persia', face: 'persian-herald' },
    { id: 'narrator', name: '331 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Alexander, King of Macedon. In front of you is the army of Darius, the Great King of Persia, on a plain that he has had leveled for his chariots. It is longer than yours at both ends.',
      'Your phalanx is in the middle: six brigades with pikes. An enemy that attacks one from the tile in front of it does 30% less damage. An enemy at its side or behind it does much more, so keep the brigades side by side and facing east.',
      "The scythed chariots have one charge in them. After it, a chariot does a quarter of its damage. Balacrus's Javelineers and the Macedonian Archers stand in front of your right wing to meet them: javelins and arrows hurt chariots and elephants most.",
      'Horses are afraid of elephants: your cavalry has 2 less Nerve beside the Indian Elephants. Send men on foot at them.',
      'There are iron spikes in the ground at the bottom of the map, in front of the Persian left wing. Horses cannot cross them.',
      "The Great King is in his chariot behind the middle of his line, with the King's Kinsmen. Parmenion holds your left wing at the top of the map, and will be outnumbered there. He needs to last until you are through.",
      "VICTORY: If the King's Kinsmen are destroyed or routed, the Great King flees and you have won at once: they are your objective, and it moves when they do. You also win if you reduce the Persian army below 20% of its strength.",
      'DEFEAT: If the Persians capture the Macedonian camp at the left edge of the map, or if your army falls below 20% of its strength, or if the Great King is still in his chariot at the end of turn 14, then you will lose.',
    ],
    persia: [
      'You are Darius, the Great King of Persia. Alexander of Macedon has taken the western half of your empire, and has come to Assyria for the rest. You have chosen this plain and had it leveled, and your line is longer than his at both ends.',
      'Your cavalry on both wings is your strength: Bessus with the Bactrians at the bottom of the map, Mazaeus with the Syrians, Medes and Armenians at the top. Send them around the ends of his line. A unit attacked at its side or from behind takes much more damage, and his phalanx most of all.',
      'Do not send anyone at the front of his phalanx who can go anywhere else: an attack on a brigade of it from the tile in front does 30% less damage.',
      'Your scythed chariots have one charge in them: the first attack of each does full damage, and every one after it a quarter. Choose what they hit. His javelineers and archers hurt them most.',
      'Macedonian horses are afraid of your Indian Elephants: his cavalry has 2 less Nerve beside them. If the elephants are routed, they run through your own units beside them.',
      "You are in your chariot behind the middle of your line, with the King's Kinsmen. Alexander will come for you himself, with the Royal Squadron and the Companions.",
      'VICTORY: If you capture the Macedonian camp at the left edge of the map with infantry (it takes two or more turns), or if you reduce the Macedonian army below 20% of its strength, or if you are still in your chariot at the end of turn 14, then you have won.',
      "DEFEAT: If the King's Kinsmen are destroyed or routed, or if your army falls below 20% of its strength, then you will lose.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Assyria, east of the river Tigris, the first of October. The Persian army has stood under arms all night on the plain near Gaugamela, in case the Macedonians came in the dark.', places: ['Gaugamela'] },
        { speaker: 'parmenion', text: 'King Alexander, I said last night that we should attack them in the dark, and I have not changed my mind. Look at the length of that line.', to: 'alexander' },
        { speaker: 'alexander', text: 'I will not steal my victory.', to: 'parmenion' },
        { speaker: 'narrator', text: 'The Macedonians, who did not come in the dark, have slept. King Alexander slept so well that General Parmenion had to wake him.' },
      ],
    },
    {
      id: 'darius_waits',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 1,
      lines: [
        { speaker: 'darius', text: 'Bessus, Mazaeus: he has fewer men than we have, and he is coming all the same. Go around both ends of his line. I will be here, in my chariot, where everybody can see me.', to: 'bessus', units: ['p_kinsmen'] },
        { speaker: 'bessus', text: 'Great King, my Bactrians have ridden two months to be here. They would like it to have been for something.', to: 'darius', units: ['p_bactrians'] },
      ],
    },
    {
      id: 'chariots_spent',
      trigger: 'afterAction',
      when: (s) => s.units.filter((u) => u.type === 'chariot' && u.charged).length + (4 - s.units.filter((u) => u.type === 'chariot').length) >= 3,
      lines: [
        { speaker: 'narrator', text: 'Most of the scythed chariots have made their charge, or will never make it. The Great King had this whole plain leveled for them.' },
      ],
    },
    {
      id: 'parmenion_pressed',
      trigger: 'turnStart',
      when: (s) => s.active === 'macedon' && s.turn >= 4 && ['m_thessalians', 'm_allied', 'm_thracians', 'm_agathon'].filter((id) => (at(s, id)?.hp ?? 0) > 40).length <= 2 && !!at(s, 'm_royal'),
      lines: [
        { speaker: 'parmenion', text: 'A rider to King Alexander: the left wing is surrounded by the cavalry of Mazaeus and cannot hold much longer. If he wants a left wing, he will have to come and get it.', to: 'alexander' },
        { speaker: 'alexander', text: 'Tell General Parmenion that if we win, we will have the Persian baggage as well as our own. And if we lose, we will not need either.', to: 'parmenion' },
      ],
    },
    {
      id: 'camp_raided',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'persia' && u.x <= 2 && !u.routed),
      lines: [
        { speaker: 'narrator', text: 'Persian units have ridden through the Macedonian line and are among the tents of the Macedonian camp. The mother of the Great King is a prisoner there, and is said to have looked at her rescuers and not moved.', places: ['Macedonian camp'] },
      ],
    },
    {
      id: 'darius_near',
      trigger: 'afterAction',
      when: (s) => { const k = at(s, 'p_kinsmen'); return !!k && s.units.some((u) => u.side === 'macedon' && !u.routed && Math.abs(u.x - k.x) + Math.abs(u.y - k.y) <= 2); },
      lines: [
        { speaker: 'patron', text: 'Great King, the Macedonians are two tiles from your chariot. My Greeks are still here. I cannot say the same for everybody.', to: 'darius', units: ['p_kinsmen'] },
        { speaker: 'darius', text: 'Patron, a Great King does not leave his army. I have been told so by a great many people, all of whom are behind me.', to: 'patron' },
      ],
    },
    {
      id: 'macedon_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.5,
      lines: [
        { speaker: 'cleitus', text: 'King Alexander, half of the army is down, and the other half is three months from home in every direction.', to: 'alexander' },
        { speaker: 'alexander', text: 'Then there is only one direction left, Cleitus, and the Great King is standing in it.', to: 'cleitus', units: ['p_kinsmen'] },
      ],
    },
    {
      id: 'persia_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5,
      lines: [
        { speaker: 'mazaeus', text: 'Great King, half of the army is gone. The half that is left is watching your chariot, to see which way it is facing.', to: 'darius', units: ['p_kinsmen'] },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'alexander', text: 'Parmenion, where is the Great King?', to: 'parmenion' },
      { speaker: 'parmenion', text: 'On the road to the mountains, King Alexander, in a faster chariot than the one he left us. We have his camp, his elephants and his bow.', to: 'alexander' },
      { speaker: 'narrator', text: 'In the real battle King Alexander rode straight at the Great King, who fled. Arrian says that 100 Macedonians died, and other writers 300 or 500; they do not agree on the Persians at all. Babylon opened its gates three weeks later. Bessus murdered the Great King the next summer, and called himself king. Alexander had him executed for it.' },
    ],
    persia: [
      { speaker: 'darius', text: 'Mazaeus, send word to Babylon that the Great King has won, and that he was in his chariot the whole time.', to: 'mazaeus' },
      { speaker: 'mazaeus', text: 'I will, Great King. They will ask what became of the Macedonian.', to: 'darius' },
      { speaker: 'narrator', text: 'In the real battle the Great King fled when King Alexander rode at him, and his army went with him. Babylon opened its gates to Alexander three weeks later, and Mazaeus, who had fought well on the right wing, stayed on as its governor. The Persian Empire, two hundred years old, had less than a year left.' },
    ],
  },
};
