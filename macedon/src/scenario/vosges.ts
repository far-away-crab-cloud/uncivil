// Below the Vosges, September 58 BC: Caesar forces Ariovistus and his Germans to fight on a day when they did not want to.
// By Caesar himself (Gallic War 1.30 to 1.54), Cassius Dio (38.34 to 38.50) and Plutarch (Caesar 18 to 19).
// From them: the panic in the army at Vesontio, and that Caesar would go on with the Tenth alone (1.39 to 1.41); the talk on a mound in a wide plain, for which he put soldiers of the Tenth on the
// horses of the Gauls, and the joke that one of them made (1.42 to 1.43); the envoy Procillus in chains (1.47, 1.53); that Ariovistus marched past him and cut off his grain, and kept in his camp
// (1.48); the six thousand horsemen with a runner each (1.48); the small camp, and the attack on it on the evening before (1.49 to 1.50); the women who cast lots, and the new moon (1.50);
// the allies drawn up before the small camp for show, the three lines, the seven peoples at equal distances and the wagons behind them (1.51); that Caesar was on the right, that nobody had time to
// throw, that the left was in trouble, and that young Crassus sent in the third line (1.52); the boat (1.53).
// They disagree: Dio says that Ariovistus had grown sure of himself and came out of his own accord (38.48), Plutarch that he was stung into it (19), and Caesar that he had to.
// Nobody knows the place: somewhere in Alsace, between Belfort and Ribeauvillé. So the ground is made up, all but the mound, the hill behind the Germans and the two camps. The mound was some
// days' march away from the battle, and is on the map for its own sake. Which legion stood where, and which people, Caesar doesn't say. What people say here is made up.
import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const stay = (radius: number): AIOrder => ({ kind: 'hold', radius });

const own = 'Officers of Caesar';
const theirs = 'Officers of Ariovistus';
export const THIRD_LINE = ['m_third1', 'm_third2', 'm_third3', 'm_third4'];
const LEFT_WING = ['m_eleventh1', 'm_eleventh2', 'm_seventh1', 'm_seventh2'];

const german = (id: string, name: string, x: number, y: number) => ({ id, side: 'persia' as const, type: 'warband' as const, people: 'german', name, leader: 'Ariovistus', x, y });

const AFTER = [
  { speaker: 'cicero', text: 'In the real battle the Romans broke one wing of the Germans, and the other wing nearly broke the Romans. Young Crassus saw it from his horse, and sent in the third line without asking anybody.' },
  { speaker: 'pollio', text: 'The Germans ran for the Rhine, and hardly any of them got over it. Two wives of Ariovistus were killed on the way, and one of his daughters. The other was taken. He found a boat.', to: 'cicero' },
];

