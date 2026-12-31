// The battle of Jaffa, August 5, 1192
//
// One tile is about 60 meters. North is up: the sea is on the left, the town of Jaffa with its broken walls at the bottom left, and Richard's camp
// outside it, in the middle. Saladin's horsemen come from the right. A unit is 15 to 1,000 men.
//
// Sources: Baha ad-Din, who was with Saladin (The Life of Saladin, chapters 163 to 166, Palestine Pilgrims' Text Society, 1897); the Itinerary of the
// Pilgrims and Acts of King Richard, book 6, chapters 12 to 23; and the English Wikipedia's article on the battle.
//
// Where they disagree, or say nothing:
// - Numbers. The Itinerary counts 55 knights, some 2,000 men on foot from Genoa, Pisa and elsewhere, and 15 horses at the very most, mules included.
//   Baha ad-Din heard of 9 to 17 horsemen, and 300 to 1,000 on foot. For Saladin 7,000 horsemen is the usual estimate.
// - Losses. The Itinerary has 700 men and 1,500 horses dead on Saladin's side, and one or two on Richard's. Nobody believes the last part.
// - The names and places of most units are this game's guess.
//
// Real, in this game's words: how Richard came by sea four days before, was told by a priest who swam out that somebody was still alive in the castle, and
// waded ashore in his ship's shoes; that Saladin marched at night to catch him in his tent; that Mamluks and Kurds quarreled over who should
// go on foot, until it was light, and that a Genoese saw helmets shining and gave the alarm; the line of kneeling men with their spears set against the
// ground, and two crossbowmen behind each pair, one loading for the other; the tent pegs in front of them; that Turks got into the town, that the
// sailors fled to the ships, and that Richard fetched them back; that al-Adil sent him two horses; what al-Mashtub's brother al-Janah said to Saladin; and
// that Richard rode along the whole line and nobody came out to fight him. The rest of the dialog is made up, and so is the Genoese's name: he has none.
//
// Map legend:  .=plain  ==road  f=trees  h=hillock  r=orchard  x=tent pegs  M=the town wall  b=breach  t=houses  w=the sea  *=objective

import type { AIOrder, GameState, Scenario, Side } from '@core/engine/types';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const wait = (untilTurn: number, radius = 1): AIOrder => ({ kind: 'hold', radius, untilTurn });
const guard = (x: number, y: number, radius = 1): AIOrder => ({ kind: 'defend', x, y, radius });

