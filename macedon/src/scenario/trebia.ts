// The Trebia, near Placentia in the north of Italy, December 218 BC
//
// One tile is roughly 150 yards. The Romans have come over the river, which is on the left, and have it at their backs. Hannibal stands
// on the right, between them and the road to Placentia.
//
// The order of battle is Polybius's (3.68 to 3.74), with Livy's Gauls (21.52 to 21.56). Romans: light troops in front, the legions in three lines, the
// horse on both wings. Hannibal: light troops and slingers in front, the Libyans, Spaniards and Celts in one line, the elephants before its two
// ends, five thousand horsemen on each wing. His brother Mago lay hidden in a stream bed behind the Romans, with a thousand foot and
// a thousand horse. Hannibal had sent the Numidians to the Roman camp at dawn. Sempronius came out after them before his men had
// eaten, through a river that was breast-high, on about the shortest day of the year, in snow.
//
// What is not agreed, or not known:
//   - Which bank the battle was on. It is argued to this day. The game follows what both writers say: the Romans crossed the river to fight.
//   - How many. Polybius: 16,000 Romans, 20,000 allies and 4,000 horse, against 20,000 in the line, 8,000 light troops and more than 10,000 horse
//     (3.72). Livy has 18,000 Romans and as many allies as Polybius, and Gauls of the Cenomani, the only ones who had stayed loyal (21.55).
//   - What became of the elephants. Livy has the light troops stab them under the tail, and Hannibal move them over against the Gauls
//     (21.55). Polybius says that the cold killed all but one of them after the battle (3.74.11).
//   - The losses. Polybius: ten thousand foot cut their way through to Placentia, and most of the rest died by the river (3.74). He has no number.
//   - Whose fault it was. Polybius, a friend of the Scipios, has the elder Publius Scipio advise against it from his sickbed.
//
// The Romans start at 90 of 100: they were wet through, freezing and had not eaten, while Hannibal's men had had fires, a meal and
// oil to rub on (Polybius 3.72, Livy 21.54 and 21.55).
//
// What is invented: that the battle is about who gets away. Ten thousand did, through the middle of Hannibal's line, and it is the
// only thing that went right for Rome that day. The ten turns are this game's.
//
// Dialog is dramatized. What Polybius and Livy say happened is what each of them wrote; that they say it to each other is made up.
//
// Sources: Polybius, Histories 3.66 to 3.75; Livy 21.52 to 21.56, both read in translation.
//
// Map legend:  .=plain  w=the river Trebia  f=thorn bushes  h=low hills  ==the road to Placentia

import { dressed } from '@core/war/peoples';
import type { GameState, Side } from '@core/engine/types';
import { ZAMA } from './zama';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);

const COLD = { hp: 90, under: 'wet, cold and no breakfast' };
/** The men in the lines: the ones who have to get to Placentia. */
export const LEGIONS = ['m_hastati1', 'm_hastati2', 'm_hastati3', 'm_allies1', 'm_allies2', 'm_principes1', 'm_principes2', 'm_allies3', 'm_allies4', 'm_triarii'];
const ELEPHANTS = ['p_elephants1', 'p_elephants2'];
const MAGO_COMES = 4;

