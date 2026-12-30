// The lesson: the scouts, four days before Gaugamela.
//
// Arrian 3.7.7 to 3.8.2: four days after crossing the Tigris, Alexander's scouts reported Persian cavalry ahead, about a thousand. He
// rode at them with the Royal Squadron, one squadron of Companions and the Paeonian scouts. They fled, and the prisoners told him where
// Darius was and with how many. That much is real. The moves of this lesson, the picket on foot and every word said in it are made up.
//
// Map legend:  .=plain  h=low hill  f=scrub

import type { Scenario } from '@core/engine/types';

const PAEONIANS = 'm_paeonians';
const AGRIANIANS = 'm_agrianians';
const PIKES = 'm_coenus';
const ROYAL = 'm_royal';
const SCOUTS = 'p_scouts';
const PICKET = 'p_picket';

export const DRILL: Scenario = {
  id: 'scouts-331bc',
  title: 'The Scouts',
  date: 'September 25, 331 BC',
  blurb: 'Four days after crossing the river Tigris, King Alexander\'s scouts report Persian horsemen ahead. It is a good morning to learn how the army works.',
  width: 22,
  height: 15,
  map: [
    '......................',
    '.hh.........f.........',
    '...................f..',
    '......................',
    '.........f............',
    '.............h........',
    '......................',
    '......................',
    '....................f.',
    '........f.....h.......',
    '......................',
    '......................',
    '..f...............h...',
    '...f.....h............',
    '......................',
  ],
  labels: [],
  firstSide: 'macedon',
  turnLimit: 2, // as many as the lesson ends its turn: with its last step it is over
  turnLimitWinner: 'macedon',
  routThreshold: { macedon: 0, persia: 0 },
  objectives: [],
  units: [
    { id: ROYAL, side: 'macedon', type: 'hero', name: 'Royal Squadron', leader: 'Cleitus the Black', x: 8, y: 7 }, // six tiles from where it charges
    { id: PAEONIANS, side: 'macedon', type: 'lighthorse', name: 'Paeonian Scouts', leader: 'Ariston', x: 7, y: 7 },
    { id: PIKES, side: 'macedon', type: 'pike', name: "Coenus's Phalanx", leader: 'Coenus', x: 8, y: 6 },
    { id: AGRIANIANS, side: 'macedon', type: 'javelin', name: 'Agrianians', leader: 'Attalus', x: 8, y: 8 },
    { id: SCOUTS, side: 'persia', type: 'lighthorse', name: 'Persian Scouts', leader: 'Officers of Mazaeus', x: 14, y: 7 },
    { id: PICKET, side: 'persia', type: 'levy', name: 'Persian Picket', leader: 'Officers of Mazaeus', x: 12, y: 8 },
  ],
  reinforcements: [],
  characters: [
    { id: 'alexander', name: 'Alexander', title: 'King of Macedon', side: 'macedon', nerve: 2, face: 'alexander', units: [ROYAL], inPerson: true },
    { id: 'cleitus', name: 'Cleitus the Black', title: 'Commander of the Royal Squadron', side: 'macedon', face: 'cleitus', units: [ROYAL] },
    { id: 'coenus', name: 'Coenus', title: 'Commander of a brigade of the phalanx', side: 'macedon', face: 'coenus', units: [PIKES] },
    { id: 'narrator', name: '331 BC', title: '', side: 'neutral' },
  ],
  briefing: {
    macedon: ['A brief introduction: follow the on-screen instructions and perform each action as indicated. You cannot lose in this tutorial mission.'],
    persia: ['A brief introduction: follow the on-screen instructions and perform each action as indicated. You cannot lose in this tutorial mission.'],
  },
  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Assyria, four days after the Macedonian army crossed the river Tigris. Scouts have seen Persian horsemen ahead, perhaps a thousand of them.' },
        { speaker: 'narrator', text: 'King Alexander really did ride at those horsemen, and the prisoners told him where the Great King was. The rest of this morning is made up for the lesson.' },
      ],
    },
  ],
  tutorial: {
    steps: [
      {
        title: 'Move a unit',
        lines: [
          { speaker: 'alexander', text: 'Cleitus, those are Persian horsemen, and I would like to ask them some questions. Send the Paeonian Scouts forward first.', to: 'cleitus' },
          { speaker: 'narrator', text: 'Click a unit to select it. Blue tiles show how far it can go this turn. Click one to move there, then choose Wait to finish.' },
        ],
        hint: 'Click the Paeonian Scouts (gold outline), then the gold tile three steps east. Then choose Wait.',
        task: { unit: PAEONIANS, to: { x: 10, y: 7 } },
      },
      {
        title: 'Javelineers: attack from 2 tiles',
        lines: [
          { speaker: 'narrator', text: 'Javelineers hit from 1 or 2 tiles away, and archers from up to 3. They are what you send at scythed chariots and at elephants, whose drivers they bring down.' },
          { speaker: 'narrator', text: 'To attack, move first, then click an enemy in a red tile. The side panel shows the damage to expect before you choose.' },
        ],
        hint: 'Move the Agrianians to the gold tile, then click the Persian Picket to attack it.',
        task: { unit: AGRIANIANS, to: { x: 10, y: 8 }, target: PICKET },
      },
      {
        title: 'End the turn',
        lines: [{ speaker: 'narrator', text: 'When every unit has done what you want, end your turn. Then the other side moves.' }],
        hint: 'Click End Turn.',
        task: { endTurn: true },
      },
      {
        title: 'The phalanx: attack beside it',
        lines: [
          { speaker: 'coenus', text: 'King Alexander, the Persian Scouts have ridden into the Paeonians. My brigade can reach them.', to: 'alexander' },
          { speaker: 'narrator', text: 'A brigade of the phalanx carries pikes twice the length of a spear. In a battle, an enemy that attacks it from the tile in front does 30% less damage, and one at its side or behind it does much more. Keep the brigades side by side.' },
        ],
        hint: "Move Coenus's Phalanx to the gold tile, then click the Persian Scouts to attack them.",
        task: { unit: PIKES, to: { x: 11, y: 6 }, target: SCOUTS },
      },
      {
        title: 'The king: charge',
        lines: [
          { speaker: 'alexander', text: 'The Royal Squadron will follow me.', to: 'cleitus' },
          { speaker: 'narrator', text: 'Alexander rides with the Royal Squadron. The two are one unit, a hero: he moves as heavy cavalry does, hits harder, and friendly units next to him have 2 more Nerve. If he falls, the army loses his command.' },
          { speaker: 'narrator', text: 'Heavy cavalry moves 6 tiles and hits hardest of all at light troops. In a battle, cavalry that attacks at a side or from behind does twice the extra damage that others do. It is weakest against the front of a phalanx.' },
          { speaker: 'narrator', text: 'Nobody can take a place from the saddle. Heavy cavalry can ride to one and choose Dismount, which ends its turn. From the next turn on it fights on foot and can take the place. Light cavalry, horse archers and heroes stay mounted.' },
          { speaker: 'narrator', text: 'Horses are afraid of elephants: cavalry beside them has 2 less Nerve. And a scythed chariot has one charge in it: after its first attack it does a quarter of its damage.' },
          { speaker: 'narrator', text: 'A siege has units of its own: siege ships and engines that batter a city wall down, troop ships that land soldiers where it is down, and wall guards, who alone can stand on it. The Units screen tells of each.' },
        ],
        hint: 'Move the Royal Squadron to the gold tile, then click the Persian Picket to attack it.',
        task: { unit: ROYAL, to: { x: 12, y: 9 }, target: PICKET },
      },
      {
        title: 'End the turn',
        routs: [SCOUTS, PICKET], // whoever the charge has left
        lines: [{ speaker: 'cleitus', text: 'They are running, King Alexander. We have some of them, and they are very willing to talk.', to: 'alexander' }],
        hint: 'Click End Turn.',
        task: { endTurn: true },
      },
    ],
    enemy: {
      1: [{ unitId: SCOUTS, to: { x: 11, y: 7 }, targetId: PAEONIANS }],
    },
  },
  outro: {
    macedon: [{ speaker: 'narrator', text: 'The prisoners said that the Great King was at Gaugamela, two days ahead, with an army too large for them to count. King Alexander rested his men for four days.' }],
    persia: [{ speaker: 'narrator', text: 'The prisoners said that the Great King was at Gaugamela, two days ahead, with an army too large for them to count. King Alexander rested his men for four days.' }],
  },
};
