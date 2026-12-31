// Bibracte, in the country of the Aedui in Gaul, in the summer of 58 BC
//
// One tile is roughly 150 yards. The Romans stand on a hillside on the left, with their baggage on the top of it. The Helvetii come on from the
// right, where they have drawn their wagons into a ring. A mile behind their line is the hill that they fell back to.
//
// The order of battle is Caesar's own (Gallic War 1.24 to 1.26), and nobody else who was there wrote a word. Four old legions in three lines
// half way up the hill; two new ones and all the auxiliaries on the top, with the baggage; the horse sent ahead to hold the enemy up. The Helvetii drove
// off the horse and came up the hill in close order. When they had been pushed back to their own hill, the Boii and Tulingi, some fifteen
// thousand, who had closed their column, came at the Romans' open side: the right, where a man has no shield. The third line
// turned to meet them. It went on from noon into the night, and ended at the wagons.
//
// What is not agreed, or not known:
//   - Where it was. Most put it near Montmort, south of Mont Beuvray, where Bibracte stood. Which way the lines faced is not known, so the top of the
//     map is no point of the compass.
//   - The day. In June, or a little later: the grain in the fields was not ripe yet (1.16).
//   - How many. Caesar found lists in the camp: 368,000 people, 92,000 of them with weapons, exactly a quarter (1.29). Plutarch has 300,000 and
//     190,000 (Caesar 18), Orosius 157,000 in all. Modern guesses at the warriors go from Delbrück's 12,000 to Gilliver's 50,000. The game has about 50,000.
//   - Who led the Helvetii. Caesar doesn't say. Divico had led their embassy to him some two weeks before (1.13), and had beaten a Roman army in 107 BC. He
//     would have been about 75, and it has been doubted that it was the same man. The game gives him the command.
//   - What Caesar lost. He doesn't say, but he stayed for three days to see to the wounded and the dead (1.26).
//   - Why there was a war at all. Caesar says that he was protecting the province and Rome's friends. The Helvetii were leaving his province alone by then.
//
// What is invented: where each legion stood (only that the Tenth was among the old ones is as good as certain), who led which, that Sextius Baculus and
// Diviciacus were at hand, and all of what is said. Baculus was the first centurion of the Twelfth a year later (2.25). That Caesar sent away his horse, and
// then everybody's, is his own (1.25), and so are the shields pinned together by one javelin (1.25), and the javelins thrown from under the wagons (1.26).
//
// Asinius Pollio and Cicero did not have this conversation. Cicero did praise Caesar's book for being plain and bare, and Pollio did call it careless and not
// altogether true (Suetonius, Caesar 56).
//
// Sources: Caesar, Gallic War 1.1 to 1.29, in the translation of McDevitte and Bohn; Plutarch, Caesar 18; Suetonius, Caesar 56; and the articles of the
// English Wikipedia on the battle, the Helvetii and Divico, for the numbers and for what is doubted.
//
// Map legend:  .=plain  h=hill  f=woods  ==the road to Bibracte  W=the ring of wagons  *=objective

import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Side } from '@core/engine/types';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const stay = (radius: number): AIOrder => ({ kind: 'hold', radius });

const REAR_COMES = 4;
const HELVETII = ['p_helvetii1', 'p_helvetii2', 'p_helvetii3', 'p_helvetii4', 'p_helvetii5', 'p_helvetii6', 'p_helvetii7', 'p_helvetii8'];
export const REAR_GUARD = ['p_boii1', 'p_boii2', 'p_tulingi', 'p_boiilight'];

