// Cicero's winter camp, in the country of the Nervii in the north of Gaul, in the autumn of 54 BC
//
// One tile is very roughly 100 yards around the camp, and a good deal more toward the left edge, where four miles have been folded up. The top of the map is no point of the compass: nobody knows where
// it was. In the middle of the right half is the camp of one legion, with a ditch, a rampart and wooden towers, and huts with straw roofs in it. Around it runs the line that the Nervii dug,
// with gaps in it. On the left are a stream and the woods and bogs on the way that Caesar came.
//
// It is all from Caesar's own book (Gallic War 5.38 to 5.52). He had put his legions into winter quarters far apart, because the harvest had been poor. Ambiorix, one of two kings of the Eburones, had told the nearest
// camp that all of Gaul was rising and that he, as a friend, would let them leave. They left, and he destroyed them on the road: fifteen cohorts, under Sabinus and Cotta. Then he rode day and night to the
// Aduatuci and the Nervii, and told them that there was another one. Quintus Cicero, the younger brother of the orator, had one legion, and did not know. They came out of the woods on a day when
// some of his men were away cutting timber. He held. In the first night his men put up 120 towers. The chiefs of the Nervii offered him the same way out as Sabinus. He said that Rome did not
// take terms from an enemy under arms. So they dug a rampart eleven feet high and a ditch thirteen feet deep around him, which prisoners had taught them, and cut the turf with their swords and carried the earth in
// their cloaks, since they had no tools. In less than three hours it was ten miles long.
//
// On the seventh day there was a strong wind. They slung red-hot balls of clay and threw burning javelins onto the straw roofs, and came with towers, sheds and ladders. Everything the legion owned burned behind it, and hardly
// anybody looked around. The third cohort drew back from the rampart and waved the enemy in; nobody came. Two centurions, Titus Pullo and Lucius Vorenus, who had quarreled for years about which of them was the better man,
// went out over the rampart to settle it, and each saved the life of the other.
//
// Every messenger to Caesar had been caught and tortured to death in sight of the camp. Then the slave of a Nervian named Vertico, who had come over to Cicero, got through with a letter in his javelin. Caesar came with two
// legions and 400 horsemen, not 7,000 men in all. He sent a Gaul ahead with an answer in Greek letters. The man did not dare to go in, and threw it in on a spear. It stuck in a tower, and was not seen until the third day.
// The Gauls left the siege and went to meet Caesar, 60,000 of them. He made his camp as small as he could and had his men run about as if they were afraid. The Gauls crossed the stream and came right up to it, uphill, and he came
// out of all the gates at once. He was with Cicero the same afternoon. Not one man in ten of the legion was without a wound.
//
// The game begins on the seventh day, with the first roofs on fire.
//
// The game folds two days into one. In the real siege Caesar came some days after the fire, and beat the Gauls four miles away, before he reached the camp. Here he comes up on the afternoon of the fire, and the Gauls may go and meet him, or not.
//
// What is not agreed, or not known:
//   - Where it was. Somewhere in the south of Belgium or near it. Many places claim it, and nothing has been dug up that settles it. The spot on the campaign map is a guess.
//   - The day. Caesar had come back from Britain toward the end of September, and the legions had been in their quarters for about two weeks (5.23, 5.26). November is a guess.
//   - The numbers. The 60,000 are Caesar's (5.49), and are thought to be too many. The game has about 45,000. He does not count Cicero's legion, and does not say how many it lost. Cicero may have had some 5,000 men.
//   - Who led the Nervii. Caesar names nobody. Ambiorix was there, and the chiefs pointed to him (5.41). Cassius Dio makes him the leader of the whole siege (40.7), and so does the game.
//   - The ten miles. The manuscripts do not agree on them, nor on the height and the depth.
//   - The names. They are Pullo and Vorenus in most editions, and Pulfio and Varenus in the translation that was used.
//   - How Caesar won. In Cassius Dio (40.10) he marched by night and hid by day, and drew them up a hill. That is much the same.
//
// What is invented: the exact place of every unit, which people stood where, and all of what is said. Quintus Cicero was ill, and his men had to send him to bed (5.40). In the same autumn he wrote to his brother that he had finished
// four tragedies in sixteen days (Cicero, Letters to Quintus 3.5), and his brother really did answer that he supposed them to be borrowed. None of them is left.
//
// Sources: Caesar, Gallic War 5.24 to 5.52, in the translation of McDevitte and Bohn; Cassius Dio 40.5 to 40.10, in the Loeb translation of Earnest Cary; and the articles of the English Wikipedia on the
// revolt and on Quintus Cicero.
//
// Map legend:  .=open ground  f=woods  F=the stream, which can be waded  W=a rampart with towers  d=a ditch  o=huts with straw roofs  ==a road  *=objective

