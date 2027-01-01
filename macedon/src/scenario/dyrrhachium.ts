// Dyrrhachium, July 48 BC: Pompey breaks out of the seventeen miles of ditch that Caesar has dug around him, and Caesar loses a battle.
// By Caesar himself (Civil War 3.41 to 3.74), with Plutarch (Caesar 39, Pompey 65, Cicero 38), Appian and Dio after him.
// From him: the double rampart by the sea with the Ninth between, and the piece that should have closed it at the shore and wasn't finished (3.63); the two Gauls who had gone over and told Pompey (3.59 to 3.61);
// sixty cohorts at dawn, wicker on their helmets, bundles of sticks for the ditch, and light troops landed from boats (3.62 to 3.63); Lentulus Marcellinus, who was ill (3.62); the eagle bearer (3.64);
// Antony with twelve cohorts from the next fort (3.65); Caesar with thirty-three against the old camp, where there was one legion (3.66 to 3.67); the gate with a beam full of spikes, and Titus Pulcio, who held it
// (3.67; most copies now have Puleio or Pulleo, and it may be the Pullo of Gallic War 5.44, or not); the rampart down to the river that the right wing took for the camp (3.68); Pompey with the Fifth, and the panic (3.69);
// that Pompey did not follow, for fear of a trap (3.70); the losses (3.71), and the prisoners whom Labienus had killed (3.71).
// The two fights of the day were some hours and half a mile apart. The game puts them on one map and lets one run into the other. Cicero was in Pompey's camp, and ill, and his jokes there are in Plutarch.
import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const stay = (radius: number): AIOrder => ({ kind: 'hold', radius });

export const BOATS = 2, ANTONY = 2, CAESAR = 4;
const own = 'Officers of Caesar', theirs = 'Officers of Pompey';
const NINTH = ['m_ninth1', 'm_ninth2', 'm_ninth3', 'm_ninth4'];

/** What the two armies of this war are called: both are Roman. */
export const ROMAN_SIDES = {
  macedon: { name: 'Caesarian', they: 'the Caesarians', many: true, theirs: "the Caesarians'", heads: 'Caesarians', cause: 'Caesarian army', brief: 'Caes.', letter: 'C', home: 'In Rome', people: 'caesar' },
  persia: { name: 'Pompeian', they: 'the Pompeians', many: true, theirs: "the Pompeians'", heads: 'Pompeians', cause: 'Pompeian army', brief: 'Pomp.', letter: 'P', home: 'In Greece', people: 'pompey' },
};

const AFTER = [
  { speaker: 'cicero', text: 'In the real battle Pompey broke through by the sea. Caesar then marched on the old camp with thirty-three cohorts, and got in. His right wing lost its way along a rampart, saw Pompey coming, and ran. Then everybody ran.' },
  { speaker: 'pollio', text: 'Most of his dead were trampled in the ditches by their own side. Pompey did not follow. He thought that it must be a trap. Caesar said that the war would have been over that day, if the enemy had had somebody who knew how to win.', to: 'cicero' },
  { speaker: 'cicero', text: 'Labienus asked for the prisoners. He called them his old comrades, asked them whether veterans usually ran away, and had them killed in front of everybody.' },
];