export const TREBIA = dressed({
  id: 'trebia-218bc',
  title: 'The Trebia',
  date: 'December, 218 BC',
  blurb:
    'It is the shortest day of the year, and it is snowing. Consul Sempronius has chased some horsemen through a river up to the chest, before breakfast, with his whole army. ' +
    'Hannibal, on the other side, has just finished his.',
  sides: ZAMA.sides,
  terrainNames: { woods: 'thorn bushes', water: 'the river Trebia', hill: 'low hills', road: 'the road to Placentia' },
  width: 22,
  height: 13,
  map: [
    '.ww................hhh',
    '.ww.................hh',
    '..ww..................',
    '..ww..................',
    '..ww..................',
    '..ww..................',
    '..ww==================',
    '..ww..................',
    '..ww..................',
    '.ww...................',
    '.ww...................',
    '.ww..f.f.ff.........hh',
    'ww..ff..ff.f.......hhh',
  ],
  labels: [
    { text: 'The river Trebia', aka: ['the river'], x: 2.6, y: 0.5, area: [[0, 0, 3, 12, 'w']] },
    { text: 'The road to Placentia', aka: ['Placentia'], x: 19, y: 5.6, area: [[17, 6, 21, 6]] },
    { text: 'The stream bed', aka: ['a stream bed'], x: 8, y: 12.5, area: [[4, 11, 11, 12]] },
  ],
  firstSide: 'macedon',
  // how good these are for their kind, from -3 to 3 (src/engine/veterans.ts)
  quality: {
    // the Libyans had been with Hannibal through Spain and over the Alps
    p_libyans1: 1, p_libyans2: 1,
  },
  chief: { macedon: 'sempronius', persia: 'hannibal' },
  turnLimit: 10,
  // from the middle of the morning to the dusk of the shortest day
  clock: { from: 9, each: 0.75 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  snow: true,
  startWeather: 'snow',
  objectives: [],
  exit: { side: 'macedon', x: 21, rows: [4, 8], by: 'the road', need: 4, units: LEGIONS, what: 'The legions' },
  nightfall: 'It is getting dark, and it is still snowing. The legions have not found a way through. Behind them is the river, and it is higher than it was this morning.',

  units: [
    // ---- the horse on both wings (3.72.11) ----
    { id: 'm_horse1', side: 'macedon', type: 'lancer', name: 'Roman Horse', leader: 'Officers of Sempronius', x: 6, y: 1, ...COLD },
    { id: 'm_horse2', side: 'macedon', type: 'lancer', name: 'Allied Horse', leader: 'Officers of Sempronius', x: 6, y: 10, ...COLD },
    // ---- the light troops, who had thrown most of what they had at the Numidians on the way (3.73.3) ----
    { id: 'm_velites1', side: 'macedon', type: 'javelin', name: 'Velites, First', leader: 'Officers of Sempronius', x: 8, y: 4, ...COLD },
    { id: 'm_velites2', side: 'macedon', type: 'javelin', name: 'Velites, Second', leader: 'Officers of Sempronius', x: 8, y: 8, ...COLD },
    // ---- the lines ----
    { id: 'm_allies1', side: 'macedon', type: 'legion', name: 'Allies, Left', leader: 'Officers of the allies', x: 7, y: 3, ...COLD, order: { kind: 'exit' } },
    { id: 'm_hastati1', side: 'macedon', type: 'legion', name: 'Hastati, First', leader: 'Centurion', x: 7, y: 5, ...COLD, order: { kind: 'exit' } },
    { id: 'm_hastati2', side: 'macedon', type: 'legion', name: 'Hastati, Second', leader: 'Centurion', x: 7, y: 6, ...COLD, order: { kind: 'exit' } },
    { id: 'm_hastati3', side: 'macedon', type: 'legion', name: 'Hastati, Third', leader: 'Centurion', x: 7, y: 7, ...COLD, order: { kind: 'exit' } },
    { id: 'm_allies2', side: 'macedon', type: 'legion', name: 'Allies, Right', leader: 'Officers of the allies', x: 7, y: 9, ...COLD, order: { kind: 'exit' } },
    { id: 'm_principes1', side: 'macedon', type: 'legion', name: 'Principes, First', leader: 'Centurion', x: 6, y: 5, ...COLD, order: { kind: 'exit' } },
    { id: 'm_principes2', side: 'macedon', type: 'legion', name: 'Principes, Second', leader: 'Centurion', x: 6, y: 7, ...COLD, order: { kind: 'exit' } },
    { id: 'm_allies3', side: 'macedon', type: 'legion', name: 'Allies, Second Line, Left', leader: 'Officers of the allies', x: 6, y: 4, ...COLD, order: { kind: 'exit' } },
    { id: 'm_allies4', side: 'macedon', type: 'legion', name: 'Allies, Second Line, Right', leader: 'Officers of the allies', x: 6, y: 8, ...COLD, order: { kind: 'exit' } },
    { id: 'm_triarii', side: 'macedon', type: 'triarii', name: 'Triarii', leader: 'Centurion', x: 5, y: 6, ...COLD, order: { kind: 'exit' } },
    { id: 'm_sempronius', side: 'macedon', type: 'hero', name: "Sempronius's Escort", leader: 'Sempronius', x: 6, y: 6, ...COLD },
    { id: 'm_cenomani', side: 'macedon', type: 'warband', name: 'Gauls of the Cenomani', leader: 'Officers of the allies', x: 6, y: 3, ...COLD },

    // ---- Hannibal's right wing, at the top ----
    { id: 'p_numidians1', side: 'persia', type: 'lighthorse', name: 'Numidians, First', leader: 'Officers of the Numidians', x: 13, y: 0 },
    { id: 'p_horse1', side: 'persia', type: 'lancer', name: 'Spanish Horse', leader: 'Officers of Hannibal', x: 14, y: 1 },
    { id: 'p_elephants1', side: 'persia', type: 'elephant', name: 'Elephants, Right', leader: 'Driver of the elephants', x: 13, y: 3 },
    // ---- the light troops in front, and one line behind them (3.72.8) ----
    { id: 'p_slingers1', side: 'persia', type: 'slinger', name: 'Balearic Slingers', leader: 'Officers of the hired men', x: 13, y: 6 },
    { id: 'p_libyans1', side: 'persia', type: 'hoplite', name: 'Libyans, First', leader: 'Libyan captain', x: 14, y: 3 },
    { id: 'p_spaniards1', side: 'persia', type: 'warband', name: 'Spaniards', leader: 'Officers of Hannibal', x: 14, y: 4 },
    { id: 'p_celts1', side: 'persia', type: 'warband', name: 'Celts, First', leader: 'Celtic chief', x: 14, y: 5 },
    { id: 'p_celts2', side: 'persia', type: 'warband', name: 'Celts, Second', leader: 'Celtic chief', x: 14, y: 6 },
    { id: 'p_celts3', side: 'persia', type: 'warband', name: 'Celts, Third', leader: 'Celtic chief', x: 14, y: 7 },
    { id: 'p_libyans2', side: 'persia', type: 'hoplite', name: 'Libyans, Second', leader: 'Libyan captain', x: 14, y: 9 },
    { id: 'p_hannibal', side: 'persia', type: 'hero', name: "Hannibal's Escort", leader: 'Hannibal', x: 16, y: 6, order: { kind: 'hold', radius: 2 } },
    // ---- his left wing ----
    { id: 'p_elephants2', side: 'persia', type: 'elephant', name: 'Elephants, Left', leader: 'Driver of the elephants', x: 13, y: 9 },
    { id: 'p_horse2', side: 'persia', type: 'lancer', name: 'Celtic Horse', leader: 'Officers of Hannibal', x: 14, y: 11 },
    { id: 'p_numidians2', side: 'persia', type: 'lighthorse', name: 'Numidians, Second', leader: 'Officers of the Numidians', x: 13, y: 12 },
  ],
  reinforcements: [
    {
      turn: MAGO_COMES,
      side: 'persia',
      secret: true,
      from: 'south',
      eventId: 'ambush',
      units: [
        { id: 'p_mago', side: 'persia', type: 'lighthorse', name: "Mago's Horse", leader: 'Mago', x: 5, y: 12 },
        { id: 'p_magofoot', side: 'persia', type: 'javelin', name: "Mago's Foot", leader: 'Officers of Mago', x: 7, y: 12 },
      ],
    },
  ],

  characters: [
    { id: 'sempronius', name: 'Sempronius', title: 'Consul', side: 'macedon', face: 'sempronius', units: ['m_sempronius'], inPerson: true, bonus: { kind: 'attack', name: 'Wants this over before the elections' } },
    { id: 'publius-scipio', name: 'Publius Scipio', title: 'The other consul, wounded, in the camp', side: 'macedon', face: 'publius-scipio' },
    { id: 'centurion', name: 'Centurion', title: 'In the front line', side: 'macedon', face: 'centurion', units: ['m_hastati1', 'm_hastati2', 'm_hastati3', 'm_principes1', 'm_principes2', 'm_triarii'] },
    { id: 'hannibal', name: 'Hannibal', title: 'Commander of the army of Carthage', side: 'persia', face: 'hannibal', units: ['p_hannibal'], inPerson: true, bonus: { kind: 'defend', name: 'Has had breakfast' } },
    { id: 'mago', name: 'Mago', title: "Hannibal's youngest brother", side: 'persia', face: 'mago', units: ['p_mago', 'p_magofoot'], bonus: { kind: 'attack', name: 'From behind' } },
    { id: 'celtic-chief', name: 'Celtic chief', title: 'In the middle', side: 'persia', face: 'celtic-chief', units: ['p_celts1', 'p_celts2', 'p_celts3'] },
    { id: 'libyan-captain', name: 'Libyan captain', title: 'At both ends of the line', side: 'persia', face: 'libyan-captain', units: ['p_libyans1', 'p_libyans2'] },
    { id: 'elephant-driver', name: 'Driver of the elephants', title: '', side: 'persia', face: 'elephant-driver', units: ELEPHANTS },
    { id: 'polybius', name: 'Polybius', title: 'Historian, of Megalopolis', side: 'neutral', face: 'polybius' },
    { id: 'livy', name: 'Livy', title: 'Historian, of Padua', side: 'neutral', face: 'livy' },
    { id: 'narrator', name: '218 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Tiberius Sempronius Longus, consul. Your army has just waded the Trebia, which is behind it on the left of the map. The river is rising, and there is no going back. Hannibal is on the right, across the road to Placentia.',
      'Your men are wet, cold and have not eaten: they all start at 90 health. It will not get better by waiting.',
      'You do not have to beat Hannibal. You have to get the legions to Placentia, a Roman town with walls and fires. That is off the right edge of the map, where the road goes.',
      'The middle of his line is Celts, and is where it is weakest. The Libyans at both ends and the elephants in front of them are better left alone.',
      'He has far more horsemen than you. Yours have to keep them off the backs of the legions for as long as they can. There is also a stream bed at the bottom of the map, full of thorn bushes, which nobody has looked into.',
      "VICTORY: If 4 of your 10 legionary and Triarii units leave the map by the road to Placentia or the two tiles above and below it, then you have won. You also win if you reduce the Carthaginian army below 20% of its strength.",
      'DEFEAT: If fewer than 4 of them can still get there, if it gets dark at the end of turn 10, or if your army falls below 20% of its strength, then you will lose.',
    ],
    persia: [
      'You are Hannibal, and you have been in Italy for some weeks. Your army is on the right of the map, across the road to Placentia. The Romans are on the left, with the river Trebia behind them.',
      'Your men have eaten, have been sitting by the fire, and are rubbed with oil against the cold. The Romans have waded a river in the snow without breakfast, and start at 90 health.',
      `Your brother Mago is hidden in the stream bed at the bottom of the map, with horse and foot. He comes out behind the Romans on turn ${MAGO_COMES}.`,
      'The legions want to go through your middle, where the Celts are, and on to Placentia. Hold them there. Your Celts and Spaniards can give ground, but there is not much of it: behind them is the road.',
      'You have twice as many horsemen as they have. Drive theirs off the two wings, and then come at the legions from the sides and from behind.',
      'Your elephants stand at both ends of the line. An elephant that is hit hard may rout, and a routed elephant runs through the units of its own side beside it.',
      'VICTORY: If it gets dark at the end of turn 10 before 4 of the 10 legionary and Triarii units have left by the road to Placentia, then you have won. You also win if fewer than 4 of them can still get there, or if you reduce the Roman army below 20% of its strength.',
      'DEFEAT: If 4 of them get away, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'polybius', text: 'The river Trebia, near Placentia, at about the shortest day of the year. It is snowing. At dawn Hannibal sent his Numidians to throw javelins at the Roman camp. Consul Sempronius sent his whole army out after them.', places: ['The river Trebia'] },
        { speaker: 'livy', text: 'And they went through the river, which had risen in the night, and came up to the chest. When they climbed out they could hardly hold their weapons.', to: 'polybius' },
        { speaker: 'publius-scipio', text: 'Tell Consul Sempronius that I advise against it. The men are new. Give them the winter to learn, and give the Gauls the winter to get tired of Hannibal.' },
        { speaker: 'sempronius', text: 'Consul Scipio is wounded, and sees everything from lying down. The new consuls are elected any day now, and I do not mean to leave Hannibal to them. Forward!' },
        { speaker: 'polybius', text: 'Consul Scipio was quite right.', to: 'livy' },
        { speaker: 'livy', text: 'You were a friend of the family for some thirty years. In your book the Scipios are quite right every time.', to: 'polybius' },
      ],
    },
    {
      id: 'breakfast',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 1,
      lines: [
        { speaker: 'celtic-chief', text: 'Hannibal, we have eaten, we have sat by the fire, and we have been rubbed with oil. If this is how your wars go, my cousins will want to come too.', to: 'hannibal' },
        { speaker: 'hannibal', text: 'The Romans have had none of that. Stand across the road and let them come. They will be in a hurry to be somewhere warm.', to: 'celtic-chief', places: ['The road to Placentia'] },
      ],
    },
    {
      id: 'ambush',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'mago', text: 'Everybody up! We have been lying in these thorns since midnight, and there are the Romans, with their backs to us!', places: ['The stream bed'], units: ['p_mago', 'p_magofoot'] },
        { speaker: 'livy', text: 'It is a stream bed with high banks, overgrown with brambles. Hannibal had gone to look at it himself.', to: 'polybius' },
        { speaker: 'polybius', text: 'The Romans were wary of woods, and never thought of open country. A shallow bank and some reeds will hide an army, if the men lay their shields on the ground.', to: 'livy' },
      ],
    },
    {
      id: 'elephants_turn',
      trigger: 'afterAction',
      when: (s) => ELEPHANTS.some((id) => { const u = at(s, id); return !u || !!u.routed || u.hp < 60; }),
      lines: [
        { speaker: 'livy', text: 'The light troops ran at the elephants and stabbed them under the tail, where the skin is soft.', to: 'polybius' },
        { speaker: 'polybius', text: 'I left that out.', to: 'livy' },
        { speaker: 'elephant-driver', text: 'The elephants noticed.' },
      ],
    },
    {
      id: 'first_away',
      trigger: 'afterAction',
      when: (s) => s.escaped.length > 0,
      lines: [
        { speaker: 'centurion', text: 'Consul Sempronius, we are through! There is nobody in front of us but snow!', to: 'sempronius', places: ['The road to Placentia'] },
        { speaker: 'sempronius', text: 'Then keep together and keep going. Nobody can go back over that river.', to: 'centurion', places: ['The river Trebia'] },
      ],
    },
    {
      id: 'rome_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.5,
      lines: [
        { speaker: 'centurion', text: 'Consul Sempronius, both wings are gone, and there are horsemen behind us.', to: 'sempronius' },
        { speaker: 'sempronius', text: 'Then there is only one way left to go, centurion, and that is forward.', to: 'centurion' },
      ],
    },
    {
      id: 'carthage_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5,
      lines: [
        { speaker: 'polybius', text: 'Half of the army of Hannibal is gone. Did you put this in?', to: 'livy' },
        { speaker: 'livy', text: 'I thought that it was one of yours.', to: 'polybius' },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'sempronius', text: 'Write to the Senate that there has been a battle, and that the weather prevented a victory.' },
      { speaker: 'polybius', text: 'He did write that. In the real battle ten thousand men cut their way through the middle of the line to Placentia. Most of the others died by the river, in the snow.' },
      { speaker: 'livy', text: 'It was so cold that night that Hannibal lost nearly all his elephants to it, and a good many men.' },
      { speaker: 'polybius', text: 'All the elephants but one. I counted.', to: 'livy' },
    ],
    persia: [
      { speaker: 'hannibal', text: 'Call them back from the river, Mago, and get everybody to a fire. The snow has beaten better armies than this one.', to: 'mago' },
      { speaker: 'polybius', text: 'In the real battle ten thousand men cut their way through the middle of the line to Placentia. Most of the others died by the river, in the snow. Consul Sempronius wrote to Rome that the weather had prevented a victory.' },
      { speaker: 'livy', text: 'It was so cold that night that Hannibal lost nearly all his elephants to it, and a good many men.' },
      { speaker: 'polybius', text: 'All the elephants but one. I counted.', to: 'livy' },
    ],
  },
});
