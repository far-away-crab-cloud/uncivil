// Tyre, in Phoenicia, 332 BC: the last day of the siege
//
// One tile is roughly 100 yards. Tyre stood on an island half a mile from the shore, walled all round, with a harbor on each
// side: one facing Sidon, to the north, and one facing Egypt, to the south. Alexander needed the Phoenician ports before he
// could go on to Egypt, and Tyre would not let him in. He was seven months in front of it. This is the day it fell.
//
// The Macedonians come from the left as in the other battles. The mainland is east of the island, so the map is turned half
// round: the shore is on the left, the open sea on the right, SOUTH IS AT THE TOP and north at the bottom. The harbor that
// faces Egypt is the one at the top, and the weak stretch of wall is beside it.
//
// What is told, and by whom:
//   - The mole. Alexander built a causeway from the shore toward the island, four stades long and two hundred feet wide
//     (Diodorus 17.40.5), with towers on its end. The Tyrians burned the towers with a fireship (Arrian 2.19) and he built
//     them again. The wall facing the mole was 150 feet high, Arrian says (2.21.4), which is hardly to be believed, and the
//     assault there came to nothing. On the map the mole is laid, and the engines stand on it, back from that wall, where its men cannot reach them.
//   - The fleet. The Persian fleet's Phoenician and Cypriot squadrons came over to him when their cities did: about 80 ships
//     from Sidon, Byblos and Aradus and 120 from the kings of Cyprus (Arrian 2.20.1 to 2.20.3). From then on the Tyrians were
//     shut into their two harbors.
//   - The breach. Rams carried on ships were tried all round the island, and shook the wall on the south side, toward Egypt
//     (Arrian 2.22.7). Three days later, in a calm, he brought the rams back there, broke down a long stretch, and sent in
//     two ships with gangways: one with the Hypaspists under Admetus, with Alexander himself among them, and one with the
//     brigade of Coenus (2.23.1 to 2.23.4). Admetus was first on the wall and was killed there by a spear (2.23.5).
//   - The harbors. At the same time the Phoenician ships broke the booms of the harbor that faced Egypt, and the Cypriots
//     took the one that faced Sidon, which had no boom (2.24.1).
//   - The end. The Tyrians left the wall and made a stand at the shrine of Agenor (2.24.2). King Azemilcus, the chief men
//     and some envoys from Carthage had gone into the temple of Heracles, who is Melqart, and were spared (2.24.5).
//   - The numbers. Arrian has 8,000 Tyrians killed and about 30,000 sold, and of the Macedonians 20 Hypaspists in the assault
//     and about 400 in the whole siege (2.24.4). Diodorus has more than 7,000 killed fighting and 2,000 crucified afterward
//     (17.46.4). Curtius has 6,000 killed, 2,000 crucified, and 15,000 smuggled out by the Sidonians in their ships (4.4.15
//     to 4.4.17). The 400 is doubted by everybody.
//   - Who was on the mole that day is not said. Curtius has Perdiccas and Craterus left in charge of the siege earlier, while
//     Alexander was away in the hills (4.3.1). Craterus has the mole here.
//   - Diades. A list of famous engineers on a papyrus of the second century BC calls him the man who took Tyre with
//     Alexander. Arrian does not name him.
//
// The rules of a siege are the engine's (src/engine/works.ts). The strength of each stretch of wall is the game's: 20 all
// round, 30 where it faces the mole, and 12 on the south side, which the rams had shaken three days before.
//
// What ends it here: the Tyrians win if they still hold the temple at the end of turn 14. That limit is the game's.
//
// Dialog is dramatized. Real, or told as real: the heated sand poured from the wall (Diodorus 17.44.1 to 17.44.3; Curtius
// 4.3.25); that Tyre offered to let no Persian and no Macedonian in (Arrian 2.16.7); that Carthage had promised help and sent
// none (Curtius 4.3.19); the dedication of the engine that broke the wall, and of the Tyrian sacred ship, to Heracles (Arrian
// 2.24.6).
//
// Main sources: Arrian, Anabasis 2.15.6 to 2.24.6; Diodorus 17.40 to 17.46; Curtius 4.2 to 4.4; Plutarch, Alexander 24 to 25.
//
// Map legend:  .=the shore, and the open places of the city  t=the houses of Tyre  w=the sea  B=the mole  M=the wall  *=the temple of Melqart

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

