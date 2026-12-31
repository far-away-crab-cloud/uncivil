// The battle of Marengo, June 14, 1800
//
// One tile is about 500 meters. North is up. The Austrians come out of Alessandria on the left, over the bridges of the Bormida, and have to get over a deep brook,
// the Fontanone, before they can take the village of Marengo. Behind it the plain goes on to San Giuliano, flat, full of vines on strings between mulberry
// trees. An infantry unit is a regiment or a brigade of 1,000 to 2,300 men, a unit of horse 400 to 1,900,
// and a unit of guns 15 to 20 of them: that is two for the French, and five for the Austrians.
//
// Order of battle and strengths: the English Wikipedia's "Marengo order of battle". Course of the day: its "Battle of Marengo", and napoleon-empire.org.
//
// Where they disagree, or say nothing:
// - Losses. The French lost 5,600 to 7,700. The Austrians lost 9,400 by modern counts, and up to 14,000 by French ones.
// - Who had the idea. The report was rewritten twice, in 1803 and 1805, until the retreat had been a maneuver. Kellermann, Marmont and Desaix's friends each had
//   another version. This game follows none of them.
// - Kellermann's three regiments of heavy cavalry had no breastplates then, so they are dragoons here, and very good ones.
// - 2,300 Austrian hussars had been sent away that morning after a French column that turned out to be small. They are not on the field.
//
// Real, in this game's words: that Bonaparte thought the Austrians would run away, and had sent Desaix off to look for them; that he came late himself; that the
// Consular Guard stood alone on the plain and was ridden down; that Melas, who was seventy-one and had had two horses shot, thought that he had won, gave the
// command to Zach, his chief of staff, and rode back to town; that Desaix came back at about five; that Marmont's guns, Desaix's men and Kellermann's horse then hit
// Zach's column within a few minutes, and took Zach; and that Desaix was killed at once.
// "This battle is lost, but there is time to win another" is not in any paper of the time. Neither is the chicken: the dish is first heard of later, and
// nobody can say where the cook should have got a tomato. What Kellermann and Bonaparte say to each other at the end is a story that was told afterward.
//
// Map legend:  .=fields  ==road  f=vines and mulberry trees  ~=Bormida, Fontanone  B=bridge  F=ford  t=village  o=farm  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';
import { dressed } from '@core/war/peoples';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const guard = (x: number, y: number, radius: number): AIOrder => ({ kind: 'defend', x, y, radius });

