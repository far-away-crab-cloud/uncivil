// The battle of Friedland, June 14, 1807
//
// One tile is about 400 meters. North is up. The Alle comes up from the south, swings around the town of Friedland (now Pravdinsk) and goes off to the north,
// so that the town lies at the bottom of a sack with its mouth to the west. A mill stream runs through the middle of the sack to a pond beside the town. The
// Russians have come over the river into it. An infantry unit is a brigade or a small division of 1,800 to 5,000 men, a unit of guns some 25 to 30 of them.
//
// Order of battle: the English Wikipedia's "Battle of Friedland order of battle", which counts battalions and squadrons and not men. The strengths here are
// this game's estimates, fitted to the armies' totals. Course of the day: its "Battle of Friedland", the German and French Wikipedias, napoleon-empire.org.
//
// Where they disagree, or say nothing:
// - Numbers. The Russians had 46,000 to 60,000 men over the river. The French had 80,000 by evening, and 65,000 of them fought. The Guard, and two of the three
//   divisions of Victor's corps, stood by and are left out.
// - Losses. The French lost 8,000 to 12,000, the Russians 20,000 or more, with 80 guns.
// - Bridges. The town had one of wood, and the Russians had laid boats beside it. They are one crossing here. The ford to the north was found only in the
//   evening. Its place on this map is a guess.
// - Sunset, after which it was over: the fighting ended between nine and half past ten.
//
// Real, in this game's words: that Lannes held all of them with some 10,000 to 17,000 men for the whole morning, in rye as high as a man; that he told an aide to ride his
// horse to death to fetch the Emperor; that it was the anniversary of Marengo, and that Napoleon told everybody so; that he told Ney to look neither right
// nor left; that Sénarmont took some thirty guns forward, by himself, until they were firing case shot from about a hundred paces; that the town and the bridges
// burned with half of the Russian army still on the wrong side; and that General Bennigsen was ill. He had thought that he had one French corps before him.
//
// Map legend:  .=fields of rye  ==road  f=woods  ~=Alle, mill stream, pond  F=ford or footbridge  B=bridge  t=town, village  o=farm  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const guard = (x: number, y: number, radius: number): AIOrder => ({ kind: 'defend', x, y, radius });

