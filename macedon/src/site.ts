// What the plain pages of the site say about this war (src/war/siteShape.ts). Wording: STYLE.md and SEO.md.
import { sideIn } from '@core/engine/sides';
import type { SiteWords } from '@core/war/siteShape';
import { TITLE } from '@setting/title';

const NAME = TITLE.name;
/** The game it shares an engine and a website with, whose rule book has the rules they share. */
const FIRST_GAME = 'https://uncivil.zaptillion.net';

export const SITE_WORDS: SiteWords = {
  name: NAME,
  site: `${FIRST_GAME}/macedon`,
  website: FIRST_GAME,
  tree: 'macedon',
  shown: 'gaugamela-331bc',
  year: /\d+ BC/,
  as: (b, side) => sideIn(b, side).they,
  footer: `${NAME} is a free turn-based tactics game of ancient battles. It plays in a browser, on a computer or a phone, with nothing to download and no account. <a href="{top}">Play it here.</a> It is made on the engine of <a href="${FIRST_GAME}/">Most Uncivil</a>, a tactics game of the American Civil War.`,
  sides: {
    macedon: {
      folder: 'macedon',
      short: 'Macedon and Rome',
      heading: 'Commanders of Macedon and Rome',
      page: (n, few) => ({
        title: `Alexander, Scipio, Caesar and their commanders: ${n} portraits and stories | ${NAME}`,
        description: `The ${n} commanders of the Macedonian and Roman armies in ${NAME}, among them ${few}: a pixel art portrait of each, the years they lived, a story about them, and the battles where they fight in the game.`,
        intro: `The ${n} people of the Macedonian and Roman armies in the battles of ${NAME}. Each has a portrait in the game, speaks before and during the battles, and leads the units named here. Nobody knows what most of them looked like, and the portraits are made up.`,
      }),
    },
    persia: {
      folder: 'against-macedon',
      short: 'Against Macedon and Rome',
      heading: 'Commanders against Macedon and Rome',
      page: (n, few) => ({
        title: `Darius, Porus, Hannibal and other commanders: ${n} portraits and stories | ${NAME}`,
        description: `The ${n} commanders who fought against Macedon or Rome in ${NAME}, among them ${few}: a pixel art portrait of each, the years they lived, a story about them, and the battles where they fight in the game.`,
        intro: `The ${n} people who fought Philip and Alexander, or Rome, in the battles of ${NAME}: Greeks at Chaeronea, Persians and the Greeks in their pay, the king of Tyre, Porus of India, Hannibal and his army, and the Gauls. Each has a portrait in the game, speaks before and during the battles, and leads the units named here. Nobody knows what most of them looked like, and the portraits are made up.`,
      }),
    },
  },
  people: ({ all, of }) => ({
    title: `The commanders: ${all} people of Alexander's wars in pixel art | ${NAME}`,
    description: `Everyone who leads or speaks in the battles of ${NAME}: ${of.macedon} on the side of Macedon and ${of.persia} against it, each with a pixel art portrait, a story, and the battles they are in.`,
    intro: `${NAME} has ${all} real people in its battles: ${of.macedon} on the side of Macedon or Rome and ${of.persia} against them. They give you your orders, argue before the battle, and lead the units on the map. In the game they are on the People screen, under Archives.`,
  }),
  places: (n, first, last) => ({
    title: `Places of ancient battlefields: ${n} rivers, walls and camps, and where they are now | ${NAME}`,
    description: `The ${n} places named on the battle maps of ${NAME}, from ${first} to ${last}: where each one is, and the battle that was fought over it.`,
    intro: `The maps of ${NAME} name ${n} places of the real battlefields: rivers, walls, camps and villages. In the game they are on the Places screen, under Archives. What happened at a place is on the page of its battle.`,
  }),
  units: (kinds) => ({
    title: `The units: phalanx, elephants, scythed chariots and ${kinds.length - 3} more kinds of ancient unit | ${NAME}`,
    description: `The ${kinds.length} kinds of unit in the battles of ${NAME}, from the Macedonian phalanx and heavy cavalry to Caesar's legionaries, elephants, scythed chariots and siege engines: a pixel art picture of each, how far it moves and shoots, and how to use it.`,
    intro: `The battles of ${NAME} are fought with ${kinds.length} kinds of unit. A unit of foot on the map is about 1,500 men, and a unit of horse about 600. Here is each kind as the game draws it, for the Macedonians or the Romans and for the armies against them, with what it can do and how to use it.`,
  }),
  unitsEnd: '',
  unitRows: 8,
  players: { own: 'Lyre, flute, reed pipes, pan pipes, horns and a frame drum.', bugle: 'One trumpet.' },
  music: (n) => ({
    title: `The music of ${NAME}: the Song of Seikilos and ${n - 1} new tunes`,
    description: `Listen to the ${n} tunes of ${NAME}, a free tactics game of ancient battles: the Song of Seikilos, the oldest complete tune that survives, and ${n - 1} written for the game in the old Greek scales.`,
    intro: `These are the ${n} tunes that play in ${NAME}. No music that Alexander or Hannibal heard can still be played. The Song of Seikilos is the oldest complete tune there is, from a gravestone some centuries younger. The others were written for this game, in the old Greek scales, and all are played on single notes made with <a href="https://elevenlabs.io">ElevenLabs</a>.`,
  }),
  battles: (n, first, last, [from, to]) => ({
    title: `${n} ancient battles you can play, ${first.title} to ${last.title.replace(/^The /, 'the ')} | ${NAME}`,
    description: `The ${n} battles of ${NAME}, from ${first.title} (${from}) to ${last.title.replace(/^The /, 'the ')} (${to}): what each one is, who fights it, and how it is won. Free to play in your browser.`,
    intro: `${NAME} has ${n} battles, in the order they were fought between ${from} and ${to}, from Greece to India, Italy, Africa, Gaul and Spain. Two campaigns follow the wars of Alexander the Great, one with the army of Macedon and one with those who fought it, and two the war between Rome and Carthage, from the Trebia to Zama. Two more follow Caesar in Gaul, from Bibracte to Alesia, and another two his war with Pompey and his friends, from Dyrrhachium to Munda. Each battle can also be fought by itself, from either side.`,
  }),
  battle: {
    onMap: (b) => `${sideIn(b, 'macedon').name} and ${sideIn(b, 'persia').name} units`,
    units: 'Each unit stands for a part of the real army, as far as the ancient writers tell it, with the officer who led it where one is named and the commander it was under.',
    afterward: 'In the game the battle may end differently, and a scroll reports your result afterward.',
  },
  homePicture: (fought) => `${NAME}, a pixel art tactics game of ancient battles: the map of ${fought} on turn 1, with units of both armies, the objectives and the side panel.`,
  rules: {
    title: `How to play ${NAME}: phalanxes, legions, elephants, heroes and sieges`,
    description: `How ${NAME} is played: giving orders, moving, attacking and capturing, and the rules that belong to ancient battles: the phalanx, scythed chariots, elephants, heroes, the lines of a legion, and sieges with walls that can be battered down.`,
    intro: `${NAME} is a turn-based tactics game of ancient battles. You lead one army on a map of square tiles, and the two sides take turns. This page has the first steps, and then the rules that only its units have.`,
    steps: [
      '<strong>Read your orders.</strong> Each battle opens with them: where you are, what you have to take or hold, in how many turns, and what loses the battle.',
      '<strong>Click one of your units.</strong> The tiles it can move to turn blue. Click one, then choose <strong>Attack</strong>, <strong>Capture</strong>, <strong>Wait</strong> or <strong>Guard</strong>.',
      '<strong>Attack what is in reach.</strong> Enemies that the unit can attack have red corners. Point at one for a forecast of the damage to both sides, and click to attack. The enemy hits back at the same moment.',
      '<strong>Attack at the side or from behind.</strong> Every unit faces one way, and is hurt more from the others. Cavalry does it best. Keep the brigades of the phalanx side by side.',
      '<strong>Take the objectives with men on foot.</strong> Capturing a place takes two or more turns, and the unit goes on with it by itself until the place is taken or you give it another order.',
      '<strong>End your turn</strong> when every unit has its order, with the End Turn button or the E key. <strong>Undo</strong>, or U, takes back your last order.',
    ],
    tutorial: 'The game\'s own tutorial teaches the same on a small map: choose <strong>Play game</strong>, then <strong>Tutorial</strong>. What each battle asks of you is on <a href="../battles/">its page</a>, and what each kind of unit can do on the page of <a href="../units/">the units</a>.',
    part: 'The ancient eras',
    chapters: {
      heading: 'The rules of ancient battles',
      intro: `These are the rules that Most Uncivil, the first game on this engine, has no units for. Everything else is the same in both: moving, cover, damage, Nerve, facing and capturing are in <a href="${FIRST_GAME}/rules/">its rule book</a>. After them come the units, how a siege goes, who hurts whom, and what the ground costs.`,
    },
  },
};