export const BIBRACTE = dressed({
  id: 'bibracte-58bc',
  title: 'Bibracte',
  date: 'June, 58 BC',
  blurb:
    'The Helvetii want to move to the other end of Gaul, and have packed. Caesar has followed them for two weeks, to protect everybody from them. Today he turned aside to find some grain, ' +
    'and they took it for running away. They have turned around.',
  sides: {
    macedon: { name: 'Roman', they: 'the Romans', many: true, theirs: "the Romans'", heads: 'Romans', cause: 'Roman army', brief: 'Rome', letter: 'R', home: 'In Rome', people: 'caesar' },
    persia: { name: 'Helvetian', they: 'the Helvetii', many: true, theirs: "the Helvetii's", heads: 'Helvetii', cause: 'Helvetian army', brief: 'Helv.', letter: 'H', home: 'By the lake of Geneva', people: 'gaul' },
  },
  terrainNames: { hill: 'the hillside', woods: 'oak woods', fort: 'the wagons', road: 'the road to Bibracte', objective: 'objective' },
  wagonRing: true,
  width: 22,
  height: 15,
  map: [
    'fhhhh...f.......fhhhhh',
    'fhhhhh..........hhhhhh',
    'hhhhhh.........hhhhhhh',
    'hhhhhhh.........hhhhhh',
    'hhhhhhh..........hhhhf',
    'hhhhhhh............hh.',
    'hhhhhhh...............',
    'h*hhhhh...............',
    'hhhhhhh...........WWWW',
    'hhhhhhh...........W.*W',
    'hhhhhhh...........WWWW',
    'hhhhhh................',
    '.hhh...f..............',
    '======================',
    'ff..f....ff.......f..f',
  ],
  labels: [
    { text: "Caesar's baggage", aka: ['the baggage', 'the hill'], x: 1.6, y: 7.7, area: [[0, 0, 6, 12, 'h*']] },
    { text: 'The hill of the Helvetii', aka: ['their hill'], x: 18.4, y: 2.4, area: [[15, 0, 21, 5, 'h']] },
    { text: 'The ring of wagons', aka: ['the wagons'], x: 19.6, y: 11, area: [[18, 8, 21, 10]] },
    { text: 'The road to Bibracte', aka: ['the road', 'Bibracte'], x: 4, y: 13, area: [[0, 13, 21, 13]] },
  ],
  firstSide: 'macedon',
  // Four of the legions had served for years before Caesar had them. The other two had been raised that spring (1.10)
  quality: {
    m_seventh1: 1, m_seventh2: 1, m_seventh3: 1, m_eighth1: 1, m_eighth2: 1, m_eighth3: 1, m_ninth1: 1, m_ninth2: 1, m_ninth3: 1, m_tenth1: 1, m_tenth2: 1, m_tenth3: 1,
    m_eleventh1: -1, m_eleventh2: -1, m_twelfth1: -1, m_twelfth2: -1,
  },
  chief: { macedon: 'caesar', persia: 'divico' },
  turnLimit: 12,
  // from the seventh hour, a little after noon, until it is dark
  clock: { from: 12.5, each: 0.7 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [
    { id: 'wagons', name: 'The ring of wagons', x: 20, y: 9, owner: 'persia', capturedBy: 'macedon' },
    { id: 'baggage', name: "Caesar's baggage", x: 1, y: 7, owner: 'macedon', capturedBy: 'persia' },
  ],
  nightfall: 'It is dark, and the Helvetii still have their wagons, with all that they own in them. They will be on the road before it is light, and Caesar has to find some grain first.',

  units: [
    // ---- the four old legions, half way up the hill: two lines in front, and the third behind them (1.24) ----
    { id: 'm_seventh1', side: 'macedon', type: 'cohort', name: 'Seventh Legion, Left', leader: 'Officers of Caesar', x: 6, y: 3 },
    { id: 'm_seventh2', side: 'macedon', type: 'cohort', name: 'Seventh Legion, Right', leader: 'Officers of Caesar', x: 6, y: 4 },
    { id: 'm_seventh3', side: 'macedon', type: 'cohort', name: 'Seventh Legion, Third Line', leader: 'Officers of Caesar', x: 4, y: 3 },
    { id: 'm_eighth1', side: 'macedon', type: 'cohort', name: 'Eighth Legion, Left', leader: 'Officers of Caesar', x: 6, y: 5 },
    { id: 'm_eighth2', side: 'macedon', type: 'cohort', name: 'Eighth Legion, Right', leader: 'Officers of Caesar', x: 6, y: 6 },
    { id: 'm_eighth3', side: 'macedon', type: 'cohort', name: 'Eighth Legion, Third Line', leader: 'Officers of Caesar', x: 4, y: 5 },
    { id: 'm_ninth1', side: 'macedon', type: 'cohort', name: 'Ninth Legion, Left', leader: 'Labienus', x: 6, y: 7 },
    { id: 'm_ninth2', side: 'macedon', type: 'cohort', name: 'Ninth Legion, Right', leader: 'Labienus', x: 6, y: 8 },
    { id: 'm_ninth3', side: 'macedon', type: 'cohort', name: 'Ninth Legion, Third Line', leader: 'Labienus', x: 4, y: 8 },
    { id: 'm_tenth1', side: 'macedon', type: 'cohort', name: 'Tenth Legion, Left', leader: 'Labienus', x: 6, y: 9 },
    { id: 'm_tenth2', side: 'macedon', type: 'cohort', name: 'Tenth Legion, Right', leader: 'Labienus', x: 6, y: 10 },
    { id: 'm_tenth3', side: 'macedon', type: 'cohort', name: 'Tenth Legion, Third Line', leader: 'Labienus', x: 4, y: 10 },
    // on foot, and with his men (1.25; Plutarch, Caesar 18)
    { id: 'm_caesar', side: 'macedon', type: 'guard', name: "Caesar's Guard", leader: 'Caesar', x: 5, y: 7 },
    // ---- on the top, with the baggage ----
    { id: 'm_eleventh1', side: 'macedon', type: 'cohort', name: 'Eleventh Legion, Left', leader: 'Sextius Baculus', x: 2, y: 5, order: stay(2) },
    { id: 'm_eleventh2', side: 'macedon', type: 'cohort', name: 'Eleventh Legion, Right', leader: 'Sextius Baculus', x: 2, y: 6, order: stay(2) },
    { id: 'm_twelfth1', side: 'macedon', type: 'cohort', name: 'Twelfth Legion, Left', leader: 'Sextius Baculus', x: 2, y: 8, order: stay(2) },
    { id: 'm_twelfth2', side: 'macedon', type: 'cohort', name: 'Twelfth Legion, Right', leader: 'Sextius Baculus', x: 2, y: 9, order: stay(2) },
    { id: 'm_cretans', side: 'macedon', type: 'archer', name: 'Cretan Archers', leader: 'Officers of Caesar', x: 5, y: 5 },
    { id: 'm_slingers', side: 'macedon', type: 'slinger', name: 'Balearic Slingers', leader: 'Officers of Caesar', x: 5, y: 9 },
    // ---- the horse, sent ahead to hold them up. It had run from five hundred Helvetii two weeks before (1.15) ----
    { id: 'm_aedui', side: 'macedon', type: 'lancer', name: 'Horsemen of the Aedui', leader: 'Diviciacus', x: 9, y: 2, hp: 80, under: 'beaten two weeks ago' },
    { id: 'm_gauls', side: 'macedon', type: 'lancer', name: 'Horsemen of the Province', leader: 'Diviciacus', x: 9, y: 11, hp: 80, under: 'beaten two weeks ago' },

    // ---- the Helvetii, shoulder to shoulder ----
    ...HELVETII.map((id, i) => ({
      id, side: 'persia' as const, type: 'warband' as const,
      name: ['Tigurini', 'Helvetii, First', 'Helvetii, Second', 'Helvetii, Third', 'Helvetii, Fourth', 'Helvetii, Fifth', 'Verbigeni', 'Rauraci'][i],
      leader: 'Divico', x: 13, y: 2 + i + (i > 3 ? 1 : 0),
    })),
    { id: 'p_nobles', side: 'persia', type: 'guard', name: 'Sworn Men of Divico', leader: 'Divico', x: 14, y: 6 },
    { id: 'p_divico', side: 'persia', type: 'hero', name: "Divico's Escort", leader: 'Divico', x: 15, y: 6 },
    { id: 'p_horse1', side: 'persia', type: 'lancer', name: 'Helvetian Nobles', leader: 'Officers of Divico', x: 13, y: 1 },
    { id: 'p_horse2', side: 'persia', type: 'lighthorse', name: 'Helvetian Horsemen', leader: 'Officers of Divico', x: 13, y: 11 },
    { id: 'p_javelins', side: 'persia', type: 'javelin', name: 'Young Men with Javelins', leader: 'Officers of Divico', x: 12, y: 6 },
    // ---- among the wagons ----
    { id: 'p_wagons1', side: 'persia', type: 'levy', name: 'Men at the Wagons, First', leader: 'Horn blower', x: 18, y: 8, order: stay(1) },
    { id: 'p_wagons2', side: 'persia', type: 'levy', name: 'Men at the Wagons, Second', leader: 'Horn blower', x: 18, y: 10, order: stay(1) },
    { id: 'p_wagons3', side: 'persia', type: 'javelin', name: 'Javelins under the Wagons', leader: 'Horn blower', x: 18, y: 9, order: stay(1) },
  ],
  reinforcements: [
    {
      turn: REAR_COMES,
      side: 'persia',
      secret: true,
      from: 'south',
      eventId: 'open_side',
      units: [
        { id: 'p_boii1', side: 'persia', type: 'warband', name: 'Boii, First', leader: 'Chief of the Boii', x: 9, y: 14 },
        { id: 'p_boii2', side: 'persia', type: 'warband', name: 'Boii, Second', leader: 'Chief of the Boii', x: 10, y: 14 },
        { id: 'p_tulingi', side: 'persia', type: 'warband', name: 'Tulingi', leader: 'Chief of the Boii', x: 11, y: 14 },
        { id: 'p_boiilight', side: 'persia', type: 'javelin', name: 'Javelins of the Boii', leader: 'Chief of the Boii', x: 12, y: 14 },
      ],
    },
  ],

  characters: [
    { id: 'caesar', name: 'Caesar', title: 'Governor of three provinces. Would like another', side: 'macedon', units: ['m_caesar'], inPerson: true, bonus: { kind: 'attack', name: 'Will be writing about this' } },
    { id: 'labienus', name: 'Labienus', title: "Caesar's second in command", side: 'macedon', units: ['m_ninth1', 'm_ninth2', 'm_ninth3', 'm_tenth1', 'm_tenth2', 'm_tenth3'], bonus: { kind: 'defend', name: 'Looks to the right' } },
    { id: 'baculus', name: 'Sextius Baculus', title: 'First centurion of the new legions', side: 'macedon', units: ['m_eleventh1', 'm_eleventh2', 'm_twelfth1', 'm_twelfth2'] },
    { id: 'diviciacus', name: 'Diviciacus', title: 'Druid of the Aedui, and Rome\'s best friend in Gaul', side: 'macedon', units: ['m_aedui', 'm_gauls'] },
    { id: 'muleteer', name: 'Mule driver', title: 'With the baggage', side: 'macedon' },
    { id: 'divico', name: 'Divico', title: 'Has beaten a Roman army before. It was a while ago', side: 'persia', units: ['p_divico', 'p_nobles', ...HELVETII], inPerson: true, bonus: { kind: 'attack', name: 'Has done this before' } },
    { id: 'boii-chief', name: 'Chief of the Boii', title: 'At the back', side: 'persia', units: REAR_GUARD, bonus: { kind: 'attack', name: 'The open side' } },
    { id: 'horn-blower', name: 'Horn blower', title: 'Plays the carnyx, and cannot hear you', side: 'persia', units: ['p_wagons1', 'p_wagons2', 'p_wagons3'] },
    { id: 'pollio', name: 'Asinius Pollio', title: "Historian. Has read Caesar's book", side: 'neutral' },
    { id: 'cicero', name: 'Cicero', title: "Has also read Caesar's book, and liked it", side: 'neutral' },
    { id: 'narrator', name: '58 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Gaius Julius Caesar, and have been a governor for some months. You are deep in debt, and nobody has compared you to Alexander yet. The Helvetii wish to move to the west of Gaul. You have forbidden it, for reasons of safety.',
      'Your army is on the hillside on the left of the map. Four old legions stand in front, each with a third line behind it. Two new ones and the baggage are on top. They are green, and better left there.',
      'Your legionaries can throw their javelins 2 tiles, twice in the battle. Let the Helvetii come up the slope and throw first. When a unit is worn, one behind it can relieve it.',
      'The Helvetii are on the right, and behind them is a ring of wagons with everything that they own. Your horse is out in front, to slow them down. It ran from them two weeks ago.',
      'The Boii and the Tulingi march at the end of their column. Nobody has seen them today. Keep your third line at hand.',
      'VICTORY: Take the ring of wagons (it takes two or more turns), or reduce the Helvetian army below 20% of its strength.',
      'DEFEAT: If the Helvetii still have their wagons when it gets dark at the end of turn 12, if they take your baggage, or if your army falls below 20% of its strength, then you will lose.',
    ],
    persia: [
      'You are Divico, chief of the Tigurini. When you were young you beat a Roman consul and sent his army home under a yoke. Now your people have burned their own towns behind them, to live by the ocean, and a new Roman tells them that they may not.',
      'Your warriors are in the middle of the map, shoulder to shoulder. Your wagons are drawn up in a ring on the right, with every family in them. Caesar is on the hillside on the left, with six legions. He has turned off his road, and looks as if he has had enough.',
      `The Boii and the Tulingi are coming up behind you. They arrive at the bottom of the map on turn ${REAR_COMES}, on the Romans' right, where a man has no shield.`,
      'His old legions are good, and stand uphill, and throw javelins before they fight. The two on top, with his baggage, are new. Your warriors can give ground: they step back, and he has to come down after them.',
      'The hill behind you, at the top of the map, is a good place to stand if it goes badly. Do not let him get between you and the wagons.',
      'VICTORY: Keep the ring of wagons until it gets dark at the end of turn 12, or take Caesar\'s baggage (it takes two or more turns), or reduce the Roman army below 20% of its strength.',
      'DEFEAT: If the Romans take the ring of wagons, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'cicero', text: 'A hillside in Gaul, in the summer. The Helvetii have been wandering through the country of our friends the Aedui, and Caesar has come to protect them. I have it from his book, which is a model of plain writing.' },
        { speaker: 'pollio', text: 'The Helvetii asked him for the way, politely. He told them to come back in two weeks for his answer, and used the time to build a wall.', to: 'cicero' },
        { speaker: 'cicero', text: 'It was a defensive wall.', to: 'pollio' },
        { speaker: 'pollio', text: 'It was nineteen miles long.', to: 'cicero' },
        { speaker: 'caesar', text: 'Caesar has drawn up his old legions on the slope, and the new ones behind them. He now orders his horse to be taken away.', to: 'labienus', places: ["Caesar's baggage"] },
        { speaker: 'labienus', text: 'Whose horse?', to: 'caesar' },
        { speaker: 'caesar', text: "Caesar's. And then everybody else's. When nobody can ride away, nobody thinks about it.", to: 'labienus' },
        { speaker: 'muleteer', text: 'I have six hundred mules up here, and now I have the officers\' horses as well. The mules have asked who outranks whom.' },
      ],
    },
    {
      id: 'divico',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 1 && !!at(s, 'p_divico'),
      lines: [
        { speaker: 'divico', text: 'When I was young I beat a consul, and made his army walk home under a yoke. I told this one about it. He said that he had heard.', to: 'horn-blower' },
        { speaker: 'horn-blower', text: 'WHAT?', to: 'divico', places: ['The ring of wagons'] },
        { speaker: 'divico', text: 'I said, sound the charge.', to: 'horn-blower' },
      ],
    },
    {
      id: 'pinned',
      trigger: 'afterAction',
      when: (s) => HELVETII.some((id) => { const u = at(s, id); return !!u && u.hp < 75; }) && !!at(s, 'p_divico'),
      lines: [
        { speaker: 'cicero', text: 'One javelin went through two shields at a time, and its iron bent, so that it could not be pulled out. Many of them shook their arms for a while, and then threw the shields away.' },
        { speaker: 'divico', text: 'There are two men over there with their shields nailed together. Tell them to go and stand next to somebody else.', to: 'horn-blower' },
      ],
    },
    {
      id: 'horse_back',
      trigger: 'afterAction',
      when: (s) => ['m_aedui', 'm_gauls'].some((id) => { const u = at(s, id); return !u || !!u.routed || u.hp < 45; }) && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'diviciacus', text: 'Caesar, my brother\'s horsemen are coming back. They are the first to do so in every battle.', to: 'caesar' },
        { speaker: 'caesar', text: 'Caesar has noticed. He has also noticed that your brother has been keeping back our grain. We shall talk about it when there are fewer of them.', to: 'diviciacus' },
      ],
    },
    {
      id: 'open_side',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'boii-chief', text: 'We have walked behind these people for three months, and had nothing to look at but oxen. Now look at that: Romans, from the side.', places: ['The road to Bibracte'], units: REAR_GUARD },
        { speaker: 'labienus', text: 'There are fifteen thousand men on our right, Caesar, where nobody has a shield.', to: 'caesar' },
        { speaker: 'caesar', text: 'The third line will turn and face them. The first two will go on as they were. Caesar will be in both places.', to: 'labienus' },
        { speaker: 'pollio', text: 'He says that in every chapter.', to: 'cicero' },
      ],
    },
    {
      id: 'at_the_wagons',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'macedon' && u.x >= 16 && u.y >= 7 && u.y <= 11),
      lines: [
        { speaker: 'labienus', text: 'They have made a wall of the wagons, and are throwing javelins at us from between the wheels.', to: 'caesar', places: ['The ring of wagons'] },
        { speaker: 'cicero', text: 'It was the hardest fighting of the day. In the whole battle, Caesar says, nobody saw an enemy with his back turned.' },
        { speaker: 'pollio', text: 'That one I believe.', to: 'cicero' },
      ],
    },
    {
      id: 'near_the_baggage',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'persia' && u.x <= 4 && u.y >= 4 && u.y <= 10) && ['m_eleventh1', 'm_eleventh2', 'm_twelfth1', 'm_twelfth2'].some((id) => at(s, id)),
      lines: [
        { speaker: 'muleteer', text: 'Centurion! There are Helvetii in among my mules!', to: 'baculus', places: ["Caesar's baggage"] },
        { speaker: 'baculus', text: 'Good. The new men have been asking all day what one looks like.', to: 'muleteer', units: ['m_eleventh1', 'm_eleventh2', 'm_twelfth1', 'm_twelfth2'] },
      ],
    },
    {
      id: 'rome_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.6 && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'labienus', text: 'We have lost a great many men, Caesar.', to: 'caesar' },
        { speaker: 'caesar', text: 'Caesar will say that the battle was long and hard, and its outcome in doubt. It will be the shortest sentence in the book.', to: 'labienus' },
      ],
    },
    {
      id: 'helvetii_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.55 && !!at(s, 'p_divico'),
      lines: [
        { speaker: 'divico', text: 'Back to the hill, and then to the wagons. Slowly, and with your faces to them. Everybody we have is in there.', to: 'horn-blower', places: ['The hill of the Helvetii', 'The ring of wagons'] },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'caesar', text: 'Write that Caesar stayed for three days, to see to the wounded and to bury the dead.', to: 'labienus' },
      { speaker: 'cicero', text: 'So it was in the real battle. The Helvetii came up the hill and were driven back to theirs, the Boii and the Tulingi came at the open side, and the third line turned to meet them. It ended at the wagons, long after dark.', places: ['The ring of wagons'] },
      { speaker: 'cicero', text: 'Of 368,000 people who had set out, he says, 110,000 went home. He sent them back to build up again what they had burned, so that no Germans would move in.' },
      { speaker: 'pollio', text: 'He counted them from lists that nobody else has seen, and historians have been arguing about the numbers ever since. That there were women and children among the dead at the wagons, Plutarch tells us. Caesar leaves it out.', to: 'cicero' },
    ],
    persia: [
      { speaker: 'divico', text: 'Put out the fires and get the oxen in. We are going to the ocean, and he can write to us there.', to: 'horn-blower' },
      { speaker: 'cicero', text: 'In the real battle the Helvetii came up the hill and were driven back to theirs, the Boii and the Tulingi came at the open side, and the third line turned to meet them. It ended at the wagons, long after dark, and Caesar took them.', places: ['The ring of wagons'] },
      { speaker: 'cicero', text: 'Of 368,000 people who had set out, he says, 110,000 went home. He sent them back to build up again what they had burned, so that no Germans would move in.' },
      { speaker: 'pollio', text: 'He counted them from lists that nobody else has seen, and historians have been arguing about the numbers ever since. That there were women and children among the dead at the wagons, Plutarch tells us. Caesar leaves it out.', to: 'cicero' },
    ],
  },
});