export const FRIEDLAND: Scenario = {
  id: 'friedland-1807',
  title: 'Friedland',
  date: 'June 14, 1807',
  blurb:
    'General Bennigsen has seen a single French corps on the other side of a river, and has crossed over to eat it before anybody notices. Marshal Lannes has noticed. ' +
    'He has to hold an army off until the Emperor comes, who will want to know why the Russians have put their backs to a river.',
  sides: {
    allies: { name: 'Russian', they: 'the Russians', theirs: "the Russians'", heads: 'Russians', cause: 'Russian army', brief: 'Russia', letter: 'R', home: 'In St. Petersburg' },
  },
  terrainNames: { house: 'Farm', ford: 'Ford or footbridge', objective: 'Objective' },
  width: 22,
  height: 15,
  map: [
    '..f......fff...~......',
    '.........ff....~...f..',
    '....f..........~~.....',
    '=======*======..F.....',
    '.............=..~~.f..',
    '..ff.........=...~~...',
    '..f..........=....~~~.',
    '.........~F~FB~~~F~.~.',
    '========*========*t=B=',
    '.......to........t..~.',
    '..f................~~.',
    '.........fff......~~..',
    '...f....fffff.t..~~...',
    '.......ffffff...~~....',
    '....f...ffff....~.....',
  ],
  labels: [
    { text: 'Friedland', x: 17, y: 8, area: [[17, 8, 18, 9, '*t']] },
    { text: 'The Alle', x: 17, y: 5, area: [[15, 0, 20, 14, '~FB']] },
    { text: 'Mill stream', x: 11, y: 7, area: [[9, 7, 18, 7]] },
    { text: 'Posthenen', x: 8, y: 8, area: [[7, 8, 8, 9]] },
    { text: 'Heinrichsdorf', x: 7, y: 3, area: [[7, 3, 7, 3]] },
    { text: 'Sortlack Wood', aka: ['the wood'], x: 10, y: 13, area: [[7, 11, 12, 14, 'f']] },
    { text: 'Sortlack', x: 14, y: 12, area: [[14, 12, 14, 12]] },
  ],
  firstSide: 'allies',
  // Oudinot's division was made of the grenadier companies of other regiments, and Sénarmont's gunners did what no guns had done before
  quality: { f_senarmont: 1 },
  chief: { france: 'napoleon', allies: 'bennigsen' },
  clock: { from: 6, each: 1.5 },
  climate: { city: 'Königsberg', month: 5, high: 68, low: 50, wetDays: 9, snowDays: 0, sun: 0.6 },
  turnLimit: 11,
  turnLimitWinner: 'allies',
  nightfall: 'It is half past ten, and dark at last. General Bennigsen still has the town and its bridges, and goes home over them.',
  noRoutWhileWaiting: ['france', 'allies'],
  // it ran while the town was still full of Russians
  breaksAnyway: ['allies'],
  routThreshold: { france: 0.2, allies: 0.2 },
  objectives: [
    { id: 'friedland', name: 'Friedland', x: 17, y: 8, owner: 'allies', capturedBy: 'france' },
    { id: 'posthenen', name: 'Posthenen', x: 8, y: 8, owner: 'france', capturedBy: 'allies' },
    { id: 'heinrichsdorf', name: 'Heinrichsdorf', x: 7, y: 3, owner: 'france', capturedBy: 'allies' },
  ],
  needsAll: ['allies'],

  units: [
    // ---- Lannes, by himself ----
    { id: 'f_ruffin', side: 'france', type: 'guardsman', name: "Ruffin's Grenadiers", leader: 'Gen. Nicolas Oudinot', x: 8, y: 8, order: { kind: 'hold', radius: 1, untilTurn: 5 } },
    { id: 'f_conroux', side: 'france', type: 'guardsman', name: "Conroux's Grenadiers", leader: 'Gen. Nicolas Oudinot', x: 8, y: 10, order: guard(8, 10, 2) },
    { id: 'f_albert', side: 'france', type: 'guardsman', name: "Albert's Grenadiers", leader: 'Gen. Joseph Albert', x: 7, y: 4, order: guard(7, 3, 1) },
    { id: 'f_skirmish', side: 'france', type: 'voltigeur', name: 'Skirmishers in the Rye', leader: 'Voltigeur companies of all regiments', x: 9, y: 11, order: guard(9, 11, 2) },
    { id: 'f_milet', side: 'france', type: 'dragoon', name: "Milet's Dragoons", leader: 'Gen. Emmanuel Grouchy', x: 6, y: 3, order: guard(7, 3, 3) },
    { id: 'f_carrie', side: 'france', type: 'dragoon', name: "Carrié's Dragoons", leader: 'Gen. Emmanuel Grouchy', x: 6, y: 5, order: guard(7, 4, 3) },
    { id: 'f_besser', side: 'france', type: 'cuirassier', name: 'Saxon Cuirassiers and 9th Hussars', leader: 'Gen. Frédéric de Besser', x: 6, y: 9, order: guard(8, 8, 3) },
    { id: 'f_guns1', side: 'france', type: 'fieldgun', name: "Lannes's Guns", leader: 'Gunners of the Reserve Corps', x: 7, y: 8, order: guard(7, 8, 1) },

    // ---- over the river in the night ----
    { id: 'a_baggovut', side: 'allies', type: 'voltigeur', name: "Baggovut's Jägers", leader: 'Gen. Karl Baggovut', x: 14, y: 11 },
    { id: 'a_raevsky', side: 'allies', type: 'voltigeur', name: "Raevsky's Jägers", leader: 'Gen. Nikolai Raevsky', x: 13, y: 10 },
    { id: 'a_raevsky2', side: 'allies', type: 'voltigeur', name: "Raevsky's Second Line", leader: 'Gen. Nikolai Raevsky', x: 15, y: 10 },
    { id: 'a_markov', side: 'allies', type: 'fusilier', name: "Markov's Brigade", leader: 'Gen. Yevgeny Markov', x: 14, y: 9 },
    { id: 'a_markov2', side: 'allies', type: 'fusilier', name: "Markov's Second Line", leader: 'Gen. Yevgeny Markov', x: 14, y: 8 },
    { id: 'a_guns1', side: 'allies', type: 'fieldgun', name: "Bagration's Guns", leader: 'Gunners of the left wing', x: 15, y: 9 },
    { id: 'a_grodno', side: 'allies', type: 'hussar', name: 'Grodno and Pavlograd Hussars', leader: 'Gen. Pyotr Bagration', x: 15, y: 11 },
    { id: 'a_engelhardt', side: 'allies', type: 'fusilier', name: "Engelhardt's Division", leader: 'Gen. Dmitry Dokhturov', x: 13, y: 6 },
    { id: 'a_essen', side: 'allies', type: 'fusilier', name: "Essen's First Line", leader: 'Gen. Dmitry Dokhturov', x: 13, y: 5 },
    { id: 'a_essen2', side: 'allies', type: 'fusilier', name: "Zapolsky's Brigade", leader: 'Gen. Dmitry Dokhturov', x: 14, y: 6 },
    { id: 'a_guns3', side: 'allies', type: 'fieldgun', name: "Gorchakov's Guns", leader: 'Gunners of the right wing', x: 14, y: 5 },
    { id: 'a_uvarov', side: 'allies', type: 'hussar', name: "Uvarov's Hussars", leader: 'Gen. Fyodor Uvarov', x: 13, y: 3 },
    { id: 'a_cossacks', side: 'allies', type: 'cossack', name: 'Cossacks', leader: "Platov's colonels", x: 13, y: 1 },
  ],
  reinforcements: [
    {
      turn: 2, side: 'france', from: 'west',
      units: [
        { id: 'f_nansouty', side: 'france', type: 'cuirassier', name: "Nansouty's Cuirassiers", leader: 'Gen. Étienne Nansouty', x: 0, y: 4 },
        { id: 'f_dupas', side: 'france', type: 'fusilier', name: "Dupas's Division", leader: 'Gen. Pierre-Louis Dupas', x: 0, y: 3 },
        { id: 'f_guns2', side: 'france', type: 'fieldgun', name: "Mortier's Guns", leader: 'Gunners of the Eighth Corps', x: 0, y: 5 },
      ],
    },
    {
      turn: 2, side: 'allies', from: 'east',
      units: [
        { id: 'a_lvov', side: 'allies', type: 'fusilier', name: "Rakhmanov's Brigade", leader: 'Gen. Pyotr Bagration', x: 19, y: 8 },
        { id: 'a_lvov2', side: 'allies', type: 'fusilier', name: "Bykov's Brigade", leader: 'Gen. Pyotr Bagration', x: 18, y: 9 },
        { id: 'a_ostermann', side: 'allies', type: 'fusilier', name: "Mazovsky's Brigade", leader: 'Gen. Alexander Ostermann-Tolstoy', x: 18, y: 8 },
        { id: 'a_sukin', side: 'allies', type: 'fusilier', name: "Sukin's Brigade", leader: 'Gen. Alexander Ostermann-Tolstoy', x: 17, y: 9 },
        { id: 'a_titov', side: 'allies', type: 'fusilier', name: "Titov's First Line", leader: 'Gen. Andrei Gorchakov', x: 17, y: 6 },
        { id: 'a_titov2', side: 'allies', type: 'fusilier', name: "Titov's Second Line", leader: 'Gen. Andrei Gorchakov', x: 16, y: 6 },
        { id: 'a_horse', side: 'allies', type: 'cuirassier', name: 'Cuirassiers and Horse Guards', leader: 'Gen. Dmitry Golitsyn', x: 18, y: 10 },
      ],
    },
    {
      turn: 3, side: 'france', from: 'west', eventId: 'mortier_comes',
      units: [
        { id: 'f_vedel', side: 'france', type: 'voltigeur', name: "Vedel's Light Infantry", leader: 'Gen. Dominique Vedel', x: 0, y: 8 },
        { id: 'f_harispe', side: 'france', type: 'fusilier', name: "Harispe's Brigade", leader: 'Gen. Jean Harispe', x: 0, y: 9 },
        { id: 'f_poles', side: 'france', type: 'fusilier', name: "Dombrowski's Poles", leader: 'Gen. Jan Henryk Dombrowski', x: 0, y: 7 },
      ],
    },
    {
      turn: 3, side: 'allies', from: 'east',
      units: [
        { id: 'a_guns2', side: 'allies', type: 'horsegun', name: 'Guns of the Reserve', leader: 'Gunners of the 14th Division', x: 19, y: 8 },
        { id: 'a_kologrivov', side: 'allies', type: 'hussar', name: 'Hussars and Lancers of the Guard', leader: 'Gen. Andrei Kologrivov', x: 17, y: 6 },
      ],
    },
    {
      turn: 5, side: 'allies', from: 'east',
      units: [
        { id: 'a_guard', side: 'allies', type: 'guardsman', name: "Depreradovich's Guard Brigade", leader: 'Gen. Pyotr Malutin', x: 18, y: 8 },
        { id: 'a_guard2', side: 'allies', type: 'guardsman', name: "Bashutsky's Guard Brigade", leader: 'Gen. Ivan Bashutsky', x: 18, y: 9 },
      ],
    },
    {
      turn: 5, side: 'france', from: 'west', eventId: 'emperor_comes',
      units: [
        { id: 'f_marchand', side: 'france', type: 'fusilier', name: "Marchand's First Brigade", leader: 'Gen. Jean Marchand', x: 1, y: 11 },
        { id: 'f_marcognet', side: 'france', type: 'fusilier', name: "Marchand's Second Brigade", leader: 'Gen. Pierre Marcognet', x: 1, y: 12 },
        { id: 'f_bisson1', side: 'france', type: 'voltigeur', name: "Bisson's Light Infantry", leader: 'Gen. Baptiste Bisson', x: 1, y: 10 },
        { id: 'f_bisson2', side: 'france', type: 'fusilier', name: "Bisson's Division", leader: 'Gen. Baptiste Bisson', x: 0, y: 11 },
        { id: 'f_latour', side: 'france', type: 'dragoon', name: "Latour-Maubourg's Dragoons", leader: 'Gen. Victor de Latour-Maubourg', x: 0, y: 10 },
        { id: 'f_colbert', side: 'france', type: 'hussar', name: "Colbert's Light Horse", leader: 'Gen. Auguste Colbert', x: 0, y: 13 },
      ],
    },
    {
      turn: 6, side: 'france', from: 'west', eventId: 'victor_comes',
      units: [
        { id: 'f_dupont1', side: 'france', type: 'fusilier', name: "Dupont's First Brigade", leader: 'Gen. Pierre Dupont', x: 1, y: 8 },
        { id: 'f_dupont2', side: 'france', type: 'fusilier', name: "Dupont's Second Brigade", leader: 'Gen. Pierre Dupont', x: 0, y: 9 },
        { id: 'f_senarmont', side: 'france', type: 'horsegun', name: "Sénarmont's Battery", leader: 'Gen. Alexandre de Sénarmont', x: 0, y: 8 },
        { id: 'f_lahoussaye', side: 'france', type: 'dragoon', name: "La Houssaye's Dragoons", leader: 'Gen. Armand de La Houssaye', x: 0, y: 7 },
      ],
    },
  ],

  characters: [
    { id: 'napoleon', name: 'Emperor Napoleon', title: 'Emperor of the French. On his way', side: 'france', at: { x: 1, y: 10 }, king: true, units: ['f_senarmont', 'f_dupont1', 'f_dupont2'], bonus: { kind: 'guns', name: 'The anniversary of Marengo' } },
    { id: 'lannes', name: 'Marshal Lannes', title: 'Reserve Corps. All there is of it so far', side: 'france', units: ['f_ruffin', 'f_conroux', 'f_albert', 'f_skirmish', 'f_vedel', 'f_harispe'], bonus: { kind: 'defend', name: 'In the high rye' } },
    { id: 'grouchy', name: 'General Grouchy', title: 'Dragoons, at Heinrichsdorf', side: 'france', units: ['f_milet', 'f_carrie', 'f_besser', 'f_nansouty'], bonus: { kind: 'march', name: 'First to Heinrichsdorf' } },
    { id: 'mortier', name: 'Marshal Mortier', title: 'Eighth Corps', side: 'france', at: { x: 0, y: 3 }, units: ['f_dupas', 'f_poles'] },
    { id: 'ney', name: 'Marshal Ney', title: 'Sixth Corps', side: 'france', at: { x: 1, y: 11 }, units: ['f_marchand', 'f_marcognet', 'f_bisson1', 'f_bisson2'], bonus: { kind: 'attack', name: 'Neither right nor left' } },
    { id: 'victor', name: 'General Victor', title: 'First Corps. A marshal in a month, if it goes well', side: 'france', at: { x: 1, y: 8 } },

    { id: 'bennigsen', name: 'General Bennigsen', title: 'Commander of the Russian army. Unwell', side: 'allies', at: { x: 17, y: 8 } },
    { id: 'bagration', name: 'Prince Bagration', title: 'Left wing, south of the stream', side: 'allies', units: ['a_baggovut', 'a_raevsky', 'a_raevsky2', 'a_markov', 'a_markov2', 'a_lvov', 'a_lvov2', 'a_ostermann', 'a_sukin'], bonus: { kind: 'defend', name: 'The rear guard of an army' } },
    { id: 'gorchakov', name: 'Prince Gorchakov', title: 'Right wing, north of the stream', side: 'allies', units: ['a_titov', 'a_titov2', 'a_uvarov', 'a_cossacks', 'a_kologrivov'] },
    { id: 'dokhturov', name: 'General Dokhturov', title: 'Two divisions of the right wing', side: 'allies', units: ['a_engelhardt', 'a_essen', 'a_essen2'], bonus: { kind: 'defend', name: 'Last to leave' } },
    { id: 'narrator', name: '1807', title: '', side: 'neutral' },
  ],

  briefing: {
    france: [
      'You are Emperor Napoleon, and you are not there yet. Marshal Lannes is. He was sent to look at a town called Friedland, and found a Russian army coming out of it.',
      'He has Oudinot\'s grenadiers, General Grouchy\'s dragoons and some rye that is taller than a man. Marshal Mortier\'s corps and General Nansouty come on turns 2 and 3. Until you arrive he has only to be there still. He must not lose Posthenen and Heinrichsdorf both.',
      'You come on turn 5 with Marshal Ney, and General Victor on turn 6 with General Dupont\'s division and General Sénarmont, who has asked for all the guns of the corps and has not said what for.',
      'Look at the map then. The Russians are in a sack, with the river around it, a stream through the middle and one way out at the bottom. The mouth is on your side. Go in on the right, between the wood and the stream.',
      'VICTORY: Take Friedland with infantry (it takes two or more turns), or reduce the Russian army below 20% of its strength after all of it has come.',
      'DEFEAT: If the Russians hold both Posthenen and Heinrichsdorf at once, if they still have Friedland at the end of turn 11, or if your army falls below 20% of its strength after all your reinforcements have come, then you will lose.',
    ],
    allies: [
      'You are General Bennigsen. You have a bad stomach and a good chance. There is one French corps in front of Friedland, by itself, and you have been crossing the river since last night. You could finish it before lunch and be back over the bridges by dark.',
      'Prince Bagration has the left, south of the mill stream, and Prince Gorchakov the right, north of it. More divisions come over on turns 2 and 3, and the Guard on turn 5, 50,000 men in all. The stream can be crossed at a few places only, so neither wing can help the other in a hurry.',
      'The French have two villages, Posthenen in the middle and Heinrichsdorf on the road to the north. There are not many of them, but they are in the rye and will not tell you how many.',
      'If they are still there at noon, you should ask yourself who else is coming. Then the town and its bridges are all that matters. There is no other way home.',
      'VICTORY: Take both Posthenen and Heinrichsdorf with infantry (each takes two or more turns) and hold them at once, or still hold Friedland at the end of turn 11, or reduce the French army below 20% of its strength after all of it has come.',
      'DEFEAT: If the French take Friedland, or if your army falls below 20% of its strength after all your reinforcements have come, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Friedland in East Prussia, the fourteenth of June, 1807, six in the morning. There has been shooting in the rye since three. The Russians have been coming over the Alle all night.', places: ['Friedland'] },
        { speaker: 'lannes', text: 'Ride to the Emperor. Ride the horse to death if you have to. Tell him that it is not a rear guard. It is all of them.', to: 'grouchy' },
        { speaker: 'grouchy', text: 'And what do we do until then, Marshal Lannes?', to: 'lannes' },
        { speaker: 'lannes', text: 'Walk up and down in the rye. Let them see a hat here and a hat there. I want every hat to look like a regiment.', to: 'grouchy', units: ['f_skirmish'] },
      ],
    },
    {
      id: 'one_corps',
      trigger: 'turnStart',
      when: (s) => s.active === 'allies' && s.turn === 2 && !!at(s, 'a_baggovut'),
      lines: [
        { speaker: 'bagration', text: 'There are more of them than there were, General Bennigsen.', to: 'bennigsen', places: ['Posthenen'] },
        { speaker: 'bennigsen', text: 'It is one corps, Prince Bagration. I counted it myself, before I had to lie down.', to: 'bagration' },
        { speaker: 'bagration', text: 'And the river behind us?', to: 'bennigsen' },
        { speaker: 'bennigsen', text: 'It is a very small river.', to: 'bagration', places: ['The Alle'] },
      ],
    },
    {
      id: 'mortier_comes',
      trigger: 'turnStart',
      when: () => false, // fired by the arrival
      lines: [
        { speaker: 'mortier', text: 'I have brought you two divisions, Marshal Lannes. One of them is Polish, and has some things to say to the Russians.', to: 'lannes', units: ['f_poles'] },
        { speaker: 'lannes', text: 'Good. I have run out of hats.', to: 'mortier' },
      ],
    },
    {
      id: 'emperor_comes',
      trigger: 'turnStart',
      when: () => false, // fired by the arrival
      lines: [
        { speaker: 'napoleon', text: 'What day is it?', to: 'ney' },
        { speaker: 'ney', text: 'The fourteenth of June, Sire.', to: 'napoleon' },
        { speaker: 'napoleon', text: 'The anniversary of Marengo! A lucky day. I beat them all that day, from the first shot.', to: 'ney' },
        { speaker: 'victor', text: 'I was there from the first shot, Sire. I remember it a little differently.', to: 'napoleon' },
        { speaker: 'napoleon', text: 'You will find it in the third edition, General Victor. Marshal Ney! That is the town, and there are the bridges. Look neither right nor left until you are standing on them.', to: 'ney', places: ['Friedland'] },
        { speaker: 'ney', text: 'I never do, Sire.', to: 'napoleon', units: ['f_marchand', 'f_marcognet', 'f_bisson1', 'f_bisson2'] },
      ],
    },
    {
      id: 'victor_comes',
      trigger: 'turnStart',
      when: () => false, // fired by the arrival
      lines: [
        { speaker: 'victor', text: 'General Sénarmont would like to have all my guns, Sire. He says that he wants to go up closer.', to: 'napoleon', units: ['f_senarmont'] },
        { speaker: 'napoleon', text: 'How close?', to: 'victor' },
        { speaker: 'victor', text: 'He says that he will know when he can hear them swearing.', to: 'napoleon' },
      ],
    },
    {
      id: 'bridges_burn',
      trigger: 'turnStart',
      when: (s) => s.turn >= 7 && s.units.some((u) => u.side === 'france' && Math.abs(u.x - 17) + Math.abs(u.y - 8) <= 3),
      lines: [
        { speaker: 'bennigsen', text: 'The French are nearly in the town. Set fire to the bridges!', to: 'gorchakov', places: ['Friedland'] },
        { speaker: 'gorchakov', text: 'With respect, General Bennigsen, my men are on this side of them.', to: 'bennigsen' },
        { speaker: 'bennigsen', text: 'So they are. Then set fire to them slowly.', to: 'gorchakov' },
      ],
    },
    {
      id: 'allies_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'allies') < 0.42 && s.turn > 5,
      lines: [
        { speaker: 'dokhturov', text: 'I am told that there is a ford to the north. Somebody will have to try it first.', to: 'gorchakov', places: ['The Alle'] },
        { speaker: 'gorchakov', text: 'And if there is not?', to: 'dokhturov' },
        { speaker: 'dokhturov', text: 'Then somebody will come back wet, and we shall fight here.', to: 'gorchakov' },
      ],
    },
    {
      id: 'france_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'france') < 0.45 && s.turn > 5,
      lines: [
        { speaker: 'ney', text: 'I have been looking neither right nor left, Sire, and somebody has been hitting me on the left.', to: 'napoleon' },
        { speaker: 'napoleon', text: 'Then he is standing with his side to General Victor. Hold on to him.', to: 'ney' },
      ],
    },
  ],

  outro: {
    france: [
      { speaker: 'ney', text: 'The town is yours, Sire. It is a little on fire.', to: 'napoleon', places: ['Friedland'] },
      { speaker: 'lannes', text: 'I held them for nine hours with ten thousand men and a field of rye.', to: 'napoleon' },
      { speaker: 'napoleon', text: 'Yes, Marshal Lannes. I shall write to the Empress that Marshal Ney was magnificent.', to: 'lannes' },
      { speaker: 'narrator', text: 'This is how the real battle went. Marshal Lannes held on until noon. At about half past five Marshal Ney attacked on the right. General Sénarmont ran his guns forward, stop by stop, until they were firing case shot from a hundred paces, and nobody could stand in front of them. The town and the bridges were burning by eight. The Russian right wing got away in the dark by a ford.', places: ['The Alle'] },
      { speaker: 'narrator', text: 'The French lost 8,000 to 12,000 men, and the Russians 20,000 or more. Eleven days later Emperor Napoleon and Tsar Alexander met on a raft in the middle of the Niemen, kissed each other, and divided up Europe. The King of Prussia was left standing on the bank in the rain.' },
    ],
    allies: [
      { speaker: 'bagration', text: 'It was not one corps, General Bennigsen.', to: 'bennigsen' },
      { speaker: 'bennigsen', text: 'It was one after another, Prince Bagration. I never said how many times.', to: 'bagration' },
      { speaker: 'gorchakov', text: 'Which of the bridges may we burn now?', to: 'bennigsen', places: ['Friedland'] },
      { speaker: 'narrator', text: 'In the real battle Marshal Lannes held on until noon, and the Emperor came. At about half past five Marshal Ney attacked on the right. General Sénarmont ran his guns forward until they were firing case shot from a hundred paces. The town and the bridges were burning by eight, with half of the Russian army on the wrong side. It got away in the dark by a ford.', places: ['The Alle'] },
      { speaker: 'narrator', text: 'The French lost 8,000 to 12,000 men, and the Russians 20,000 or more. Eleven days later Emperor Napoleon and Tsar Alexander met on a raft in the middle of the Niemen and made peace. General Bennigsen was sent home for his health. He was back in five years.' },
    ],
  },
};