export const VOSGES: Scenario = dressed({
  id: 'vosges-58bc',
  title: 'Below the Vosges',
  date: 'September, 58 BC',
  blurb:
    'King Ariovistus of the Germans is a Friend of the Roman People. He has a certificate. Caesar signed it himself last year, and now would like him out of Gaul. The king has cut off his grain, and is waiting for the new moon. ' +
    'Caesar would rather not wait.',
  sides: {
    macedon: { name: 'Roman', they: 'the Romans', many: true, theirs: "the Romans'", heads: 'Romans', cause: 'Roman army', brief: 'Rome', letter: 'R', home: 'In Rome', people: 'caesar' },
    persia: { name: 'Germanic', they: 'the Germans', many: true, theirs: "the Germans'", heads: 'Germans', cause: 'Germanic army', brief: 'Germ.', letter: 'G', home: 'Over the Rhine', people: 'gaul' },
  },
  terrainNames: { hill: 'high ground', woods: 'the woods of the Vosges', fort: 'the wagons', road: 'the road to the grain', ditch: 'the ditch of the small camp', objective: 'objective' },
  wagonRing: true,
  width: 22,
  height: 15,
  map: [
    'ff...f.........fffhhff',
    'f...............ffhhhf',
    '..................WWhh',
    '....................Wh',
    '...........h........Wh',
    '....................Wh',
    '....................Wh',
    '...................*Wh',
    '....................Wh',
    '....................Wh',
    'ddddd...............Wh',
    '..*.................Wh',
    'ddddd.............WWhh',
    '........f.......f..hhh',
    '======================',
  ],
  labels: [
    { text: 'The mound', aka: ['mound'], x: 11, y: 4.7, area: [[11, 4, 11, 4, 'h']] },
    { text: 'The wagons of the Germans', aka: ['the wagons', 'their wagons'], x: 18.6, y: 12.9, area: [[18, 2, 20, 12]] },
    { text: 'The small camp', aka: ['small camp'], x: 2, y: 9.5, area: [[0, 10, 4, 12]] },
    { text: 'The road to the grain', aka: ['the road', 'the grain'], x: 9, y: 14, area: [[0, 14, 21, 14]] },
  ],
  firstSide: 'macedon',
  // Four legions had served for years, and had beaten the Helvetii that summer. The other two had been raised in the spring (1.10). The horsemen of the Germans practiced with their runners (1.48)
  quality: {
    m_seventh1: 1, m_seventh2: 1, m_eighth1: 1, m_eighth2: 1, m_ninth1: 1, m_ninth2: 1, m_tenth1: 2, m_tenth2: 2, m_eleventh1: -1, m_eleventh2: -1, m_twelfth1: -1, m_twelfth2: -1, m_guard: -1,
    p_riders1: 1, p_riders2: 1, p_runners1: 1, p_runners2: 1,
  },
  chief: { macedon: 'caesar', persia: 'ariovistus' },
  turnLimit: 12,
  clock: { from: 10, each: 0.7 },
  turnLimitWinner: 'persia',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [
    { id: 'wagons', name: 'The wagons of the Germans', x: 19, y: 7, owner: 'persia', capturedBy: 'macedon' },
    { id: 'smallcamp', name: 'The small camp', x: 2, y: 11, owner: 'macedon', capturedBy: 'persia' },
  ],
  nightfall: 'It is dark, and the Germans still have their wagons. In a few days there will be a new moon, and Caesar has run out of grain.',

  units: [
    // ---- the legions, in three lines (1.51). Which of them was on the left, where it nearly went wrong, he doesn't say: here it is a new one ----
    { id: 'm_eleventh1', side: 'macedon', type: 'cohort', name: 'Eleventh Legion, First Line', leader: own, x: 7, y: 2 },
    { id: 'm_seventh1', side: 'macedon', type: 'cohort', name: 'Seventh Legion, First Line', leader: own, x: 7, y: 3 },
    { id: 'm_eighth1', side: 'macedon', type: 'cohort', name: 'Eighth Legion, First Line', leader: own, x: 7, y: 4 },
    { id: 'm_twelfth1', side: 'macedon', type: 'cohort', name: 'Twelfth Legion, First Line', leader: own, x: 7, y: 5 },
    { id: 'm_ninth1', side: 'macedon', type: 'cohort', name: 'Ninth Legion, First Line', leader: 'Caesar', x: 7, y: 6 },
    { id: 'm_tenth1', side: 'macedon', type: 'cohort', name: 'Tenth Legion, First Line', leader: 'Caesar', x: 7, y: 7 },
    { id: 'm_eleventh2', side: 'macedon', type: 'cohort', name: 'Eleventh Legion, Second Line', leader: own, x: 6, y: 2 },
    { id: 'm_seventh2', side: 'macedon', type: 'cohort', name: 'Seventh Legion, Second Line', leader: own, x: 6, y: 3 },
    { id: 'm_eighth2', side: 'macedon', type: 'cohort', name: 'Eighth Legion, Second Line', leader: own, x: 6, y: 4 },
    { id: 'm_twelfth2', side: 'macedon', type: 'cohort', name: 'Twelfth Legion, Second Line', leader: own, x: 6, y: 5 },
    { id: 'm_ninth2', side: 'macedon', type: 'cohort', name: 'Ninth Legion, Second Line', leader: 'Caesar', x: 6, y: 6 },
    { id: 'm_tenth2', side: 'macedon', type: 'cohort', name: 'Tenth Legion, Second Line', leader: 'Caesar', x: 6, y: 7 },
    { id: 'm_caesar', side: 'macedon', type: 'guard', name: "Caesar's Guard", leader: 'Caesar', x: 7, y: 8 },
    ...THIRD_LINE.map((id, i) => ({ id, side: 'macedon' as const, type: 'cohort' as const, name: `Third Line, ${['Left', 'Left Center', 'Right Center', 'Right'][i]}`, leader: 'Publius Crassus', x: 4, y: 3 + i })),
    { id: 'm_crassus', side: 'macedon', type: 'lancer', name: 'Horsemen of the Gauls, First', leader: 'Publius Crassus', x: 5, y: 1 },
    { id: 'm_horse', side: 'macedon', type: 'lancer', name: 'Horsemen of the Gauls, Second', leader: 'Publius Crassus', x: 5, y: 8 },
    // ---- the allies, in sight of the enemy before the small camp, to look like more than they were (1.51) ----
    { id: 'm_allies1', side: 'macedon', type: 'javelin', name: 'Allies with Javelins', leader: own, x: 6, y: 10 },
    { id: 'm_allies2', side: 'macedon', type: 'archer', name: 'Cretan Archers', leader: own, x: 5, y: 11 },
    { id: 'm_allies3', side: 'macedon', type: 'slinger', name: 'Balearic Slingers', leader: own, x: 6, y: 12 },
    { id: 'm_guard', side: 'macedon', type: 'cohort', name: 'Guard of the Small Camp', leader: own, x: 4, y: 11, order: stay(1) },

    // ---- the Germans, people by people (1.51). They were strongest on their right (1.52), which is at the top of the map ----
    german('p_suebi1', 'Suebi, First', 14, 1),
    german('p_suebi2', 'Suebi, Second', 14, 2),
    german('p_suebi3', 'Suebi, Third', 14, 3),
    german('p_suebi4', 'Suebi, Fourth', 15, 2),
    german('p_suebi5', 'Suebi, Fifth', 15, 3),
    german('p_sedusii', 'Sedusii', 15, 4),
    german('p_nemetes', 'Nemetes', 14, 5),
    german('p_vangiones1', 'Vangiones, First', 14, 7),
    german('p_vangiones2', 'Vangiones, Second', 15, 7),
    german('p_triboci', 'Triboci', 15, 6),
    german('p_marcomanni1', 'Marcomanni, First', 14, 9),
    german('p_marcomanni2', 'Marcomanni, Second', 15, 9),
    german('p_harudes1', 'Harudes, First', 14, 11),
    german('p_harudes2', 'Harudes, Second', 15, 11),
    { id: 'p_ariovistus', side: 'persia', type: 'hero', people: 'german', name: "Ariovistus's Riders", leader: 'Ariovistus', x: 16, y: 4 },
    { id: 'p_riders1', side: 'persia', type: 'lighthorse', people: 'german', name: 'Horsemen, First', leader: theirs, x: 13, y: 1 },
    { id: 'p_runners1', side: 'persia', type: 'javelin', people: 'german', name: 'Runners, First', leader: theirs, x: 13, y: 2 },
    { id: 'p_riders2', side: 'persia', type: 'lighthorse', people: 'german', name: 'Horsemen, Second', leader: theirs, x: 13, y: 12 },
    { id: 'p_runners2', side: 'persia', type: 'javelin', people: 'german', name: 'Runners, Second', leader: theirs, x: 14, y: 12 },
    { id: 'p_wagons', side: 'persia', type: 'levy', people: 'german', name: 'Men at the Wagons', leader: theirs, x: 19, y: 7, order: stay(1) },
  ],
  reinforcements: [],

  characters: [
    { id: 'caesar', name: 'Caesar', title: 'Governor. This is his second war since the spring', side: 'macedon', units: ['m_caesar'], inPerson: true, bonus: { kind: 'attack', name: 'With the Tenth alone, if he must' } },
    { id: 'publius-crassus', name: 'Publius Crassus', title: 'Commands the horse. His father is the richest man in Rome', side: 'macedon', units: ['m_crassus', 'm_horse', ...THIRD_LINE], bonus: { kind: 'attack', name: 'Has a good view from here' } },
    { id: 'tenth-soldier', name: 'Soldier of the Tenth', title: 'Rode a horse once, last week', side: 'macedon', units: ['m_tenth1', 'm_tenth2'] },
    { id: 'procillus', name: 'Valerius Procillus', title: "Caesar's envoy. In chains", side: 'macedon' },
    { id: 'ariovistus', name: 'Ariovistus', title: 'King, and Friend of the Roman People', side: 'persia', units: ['p_ariovistus', 'p_suebi1', 'p_suebi2', 'p_suebi3', 'p_suebi4', 'p_suebi5'], inPerson: true, bonus: { kind: 'attack', name: 'Fourteen years without a roof' } },
    { id: 'lot-caster', name: 'Woman who casts the lots', title: 'Has told the king not to fight before the new moon', side: 'persia' },
    { id: 'pollio', name: 'Asinius Pollio', title: "Historian. Has read Caesar's book", side: 'neutral' },
    { id: 'cicero', name: 'Cicero', title: "Has also read Caesar's book, and liked it", side: 'neutral' },
    { id: 'narrator', name: '58 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Gaius Julius Caesar. In June you beat the Helvetii, who were leaving. Now the Gauls have asked you to remove Ariovistus, a king of the Germans, who is staying. Last year the Senate named him Friend of the Roman People. You proposed it.',
      'He has marched around you and sits across your road to the grain. Every day you have offered him battle, and every day he has stayed in. Some prisoners have told you why: the women who cast lots for the Germans have said that they will not win before the new moon. So it has to be today.',
      'Your six legions are on the left of the map, in three lines. The Eleventh and the Twelfth are green. The Germans are strongest at the top of the map, on your left. Publius Crassus has the horse and the third line: bring them to where the line is giving way.',
      'The Germans fight people by people, with gaps between them. They run at you so fast that there may be time to throw your javelins only once. Strike first, or let them come to you, but do not stand about in reach.',
      'Your allies stand before the small camp, at the bottom left. They are few, and were put there to be looked at. If the Germans take that camp, the road is theirs.',
      'VICTORY: Take the wagons of the Germans (it takes two or more turns), or reduce the Germanic army below 20% of its strength.',
      'DEFEAT: If the Germans still have their wagons when it gets dark at the end of turn 12, if they take the small camp, or if your army falls below 20% of its strength, then you will lose.',
    ],
    persia: [
      'You are Ariovistus, king of the Suebi and of everybody who has come over the Rhine with you. The Gauls asked you in, to fight other Gauls. You won, and stayed. A third of their best land is yours, and Rome has named you its Friend. Now a governor tells you to go home.',
      'You have marched around him and cut off his grain. The women who cast the lots say that you must not fight before the new moon, and it is some days off. He has lined up in front of your camp this morning, closer than ever, and there is no way left not to fight.',
      'Your peoples stand on the right of the map, each by itself, with the wagons behind them so that nobody can run. The families are on the wagons. You are strongest at the top of the map, where the Romans have a new legion on their left.',
      'The Romans throw heavy javelins from 2 tiles away, and then draw their swords. Run at them, so that they have no time for it. Your horsemen each have a runner beside them: keep those two together.',
      'The small camp at the bottom left guards his road. The men in front of it are fewer than they look. You nearly took it last night.',
      'VICTORY: Keep the wagons until it gets dark at the end of turn 12, or take the small camp (it takes two or more turns), or reduce the Roman army below 20% of its strength.',
      'DEFEAT: If the Romans take your wagons, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'cicero', text: 'A plain below the Vosges, in September. King Ariovistus is a Friend of the Roman People. The Senate gave him the title last year, when Caesar was consul. This year Caesar has come to ask him to leave.' },
        { speaker: 'pollio', text: 'The whole army was afraid of the Germans. In the camp at Vesontio everybody made his will. Caesar said that he would go on with the Tenth Legion alone, and then the others were ashamed, and came too.', to: 'cicero' },
        { speaker: 'tenth-soldier', text: 'He promised to make us his bodyguard. Then he had nobody he trusted to ride with him to a meeting with the king, so he put us on the Gauls\' horses. He has made knights of us! I fell off twice.', places: ['The mound'] },
        { speaker: 'caesar', text: 'Caesar was very satisfied with the Tenth. It may have its feet back.', to: 'tenth-soldier' },
        { speaker: 'publius-crassus', text: 'The prisoners say that they will not fight before the new moon, Caesar. Their women have cast the lots three times.', to: 'caesar' },
        { speaker: 'caesar', text: 'Then Caesar will walk up to their wagons today, and see whether they can help it.', to: 'publius-crassus', places: ['The wagons of the Germans'] },
      ],
    },
    {
      id: 'ariovistus',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === 1 && !!at(s, 'p_ariovistus'),
      lines: [
        { speaker: 'lot-caster', text: 'I have told you what the lots say. Not before the new moon.', to: 'ariovistus' },
        { speaker: 'ariovistus', text: 'I heard you. He has brought six legions to my door, and he has not been told about the moon. Bring the wagons around behind us, so that nobody gets ideas.', to: 'lot-caster', places: ['The wagons of the Germans'] },
        { speaker: 'ariovistus', text: 'I am a Friend of the Roman People! It says so here, with a seal. If this is what they do to friends, I would like to see what the others get.' },
        { speaker: 'procillus', text: 'You would have to ask the Helvetii.', to: 'ariovistus' },
        { speaker: 'ariovistus', text: 'Put another chain on the envoy.' },
      ],
    },
    {
      id: 'no_time',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'persia' && u.type === 'warband' && s.units.some((r) => r.side === 'macedon' && r.type === 'cohort' && Math.abs(r.x - u.x) + Math.abs(r.y - u.y) === 1)),
      lines: [
        { speaker: 'tenth-soldier', text: 'They came too fast to throw at! Drop your javelins, and out with the swords. They have their shields locked together like a roof.' },
        { speaker: 'cicero', text: 'Some of our soldiers jumped up on top of the shields, pulled them away with their hands, and struck downward. It is in the book, and for once I believe that no one has improved it.' },
      ],
    },
    {
      id: 'the_left',
      trigger: 'afterAction',
      when: (s) => LEFT_WING.some((id) => { const u = at(s, id); return !u || !!u.routed || u.hp < 50; }) && !!at(s, 'm_crassus') && THIRD_LINE.some((id) => at(s, id)),
      lines: [
        { speaker: 'publius-crassus', text: 'Our left is going back. Caesar is at the other end of the line, and everybody in between is busy. Third line, forward!', units: THIRD_LINE },
        { speaker: 'pollio', text: 'He was in his twenties, and it was not his third line to send. Caesar gives him one sentence for it. It is the best sentence that anybody else gets in the whole book.', to: 'cicero' },
      ],
    },
    {
      id: 'near_the_camp',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'persia' && u.x <= 6 && u.y >= 9 && u.y <= 13) && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'publius-crassus', text: 'They are at the small camp, Caesar. They must have counted our allies.', to: 'caesar', places: ['The small camp'] },
        { speaker: 'caesar', text: 'Caesar put them there to be looked at. Nobody was to go so close.', to: 'publius-crassus' },
      ],
    },
    {
      id: 'procillus',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'macedon' && u.x >= 17 && u.y >= 2 && u.y <= 12) && !!at(s, 'm_caesar'),
      lines: [
        { speaker: 'procillus', text: 'Caesar! Over here, by the wagon! I have three chains on, and cannot wave.', to: 'caesar', places: ['The wagons of the Germans'] },
        { speaker: 'caesar', text: 'Procillus! Caesar sent you to find out what the king wanted.', to: 'procillus' },
        { speaker: 'procillus', text: 'He wanted to know whether to burn me now or later. They cast lots for it in front of me, three times. It was later every time.', to: 'caesar' },
        { speaker: 'cicero', text: 'Caesar found him in the pursuit, and writes that it gave him as much joy as the victory. I like him for that.' },
      ],
    },
    {
      id: 'rome_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.55 && !!at(s, 'm_caesar') && !!at(s, 'm_crassus'),
      lines: [
        { speaker: 'publius-crassus', text: 'Should I ask the men whether they sealed their wills, Caesar?', to: 'caesar' },
        { speaker: 'caesar', text: 'You should ask them how much they left to Caesar.', to: 'publius-crassus' },
      ],
    },
    {
      id: 'germans_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.55 && !!at(s, 'p_ariovistus'),
      lines: [
        { speaker: 'lot-caster', text: 'It was to be a few days. You could have waited for a few days.', to: 'ariovistus' },
        { speaker: 'ariovistus', text: 'I was waiting. He was not. How far is it to the river?', to: 'lot-caster' },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'caesar', text: 'Two great wars in one summer. Write that Caesar took the army into winter quarters a little early.', to: 'publius-crassus' },
      ...AFTER,
      { speaker: 'cicero', text: 'The legions spent the winter among the Gauls who had asked for help. They had not asked for that.' },
    ],
    persia: [
      { speaker: 'ariovistus', text: 'Write to the Senate. Say that its Friend is well, and that he is keeping its governor\'s grain.', to: 'procillus' },
      ...AFTER,
      { speaker: 'cicero', text: 'The legions spent the winter among the Gauls who had asked for help. They had not asked for that.' },
    ],
  },
});