export const DYRRHACHIUM: Scenario = dressed({
  id: 'dyrrhachium-48bc',
  title: 'Dyrrhachium',
  date: 'July, 48 BC',
  blurb:
    'Caesar has crossed the sea after Pompey, and has dug a ditch seventeen miles long around an army twice the size of his own. He is running out of food, and has to watch them from outside. ' +
    'By the shore there is one piece of rampart that nobody has finished. Two deserters have told Pompey.',
  sides: ROMAN_SIDES,
  terrainNames: { hill: 'dry hills', woods: 'the wood by the old camp', fort: 'the rampart', water: 'the Adriatic', ditch: 'the ditch', ford: 'the stream', objective: 'objective' },
  siegeWorks: {},
  width: 22,
  height: 15,
  map: [
    'ww..............ff...F',
    'www.........WWWWWff..F',
    'ww..........W...W.f..F',
    'www.........W.*.W....F',
    'www.........W...W....F',
    'ww..........WW.WW...F.',
    'www.ddd.ddd.........F.',
    'www.WWWWWWWWW.......F.',
    'ww........WWW.h.....F.',
    'www.......W*..hh....F.',
    'www.......WWW.h.....F.',
    'ww..WWWWWWWWW......F..',
    'www.ddd.dddd.......F..',
    'www...............F...',
    'ww...............F....',
  ],
  labels: [
    { text: 'The sea', x: 0.6, y: 12.6, area: [[0, 0, 2, 14, 'w']] },
    { text: 'The old camp', aka: ['old camp'], x: 14, y: 0.6, area: [[12, 1, 16, 5]] },
    { text: 'The inner rampart', aka: ['the two ramparts', 'inner rampart'], x: 7, y: 7.6, area: [[4, 7, 12, 7]] },
    { text: 'The outer rampart', aka: ['outer rampart'], x: 7, y: 11.6, area: [[4, 11, 12, 11]] },
    { text: "Marcellinus's camp", aka: ['the camp of the Ninth'], x: 10.4, y: 9.7 },
    { text: 'The stream', x: 19, y: 10.4, area: [[17, 0, 21, 14, 'F']] },
  ],
  firstSide: 'persia',
  // the Ninth had been through all of Gaul, and had been under arrows for weeks here; Pompey's old legions were two that Caesar had once trained, and the rest were newer (3.4, 3.88)
  quality: { m_ninth1: 1, m_ninth2: 1, m_ninth3: 1, m_ninth4: 1, m_antony1: 1, m_antony2: 1, m_antony3: 1, m_relief1: 1, m_relief2: 1, m_relief3: 1, m_relief4: 1, m_relief5: 1, m_relief6: 1, p_lentulus1: -1, p_lentulus2: -1, p_cilicia1: -1, p_cilicia2: -1, p_first1: 1, p_first2: 1, p_pullo: 1 },
  chief: { macedon: 'caesar', persia: 'pompey' },
  turnLimit: 12,
  clock: { from: 5, each: 0.8 },
  turnLimitWinner: 'macedon',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [
    { id: 'ninth', name: "Marcellinus's camp", x: 11, y: 9, owner: 'macedon', capturedBy: 'persia' },
    { id: 'oldcamp', name: 'The old camp', x: 14, y: 3, owner: 'persia', capturedBy: 'macedon' },
  ],
  nightfall: 'The day is over, and the ring around Pompey is still closed. His horses have been eating leaves for weeks. Caesar sends for more spades.',

  units: [
    // ---- the Ninth, between the two ramparts ----
    { id: 'm_ninth1', side: 'macedon', type: 'cohort', name: 'Ninth Legion, by the Sea', leader: 'Marcellinus', x: 4, y: 7, order: stay(2) },
    { id: 'm_ninth2', side: 'macedon', type: 'cohort', name: 'Ninth Legion, Center', leader: 'Marcellinus', x: 7, y: 7, order: stay(2) },
    { id: 'm_ninth3', side: 'macedon', type: 'cohort', name: 'Ninth Legion, Right', leader: 'Marcellinus', x: 10, y: 7, order: stay(2) },
    { id: 'm_ninth4', side: 'macedon', type: 'cohort', name: 'Ninth Legion, in the Camp', leader: 'Marcellinus', x: 11, y: 9, order: stay(1) },
    { id: 'm_outer', side: 'macedon', type: 'cohort', name: 'Guard of the Outer Rampart', leader: 'Marcellinus', x: 6, y: 11, order: stay(3) },
    { id: 'm_slingers', side: 'macedon', type: 'slinger', name: 'Men with Stones', leader: 'Marcellinus', x: 8, y: 9 },

    // ---- sixty cohorts, with bundles of sticks for the ditch ----
    { id: 'p_first1', side: 'persia', type: 'cohort', name: 'First Legion, Left', leader: theirs, x: 4, y: 3 },
    { id: 'p_first2', side: 'persia', type: 'cohort', name: 'First Legion, Right', leader: theirs, x: 5, y: 3 },
    { id: 'p_third1', side: 'persia', type: 'cohort', name: 'Third Legion, Left', leader: theirs, x: 6, y: 3 },
    { id: 'p_third2', side: 'persia', type: 'cohort', name: 'Third Legion, Right', leader: theirs, x: 7, y: 3 },
    { id: 'p_lentulus1', side: 'persia', type: 'cohort', name: 'Legion of Lentulus, Left', leader: theirs, x: 8, y: 3 },
    { id: 'p_lentulus2', side: 'persia', type: 'cohort', name: 'Legion of Lentulus, Right', leader: theirs, x: 9, y: 3 },
    { id: 'p_archers1', side: 'persia', type: 'archer', name: 'Cretan Archers', leader: theirs, x: 6, y: 2 },
    { id: 'p_archers2', side: 'persia', type: 'archer', name: 'Syrian Archers', leader: theirs, x: 8, y: 2 },
    { id: 'p_pompey', side: 'persia', type: 'hero', name: "Pompey's Escort", leader: 'Pompey', x: 6, y: 1 },
    { id: 'p_labienus', side: 'persia', type: 'lancer', name: 'Horsemen of Labienus', leader: 'Labienus', x: 10, y: 1 },
    // ---- the legion in the old camp (3.66 to 3.67) ----
    { id: 'p_pullo', side: 'persia', type: 'cohort', name: 'Men at the Gate', leader: 'Titus Pullo', x: 14, y: 5, order: stay(1) },
    { id: 'p_camp', side: 'persia', type: 'cohort', name: 'Legion in the Old Camp', leader: 'Titus Pullo', x: 14, y: 3, order: stay(2) },
  ],
  reinforcements: [
    {
      turn: BOATS,
      side: 'persia',
      secret: true,
      from: 'west',
      eventId: 'boats',
      units: [
        { id: 'p_boats1', side: 'persia', type: 'javelin', name: 'Light Troops from the Boats', leader: theirs, x: 3, y: 9 },
        { id: 'p_boats2', side: 'persia', type: 'archer', name: 'Archers from the Boats', leader: theirs, x: 3, y: 10 },
      ],
    },
    {
      turn: ANTONY,
      side: 'macedon',
      from: 'south',
      eventId: 'antony',
      units: [
        { id: 'm_antony1', side: 'macedon', type: 'cohort', name: "Antony's Cohorts, First", leader: 'Mark Antony', x: 13, y: 14 },
        { id: 'm_antony2', side: 'macedon', type: 'cohort', name: "Antony's Cohorts, Second", leader: 'Mark Antony', x: 14, y: 14 },
        { id: 'm_antony3', side: 'macedon', type: 'cohort', name: "Antony's Cohorts, Third", leader: 'Mark Antony', x: 15, y: 14 },
      ],
    },
    {
      turn: CAESAR,
      side: 'macedon',
      from: 'east',
      eventId: 'caesar',
      units: [
        { id: 'm_caesar', side: 'macedon', type: 'guard', name: "Caesar's Guard", leader: 'Caesar', x: 21, y: 8 },
        { id: 'm_relief1', side: 'macedon', type: 'cohort', name: "Caesar's Left Wing, First", leader: 'Caesar', x: 21, y: 6 },
        { id: 'm_relief2', side: 'macedon', type: 'cohort', name: "Caesar's Left Wing, Second", leader: 'Caesar', x: 21, y: 7 },
        { id: 'm_relief3', side: 'macedon', type: 'cohort', name: "Caesar's Right Wing, First", leader: own, x: 21, y: 9 },
        { id: 'm_relief4', side: 'macedon', type: 'cohort', name: "Caesar's Right Wing, Second", leader: own, x: 21, y: 10 },
        { id: 'm_relief5', side: 'macedon', type: 'cohort', name: "Caesar's Second Line, Left", leader: 'Caesar', x: 21, y: 5 },
        { id: 'm_relief6', side: 'macedon', type: 'cohort', name: "Caesar's Second Line, Right", leader: own, x: 21, y: 12 },
        { id: 'm_horse', side: 'macedon', type: 'lancer', name: "Caesar's Horsemen", leader: own, x: 21, y: 11 },
      ],
    },
    {
      turn: 3,
      side: 'persia',
      from: 'north',
      units: [
        { id: 'p_cilicia1', side: 'persia', type: 'cohort', name: 'Twin Legion, Left', leader: theirs, x: 5, y: 0 },
        { id: 'p_cilicia2', side: 'persia', type: 'cohort', name: 'Twin Legion, Right', leader: theirs, x: 7, y: 0 },
      ],
    },
    {
      turn: CAESAR + 2,
      side: 'persia',
      from: 'north',
      eventId: 'the_fifth',
      units: [
        { id: 'p_fifth1', side: 'persia', type: 'cohort', name: 'Fifth Legion, Left', leader: 'Pompey', x: 9, y: 0 },
        { id: 'p_fifth2', side: 'persia', type: 'cohort', name: 'Fifth Legion, Right', leader: 'Pompey', x: 10, y: 0 },
        { id: 'p_horse', side: 'persia', type: 'lancer', name: "Pompey's Horsemen", leader: 'Labienus', x: 11, y: 0 },
      ],
    },
  ],

  characters: [
    { id: 'caesar', name: 'Caesar', title: 'Is besieging an army twice as big as his', side: 'macedon', units: ['m_caesar', 'm_relief1', 'm_relief2'], inPerson: true, bonus: { kind: 'attack', name: 'Anxious to make up for it' } },
    { id: 'antony', name: 'Mark Antony', title: 'In the next fort. Has seen the smoke', side: 'macedon', units: ['m_antony1', 'm_antony2', 'm_antony3'], bonus: { kind: 'attack', name: 'Down the hill with twelve cohorts' } },
    { id: 'tenth-soldier', name: 'Soldier of the Tenth', title: 'Lent to the Ninth for a week. Has a stone', side: 'macedon', units: NINTH },
    { id: 'pompey', name: 'Pompey the Great', title: 'Has been the Great since he was twenty-five', side: 'persia', units: ['p_pompey', 'p_fifth1', 'p_fifth2'], inPerson: true, bonus: { kind: 'defend', name: 'Never lost one yet' } },
    { id: 'labienus', name: 'Labienus', title: "Was Caesar's second in command. Has changed sides, and talks about it", side: 'persia', units: ['p_labienus', 'p_horse'], bonus: { kind: 'attack', name: 'Knows how he thinks' } },
    { id: 'pullo', name: 'Titus Pullo', title: 'Holds the gate. Perhaps the same one', side: 'persia', units: ['p_pullo', 'p_camp'], bonus: { kind: 'defend', name: 'With singular courage' } },
    { id: 'pollio', name: 'Asinius Pollio', title: 'Historian. On Caesar\'s staff', side: 'neutral' },
    { id: 'cicero', name: 'Cicero', title: "In Pompey's camp, and sorry that he came", side: 'neutral' },
    { id: 'narrator', name: '48 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Gaius Julius Caesar. The Senate told you to give up your army, and you brought it to Italy instead. Pompey went over the sea to Greece with the Senate. You followed him in the winter with half your ships. Now you have shut him in against the coast, with forts and ditches seventeen miles long.',
      "The Ninth holds the end of the line, by the sea, between two ramparts: one looks at Pompey, the other looks the other way. Marcellinus commands there, and is ill. At the shore, on the left of the map, the piece that should join the two ramparts isn't finished.",
      `Pompey attacks at dawn, from the top of the map. Mark Antony sees the smoke and comes with twelve cohorts on turn ${ANTONY}, at the bottom. You come with your own on turn ${CAESAR}, at the right, behind the stream.`,
      "You can save the camp of the Ninth, or go for the old camp at the top of the map, where Pompey has left one legion. It has a wall and one good gate. The man who holds the gate used to be one of yours.",
      "VICTORY: Keep Marcellinus's camp until the end of turn 12, or take the old camp (it takes two or more turns), or reduce the Pompeian army below 20% of its strength.",
      "DEFEAT: If the Pompeians take Marcellinus's camp, or if your army falls below 20% of its strength, then you will lose.",
    ],
    persia: [
      'You are Gnaeus Pompey, called the Great. You have cleared the sea of pirates and the East of kings. Now your former father-in-law has dug a ditch around you, with half as many men. There is no fodder left, the horses are dying, and the senators in your camp ask every morning when you mean to win.',
      'Two Gauls have come over to you, with the pay of their horsemen in their bags. They have told you where the ring is open: by the sea, on the left of the map, between the two ramparts of the Ninth Legion.',
      `You attack at dawn from the top of the map. Your men have bundles of sticks: the ditch is filled in at three places. Light troops in boats land behind the rampart on turn ${BOATS}, and Caesar does not know about them.`,
      `Antony will be there on turn ${ANTONY}, and Caesar on turn ${CAESAR}. The old camp on the right is held by one legion, and Caesar will want it. The Fifth and more horse join you on turn ${CAESAR + 2}.`,
      "VICTORY: Take Marcellinus's camp (it takes two or more turns), or reduce the Caesarian army below 20% of its strength.",
      "DEFEAT: If the ring is still closed at the end of turn 12, if Caesar takes the old camp, or if your army falls below 20% of its strength, then you will lose.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'cicero', text: 'The coast at Dyrrhachium, before sunrise. Both armies are Roman, both are defending the Republic, and both have sent for more spades.' },
        { speaker: 'pollio', text: 'Caesar has fewer men and no grain. His soldiers bake bread out of a root. They throw some of it over to you, so that you know that they will not stop.', to: 'cicero' },
        { speaker: 'cicero', text: 'I have tasted it. Pompey has had it hidden from the army. He says that he is fighting wild beasts.', to: 'pollio' },
        { speaker: 'labienus', text: 'I was with Caesar in Gaul for eight years. I know everything that he does. He has left a hole by the sea.', to: 'pompey', places: ['The sea', 'The two ramparts'] },
        { speaker: 'pompey', text: 'You know that because two Gauls told us yesterday.', to: 'labienus' },
        { speaker: 'labienus', text: 'I would have known it.', to: 'pompey' },
      ],
    },
    {
      id: 'stones',
      trigger: 'turnStart',
      when: (s) => s.active === 'macedon' && s.turn === 1 && NINTH.some((id) => at(s, id)),
      lines: [
        { speaker: 'tenth-soldier', text: 'They have wicker baskets on their helmets! I have been saving this stone for a week, and they have put on baskets.', places: ['The inner rampart'] },
        { speaker: 'pollio', text: 'Caesar means to finish the last piece of wall tomorrow.', to: 'cicero' },
      ],
    },
    {
      id: 'boats',
      trigger: 'turnStart',
      when: () => false, // fired by their landing
      lines: [
        { speaker: 'tenth-soldier', text: 'They are behind us! They have come by BOAT!', places: ['The sea'], units: ['p_boats1', 'p_boats2'] },
        { speaker: 'cicero', text: 'The eagle bearer of the Ninth was dying. He called to some horsemen, and gave them the eagle to take back to Caesar. He had carried it for many years, he said, and would not have it lost now. They brought it through.' },
      ],
    },
    {
      id: 'antony',
      trigger: 'turnStart',
      when: () => false, // fired by his arrival
      lines: [
        { speaker: 'antony', text: 'I saw smoke, and thought that somebody was cooking. Then I remembered that nobody has anything to cook. Forward!', units: ['m_antony1', 'm_antony2', 'm_antony3'], places: ["Marcellinus's camp"] },
      ],
    },
    {
      id: 'caesar',
      trigger: 'turnStart',
      when: () => false, // fired by his arrival
      lines: [
        { speaker: 'caesar', text: 'Caesar has seen the smoke. He has also seen one legion by itself in the old camp, and Pompey half a mile away from it.', units: ['m_caesar', 'm_relief1', 'm_relief2', 'm_relief3', 'm_relief4'], places: ['The old camp'] },
        { speaker: 'labienus', text: 'He will go for the old camp. It is what I would do. It is what I taught him.', to: 'pompey' },
      ],
    },
    {
      id: 'pullo',
      trigger: 'afterAction',
      when: (s) => !!at(s, 'p_pullo') && s.units.some((u) => u.side === 'macedon' && u.x >= 11 && u.x <= 18 && u.y >= 4 && u.y <= 7),
      lines: [
        { speaker: 'caesar', text: 'Caesar knows that man. Titus Pullo! You are at the wrong gate.', to: 'pullo', places: ['The old camp'] },
        { speaker: 'pullo', text: 'Nobody has got through this one yet, General. What are you waiting for?', to: 'caesar' },
        { speaker: 'pollio', text: 'Caesar says that he held it with singular courage. Whether it was the same Pullo who jumped over the rampart for him in Gaul, he does not say. Nor where Vorenus was.', to: 'cicero' },
      ],
    },
    {
      id: 'the_fifth',
      trigger: 'turnStart',
      when: () => false, // fired by its arrival
      lines: [
        { speaker: 'pompey', text: 'Bring the Fifth. Leave the spades.', to: 'labienus', units: ['p_fifth1', 'p_fifth2', 'p_horse'] },
        { speaker: 'cicero', text: 'When Caesar caught hold of a standard to stop the men who were running, one of them let go of it and ran on. Another, Appian says, turned it around and threatened him with the pointed end.' },
      ],
    },
    {
      id: 'caesar_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn >= CAESAR && left(s, 'macedon') < 0.5 && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'caesar', text: 'Stand, and turn round! Caesar will write down the name of everybody who turns round!' },
        { speaker: 'pollio', text: 'It is a short list. There is nobody on it.', to: 'cicero' },
      ],
    },
    {
      id: 'pompey_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5 && !!at(s, 'p_pompey'),
      lines: [
        { speaker: 'pompey', text: 'Why are they still there? You told me that these were recruits.', to: 'labienus' },
        { speaker: 'labienus', text: 'They were. I trained them too well.', to: 'pompey' },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'caesar', text: 'Close the gap by the sea. And find out which Gauls those were.', to: 'antony' },
      ...AFTER,
    ],
    persia: [
      { speaker: 'pompey', text: 'They are running. All of them. It must be a trap. Nobody is to follow.', to: 'labienus' },
      ...AFTER,
    ],
  },
});