import { dressed } from '@core/war/peoples';
import type { AIOrder, GameState, Side } from '@core/engine/types';
import { SABIS } from './sabis';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const near = (s: GameState, id: string, tiles = 1) => { const u = at(s, id); return !!u && s.units.some((e) => e.side !== u.side && Math.abs(e.x - u.x) + Math.abs(e.y - u.y) <= tiles); };
const stay = (radius: number): AIOrder => ({ kind: 'hold', radius });
/** Inside the camp, and off to Cicero's quarters when somebody is close to them. */
const spare = (alarm: number): AIOrder => ({ kind: 'hold', radius: 2, reserveFor: 'quarters', alarm });
const own = 'Officers of Quintus Cicero';
const theirs = 'Chiefs of the Nervii';
const caesars = 'Officers of Caesar';

/** The turn on which Caesar comes up from the left, and the one on which the scouts of the Gauls have seen him. */
export const RELIEF = 6;
export const SEEN = 4;

export const WINTER_CAMP = dressed({
  id: 'wintercamp-54bc',
  title: "Cicero's Winter Camp",
  date: 'November, 54 BC',
  blurb:
    'One Roman legion is spending the winter with the Nervii, who do not want it. It has been under attack for a week. Today there is a strong wind, and all the roofs of the camp are made of straw. ' +
    'Caesar is on his way, with fewer men than he would like.',
  sides: SABIS.sides,
  terrainNames: { woods: 'the woods', ford: 'the stream', fort: 'the rampart', ditch: 'the ditch', house: 'the straw roofs', ruins: 'the burned huts', road: 'the road', objective: 'objective' },
  siegeWorks: {},
  firebrands: { units: { p_sling1: 0.4, p_sling2: 0.4, p_young: 0.4 }, spread: 0.4 },
  startFires: [{ x: 13, y: 5 }],
  skies: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, 'cloudy' as const])),
  wind: [26, 36],
  width: 22,
  height: 15,
  map: [
    '..f..F.WWWWWWWWWWWWWWW',
    '.ff..F.W..............',
    'ff...F.Wd.............',
    'f....F.Wd..ddd.ddddd..',
    '.....F..d..dWWWWWWWd..',
    '....F..Wd..dWoo.ooWd..',
    '....F..W...dWo...oWd..',
    '====F======.W..*..W===',
    '....F..W...dWo...oWd..',
    '...F...Wd..dWoo.ooWd..',
    '...F....d..dWWWWWWWd..',
    'f..F...Wd..ddddd.ddd..',
    'ff.F...Wd.............',
    'fff.F..W..............',
    'ffff.F.WWWWWWWWWWWWWWW',
  ],
  labels: [
    { text: "Cicero's camp", aka: ['the camp', 'the winter camp'], x: 15, y: 3.2, area: [[12, 4, 18, 10]] },
    { text: 'The straw roofs', aka: ['the huts'], x: 15, y: 8.9, area: [[13, 5, 17, 9, 'o']] },
    { text: 'The line of the Nervii', aka: ['the line around the camp'], x: 10.4, y: 0.7, area: [[7, 0, 21, 14, 'W']] },
    { text: 'The stream', x: 4.4, y: 11.6, area: [[3, 0, 5, 14, 'F']] },
  ],
  firstSide: 'persia',
  quality: {
    // Caesar calls them two very brave men, and means it (5.44)
    m_pullo: 1, m_vorenus: 1,
    // the bravest of the Belgae, three years after the Sabis
    p_nervii1: 1, p_nervii2: 1,
    // called up in a day from peoples who did as the Nervii told them (5.39)
    p_centrones: -1, p_levaci: -1, p_geidumni: -1,
  },
  chief: { macedon: 'quintus-cicero', persia: 'ambiorix' },
  turnLimit: 12,
  clock: { from: 10, each: 0.5 },
  turnLimitWinner: 'macedon',
  routThreshold: { macedon: 0.2, persia: 0.2 },
  objectives: [{ id: 'quarters', name: "Cicero's Quarters", x: 15, y: 7, owner: 'macedon', capturedBy: 'persia' }],
  nightfall: 'It is getting dark, and the camp is still a camp, though most of the roofs are gone. The Gauls are going home in the direction of the woods, a few at a time.',

  units: [
    // ---- one legion, all around its rampart ----
    { id: 'm_pullo', side: 'macedon', type: 'cohort', name: 'Men of Pullo', leader: 'Titus Pullo', x: 12, y: 7, order: stay(1) },
    { id: 'm_vorenus', side: 'macedon', type: 'cohort', name: 'Men of Vorenus', leader: 'Lucius Vorenus', x: 12, y: 6, order: stay(1) },
    { id: 'm_second', side: 'macedon', type: 'cohort', name: 'Second Cohort', leader: own, x: 12, y: 9, order: stay(1) },
    { id: 'm_third', side: 'macedon', type: 'cohort', name: 'Third Cohort', leader: own, x: 14, y: 4, order: stay(1) },
    { id: 'm_fourth', side: 'macedon', type: 'cohort', name: 'Fourth Cohort', leader: own, x: 17, y: 4, order: stay(1) },
    { id: 'm_fifth', side: 'macedon', type: 'cohort', name: 'Fifth Cohort', leader: own, x: 18, y: 6, order: stay(1) },
    { id: 'm_sixth', side: 'macedon', type: 'cohort', name: 'Sixth Cohort', leader: own, x: 18, y: 8, order: stay(1) },
    { id: 'm_seventh', side: 'macedon', type: 'cohort', name: 'Seventh Cohort', leader: own, x: 16, y: 10, order: stay(1) },
    { id: 'm_eighth', side: 'macedon', type: 'cohort', name: 'Eighth Cohort', leader: own, x: 14, y: 10, order: stay(1) },
    { id: 'm_ninth', side: 'macedon', type: 'cohort', name: 'Ninth Cohort', leader: own, x: 15, y: 5, order: spare(3) },
    { id: 'm_tenth', side: 'macedon', type: 'cohort', name: 'Tenth Cohort', leader: own, x: 15, y: 9, order: spare(3) },
    { id: 'm_quintus', side: 'macedon', type: 'guard', name: 'Guard of Quintus Cicero', leader: 'Quintus Cicero', x: 15, y: 7, order: spare(2) },

    // ---- on every side of it ----
    { id: 'p_ambiorix', side: 'persia', type: 'hero', name: "Ambiorix's Escort", leader: 'Ambiorix', x: 9, y: 7 },
    { id: 'p_eburones1', side: 'persia', type: 'warband', name: 'Eburones, First', leader: 'Ambiorix', x: 10, y: 7 },
    { id: 'p_eburones2', side: 'persia', type: 'warband', name: 'Eburones, Second', leader: 'Ambiorix', x: 10, y: 6 },
    { id: 'p_nervii1', side: 'persia', type: 'warband', name: 'Nervii, First', leader: theirs, x: 13, y: 2 },
    { id: 'p_nervii2', side: 'persia', type: 'warband', name: 'Nervii, Second', leader: theirs, x: 14, y: 2 },
    { id: 'p_nervii3', side: 'persia', type: 'warband', name: 'Nervii, Third', leader: theirs, x: 15, y: 2 },
    { id: 'p_nervii4', side: 'persia', type: 'warband', name: 'Nervii, Fourth', leader: theirs, x: 15, y: 12 },
    { id: 'p_nervii5', side: 'persia', type: 'warband', name: 'Nervii, Fifth', leader: theirs, x: 16, y: 12 },
    { id: 'p_nervii6', side: 'persia', type: 'warband', name: 'Nervii, Sixth', leader: theirs, x: 17, y: 12 },
    { id: 'p_aduatuci1', side: 'persia', type: 'warband', name: 'Aduatuci, First', leader: theirs, x: 20, y: 7 },
    { id: 'p_aduatuci2', side: 'persia', type: 'warband', name: 'Aduatuci, Second', leader: theirs, x: 20, y: 9 },
    { id: 'p_centrones', side: 'persia', type: 'warband', name: 'Centrones', leader: theirs, x: 20, y: 5 },
    { id: 'p_levaci', side: 'persia', type: 'warband', name: 'Levaci and Grudii', leader: theirs, x: 17, y: 2 },
    { id: 'p_geidumni', side: 'persia', type: 'warband', name: 'Geidumni and Pleumoxii', leader: theirs, x: 10, y: 10 },
    { id: 'p_sling1', side: 'persia', type: 'slinger', name: 'Slingers with Hot Clay, First', leader: theirs, x: 10, y: 5 },
    { id: 'p_sling2', side: 'persia', type: 'slinger', name: 'Slingers with Hot Clay, Second', leader: theirs, x: 16, y: 2 },
    { id: 'p_young', side: 'persia', type: 'javelin', name: 'Young Men with Burning Javelins', leader: theirs, x: 14, y: 12 },
    { id: 'p_horse', side: 'persia', type: 'lighthorse', name: 'Horsemen of the Eburones', leader: 'Ambiorix', x: 9, y: 6 },
  ],
  reinforcements: [
    {
      turn: RELIEF,
      side: 'macedon',
      from: 'west',
      eventId: 'caesar_comes',
      units: [
        { id: 'm_caesar', side: 'macedon', type: 'guard', name: "Caesar's Guard", leader: 'Caesar', x: 0, y: 7 },
        { id: 'm_relief1', side: 'macedon', type: 'cohort', name: "Caesar's Legion, First", leader: 'Caesar', x: 1, y: 7 },
        { id: 'm_relief2', side: 'macedon', type: 'cohort', name: "Caesar's Legion, Second", leader: 'Caesar', x: 1, y: 6 },
        { id: 'm_relief3', side: 'macedon', type: 'cohort', name: "Caesar's Legion, Third", leader: caesars, x: 1, y: 5 },
        { id: 'm_fabius1', side: 'macedon', type: 'cohort', name: 'Legion of Fabius, First', leader: 'Gaius Fabius', x: 1, y: 8 },
        { id: 'm_fabius2', side: 'macedon', type: 'cohort', name: 'Legion of Fabius, Second', leader: 'Gaius Fabius', x: 1, y: 9 },
        { id: 'm_fabius3', side: 'macedon', type: 'cohort', name: 'Legion of Fabius, Third', leader: 'Gaius Fabius', x: 1, y: 10 },
        { id: 'm_horse', side: 'macedon', type: 'lancer', name: 'Four Hundred Horsemen', leader: caesars, x: 0, y: 5 },
      ],
    },
  ],

  characters: [
    { id: 'quintus-cicero', name: 'Quintus Cicero', title: 'Commands the legion. Is ill, and writes tragedies', side: 'macedon', units: ['m_quintus'], inPerson: true, bonus: { kind: 'defend', name: 'Works all night' } },
    { id: 'pullo', name: 'Titus Pullo', title: 'Centurion. The best in the legion', side: 'macedon', units: ['m_pullo'], bonus: { kind: 'attack', name: 'What are you waiting for?' } },
    { id: 'vorenus', name: 'Lucius Vorenus', title: 'Centurion. The best in the legion', side: 'macedon', units: ['m_vorenus'], bonus: { kind: 'attack', name: 'Right behind you' } },
    { id: 'caesar', name: 'Caesar', title: 'Is on his way, with what he could find', side: 'macedon', units: ['m_caesar', 'm_relief1', 'm_relief2'], inPerson: true, bonus: { kind: 'march', name: 'By long marches' } },
    { id: 'ambiorix', name: 'Ambiorix', title: 'King of half the Eburones. Is only here as a friend', side: 'persia', units: ['p_ambiorix', 'p_eburones1', 'p_eburones2'], inPerson: true, bonus: { kind: 'attack', name: 'Conquerors forever' } },
    { id: 'pollio', name: 'Asinius Pollio', title: "Historian. Has read Caesar's book", side: 'neutral' },
    { id: 'cicero', name: 'Cicero', title: 'The older brother. Reads every letter twice', side: 'neutral' },
    { id: 'narrator', name: '54 BC', title: '', side: 'neutral' },
  ],

  briefing: {
    macedon: [
      'You are Quintus Cicero, the younger brother of the famous one. You command one legion, which is to spend the winter among the Nervii, in the camp on the right of the map. They have been attacking it for a week. Your men have fought all day and built all night.',
      'The Gauls are on all four sides. The rampart protects your men well, and the ditch in front of it slows everybody who attacks. But the Gauls have filled the ditch in at four places, one on each side: at the road on the left and on the right, and near the middle at the top and at the bottom.',
      'There is a strong wind, and your huts have straw roofs. Two units of slingers throw red-hot clay, and some young men throw burning javelins: 4 in 10 of their hits start a fire in a hut beside the man they hit. A fire spreads, hurts whoever ends the turn in it, and nobody can move through it. Keep your men on the rampart and out of the huts.',
      `Caesar knows that you are in trouble. He comes up on the left of the map on turn ${RELIEF}, with two thin legions and a few hundred horsemen. He has to get over the stream and through the line that the Nervii have dug around you.`,
      'Two of your centurions, Pullo and Vorenus, hold the rampart at the road. Both hit harder than anybody else you have.',
      "VICTORY: Hold your own quarters in the middle of the camp until the end of turn 12, or reduce the Gallic army below 20% of its strength.",
      'DEFEAT: If the Gauls take your quarters and hold them, then you will lose. You also lose if your army falls below 20% of its strength, but it cannot break until the Gauls have begun to take your quarters.',
    ],
    persia: [
      'You are Ambiorix, King of half the Eburones. Two weeks ago you told a Roman camp that you were its friend and that it had better leave. It left, and is gone. Then you rode day and night to the Nervii, to tell them that they have a camp as well.',
      'It is the one on the right of the map, with a single legion in it. You offered it the same advice. Its commander, Quintus Cicero, was not interested. So the Nervii have dug a line around him, and today there is a strong wind.',
      'The roofs of the camp are made of straw. Your slingers have balls of red-hot clay, and your young men have burning javelins: 4 in 10 of their hits start a fire in a hut beside the man they hit, and the fire spreads. It hurts whoever ends the turn in it. Nobody can move through it, and that goes for your own men as well.',
      'The rampart protects the Romans well, and the ditch slows your men. You have filled it in at four places, one on each side: at the road on the left and on the right, and near the middle at the top and at the bottom. Attack at several of them at once. He has only twelve units, and they are tired.',
      `Caesar is somewhere to the left. Be in the camp before he comes, or keep enough men to stop him at the stream or at the gaps in your own line. He will have fewer than you think. Scouts report him two turns before he arrives, on turn ${RELIEF}.`,
      "VICTORY: Take Cicero's Quarters in the middle of the camp and hold them (this takes two or more turns). You also win if you reduce the Roman army below 20% of its strength, but it cannot break until you have begun to take them.",
      'DEFEAT: If you do not hold them by the end of turn 12, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'cicero', text: 'The country of the Nervii, in the autumn. My brother Quintus is spending the winter there with one legion. He writes that it is quiet, and that he has finished four tragedies in sixteen days.', places: ["Cicero's camp"] },
        { speaker: 'pollio', text: 'Four. Did he say what about?', to: 'cicero' },
        { speaker: 'cicero', text: 'I asked whether he had borrowed them from somebody. That was the last letter that came. Nobody has got through since. They catch the messengers, and kill them where my brother can see it.', to: 'pollio' },
        { speaker: 'ambiorix', text: 'Quintus Cicero! I am Ambiorix, and a friend! All of Gaul is in arms, and I am very upset about it. Leave now, and I give you my word that nobody will touch you!', to: 'quintus-cicero' },
        { speaker: 'quintus-cicero', text: 'You gave it to Sabinus. Rome does not take terms from an enemy with his weapons in his hand. Put them down, and I shall write to Caesar for you.', to: 'ambiorix' },
        { speaker: 'ambiorix', text: 'Well, I have asked nicely. How is the wind?', places: ['The straw roofs'] },
      ],
    },
    {
      id: 'the_fire',
      trigger: 'turnStart',
      when: (s) => s.active === 'macedon' && !!at(s, 'm_quintus'),
      lines: [
        { speaker: 'quintus-cicero', text: 'The roofs are burning. Nobody is to leave the rampart for them. It is only what we own.', to: 'vorenus', places: ['The straw roofs'] },
        { speaker: 'vorenus', text: 'Nobody has looked around, sir. You should be in bed.', to: 'quintus-cicero' },
        { speaker: 'quintus-cicero', text: 'My bed is in the third hut, Vorenus. The one in front, with the flames.', to: 'vorenus' },
      ],
    },
    {
      id: 'who_is_better',
      trigger: 'afterAction',
      when: (s) => near(s, 'm_pullo') && !!at(s, 'm_vorenus'),
      lines: [
        { speaker: 'pullo', text: 'What are you waiting for, Vorenus? Today we find out which of us is the better man!', to: 'vorenus', units: ['m_pullo', 'm_vorenus'] },
        { speaker: 'vorenus', text: 'We have a wall, Pullo. They had it built specially.', to: 'pullo' },
        { speaker: 'cicero', text: 'In the real siege Pullo went out over the rampart by himself, into the thickest of them, and Vorenus went after him, because of what people would say.' },
      ],
    },
    {
      id: 'both_of_them',
      trigger: 'afterAction',
      when: (s) => s.turn >= 3 && near(s, 'm_pullo') && near(s, 'm_vorenus') && at(s, 'm_pullo')!.hp < 65,
      lines: [
        { speaker: 'pullo', text: 'There is a javelin in my belt, and I cannot get at my sword. Do not say anything.', to: 'vorenus', units: ['m_pullo'] },
        { speaker: 'vorenus', text: 'I have only come to hold your shield. There is a hole here. I seem to be lying in it.', to: 'pullo', units: ['m_vorenus'] },
        { speaker: 'cicero', text: 'Each of them saved the other, and they came back to cheers. Caesar writes that nobody could say which of the two was the better man.' },
        { speaker: 'pollio', text: 'So they can never stop.', to: 'cicero' },
      ],
    },
    {
      id: 'the_letter',
      trigger: 'turnStart',
      when: (s) => s.active === 'macedon' && s.turn === 3 && !!at(s, 'm_quintus'),
      lines: [
        { speaker: 'vorenus', text: 'Sir, there is a spear in one of the towers, with a letter tied to it. It has been there for two days. It looked like all the others.', to: 'quintus-cicero', places: ["Cicero's camp"] },
        { speaker: 'quintus-cicero', text: 'It is in Greek. "Caesar is coming with the legions. Hold on." Read it out to everybody!', to: 'vorenus' },
        { speaker: 'cicero', text: 'He had it written in Greek so that the Gauls could not read it. The rider did not dare to go in, and threw it.' },
      ],
    },
    {
      id: 'scouts',
      trigger: 'turnStart',
      when: (s) => s.active === 'persia' && s.turn === SEEN && !!at(s, 'p_ambiorix'),
      lines: [
        { speaker: 'ambiorix', text: `The scouts have seen Caesar. He will be at the stream on turn ${RELIEF}, and he has hardly seven thousand men. Seven! I have that many holding coats.`, places: ['The stream'] },
        { speaker: 'cicero', text: 'In the real siege they all left the camp and went to meet him, sixty thousand of them. He had his men run about and block the gates, as if they were afraid.' },
      ],
    },
    {
      id: 'caesar_comes',
      trigger: 'turnStart',
      when: () => false, // fired by his arrival
      lines: [
        { speaker: 'quintus-cicero', text: 'There is smoke on the left, beyond the stream, and it is none of ours. That is Caesar!', places: ['The stream'] },
        { speaker: 'caesar', text: 'Caesar asked for three legions, and has two, which are small. It will make a better story.', units: ['m_caesar', 'm_relief1', 'm_relief2', 'm_relief3', 'm_fabius1', 'm_fabius2', 'm_fabius3'] },
      ],
    },
    {
      id: 'do_come_in',
      trigger: 'afterAction',
      when: (s) => near(s, 'm_third') && s.turn >= 2,
      lines: [
        { speaker: 'cicero', text: 'In the real siege the centurions of the Third Cohort pulled their men back from the rampart, and waved to the Gauls to come in, if they liked. Not one of them did.', units: ['m_third'] },
        { speaker: 'ambiorix', text: 'It is how he asked. I did not like how he asked.' },
      ],
    },
    {
      id: 'rome_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'macedon') < 0.45 && !!at(s, 'm_quintus'),
      lines: [
        { speaker: 'quintus-cicero', text: 'How many of us are not wounded?', to: 'vorenus' },
        { speaker: 'vorenus', text: 'I have not found him yet, sir.', to: 'quintus-cicero' },
      ],
    },
    {
      id: 'gauls_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'persia') < 0.5 && !!at(s, 'p_ambiorix'),
      lines: [
        { speaker: 'ambiorix', text: 'Stay with me! I have a horse ready only in case one of you needs it!', units: ['p_ambiorix'] },
      ],
    },
  ],

  outro: {
    macedon: [
      { speaker: 'pullo', text: 'I make it eleven for me.', to: 'vorenus' },
      { speaker: 'vorenus', text: 'You are counting the one I hit first.', to: 'pullo' },
      { speaker: 'cicero', text: 'So it was in the real siege. Caesar came with two thin legions and beat sixty thousand men, who thought that he was afraid. He had my brother\'s legion drawn up, and not one man in ten was without a wound.', places: ["Cicero's camp"] },
      { speaker: 'cicero', text: 'Ambiorix got away, with four riders. Caesar hunted him for two years, and burned the land of the Eburones until nobody lived there any more. He never found him.' },
      { speaker: 'pollio', text: 'And the four tragedies?', to: 'cicero' },
      { speaker: 'cicero', text: 'I told him that I liked them.', to: 'pollio' },
    ],
    persia: [
      { speaker: 'ambiorix', text: 'I said that I was a friend, and nobody would listen. Who else has a camp?', places: ["Cicero's camp"] },
      { speaker: 'cicero', text: 'It was not so in the real siege. My brother held out, with everything burning behind him, until Caesar came with two thin legions and beat sixty thousand men, who thought that he was afraid.' },
      { speaker: 'cicero', text: 'Ambiorix got away, with four riders. Caesar hunted him for two years, and burned the land of the Eburones until nobody lived there any more. He never found him.' },
      { speaker: 'pollio', text: 'There is a statue of him now, in the town where it happened. There is none of Sabinus.', to: 'cicero' },
    ],
  },
});
