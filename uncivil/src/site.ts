// What the plain pages of the site say about this war (src/war/siteShape.ts). Wording: STYLE.md and SEO.md.
import type { SiteWords } from '@core/war/siteShape';
import { TITLE } from '@setting/title';

/** Of the game that is built, which may have other wars too. */
const NAME = TITLE.name;
const SITE = 'https://uncivil.zaptillion.net';

const commanders = (side: string) => (n: number, few: string) => ({
  title: `${side} commanders of the Civil War: ${n} portraits and stories | ${NAME}`,
  description: `The ${n} ${side} generals and officers of ${NAME}, among them ${few}: a pixel art portrait of each, the years they lived, a story about them, and the battles where they fight in the game.`,
  intro: `The ${n} people of the ${side} side in the battles that ${NAME} has for now, by family name. Each has a portrait in the game, speaks before and during the battles, and leads the units named here. The stories were checked against their Wikipedia articles.`,
});

export const SITE_WORDS: SiteWords = {
  name: NAME,
  site: SITE,
  website: SITE,
  tree: 'uncivil',
  shown: 'gettysburg-1863',
  year: /\d{4}/,
  as: (_, side) => (side === 'union' ? 'the Union' : 'the Confederacy'),
  footer: `${NAME} is a free turn-based tactics game of the American Civil War. It plays in a browser, on a computer or a phone, with nothing to download and no account. <a href="{top}">Play it here.</a> <a href="{top}changes/">What is new.</a>`,
  sides: {
    union: { folder: 'union', short: 'Union', heading: 'Union commanders', label: 'Union', page: commanders('Union') },
    confederate: { folder: 'confederate', short: 'Confederate', heading: 'Confederate commanders', label: 'Confederate', page: commanders('Confederate') },
  },
  people: ({ all, of }) => ({
    title: `The commanders: ${all} people of the Civil War in pixel art | ${NAME}`,
    description: `Everyone who leads or speaks in the battles of ${NAME}: ${of.union} Union and ${of.confederate} Confederate generals and officers, each with a pixel art portrait, a story, and the battles they are in.`,
    intro: `${NAME} has ${all} real people in the battles that can be played for now: ${of.union} on the Union side and ${of.confederate} on the Confederate side. They give you your orders, argue before the battle, and lead the units on the map. In the game they are on the People screen, under Archives.`,
  }),
  places: (n, first, last) => ({
    title: `Places of the Civil War battlefields: ${n} hills, farms and bridges in pixel art | ${NAME}`,
    description: `The ${n} places named on the battle maps of ${NAME}, from ${first} to ${last}: a pixel art picture of each, where it is, and the battle that was fought over it.`,
    intro: `The maps of ${NAME} name ${n} places of the real battlefields: hills, farms, churches, fords and crossroads. Each has a picture in the game, on the Places screen under Archives. What happened at a place is on the page of its battle.`,
  }),
  units: (kinds) => ({
    title: `The units: ${kinds.slice(0, 3).join(', ')} and ${kinds.length - 3} more kinds of Civil War unit | ${NAME}`,
    description: `The ${kinds.length} kinds of unit in the battles of ${NAME}, from infantry and cavalry to ironclads and ambulances: a pixel art picture of each for both sides, how far it moves and fires, and how to use it.`,
    intro: `The battles that ${NAME} has for now are fought with ${kinds.length} kinds of unit. A unit on the map is about a brigade, a few batteries of guns or a ship. Here is each kind as the game draws it, for the Union and for the Confederates, with what it can do and how to use it. The numbers behind them, and the table of the damage that each kind does to each other, are in <a href="{top}rules/#3-the-units">the rule book</a>.`,
  }),
  unitsEnd: 'The game can draw the armies in other ways too, as painted miniatures, wooden blocks or the symbols of a board wargame: Options, then Army style.',
  unitRows: 8,
  players: { fife: 'Fifes and drums.', parlor: 'Fiddle, flute, cello and guitar.', strings: 'Fiddle, banjo and guitar.', bugle: 'One bugle.' },
  music: (n) => ({
    title: `The music of ${NAME}: ${n} tunes of the Civil War to listen to`,
    description: `Listen to the ${n} tunes of ${NAME}, a free tactics game of the American Civil War: Dixie, Battle Cry of Freedom, Lorena, Garryowen, Taps and more, on fife and drum, fiddle, banjo and bugle.`,
    intro: `These are the ${n} tunes that play in ${NAME}, on the menus, on campaign and in battle. Soldiers and their families sang and played nearly all of them during the war. The arrangements were written for the game, and are played on single notes made with <a href="https://elevenlabs.io">ElevenLabs</a>.`,
  }),
  battles: (n, first, last, [from, to]) => ({
    title: `The ${n} Civil War battles you can play, ${first.title} to ${last.title.replace(/ Court House$/, '')} | ${NAME}`,
    description: `The ${n} battles of the American Civil War in ${NAME}, from ${first.title} (${from}) to ${last.title} (${to}): what each one is, who fights it, and how it is won. Free to play in your browser.`,
    intro: `${NAME} has ${n} battles of the American Civil War to play for now, in the order they were fought in Virginia, Maryland and Pennsylvania between ${from} and ${to}. The Union leads the Army of the Potomac through them in three campaigns, and the Confederacy the Army of Northern Virginia. Each battle can also be fought by itself, from either side. More battles, in the West and at sea, come back with their campaigns.`,
  }),
  battle: {
    onMap: () => 'Union and Confederate units',
    units: 'Each unit is a brigade, a regiment, a group of cannon or a ship of the real battle, with the officer who led it and the commander it was under.',
    afterward: 'In the game the battle may end differently. A newspaper reports your result afterward, and historical mode shows where each unit really went.',
  },
  homePicture: (fought) => `${NAME}, a pixel art tactics game of the American Civil War: the map of ${fought} on turn 1, with Union and Confederate units, the objective and the side panel.`,
  rules: {
    title: `How to play ${NAME}: the rules of the Civil War tactics game`,
    description: `How ${NAME} is played: giving orders, moving, attacking and capturing, then the whole rule book with its numbers. Units, terrain, damage, morale, facing, weather, commanders and what wins a battle.`,
    intro: `${NAME} is a turn-based tactics game of the American Civil War. You lead one side, the Union or the Confederates, on a map of square tiles, and the two sides take turns. This page has the first steps, and then every rule with its numbers, set out as for a tabletop game.`,
    steps: [
      '<strong>Read your orders.</strong> Each battle opens with them: where you are, what you have to take or hold, in how many turns, and what loses the battle.',
      '<strong>Click one of your units.</strong> The tiles it can move to turn blue. Click one, then choose <strong>Attack</strong>, <strong>Capture</strong>, <strong>Wait</strong> or <strong>Guard</strong>.',
      '<strong>Attack what is in reach.</strong> Enemies that the unit can attack have red corners. Point at one for a forecast of the damage to both sides, and click to attack. The enemy fires back at the same moment, so cover and numbers matter.',
      '<strong>Take the objectives with infantry.</strong> Capturing a place takes two or more turns, and the unit goes on with it by itself until the place is taken or you give it another order.',
      '<strong>End your turn</strong> when every unit has its order, with the End Turn button or the E key. <strong>Undo</strong>, or U, takes back your last order.',
      '<strong>Watch the turns.</strong> Every battle has a limit, and your orders say who wins when it runs out.',
    ],
    tutorial: 'The game\'s own tutorial teaches the same on a small map: choose <strong>Play game</strong>, then <strong>Tutorial</strong>. What each battle asks of you is on <a href="../battles/">its page</a>.',
    part: 'The Civil War',
    chapters: 'all',
  },
  changes: (latest) => ({
    title: `What is new in ${NAME}: the changes, version by version`,
    description: `Every major change to ${NAME}, the free tactics game of the American Civil War, from version ${latest} back to the first: new battles, rules and units, and what the computer does differently.`,
    intro: `The major changes to how the game plays, by version, the latest first. The latest is ${latest}. The game shows the same list on its main menu, under Changes.`,
  }),
  lost: `There is no page at this address. ${NAME} is a free tactics game of the American Civil War.`,
};