export const MARENGO: Scenario = dressed({
  id: 'marengo-1800',
  title: 'Marengo',
  date: 'June 14, 1800',
  blurb:
    'Bonaparte is First Consul now, and has crossed the Alps to be behind the Austrians in Italy. He is so sure that they will run away that he has sent his ' +
    'troops off in all directions to stop them. This morning the whole Austrian army comes out of Alessandria and walks into the middle.',
  sides: {
    allies: { name: 'Austrian', they: 'the Austrians', theirs: "the Austrians'", heads: 'Austrians', cause: 'Austrian army', brief: 'Austria', letter: 'A', people: 'austria', home: 'In Vienna' },
  },
  terrainNames: { woods: 'Vines and mulberry trees', river: 'River', house: 'Farm', objective: 'Objective' },
  width: 22,
  height: 15,
  map: [
    '.~....f~......f...f...',
    '.~..f..~..f...........',
    '.~.....~......ff......',
    '.~.....F.t=====.......',
    '.~..f..~..f...=...f...',
    '.~.....~..f...=..f....',
    '.~.....~..ff..=.......',
    '=B=====B*=========*===',
    '.~..o..~.=..f.....t...',
    '.~.....~.=....f.......',
    '.~..o..F.t....o...f...',
    '.~f...~~.=.ff.........',
    '.~....~..=......f.....',
    '.~...~~..=....f.......',
    '.~..~~...=............',
  ],
  labels: [
    { text: 'The Bormida', x: 1, y: 3, area: [[1, 0, 1, 14, '~B']] },
    { text: 'Fontanone', aka: ['the brook'], x: 7, y: 5, area: [[4, 1, 7, 14, '~FB']] },
    { text: 'Marengo', x: 8, y: 7, area: [[8, 7, 8, 7]] },
    { text: 'Castel Ceriolo', x: 9, y: 3, area: [[9, 3, 9, 3]] },
    { text: 'Spinetta', x: 9, y: 10, area: [[9, 10, 9, 10]] },
    { text: 'Pedrabona', x: 4, y: 8, area: [[4, 8, 4, 8]] },
    { text: 'Cascina Grossa', x: 14, y: 10, area: [[14, 10, 14, 10]] },
    { text: 'San Giuliano', x: 18, y: 8, area: [[18, 7, 18, 8]] },
  ],
  firstSide: 'allies',
  // The Guard was picked from the whole army. The 9th Light got the name of the Incomparable that day, and Kellermann's four hundred decided it.
  quality: { f_guardfoot: 1, f_guardhorse: 1, f_9th: 1, f_kellermann: 2 },
  chief: { france: 'napoleon', allies: 'melas' },
  // from the full attack at nine to nine in the evening, when it was over
  clock: { from: 9, each: 1 },
  climate: { city: 'Alessandria', month: 5, high: 81, low: 61, wetDays: 7, snowDays: 0, sun: 0.6 },
  turnLimit: 12,
  turnLimitWinner: 'france',
  nightfall: 'It is dark. The Austrians have not got to San Giuliano, and in the morning the rest of the French will be here.',
  noRoutWhileWaiting: ['france', 'allies'],
  routThreshold: { france: 0.2, allies: 0.2 },
  objectives: [
    { id: 'marengo', name: 'Marengo', x: 8, y: 7, owner: 'france', capturedBy: 'allies' },
    { id: 'san-giuliano', name: 'San Giuliano', x: 18, y: 7, owner: 'france', capturedBy: 'allies' },
  ],
  needsAll: ['allies'],

  units: [
    // ---- Victor, who had been told to expect nobody ----
    { id: 'f_44th', side: 'france', type: 'fusilier', name: '44th Regiment of the Line', leader: 'Gen. Gaspard Gardanne', x: 6, y: 7, order: guard(8, 7, 3) },
    { id: 'f_101st', side: 'france', type: 'fusilier', name: '101st Regiment of the Line', leader: 'Gen. Gaspard Gardanne', x: 6, y: 8, order: guard(8, 7, 3) },
    { id: 'f_43rd', side: 'france', type: 'fusilier', name: '43rd Regiment of the Line', leader: 'Gen. Jacques Chambarlhac', x: 8, y: 7, order: { kind: 'hold', radius: 0 } },
    { id: 'f_96th', side: 'france', type: 'fusilier', name: '96th Regiment of the Line', leader: 'Gen. Olivier Rivaud', x: 8, y: 6, order: guard(8, 6, 2) },
    { id: 'f_24th', side: 'france', type: 'voltigeur', name: '24th Light Infantry', leader: 'Gen. Jacques Chambarlhac', x: 8, y: 9, order: guard(8, 9, 2) },
    { id: 'f_guns1', side: 'france', type: 'horsegun', name: "Victor's Guns", leader: 'Gunners of the 5th', x: 9, y: 8, order: guard(8, 8, 1) },
    { id: 'f_kellermann', side: 'france', type: 'dragoon', name: "Kellermann's Heavy Cavalry", leader: 'Gen. François Kellermann', x: 11, y: 8, order: guard(10, 8, 3) },
    // ---- Lannes, a mile behind ----
    { id: 'f_6th', side: 'france', type: 'voltigeur', name: '6th Light Infantry', leader: 'Gen. François Watrin', x: 13, y: 6 },
    { id: 'f_40th', side: 'france', type: 'fusilier', name: '40th Regiment of the Line', leader: 'Gen. Jean Lannes', x: 13, y: 7 },
    { id: 'f_22nd', side: 'france', type: 'fusilier', name: '22nd Regiment of the Line', leader: 'Gen. François Watrin', x: 14, y: 7 },
    { id: 'f_28th', side: 'france', type: 'fusilier', name: '28th Regiment of the Line', leader: 'Gen. Joseph Mainoni', x: 15, y: 7 },
    { id: 'f_champeaux', side: 'france', type: 'hussar', name: "Champeaux's Light Horse", leader: 'Gen. Pierre Champeaux', x: 12, y: 5 },
    { id: 'f_duvignau', side: 'france', type: 'dragoon', name: "Duvignau's Dragoons", leader: 'Colonels of the 6th and 8th', x: 12, y: 4 },

    // ---- out of the bridgehead ----
    { id: 'a_frimont', side: 'allies', type: 'voltigeur', name: "Frimont's Advance Guard", leader: 'Col. Johann Frimont', x: 4, y: 7 },
    { id: 'a_julien', side: 'allies', type: 'fusilier', name: "St. Julien's Brigade", leader: 'Gen. Karl Hadik', x: 3, y: 7 },
    { id: 'a_bellegarde', side: 'allies', type: 'fusilier', name: "Bellegarde's Brigade", leader: 'Gen. Karl Hadik', x: 3, y: 6 },
    { id: 'a_pilati', side: 'allies', type: 'dragoon', name: "Pilati's Dragoons", leader: 'Gen. Giovanni Pilati', x: 2, y: 6 },
    { id: 'a_guns1', side: 'allies', type: 'horsegun', name: 'Cavalry Battery', leader: 'Gunners of the advance guard', x: 3, y: 8 },
    { id: 'a_oreilly', side: 'allies', type: 'voltigeur', name: "O'Reilly's Border Infantry", leader: "Gen. Andreas O'Reilly", x: 3, y: 10 },
    { id: 'a_nauendorf', side: 'allies', type: 'hussar', name: 'Nauendorf Hussars', leader: "Gen. Andreas O'Reilly", x: 2, y: 10 },
  ],
  reinforcements: [
    {
      turn: 2, side: 'allies', from: 'west',
      units: [
        { id: 'a_debriey', side: 'allies', type: 'fusilier', name: "De Briey's Brigade", leader: 'Gen. Konrad Kaim', x: 2, y: 7 },
        { id: 'a_knesevich', side: 'allies', type: 'fusilier', name: "Knesevich's Brigade", leader: 'Gen. Konrad Kaim', x: 2, y: 8 },
        { id: 'a_guns2', side: 'allies', type: 'fieldgun', name: 'Reserve Battery', leader: 'Gunners of the reserve', x: 2, y: 6 },
        { id: 'a_gottesheim', side: 'allies', type: 'voltigeur', name: "Gottesheim's Advance Guard", leader: 'Gen. Peter Ott', x: 3, y: 4 },
        { id: 'a_guns3', side: 'allies', type: 'horsegun', name: "Ott's Guns", leader: 'Gunners of the left wing', x: 3, y: 3 },
        { id: 'a_retz', side: 'allies', type: 'fusilier', name: "Retz's Brigade", leader: 'Gen. Joseph Schellenberg', x: 2, y: 4 },
        { id: 'a_sticker', side: 'allies', type: 'fusilier', name: "Sticker's Brigade", leader: 'Gen. Joseph Schellenberg', x: 2, y: 3 },
      ],
    },
    {
      turn: 3, side: 'allies', from: 'west',
      units: [
        { id: 'a_lattermann', side: 'allies', type: 'guardsman', name: "Lattermann's Grenadiers", leader: 'Gen. Ferdinand Morzin', x: 2, y: 7 },
        { id: 'a_weidenfeld', side: 'allies', type: 'guardsman', name: "Weidenfeld's Grenadiers", leader: 'Gen. Ferdinand Morzin', x: 2, y: 8 },
        { id: 'a_guns4', side: 'allies', type: 'fieldgun', name: "Grenadiers' Battery", leader: 'Gunners of the reserve', x: 3, y: 8 },
        { id: 'a_guns5', side: 'allies', type: 'horsegun', name: 'Second Cavalry Battery', leader: 'Gunners of the reserve', x: 3, y: 6 },
        { id: 'a_nobili', side: 'allies', type: 'dragoon', name: "Nobili's Dragoons", leader: 'Gen. Anton Elsnitz', x: 2, y: 6 },
        { id: 'a_vogelsang', side: 'allies', type: 'fusilier', name: "Vogelsang's Brigade", leader: 'Gen. Ludwig Vogelsang', x: 2, y: 4 },
      ],
    },
    {
      turn: 4, side: 'france', from: 'east', eventId: 'consul_comes',
      units: [
        { id: 'f_guardfoot', side: 'france', type: 'guardsman', name: 'Grenadiers of the Consular Guard', leader: 'Col. Jérôme Soulès', x: 21, y: 7 },
        { id: 'f_guardhorse', side: 'france', type: 'dragoon', name: 'Horse of the Consular Guard', leader: 'Col. Jean-Baptiste Bessières', x: 21, y: 6 },
        { id: 'f_19th', side: 'france', type: 'voltigeur', name: '19th Light Infantry', leader: 'Gen. Claude Carra Saint-Cyr', x: 20, y: 6 },
        { id: 'f_70th', side: 'france', type: 'fusilier', name: '70th Regiment of the Line', leader: 'Gen. Claude Carra Saint-Cyr', x: 20, y: 7 },
        { id: 'f_72nd', side: 'france', type: 'fusilier', name: '72nd Regiment of the Line', leader: 'Gen. Jean-Charles Monnier', x: 20, y: 8 },
      ],
    },
    {
      turn: 8, side: 'france', from: 'east', eventId: 'desaix_comes',
      units: [
        { id: 'f_9th', side: 'france', type: 'voltigeur', name: '9th Light Infantry', leader: 'Gen. Louis Desaix', x: 21, y: 7 },
        { id: 'f_30th', side: 'france', type: 'fusilier', name: '30th Regiment of the Line', leader: 'Gen. Jean Boudet', x: 21, y: 8 },
        { id: 'f_59th', side: 'france', type: 'fusilier', name: '59th Regiment of the Line', leader: 'Gen. Jean Boudet', x: 21, y: 9 },
        { id: 'f_guns2', side: 'france', type: 'horsegun', name: "Marmont's Eighteen Guns", leader: 'Gen. Auguste Marmont', x: 21, y: 6 },
      ],
    },
  ],

  characters: [
    { id: 'napoleon', name: 'First Consul Bonaparte', title: 'He is not supposed to command an army, and does', side: 'france', face: 'bonaparte', at: { x: 21, y: 7 }, units: ['f_guardfoot', 'f_guardhorse', 'f_guns1'], bonus: { kind: 'guns', name: 'Began as a gunner' } },
    { id: 'berthier', name: 'General Berthier', title: 'Commands the army, on paper', side: 'france', at: 'f_28th' },
    { id: 'victor', name: 'General Victor', title: 'At Marengo, since last night', side: 'france', units: ['f_44th', 'f_101st', 'f_43rd', 'f_96th', 'f_24th'], bonus: { kind: 'defend', name: 'Behind the brook' } },
    { id: 'lannes', name: 'General Lannes', title: 'Advance guard, behind him', side: 'france', units: ['f_6th', 'f_40th', 'f_22nd', 'f_28th'], bonus: { kind: 'attack', name: 'Always in front' } },
    { id: 'kellermann', name: 'General Kellermann', title: 'Heavy cavalry, some 570 horses', side: 'france', units: ['f_kellermann'], bonus: { kind: 'attack', name: 'At the right minute' } },
    { id: 'desaix', name: 'General Desaix', title: 'Sent off yesterday, in the other direction', side: 'france', at: { x: 21, y: 7 }, units: ['f_9th', 'f_30th', 'f_59th'], bonus: { kind: 'attack', name: 'To win another' } },
    { id: 'marmont', name: 'General Marmont', title: 'Has all the guns that are left', side: 'france', at: { x: 21, y: 6 }, units: ['f_guns2'], bonus: { kind: 'guns', name: 'Close enough to see them' } },

    { id: 'melas', name: 'General Melas', title: 'Commander of the Austrian army, aged 71', side: 'allies', at: 'a_pilati' },
    { id: 'zach', name: 'General Zach', title: 'Chief of staff. He used to teach mathematics', side: 'allies', at: 'a_julien' },
    { id: 'hadik', name: 'General Hadik', title: 'First over the bridges', side: 'allies', units: ['a_frimont', 'a_julien', 'a_bellegarde', 'a_pilati'], bonus: { kind: 'attack', name: 'Straight at the brook' } },
    { id: 'kaim', name: 'General Kaim', title: 'Second over the bridges', side: 'allies', at: { x: 2, y: 7 }, units: ['a_debriey', 'a_knesevich'] },
    { id: 'ott', name: 'General Ott', title: 'Left wing, by way of Castel Ceriolo', side: 'allies', at: { x: 3, y: 4 }, units: ['a_gottesheim', 'a_retz', 'a_sticker', 'a_vogelsang'], bonus: { kind: 'march', name: 'Around by the north' } },
    { id: 'narrator', name: '1800', title: '', side: 'neutral' },
  ],

  briefing: {
    france: [
      'You are First Consul Bonaparte, and rule France. You are behind the Austrian army in Italy, and it is a matter of catching it before it slips away. Yesterday you sent General Desaix off to the south to look for it. It has just been found. It is in front of General Victor.',
      'General Victor has two divisions at Marengo, behind a brook called the Fontanone. It has steep banks, and only a bridge and two fords. Every hour that he keeps the Austrians on the other side of it is worth a regiment.',
      'General Lannes is a mile behind him, and you will be there yourself with the Guard and Monnier\'s division on turn 4. There are 30,000 Austrians with about 100 guns. You have about 15 guns until this evening.',
      'General Desaix has been sent for. If somebody finds him, he will be on the road at San Giuliano on turn 8, with 5,000 men and the last of the guns.',
      'VICTORY: Keep either Marengo or San Giuliano until the end of turn 12, when it gets dark, or reduce the Austrian army below 20% of its strength after all of it has come.',
      'DEFEAT: If the Austrians hold both Marengo and San Giuliano at once, or if your army falls below 20% of its strength after all your reinforcements have come, then you will lose.',
    ],
    allies: [
      'You are General Melas. You are seventy-one, and took Genoa ten days ago. Then it turned out that General Bonaparte had come over the Alps and was standing on your road home. So you will go home through him.',
      'You have some 28,000 men on the field and about 100 guns, and there is only one place to cross the Bormida. General Hadik is over it. General Kaim and General Ott follow on turn 2, and the grenadiers and Elsnitz\'s dragoons on turn 3.',
      'Marengo is behind a brook with steep banks, the Fontanone. There is a bridge in front of the village, and a ford on either side, by Castel Ceriolo and by Spinetta. General Ott would like the one on the left.',
      'After that it is an open plain, and the French have hardly any guns. But be at San Giuliano before the evening. They have troops all over the country, and somebody will have told them by now.',
      'VICTORY: Take both Marengo and San Giuliano with infantry (each takes two or more turns), and hold them at once, or reduce the French army below 20% of its strength after all of it has come.',
      'DEFEAT: If the French still have one of the two at the end of turn 12, or if your army falls below 20% of its strength after all your reinforcements have come, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'The plain of Marengo, across the river from Alessandria, the fourteenth of June, 1800. It rained all night. At eight in the morning General Victor sent word to headquarters that he could see some Austrians.', places: ['Marengo'] },
        { speaker: 'napoleon', text: 'General Melas is making a noise at the front door so that he can leave by the back. Send nobody.', to: 'berthier' },
        { speaker: 'berthier', text: 'General Victor writes that it is thirty thousand of them, Citizen First Consul.', to: 'napoleon' },
        { speaker: 'napoleon', text: 'That is a great many for a noise. Where is General Desaix?', to: 'berthier' },
        { speaker: 'berthier', text: 'Where you sent him. Looking for them.', to: 'napoleon' },
      ],
    },
    {
      id: 'bridges',
      trigger: 'turnStart',
      when: (s) => s.active === 'allies' && s.turn === 2 && !!at(s, 'a_julien'),
      lines: [
        { speaker: 'zach', text: 'I have worked it out, General Melas. The army has two bridges and one gate. The last of us will be across at eleven minutes past eleven.', to: 'melas', places: ['The Bormida'] },
        { speaker: 'melas', text: 'And if somebody\'s horse falls down in the gate, General Zach?', to: 'zach' },
        { speaker: 'zach', text: 'Then the horse is wrong.', to: 'melas' },
      ],
    },
    {
      id: 'brook',
      trigger: 'turnStart',
      when: (s) => s.active === 'allies' && s.turn === 3 && !!at(s, 'a_julien') && s.objectives[0].owner === 'france',
      lines: [
        { speaker: 'hadik', text: 'Nobody told me that there was a brook!', to: 'zach', places: ['Fontanone'] },
        { speaker: 'zach', text: 'It is on the map, General Hadik. In blue.', to: 'hadik' },
      ],
    },
    {
      id: 'consul_comes',
      trigger: 'turnStart',
      when: () => false, // fired by the arrival of the Guard
      lines: [
        { speaker: 'lannes', text: 'You are late, and we have no guns, no cartridges and no cavalry!', to: 'napoleon' },
        { speaker: 'napoleon', text: 'I have brought the Guard, General Lannes. Nine hundred men.', to: 'lannes', units: ['f_guardfoot', 'f_guardhorse'] },
        { speaker: 'lannes', text: 'Have they got anything that shoots?', to: 'napoleon' },
        { speaker: 'berthier', text: 'They have very tall hats.', to: 'lannes' },
      ],
    },
    {
      id: 'melas_leaves',
      trigger: 'turnStart',
      when: (s) => s.active === 'allies' && s.turn >= 6 && s.objectives[0].owner === 'allies',
      lines: [
        { speaker: 'melas', text: 'That is that. I have beaten General Bonaparte. I have also lost two horses and bruised my arm, and I am going to town to write to Vienna. Finish it, General Zach.', to: 'zach' },
        { speaker: 'zach', text: 'It is finished, General Melas. I need only follow them up. I have put the bands in front.', to: 'melas', places: ['San Giuliano'] },
      ],
    },
    {
      id: 'desaix_comes',
      trigger: 'turnStart',
      when: () => false, // fired by his arrival
      lines: [
        { speaker: 'napoleon', text: 'General Desaix! What do you think of it?', to: 'desaix' },
        { speaker: 'desaix', text: 'This battle is lost. But it is only four o\'clock. There is time to win another.', to: 'napoleon', units: ['f_9th', 'f_30th', 'f_59th'] },
        { speaker: 'marmont', text: 'I have scraped eighteen guns together, Citizen First Consul. Thirteen of them are the same ones as this morning, but they have had a rest.', to: 'napoleon', units: ['f_guns2'] },
        { speaker: 'desaix', text: 'Then let us have them all at once, for a change.', to: 'marmont' },
      ],
    },
    {
      id: 'allies_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'allies') < 0.45 && s.turn > 5,
      lines: [
        { speaker: 'zach', text: 'It is not possible. I have more guns, more horses and more men. I have it here in writing.', to: 'ott' },
        { speaker: 'ott', text: 'I can hear cannon behind me, General Zach, and I seem to be the only one going forward. Which way is the army?', to: 'zach' },
      ],
    },
    {
      id: 'france_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'france') < 0.5 && !!at(s, 'f_kellermann'),
      lines: [
        { speaker: 'victor', text: 'My men are out of cartridges. They have been making water on their muskets to cool them.', to: 'berthier' },
        { speaker: 'berthier', text: 'I shall write that they were cooled.', to: 'victor' },
        { speaker: 'kellermann', text: 'I have not been asked to do anything yet. I only mention it.', to: 'berthier', units: ['f_kellermann'] },
      ],
    },
  ],

  outro: {
    france: [
      { speaker: 'napoleon', text: 'That was quite a good charge that you made, General Kellermann.', to: 'kellermann' },
      { speaker: 'kellermann', text: 'I am glad that you are pleased with it, Citizen First Consul. It has put a crown on your head.', to: 'napoleon' },
      { speaker: 'napoleon', text: 'Is there any supper?', to: 'berthier' },
      { speaker: 'berthier', text: 'We have lost the kitchen wagons. The cook has found a chicken, four tomatoes and some crayfish. He says that he will not be responsible.', to: 'napoleon' },
      { speaker: 'narrator', text: 'This is how the real battle went. Marengo fell in the afternoon, the Guard was ridden down, and General Melas went back to town. At about five General Desaix came back. His men, Marmont\'s guns and Kellermann\'s horse struck General Zach\'s column within a few minutes of each other, and it was all over in half an hour. General Desaix was killed at the head of his men.', places: ['Marengo'] },
      { speaker: 'narrator', text: 'The French lost 5,600 to 7,700 men, and the Austrians more than 9,000. The next day General Melas agreed to leave northern Italy. As for the chicken, nobody mentions it until many years later, and nobody can say where the cook found tomatoes. It is still on the menu.' },
    ],
    allies: [
      { speaker: 'zach', text: 'We are in San Giuliano, eleven minutes behind the table.', to: 'melas', places: ['San Giuliano'] },
      { speaker: 'melas', text: 'I have been writing to Vienna since three o\'clock that we had won. I am much obliged to you.', to: 'zach' },
      { speaker: 'ott', text: 'My men have caught a chicken, General Melas. It seems to have been on its way to the French.', to: 'melas' },
      { speaker: 'narrator', text: 'In the real battle Marengo fell in the afternoon, and General Melas went back to town. At about five General Desaix came back. His men, Marmont\'s guns and Kellermann\'s horse struck General Zach\'s column within a few minutes of each other, and it was all over in half an hour. General Desaix was killed, and General Zach was taken prisoner.', places: ['Marengo'] },
      { speaker: 'narrator', text: 'The French lost 5,600 to 7,700 men, and the Austrians more than 9,000. The next day General Melas agreed to leave northern Italy. If he had won, First Consul Bonaparte would very likely have been looking for other work by the autumn.' },
    ],
  },
});
