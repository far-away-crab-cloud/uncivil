// What the plain pages of the site say about the game of all eras (src/war/siteShape.ts). What is on the page of a battle or a side is
// in the site.ts of its own tree. Wording: STYLE.md and SEO.md.
import type { SiteWords } from '@core/war/siteShape';
import { SITE_WORDS as ANCIENT } from '../../macedon/src/site';
import { WAR_ON_SITE as CRUSADES } from '../../crusades/src/site';
import { WAR_ON_SITE as SENGOKU } from '../../sengoku/src/site';
import { WAR_ON_SITE as NAPOLEON } from '../../napoleon/src/site';
import { SITE_WORDS as CIVIL } from '../../uncivil/src/site';
import { TITLE } from './title';

const NAME = TITLE.name;
const SITE = CIVIL.site;
const sum = (of: Record<string, number>, sides: object) => Object.keys(sides).reduce((n, s) => n + of[s], 0);

export const SITE_WORDS: SiteWords = {
  ...CIVIL,
  name: NAME,
  site: SITE,
  website: SITE,
  tree: 'game',
  wars: [
    { ...ANCIENT, heading: 'Alexander, Rome and Carthage, Caesar in Gaul' },
    CRUSADES,
    SENGOKU,
    NAPOLEON,
    { ...CIVIL, heading: 'The American Civil War' },
  ],
  sides: { ...ANCIENT.sides, ...CRUSADES.sides, ...SENGOKU.sides, ...NAPOLEON.sides, ...CIVIL.sides },
  players: { ...ANCIENT.players, ...CIVIL.players },
  footer: `${NAME} is a free turn-based tactics game of seven eras: Alexander the Great, Rome and Carthage, Caesar in Gaul, the Crusades, Japan's Warring States, Napoleon, and the American Civil War. It plays in a browser, on a computer or a phone, with nothing to download and no account. <a href="{top}">Play it here.</a> <a href="{top}changes/">What is new.</a>`,
  people: ({ all, of }) => ({
    title: `The commanders: ${all} people from Alexander to Lee in pixel art | ${NAME}`,
    description: `Everyone who leads or speaks in the battles of ${NAME}: ${sum(of, ANCIENT.sides)} people of the wars of Alexander, Rome and Carthage, ${sum(of, CRUSADES.sides)} of the Crusades, ${sum(of, SENGOKU.sides)} of Japan's Warring States, ${sum(of, NAPOLEON.sides)} of Napoleon's, and ${of.union} Union and ${of.confederate} Confederate officers, each with a pixel art portrait, a story, and the battles they are in.`,
    intro: `${NAME} has ${all} real people in the battles that can be played for now: ${of.macedon} on the side of Macedon or Rome and ${of.persia} against them, in the Crusades ${of.crusader} with Richard the Lionheart and ${of.ayyubid} with Saladin, in Japan ${of.unifier} with Oda Nobunaga and ${of.warlord} against him, in Napoleon's wars ${of.france} French and ${of.allies} Russians and Austrians, and in the American Civil War ${of.union} on the Union side and ${of.confederate} on the Confederate side. They give you your orders, argue before the battle, and lead the units on the map. In the game they are on the People screen, under Archives.`,
  }),
  places: (n) => ({
    title: `Places of famous battlefields: ${n} hills, rivers, walls and farms | ${NAME}`,
    description: `The ${n} places named on the battle maps of ${NAME}, from the walls of Tyre and the river Trebia to the orchards of Arsuf, the hill of Okehazama, the Pratzen Heights and Little Round Top: where each one is, and the battle that was fought over it.`,
    intro: `The maps of ${NAME} name ${n} places of the real battlefields: rivers, walls, camps, hills, farms and crossroads. In the game they are on the Places screen, under Archives. What happened at a place is on the page of its battle.`,
  }),
  units: (kinds) => ({
    title: `The units: phalanx, elephants, knights, samurai, cannon and ${kinds.length - 5} more kinds | ${NAME}`,
    description: `The ${kinds.length} kinds of unit in the battles of ${NAME}, from the Macedonian phalanx, war elephants and siege engines to knights, samurai, Napoleon's cuirassiers and Civil War infantry, artillery and ironclads: a pixel art picture of each, how far it moves and attacks, and how to use it.`,
    intro: `The battles that ${NAME} has for now are fought with ${kinds.length} kinds of unit. In the ancient battles a unit of foot is about 1,500 men and a unit of horse about 600. In the Crusades it is about 1,000 men on foot or 200 knights. In Japan it is 150 to 300 men. In Napoleon's wars it is a brigade of infantry or horse, or the guns of a corps. In the American Civil War a unit is about a brigade, a few batteries of guns or a ship. Here is each kind as the game draws it, for each side that has it, with what it can do and how to use it. The numbers behind them, and the tables of the damage that each kind does to each other, are in <a href="{top}rules/">the rule book</a>.`,
  }),
  unitsEnd: '',
  music: (n) => ({
    title: `The music of ${NAME}: ${n} tunes, from the Song of Seikilos to Dixie`,
    description: `Listen to the ${n} tunes of ${NAME}, a free tactics game: the Song of Seikilos, the oldest complete tune that survives, new ones in old Greek, medieval and Japanese scales, tunes of Napoleon's day, and Dixie, Lorena, Garryowen, Taps and more from the American Civil War.`,
    intro: `These are the ${n} tunes that play in ${NAME}, on the menus, on campaign and in battle. No music that Alexander or Hannibal heard can still be played: the Song of Seikilos is from a gravestone some centuries younger, and the other ancient ones were written for the game in the old Greek scales. Those of the Crusades were written for the game too, in the scales of their time, and so were those of Japan, in two scales of its own songs. The tunes of Napoleon's wars are of his own time, by Mozart, Haydn and nobody in particular. The soldiers of the American Civil War and their families sang and played nearly all of theirs. All are played on single notes made with <a href="https://elevenlabs.io">ElevenLabs</a>.`,
  }),
  battles: (n, first, last, [from, to]) => ({
    title: `${n} historical battles you can play, ${first.title} to ${last.title.replace(/ Court House$/, '')} | ${NAME}`,
    description: `The ${n} battles of ${NAME}, from ${first.title} (${from}) to ${last.title} (${to}): Alexander the Great, Rome and Carthage, Caesar in Gaul, the Crusades, Japan's Warring States, Napoleon, and the American Civil War. What each one is, who fights it, and how it is won. Free to play in your browser.`,
    intro: `${NAME} has ${n} battles to play for now, in the order they were fought, from ${from} to ${to}. They belong to the campaigns of seven eras: Alexander the Great, the war between Rome and Carthage, Caesar in Gaul, the Crusades, Japan's Warring States, Napoleon's wars, and the American Civil War in Virginia, Maryland and Pennsylvania. Nearly all can be fought from either side, in a campaign or by themselves.`,
  }),
  homePicture: (fought) => `${NAME}, a pixel art tactics game: the map of ${fought} on turn 1, with units of both armies, the objective and the side panel.`,
  rules: {
    ...CIVIL.rules,
    title: `How to play ${NAME}: the rules of the tactics game, with every number`,
    description: `How ${NAME} is played: giving orders, moving, attacking and capturing, then the whole rule book with its numbers. Units from the phalanx to artillery, terrain, damage, morale, facing, weather, sieges, commanders and what wins a battle.`,
    intro: `${NAME} is a turn-based tactics game of historical battles. You lead one side on a map of square tiles, and the two sides take turns. This page has the first steps, and then every rule with its numbers, set out as for a tabletop game: first what holds in every battle, then what belongs to each war.`,
    steps: CIVIL.rules.steps.map((s) => s.replace('The enemy fires back at the same moment, so cover and numbers matter.', 'The enemy strikes back at the same moment, so cover and numbers matter.').replace('objectives with infantry', 'objectives with men on foot')),
    part: [CIVIL.rules.part, ANCIENT.rules.part, "Napoleon's wars", 'The Crusades', "Japan's Warring States"].flat(),
    chapters: 'all',
  },
  changes: (latest) => ({
    title: `What is new in ${NAME}: the changes, version by version`,
    description: `Every major change to ${NAME}, the free tactics game of seven eras, from version ${latest} back to the first: new eras, battles, rules and units, and what the computer does differently.`,
    intro: `The major changes to how the game plays, by version, the latest first. The latest is ${latest}. Until version 2.2.0 the game was called Most Uncivil, and was about the American Civil War alone. The game shows the same list on its main menu, under Changes.`,
  }),
  lost: `There is no page at this address. ${NAME} is a free tactics game of seven eras, from Alexander to the American Civil War.`,
};