export const JAFFA: Scenario = {
  id: 'jaffa-1192',
  title: 'Jaffa',
  date: 'August 5, 1192',
  blurb:
    'King Richard is asleep in his tent outside Jaffa, with about fifty knights and fewer than fifteen horses. Saladin knows it. ' +
    'He has ridden all night with 7,000 men to wake him up.',
  sides: { ayyubid: { home: 'In Damascus' } },
  terrainNames: { woods: 'Trees', hill: 'Hillock', water: 'The sea', wall: 'Wall of Jaffa', town: 'Houses of Jaffa', wire: 'Tent pegs', objective: 'Objective' },
  width: 22,
  height: 15,
  map: [
    'www........h..........',
    'www..............rr...',
    'www.f..............h..',
    'www.........x.........',
    'www.........x......h..',
    'www......*=====.......',
    'www......=..x.====....',
    'www......=..x....====.',
    'wwwMMMbM.=..x.........',
    'wwwMttoM.=.......r....',
    'wwwM.t.b.=......rr....',
    'wwwM.==*======........',
    'wwwMt..M....x=========',
    'wwwMMMMM..............',
    'www........f....h.....',
  ],
  labels: [
    { text: "Richard's Camp", aka: ["Richard's tent", 'the camp'], x: 9, y: 5 },
    { text: 'The Gate of Jaffa', aka: ['the gate'], x: 7, y: 11 },
    { text: 'Jaffa', x: 5, y: 10, area: [[4, 9, 6, 12, 'to=.']] },
  ],
  scenery: [{ kind: 'tents', x: 8, y: 4 }, { kind: 'tents', x: 8, y: 6 }],
  firstSide: 'ayyubid',
  // those who were with Richard had been with him since Acre. Saladin's men had been kept from plundering the town four days before, had ridden all night, and said so
  quality: { c_king: 1, c_henry: 1, c_leicester: 1, c_line1: 1, c_line2: 1, c_line3: 1, c_bows1: 1, s_janah: -1, s_mamluks2: -1, s_mamluks3: -1, s_kurds1: -1, s_kurds2: -1 },
  chief: { crusader: 'richard', ayyubid: 'saladin' },
  // from first light until the middle of the afternoon
  clock: { from: 5, each: 0.9 },
  climate: { city: 'Jaffa', month: 7, high: 87, low: 73, wetDays: 0, snowDays: 0, sun: 0.95 },
  turnLimit: 11,
  turnLimitWinner: 'crusader',
  nightfall: 'It is afternoon. King Richard rides out alone and goes along the whole of Saladin\'s line, from one end to the other, with his lance in the air. Nobody comes out.',
  routThreshold: { crusader: 0.2, ayyubid: 0.2 },
  objectives: [
    { id: 'camp', name: "Richard's Camp", x: 9, y: 5, owner: 'crusader', capturedBy: 'ayyubid' },
    { id: 'gate', name: 'The Gate of Jaffa', x: 7, y: 11, owner: 'crusader', capturedBy: 'ayyubid' },
  ],

  units: [
    // ---- the line, on one knee behind the tent pegs ----
    { id: 'c_line1', side: 'crusader', type: 'spearman', name: 'Sergeants of the Left', leader: 'Ralph of Mauléon', x: 11, y: 3, order: guard(11, 3, 0) },
    { id: 'c_henry', side: 'crusader', type: 'footknight', name: "Count Henry's Knights", leader: 'Count Henry of Champagne', x: 12, y: 5, order: guard(12, 5, 1) },
    { id: 'c_line2', side: 'crusader', type: 'spearman', name: 'Sergeants of the Center', leader: 'A sergeant of Anjou', x: 11, y: 6, order: guard(11, 6, 1) },
    { id: 'c_leicester', side: 'crusader', type: 'footknight', name: "Leicester's Knights", leader: 'The Earl of Leicester', x: 11, y: 9, order: guard(11, 9, 1) },
    { id: 'c_line3', side: 'crusader', type: 'spearman', name: 'Sergeants of the Right', leader: 'A sergeant of Poitou', x: 11, y: 11, order: guard(11, 11, 1) },
    { id: 'c_bows1', side: 'crusader', type: 'crossbow', people: 'king', name: 'Genoese, First', leader: 'A captain from Genoa', x: 11, y: 4, order: guard(11, 4, 1) },
    { id: 'c_bows2', side: 'crusader', type: 'crossbow', people: 'king', name: 'Genoese, Second', leader: 'A captain from Genoa', x: 11, y: 7, order: guard(11, 7, 1) },
    { id: 'c_bows3', side: 'crusader', type: 'crossbow', people: 'king', name: 'Pisans', leader: 'A captain from Pisa', x: 11, y: 8, order: guard(11, 8, 1) },
    // ---- behind it ----
    { id: 'c_king', side: 'crusader', type: 'knight', people: 'king', name: 'Everybody with a Horse', leader: 'King Richard', x: 9, y: 6, order: guard(9, 6, 4) },
    { id: 'c_banner', side: 'crusader', type: 'standard', name: "The King's Banner", leader: 'Henry le Tyois', x: 9, y: 5, order: guard(9, 5, 1) },
    { id: 'c_town', side: 'crusader', type: 'spearman', name: 'Men of Jaffa', leader: 'Whoever was still in the castle', x: 7, y: 11, order: guard(7, 11, 0) },

    // ---- against the camp, in waves: they came on one after another, and never all together ----
    { id: 's_janah', side: 'ayyubid', type: 'mamluk', name: "Al-Janah's Horsemen", leader: 'Al-Janah', x: 18, y: 5 },
    { id: 's_mamluks1', side: 'ayyubid', type: 'mamluk', name: 'Royal Mamluks, First', leader: 'An emir of the guard', x: 18, y: 4 },
    { id: 's_mamluks2', side: 'ayyubid', type: 'mamluk', name: 'Royal Mamluks, Second', leader: 'An emir of the guard', x: 18, y: 7, order: wait(2, 1) },
    { id: 's_mamluks3', side: 'ayyubid', type: 'mamluk', name: 'Horsemen of Egypt', leader: 'An emir of Egypt', x: 18, y: 8, order: wait(4, 1) },
    { id: 's_zahir', side: 'ayyubid', type: 'mamluk', name: "Al-Zahir's Horsemen", leader: 'Al-Zahir', x: 18, y: 3, order: wait(4, 1) },
    { id: 's_turk1', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, First', leader: 'A chief of the Turkomans', x: 17, y: 3, order: wait(2, 1) },
    { id: 's_turk2', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, Second', leader: 'A chief of the Turkomans', x: 17, y: 6 },
    { id: 's_turk3', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, Third', leader: 'A chief of the Turkomans', x: 17, y: 8, order: wait(2, 1) },
    // ---- those who lost the argument, and go on foot ----
    { id: 's_kurds1', side: 'ayyubid', type: 'footknight', name: 'Kurds on Foot', leader: 'An emir of the Kurds', x: 17, y: 5 },
    { id: 's_kurds2', side: 'ayyubid', type: 'spearman', name: 'More Kurds on Foot', leader: 'An emir of the Kurds', x: 17, y: 4, order: wait(4, 1) },
    // ---- against the town ----
    { id: 's_aleppo', side: 'ayyubid', type: 'spearman', name: 'Men of Aleppo', leader: 'An emir of Aleppo', x: 17, y: 11 },
    { id: 's_raiders', side: 'ayyubid', type: 'raider', people: 'bedouin', name: 'Bedouin', leader: 'A sheikh of the Bedouin', x: 17, y: 13 },
    { id: 's_turk4', side: 'ayyubid', type: 'mountedbow', name: 'Turkomans, Fourth', leader: 'A chief of the Turkomans', x: 17, y: 12 },
    // ---- Saladin ----
    { id: 's_guard', side: 'ayyubid', type: 'mamluk', people: 'sultan', name: "The Sultan's Guard", leader: 'Saladin', x: 20, y: 7, order: { kind: 'hold', radius: 1 } },
    { id: 's_drums', side: 'ayyubid', type: 'standard', name: "Saladin's Banners and Drums", leader: 'The master of the drums', x: 20, y: 6, order: wait(2, 1) },
  ],
  reinforcements: [
    {
      turn: 5, side: 'crusader', from: 'west', eventId: 'sailors_back',
      units: [
        { id: 'c_sailors1', side: 'crusader', type: 'crossbow', people: 'king', name: 'Crews of the Galleys', leader: 'A captain from Genoa', x: 3, y: 7, order: guard(9, 9, 3) },
        { id: 'c_sailors2', side: 'crusader', type: 'spearman', name: 'Marines of the Galleys', leader: 'A captain from Pisa', x: 3, y: 6, order: guard(9, 7, 3) },
      ],
    },
  ],

  characters: [
    { id: 'richard', name: 'King Richard', title: 'King of England. Not dressed yet', side: 'crusader', units: ['c_king'], inPerson: true, king: true, bonus: { kind: 'attack', name: 'The Lionheart' } },
    { id: 'champagne', name: 'Count Henry', title: "Lord of the kingdom, and Richard's nephew", side: 'crusader', units: ['c_henry', 'c_line2'], bonus: { kind: 'defend', name: 'Down on one knee' } },
    { id: 'leicester', name: 'Earl of Leicester', title: 'Always where it is worst', side: 'crusader', units: ['c_leicester', 'c_line3'], bonus: { kind: 'defend', name: 'Will not move' } },
    { id: 'mauleon', name: 'Ralph of Mauléon', title: 'From Poitou, with a lion on his shield', side: 'crusader', units: ['c_line1'] },
    { id: 'henry-tyois', name: 'Henry le Tyois', title: 'Carries the king\'s banner', side: 'crusader', units: ['c_banner'] },
    // he was real, but nobody wrote down his name
    { id: 'genoese', name: 'A Genoese', title: 'Went out for a walk before dawn', side: 'crusader', units: ['c_bows1', 'c_bows2', 'c_sailors1'] },

    { id: 'saladin', name: 'Saladin', title: 'Sultan of Egypt and Syria. He has not been well', side: 'ayyubid', units: ['s_guard', 's_drums', 's_mamluks1'], inPerson: true, king: true, bonus: { kind: 'attack', name: 'One more time' } },
    { id: 'al-zahir', name: 'Al-Zahir', title: "Saladin's third son, lord of Aleppo", side: 'ayyubid', units: ['s_zahir', 's_aleppo'], bonus: { kind: 'attack', name: 'The only one who went in' } },
    { id: 'al-janah', name: 'Al-Janah', title: "Al-Mashtub's brother, who says what he thinks", side: 'ayyubid', units: ['s_janah'] },
    { id: 'al-adil', name: 'Al-Adil', title: "Saladin's brother, who is ill in bed nearby", side: 'ayyubid', at: 's_guard' },
    { id: 'baha-al-din', name: 'Baha al-Din', title: 'Judge of the army, who is writing all this down', side: 'ayyubid', at: 's_drums' },
    { id: 'narrator', name: '1192', title: '', side: 'neutral' },
  ],

  briefing: {
    crusader: [
      'You are Richard, King of England. Four days ago you jumped into the sea at Jaffa in your ship\'s shoes, and threw Saladin\'s army out of the town. Since then you have slept in a tent outside it. You have some fifty knights and about a dozen horses.',
      'The sea is on the left. Your camp is in the middle, and the town is below it, with holes in its walls. All of Saladin\'s horsemen are coming from the right, in waves: the second starts on turn 2, and the third on turn 4.',
      'Your men are in a line behind a row of tent pegs, which no horse can cross. Leave them there. Spearmen do 25% more to anybody on a horse, and the crossbowmen between them answer those who only come to shoot.',
      'Your own unit is everybody who has a horse. It is the only one that can be anywhere quickly: use it where something has got through, and do not chase anybody. If you fall, your whole army makes a nerve check.',
      'On turn 5 the crews of the galleys come up from the beach.',
      'VICTORY: Hold your camp and the gate of Jaffa until the end of turn 11, or reduce the Ayyubid army below 20% of its strength.',
      'DEFEAT: If the Ayyubids take either of them (it takes two or more turns), or if your army falls below 20% of its strength, then you will lose.',
    ],
    ayyubid: [
      'You are Saladin. You had taken the town of Jaffa, and then Richard came in from the sea and took it back. Now he is sleeping in a tent outside the walls, with hardly any horses. You have ridden all night to catch him there.',
      'It is getting light. Your Mamluks and your Kurds have spent an hour arguing about who should get down and go in on foot, and somebody has seen you. His men are already in line.',
      'You are on the right. When the computer leads your army it attacks in waves, on turns 1, 2 and 4, as it was done on the day. You need not. His camp is in the middle, behind a row of tent pegs that no horse can cross. There are gaps in it. The town of Jaffa is at the bottom left, and its wall is full of holes.',
      'Only men on foot can take a place, and you have few: the two units of Kurds, and the men of Aleppo. Keep them alive until the horsemen have made room.',
      'Your army is tired, and angry about the plunder that it was not allowed to keep. Al-Janah\'s men, some of the Mamluks and the Kurds are as good as green today.',
      "VICTORY: Take Richard's Camp or the Gate of Jaffa (it takes two or more turns), or reduce the Crusader army below 20% of its strength.",
      'DEFEAT: If the Crusaders still hold both at the end of turn 11, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: "Outside Jaffa, August 5, 1192, at first light. In Saladin's army there has been an argument. The Mamluks say that the Kurds should get down and go in on foot, because they are good at it. The Kurds say the same of the Mamluks.", places: ["Richard's Camp"] },
        { speaker: 'genoese', text: 'To arms! To arms! I went out behind the tents for a minute, and the whole field is full of helmets!', to: 'richard' },
        { speaker: 'richard', text: 'Somebody find my mail shirt! And somebody find my trousers! In that order!', to: 'champagne' },
        { speaker: 'champagne', text: 'Half of us have none on either, Uncle. We could say that it was on purpose.', to: 'richard' },
      ],
    },
    {
      id: 'the_line',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn === 1 && !!at(s, 'c_king') && !!at(s, 'c_line1'),
      lines: [
        { speaker: 'richard', text: 'Down on your right knee! Shield in front, the end of the spear in the ground, and the point at the height of a horse. Two crossbows behind every two men, and one of them only loads. I will cut off the head of anybody who runs.', to: 'mauleon', units: ['c_line1', 'c_line2', 'c_line3'] },
        { speaker: 'mauleon', text: 'You are cheerful this morning, sire.', to: 'richard' },
        { speaker: 'richard', text: 'I was having such a good dream.', to: 'mauleon' },
      ],
    },
    {
      id: 'waves',
      trigger: 'turnStart',
      when: (s) => s.active === 'ayyubid' && s.turn === 3 && !!at(s, 's_zahir') && !!at(s, 's_janah'),
      lines: [
        { speaker: 'al-zahir', text: 'We ride up, and they kneel there, and we ride past. My horse will not do it. He has looked at it, and he will not.', to: 'al-janah', units: ['s_zahir'] },
        { speaker: 'al-janah', text: 'Your horse has more sense than the staff.', to: 'al-zahir' },
      ],
    },
    {
      id: 'two_horses',
      trigger: 'turnStart',
      when: (s) => s.active === 'crusader' && s.turn === 4 && !!at(s, 'c_king') && !!at(s, 's_guard'),
      lines: [
        { speaker: 'narrator', text: 'A Mamluk rides up through the battle, alone, leading two very fine horses.', units: ['c_king'] },
        { speaker: 'al-adil', text: 'With my compliments, for the King of England. I am told that he is on foot. A man like that should not have to walk.', to: 'richard' },
        { speaker: 'richard', text: 'Tell him that I would take horses from my worst enemy today. And that he is not my worst enemy. He should see my brother.', to: 'al-adil' },
      ],
    },
    {
      id: 'sailors_back',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'genoese', text: 'We were not running away, sire. We only wanted to see whether the ships were still there.', to: 'richard', units: ['c_sailors1', 'c_sailors2'] },
        { speaker: 'richard', text: 'And they are. Good. They will still be there tonight. This way.', to: 'genoese' },
      ],
    },
    {
      id: 'in_the_town',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'ayyubid' && u.x >= 4 && u.x <= 7 && u.y >= 8 && u.y <= 12) && !!at(s, 'c_leicester') && !!at(s, 'c_king'),
      lines: [
        { speaker: 'leicester', text: 'There are Turks in the town, sire!', to: 'richard', places: ['Jaffa'] },
        { speaker: 'richard', text: 'Not so loud. If the men hear it, they will turn around. I will go and have a word with them myself.', to: 'leicester' },
      ],
    },
    {
      id: 'al_janah_says',
      trigger: 'turnStart',
      when: (s) => s.active === 'ayyubid' && (s.turn >= 7 || left(s, 'ayyubid') < 0.6) && !!at(s, 's_janah') && !!at(s, 's_guard'),
      lines: [
        { speaker: 'saladin', text: 'Again! All of you, once more, and I promise you that you will be rich!', to: 'al-janah' },
        { speaker: 'al-janah', text: 'My lord, on the day we took Jaffa your servants beat our people and took away what they had found. Send your servants.', to: 'saladin', units: ['s_janah'] },
        { speaker: 'baha-al-din', text: 'I am not sure that I ought to write that down.', to: 'saladin' },
        { speaker: 'saladin', text: 'Write it down. He is not wrong.', to: 'baha-al-din' },
      ],
    },
    {
      id: 'crusader_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'crusader') < 0.55 && !!at(s, 'c_king') && !!at(s, 'c_banner'),
      lines: [
        { speaker: 'henry-tyois', text: 'Sire, you have so many arrows in you that you look like a hedgehog.', to: 'richard', units: ['c_king'] },
        { speaker: 'richard', text: 'In me, or in the shirt?', to: 'henry-tyois' },
        { speaker: 'henry-tyois', text: 'In the shirt, mostly.', to: 'richard' },
        { speaker: 'richard', text: 'Then why did you stop waving that flag?', to: 'henry-tyois' },
      ],
    },
  ],

  outro: {
    crusader: [
      { speaker: 'richard', text: 'Is that all of them? Then I should like to put my trousers on.', to: 'champagne' },
      { speaker: 'narrator', text: "So it was in the real battle. The line held from dawn until the afternoon, and wave after wave of horsemen turned aside in front of it. Then Richard rode alone along the whole of Saladin's front, and nobody would come out to fight him. Saladin went back to his tent, and spoke to nobody.", places: ["Richard's Camp"] },
      { speaker: 'narrator', text: 'Richard fell ill the same week. Saladin sent him peaches, pears, and snow from the mountains. Neither of them could beat the other, and both of them knew it now.' },
      { speaker: 'narrator', text: 'On September 2 they made peace for three years. The Crusaders kept the coast from Tyre to Jaffa. Jerusalem stayed with Saladin, and Christian pilgrims could go there safely. Richard never saw the city. Saladin died in the spring, so poor that his friends had to borrow money for the funeral.' },
    ],
    ayyubid: [
      { speaker: 'saladin', text: 'Bring the King of England here, and bring a chair. And a pair of trousers.', to: 'al-janah' },
      { speaker: 'narrator', text: "In the real battle the line held from dawn until the afternoon, and wave after wave of horsemen turned aside in front of it. When Saladin called for one more attack, only his son al-Zahir would go. Then Richard rode alone along the whole front, and nobody came out to fight him.", places: ["Richard's Camp"] },
      { speaker: 'narrator', text: 'On September 2 they made peace for three years. The Crusaders kept the coast from Tyre to Jaffa. Jerusalem stayed with Saladin, and Christian pilgrims could go there safely. Richard never saw the city. Saladin died in the spring, so poor that his friends had to borrow money for the funeral.' },
      { speaker: 'baha-al-din', text: 'He once asked me whether he ought to follow them home over the sea, when all this was done. I told him that he should let somebody else do that. He is the reason that I wrote the book.' },
    ],
  },
};