// ships with no troops aboard are no part of an army's strength
const SHIP_KINDS = ['galley', 'ramship', 'transport'];
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd && (u.carries || !SHIP_KINDS.includes(u.type))).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const guard = (x: number, y: number, radius = 1, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });
const afloat = (s: GameState, ids: string[]) => ids.some((id) => at(s, id));

/** The galleys that keep each harbor. */
const SOUTH_HARBOR = ['p_galley1', 'p_galley2'];
const NORTH_HARBOR = ['p_galley3', 'p_galley4'];
/** The ships with troops aboard, as long as they are aboard. */
const SHIPS = ['m_royal', 'm_admetus', 'm_coenus'];

export const TYRE: Scenario = {
  id: 'tyre-332bc',
  title: 'Tyre',
  date: 'July, 332 BC',
  blurb:
    'Tyre is an island with a wall round it, half a mile from the shore, and it has told Alexander that he may not come in. He has spent seven months building a road to it through the sea. ' +
    'Now he has a fleet as well, with rams on some of the ships and his best infantry on others, and the wall on the far side is not what it was.',
  // the second side here is not Persian
  sides: {
    persia: { name: 'Tyrian', they: 'the Tyrians', many: true, theirs: "the Tyrians'", heads: 'Tyrians', cause: 'city of Tyre', brief: 'Tyr.', letter: 'T', home: 'In Tyre' },
  },
  terrainNames: { water: 'the sea', town: 'houses of Tyre', bridge: 'the mole', plain: 'open ground', objective: 'objective' },
  width: 22,
  height: 14,
  map: [
    'wwwwwwwwwwwwwwwwwwwwww',
    '.wwwwwwwwwwwwwwwwwwwww',
    '.wwwwwwwMMMMwwMMMMwwww',
    '..wwwwwwMtttwwtttMwwww',
    '..wwwwwwMt.ttt..tMwwww',
    '..wwwwwwM.......tMwwww',
    '..BBBBBBM...*...tMwwww',
    '..wwwwwwM.......tMwwww',
    '..wwwwwwMt..tt.ttMwwww',
    '..wwwwwwMtt.....tMwwww',
    '..wwwwwwMtttwwtttMwwww',
    '.wwwwwwwMMMMwwMMMMwwww',
    '.wwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
  ],
  // 20 all round; where the wall faces the mole it is the highest, and on the south side the rams have already shaken it (Arrian 2.21.4, 2.22.7)
  walls: {
    side: 'persia',
    strength: 20,
    parts: [
      { name: 'the south wall', area: [8, 2, 17, 2], strength: 12 },
      { name: 'the wall facing the mole', area: [8, 3, 8, 10], strength: 30 },
    ],
  },
  labels: [
    { text: 'The mole', aka: ['the causeway'], x: 5, y: 6.6, area: [[2, 6, 7, 6]] },
    { text: 'The shore', aka: ['the mainland', 'Old Tyre'], x: 0.5, y: 9, area: [[0, 1, 1, 12, '.']] },
    { text: 'The south wall', aka: ['the weak wall'], x: 10, y: 1.6, area: [[8, 2, 17, 2, 'M']] },
    { text: 'The Egyptian harbor', aka: ['the south harbor', 'the harbor facing Egypt'], x: 13, y: 3.2, area: [[12, 2, 13, 3]] },
    { text: 'The Sidonian harbor', aka: ['the north harbor', 'the harbor facing Sidon'], x: 13, y: 10.8, area: [[12, 10, 13, 11]] },
    { text: 'The temple of Melqart', aka: ['the temple', 'the temple of Heracles'], x: 12.5, y: 6.6, area: [[12, 6, 12, 6]] },
  ],
  firstSide: 'macedon',
  // how good these are for their kind, from -3 to 3 (src/engine/veterans.ts)
  quality: {
    // the hypaspists, here aboard ship: nobody else was first on the wall (Arrian 2.23)
    m_admetus: 2, m_royal: 2,
  },
  chief: { macedon: 'alexander' },
  turnLimit: 14,
  // a calm day, from first light: Arrian 2.23.1
  clock: { from: 6, each: 0.5 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [{ id: 'temple', name: 'The temple of Melqart', x: 12, y: 6, owner: 'persia', capturedBy: 'macedon' }],
  nightfall: 'The sun goes down on the walls of Tyre, and the Tyrians are still on them. Seven months, and the mole, and the fleet have bought Alexander a view of the place from the water.',

  units: [
    // ---- Macedon: on the mole. The stone throwers stand back from the wall, out of reach of the men on it ----
    { id: 'm_engines', side: 'macedon', type: 'engine', name: 'Engines on the Mole', leader: 'Diades', x: 5, y: 6 },
    { id: 'm_archers', side: 'macedon', type: 'archer', name: 'Cretan Archers', leader: 'Officers of the archers', x: 6, y: 6 },
    { id: 'm_craterus', side: 'macedon', type: 'pike', name: "Craterus's Brigade", leader: 'Craterus', x: 4, y: 6 },
    // ---- the ships with rams, back where they shook the wall three days ago: Arrian 2.22.7, 2.23.1 ----
    { id: 'm_rams1', side: 'macedon', type: 'ramship', name: 'Siege Ships, First', leader: 'Officers of the fleet', x: 6, y: 1 },
    { id: 'm_rams2', side: 'macedon', type: 'ramship', name: 'Siege Ships, Second', leader: 'Officers of the fleet', x: 7, y: 0 },
    // ---- the two ships with gangways, and the king's own: 2.23.2. The unit's first is the one Alexander is in ----
    { id: 'm_royal', side: 'macedon', type: 'transport', carries: 'guard', name: 'Royal Hypaspists', leader: 'Alexander', x: 4, y: 1 },
    { id: 'm_admetus', side: 'macedon', type: 'transport', carries: 'guard', name: 'Hypaspists', leader: 'Admetus', x: 5, y: 0 },
    { id: 'm_coenus', side: 'macedon', type: 'transport', carries: 'pike', name: "Coenus's Brigade", leader: 'Coenus', x: 3, y: 0 },
    // ---- the Phoenicians, for the harbor that faces Egypt: 2.24.1 ----
    { id: 'm_sidon', side: 'macedon', type: 'galley', name: 'Ships of Sidon', leader: 'Officers of the Phoenicians', x: 10, y: 0 },
    { id: 'm_aradus', side: 'macedon', type: 'galley', name: 'Ships of Aradus and Byblos', leader: 'Gerostratus', x: 15, y: 0 },
    // their fighting men, who took the harbor: a ship of them is the game's way of putting them ashore
    { id: 'm_marines_s', side: 'macedon', type: 'transport', carries: 'hoplite', name: 'Marines of the Phoenician Ships', leader: 'Officers of the Phoenicians', x: 17, y: 0 },
    // ---- the kings of Cyprus, for the harbor that faces Sidon: 2.20.3, 2.24.1 ----
    { id: 'm_cyprus1', side: 'macedon', type: 'galley', name: 'Ships of Salamis', leader: 'Pnytagoras', x: 11, y: 13 },
    { id: 'm_cyprus2', side: 'macedon', type: 'galley', name: 'Ships of Amathus and Curium', leader: 'Androcles', x: 15, y: 13 },
    // the Cypriots sailed in and took the city on that side: 2.24.1
    { id: 'm_marines_n', side: 'macedon', type: 'transport', carries: 'hoplite', name: 'Marines of the Cypriot Ships', leader: 'Officers of the kings of Cyprus', x: 17, y: 13 },

    // ---- Tyre: the men on the wall, round the island ----
    { id: 'p_wall_s1', side: 'persia', type: 'garrison', name: 'South Wall, by the Harbor', leader: 'Officers of the Tyrians', x: 10, y: 2, order: guard(10, 2, 2) },
    { id: 'p_wall_s2', side: 'persia', type: 'garrison', name: 'South Wall, Seaward', leader: 'Officers of the Tyrians', x: 15, y: 2, order: guard(15, 2, 2) },
    { id: 'p_wall_e1', side: 'persia', type: 'garrison', name: 'Wall above the Mole, South', leader: 'Officers of the Tyrians', x: 8, y: 5, order: guard(8, 5, 1) },
    { id: 'p_wall_e2', side: 'persia', type: 'garrison', name: 'Wall above the Mole, North', leader: 'Officers of the Tyrians', x: 8, y: 7, order: guard(8, 7, 1) },
    { id: 'p_wall_n1', side: 'persia', type: 'garrison', name: 'North Wall, by the Harbor', leader: 'Officers of the Tyrians', x: 10, y: 11, order: guard(10, 11, 2) },
    { id: 'p_wall_n2', side: 'persia', type: 'garrison', name: 'North Wall, Seaward', leader: 'Officers of the Tyrians', x: 15, y: 11, order: guard(15, 11, 2) },
    { id: 'p_wall_w', side: 'persia', type: 'garrison', name: 'Sea Wall', leader: 'Officers of the Tyrians', x: 17, y: 6, order: guard(17, 6, 3) },
    // ---- the galleys shut into the two harbors: 2.20.6 to 2.20.8 ----
    { id: 'p_galley1', side: 'persia', type: 'galley', name: 'Galleys of the Egyptian Harbor', leader: 'Officers of the Tyrian fleet', x: 12, y: 2, hp: 60, under: 'what is left after the sortie against the Cypriot ships failed', order: guard(12, 2, 1) },
    { id: 'p_galley2', side: 'persia', type: 'galley', name: 'Galleys of the Egyptian Harbor, Second', leader: 'Officers of the Tyrian fleet', x: 13, y: 2, hp: 60, under: 'what is left after the sortie against the Cypriot ships failed: Arrian 2.21.8 to 2.22.5', order: guard(13, 2, 1) },
    { id: 'p_galley3', side: 'persia', type: 'galley', name: 'Galleys of the Sidonian Harbor', leader: 'Officers of the Tyrian fleet', x: 12, y: 11, hp: 60, under: 'what is left after the sortie against the Cypriot ships failed: Arrian 2.21.8 to 2.22.5', order: guard(12, 11, 1) },
    { id: 'p_galley4', side: 'persia', type: 'galley', name: 'Galleys of the Sidonian Harbor, Second', leader: 'Officers of the Tyrian fleet', x: 13, y: 11, hp: 60, under: 'what is left after the sortie against the Cypriot ships failed: Arrian 2.21.8 to 2.22.5', order: guard(13, 11, 1) },
    // ---- inside: the stand was made at the shrine of Agenor, and the king was in the temple: 2.24.2, 2.24.5 ----
    { id: 'p_temple', side: 'persia', type: 'guard', name: 'Guards of the Temple', leader: 'Azemilcus', x: 12, y: 6, order: guard(12, 6, 0) },
    { id: 'p_agenor', side: 'persia', type: 'hoplite', name: 'Men of the Shrine of Agenor', leader: 'Officers of the Tyrians', x: 11, y: 5, order: guard(12, 6, 3) },
    { id: 'p_citizens1', side: 'persia', type: 'levy', name: 'Citizens of Tyre', leader: 'Officers of the Tyrians', x: 13, y: 7, order: guard(12, 6, 3) },
  ],

  reinforcements: [],

  characters: [
    { id: 'alexander', name: 'Alexander', title: 'King of Macedon', side: 'macedon', face: 'alexander', units: ['m_royal', 'm_admetus', 'm_coenus'], inPerson: true, king: true, bonus: { kind: 'attack', name: 'First across the gangway' } },
    { id: 'diades', name: 'Diades', title: 'Engineer', side: 'macedon', face: 'diades', units: ['m_engines'], inPerson: true },
    { id: 'craterus', name: 'Craterus', title: 'Commanding on the mole', side: 'macedon', face: 'craterus', units: ['m_craterus', 'm_archers'], inPerson: true },
    { id: 'azemilcus', name: 'Azemilcus', title: 'King of Tyre', side: 'persia', face: 'azemilcus', units: ['p_temple', 'p_agenor', 'p_citizens1'], inPerson: true, king: true, bonus: { kind: 'defend', name: 'Nowhere else to go' } },
    { id: 'herald', name: 'Herald of the Macedonians', title: '', side: 'macedon', face: 'herald' },
    { id: 'narrator', name: '332 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Alexander. Tyre is the island in the middle of the map, with a wall all round it. The shore and your mole are on the left. South is at the top of the map.',
      'Nobody but the wall guards of Tyre can stand on a city wall, and nobody can cross one. It has to be battered down. Point at a tile of wall to see its strength: 20 for most of it, 30 where it faces the mole, and 12 along the south wall, at the top, which your rams shook three days ago.',
      'Your two siege ships, at the top left, batter a wall they are next to, diagonally too: up to 5 off its strength each turn, less when the ship is hurt. The engines on the mole do the same to any wall within 6 tiles, from out of reach of the men on it. They can throw at a unit too: the damage is huge, but most stones land on a tile beside it, and hit whoever is there. Choose the ship or the engines and attack the wall: whoever stands on that part of it is badly hurt by the same blow. At 0 that tile of wall is a breach, and men on foot can climb it.',
      'Your three troop ships at the top left carry the Hypaspists and the brigade of Coenus, and one with each fleet, on the right, carries its marines. Next to a breach, or to the quay inside a harbor, a ship can put its troops ashore. If a troop ship is sunk the troops are lost with it, so keep them out of reach of the wall until there is a way in.',
      'The men on the wall reach 3 tiles and are hard to hurt. Tyrian galleys are in the mouth of each harbor. Your own galleys, at the top and at the bottom, can sink them, and then that harbor is a way in too.',
      'VICTORY: If your infantry captures the temple of Melqart in the middle of the city (it takes two or more turns), or if you reduce the Tyrians below 20% of their strength, then you have won.',
      'DEFEAT: If the Tyrians still hold the temple at the end of turn 14, or if your army falls below 20% of its strength, then you will lose. Galleys and siege ships do not count toward the strength of an army. The troops aboard a troop ship do.',
    ],
    persia: [
      'You command the Tyrians. Your city is the island in the middle of the map, with a wall all round it. Alexander has built a mole from the shore, on the left, and has a fleet all round you. South is at the top of the map.',
      'Only your wall guards can stand on the wall. There they have 3 stars of cover and reach 3 tiles, so they can hit ships before these are under it. Point at a tile of wall to see its strength: 20 for most of it, 30 where it faces the mole, and 12 along the south wall, at the top.',
      'His siege ships, at the top left, and the engines on the mole, which reach 6 tiles, batter a wall: up to 5 off its strength each turn, less when they are hurt. Whoever stands on that part of the wall is badly hurt by the same blow. Hurt them first. When a tile of wall reaches 0 it is a breach, and his troop ships will come to it.',
      'A troop ship that is sunk takes its troops down with it. Your wall guards hit siege ships and troop ships harder than anything else they can reach.',
      'Your galleys are in the mouths of the two harbors. While they are there no ship can get in to the quays. His fleet is bigger than yours, so keep them where the wall can help them.',
      'VICTORY: If you still hold the temple of Melqart at the end of turn 14, or if you reduce the Macedonian army below 20% of its strength, then you have won. His galleys and siege ships do not count. The troops aboard his troop ships do.',
      'DEFEAT: If Macedonian infantry captures the temple, or if your army falls below 20% of its strength, then you will lose. Your galleys do not count.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Tyre, in the summer of 332 BC, on a morning with no wind. In January the city offered Alexander its friendship, on the condition that no Macedonian came inside. He has been outside ever since, building a road through the sea.', places: ['The mole'] },
        { speaker: 'narrator', text: 'Three days ago his rams found that the wall on the south side shook when it was hit. Today the rams are back, and the ships behind them have gangways.', places: ['The south wall'] },
        { speaker: 'alexander', text: 'Diades, keep them busy at the mole. I want every Tyrian who can lift a stone to be looking at you.', to: 'diades' },
        { speaker: 'diades', text: 'They have looked at me for seven months, King. They burned my towers. I have built them again, taller, and I should like them to notice.', to: 'alexander' },
      ],
    },
    {
      id: 'tyrian_orders',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 1,
      lines: [
        { speaker: 'azemilcus', text: 'The envoys from Carthage assure me again that a fleet is coming. It has been coming since the winter. Heat the sand, and send them my thanks.' },
      ],
    },
    {
      id: 'wall_hit',
      trigger: 'afterAction',
      when: (s) => !!s.works?.some((w) => w.wall !== undefined),
      lines: [
        { speaker: 'narrator', text: 'The first ram goes into the wall, and the Tyrians answer it with what they have ready: stones, arrows, and bronze shields full of sand heated until it glows, which gets inside a breastplate and cannot be got out.' },
      ],
    },
    {
      id: 'breach',
      trigger: 'afterAction',
      when: (s) => !!s.works?.some((w) => w.terrain === 'breach'),
      lines: [
        { speaker: 'narrator', text: 'A stretch of the wall of Tyre leans outward, stands for a moment, and goes into the sea. There is a slope of broken stone where it was, and daylight over it.' },
        { speaker: 'alexander', text: 'There is the door they would not open. Bring the ships with the gangways.' },
      ],
    },
    {
      id: 'ashore',
      trigger: 'afterAction',
      when: (s) => SHIPS.some((id) => { const u = at(s, id); return !!u && !u.carries; }),
      lines: [
        { speaker: 'narrator', text: 'The gangways go down. In the real assault Admetus of the Hypaspists was the first man on the wall, shouting to the others to come up, and was killed there by a spear. Alexander was in the next rank.' },
      ],
    },
    {
      id: 'south_harbor',
      trigger: 'afterAction',
      when: (s) => !afloat(s, SOUTH_HARBOR),
      lines: [
        { speaker: 'narrator', text: 'The harbor that faces Egypt is open. The Phoenicians, who served the Great King with the Tyrians a year ago, row in over what is left of the boom.', places: ['The Egyptian harbor'] },
      ],
    },
    {
      id: 'north_harbor',
      trigger: 'afterAction',
      when: (s) => !afloat(s, NORTH_HARBOR),
      lines: [
        { speaker: 'narrator', text: 'The harbor that faces Sidon is open. It never had a boom, only ships, and the kings of Cyprus have sunk them.', places: ['The Sidonian harbor'] },
      ],
    },
    {
      id: 'engines_lost',
      trigger: 'afterAction',
      when: (s) => !at(s, 'm_engines'),
      lines: [
        { speaker: 'craterus', text: 'The engines on the mole are gone, King. Diades is asking for timber, and for another seven months.' },
      ],
    },
    {
      id: 'macedon_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.5,
      lines: [
        { speaker: 'craterus', text: 'King, half of the men who went in have not come out, and the Tyrians are throwing things I have no name for.', to: 'alexander' },
        { speaker: 'alexander', text: 'Then name them afterward, Craterus, from inside.', to: 'craterus' },
      ],
    },
    {
      id: 'persia_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5,
      lines: [
        { speaker: 'azemilcus', text: 'Half of the city is down. Ask the envoys from Carthage whether their fleet is likely to arrive this afternoon. I shall be in the temple.' },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'narrator', text: 'King Azemilcus is found in the temple of Melqart with the chief men of the city and the envoys from Carthage, and Alexander spares everyone who is in it. He is less kind to the rest of Tyre.' },
      { speaker: 'alexander', text: 'I asked to sacrifice to Heracles in his temple here, seven months ago. I shall do it now. Set up the engine that broke the wall in front of it.' },
      { speaker: 'narrator', text: 'In the real siege the wall was broken on the south side, the Hypaspists went in over gangways, and both harbors were forced at the same hour. Arrian counts 8,000 Tyrians killed and 30,000 sold. The mole is still there: the sea has made a neck of land of it, and Tyre has not been an island since.' },
    ],
    persia: [
      { speaker: 'azemilcus', text: 'Tell the envoys from Carthage that their fleet may stay at home. And tell the young man on the mole that he may sacrifice to Heracles in Old Tyre, on the shore, as we suggested in January.' },
      { speaker: 'narrator', text: 'In the real siege the wall was broken on the south side, the Hypaspists went in over gangways, and both harbors were forced at the same hour. Arrian counts 8,000 Tyrians killed and 30,000 sold. The mole is still there: the sea has made a neck of land of it, and Tyre has not been an island since.' },
    ],
  },
};
