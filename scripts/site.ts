// The pages of the site that are plain HTML, for search engines and for anyone who wants to read before playing.
// The game itself is drawn on a canvas, which a search engine cannot read: these pages say in words what is in it.
//
//   npm run build                      -> writes them into dist/ after the game is built (the last step of the build)
//   SETTING=macedon npx vite build     -> the same for another war, into the folder it is built in (vite.config.ts)
//
// The sentences about the war itself are in site.ts of its tree (@setting/site); everything here is the same for any war.
//
// Everything is made from the game's own data, so a page cannot say what the game does not have:
//   battles/                 the battles that can be played for now, by campaign (uncivil/src/scenario/openPlans.ts)
//   battles/<name>/          one page for each: what it is, who fights, how it is won, what really happened
//   commanders/              the people of those battles, a page for each side: portrait, years, a story, and where they fight
//   places/                  the places named on those maps, with their pictures; what happened at each is on the battle's page
//   units/                   the kinds of unit in those battles: its picture for each side, what it can do, and how to use it
//   music/                   the tunes of the game, each with a player (scripts/site-music.ts records them); a battle with a tune of its own has it on its page
//   rules/                   how to play: the first steps, and the rule book (RULES.md) without what is only for whoever changes the game
//   changes/                 what changed in each version (CHANGES.md)
//   404.html                 for an address that is not there
//   sitemap.xml              every page, for search engines; robots.txt (in public/) points to it
// and in dist/index.html the list of battles under the game, and the version in what it tells search engines.

import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { battleLink, slug } from '../src/battleLink';
import { UNIT_STATS } from '../src/engine/data';
import { damageSaid, hitOf, versusSaid } from '../src/engine/hits';
import { can } from '../src/engine/kinds';
import { ALL_SIDES, enterEra, forEvery, otherSide, pairOf, sideIn } from '../src/engine/sides';
import type { Scenario, Side, UnitSpec, UnitType } from '../src/engine/types';
import type { WarOnSite } from '../src/war/siteShape';
import { battlesIn, PLANS, type Plan } from '../src/war/campaigns';
import { wearersOf, type Wearer } from '../src/war/peoples';
import { PLAYED_TUNES, tunesIn } from '../src/audio/allTunes';
import type { TuneDef } from '../src/audio/tune';
import { BATTLES, battleById } from '@setting/scenario/index';
import { notOffered } from '@setting/scenario/openPlans';
import { PAPERS, realPicture } from '@setting/scenario/papers';
import { everyone, type Person } from '@setting/scenario/people';
import { everyPlace, type Place } from '@setting/scenario/places';
import { TUNE_SETS } from '@setting/audio/tuneSets';
import { ERAS } from '@setting/scenario/eras';
import { SITE_WORDS as W } from '@setting/site';
import { SET_CELL, SET_SHEETS } from '@setting/ui/armySets';
import { portraitOf } from '@setting/ui/portraitSheets';
import { UNIT_GROUPS, UNIT_NOTES } from '@setting/ui/unitNotes';
import { anchorOf, esc, markdown } from './markdown';
import { cut, readPng, writePng, type Pixels } from './png';

export { esc };

/** Where the pages are. The canonical address of every page begins with it. */
export const SITE = W.site;
export const NAME = W.name;

/** The wars of the game, the oldest first: one, or in the joined game several. */
const WARS: readonly WarOnSite[] = W.wars ?? [W];
const warOf = (side: Side): WarOnSite => WARS.find((w) => side in w.sides) ?? WARS[0];
const sideOnSite = (side: Side) => warOf(side).sides[side];
/** The two sides of a war, in their order. */
const sidesOf = (war: WarOnSite): readonly [Side, Side] => pairOf(ALL_SIDES.find((s) => s in war.sides)!);
/** The folder of the tree that a battle is in. */
const treeOf = (b: Scenario): string => warOf(b.firstSide).tree;

/**
 * A part of a page for each war, under the war's name where there are several. `of` writes one as if it were alone, with h2 as its
 * highest heading. It is written with the war's own ground and rules (enterEra).
 */
const byWar = (of: (war: WarOnSite) => string): string =>
  WARS.map((war) => {
    enterEra(sidesOf(war)[0]);
    const html = of(war);
    return WARS.length === 1 || !html ? html : `<h2>${esc(war.heading ?? '')}</h2>\n${html.replace(/<(\/?)h([2-5])\b/g, (_, end: string, n: string) => `<${end}h${Number(n) + 1}`)}`;
  }).filter(Boolean).join('\n');

/** A sentence of the war's own with the way from the page to the top of the pages put in. */
const fill = (html: string, top: string): string => html.replaceAll('{top}', top);

export interface Page {
  /** Where it is written under dist/, and so its address: "battles/gettysburg/index.html" is /battles/gettysburg/. */
  file: string;
  html: string;
  /** In the sitemap, or not (the 404 page). */
  listed: boolean;
}

/** A file copied beside the pages: a period picture from uncivil/src/assets/papers. */
export interface Copy {
  from: string;
  to: string;
}

/** A picture cut out of a sheet and made larger by whole pixels: someone's portrait. */
export interface Cut {
  from: string;
  x: number;
  y: number;
  w: number;
  h: number;
  scale: number;
  to: string;
}

/** Width and height of a picture, so that the page does not jump when it loads. */
export type SizeOf = (file: string) => { width: number; height: number } | null;

export { slug };

/** The campaigns on offer, in the order of the story. */
export const openPlans = (): Plan[] => PLANS.filter((p) => !notOffered(p.id) && p.battles);

/** The battles that can be played for now: those of the campaigns on offer, in the order they were fought. */
export const openBattles = (): Scenario[] => {
  const ids = new Set(openPlans().flatMap((p) => battlesIn(p.id).map((b) => b.id)));
  return BATTLES.filter((b) => ids.has(b.id));
};

/** The address of a page, from its file: "battles/index.html" is https://…/battles/. */
export const addressOf = (file: string): string => `${SITE}/${file.replace(/index\.html$/, '')}`;

/** From a page to the top of the site: "../../" two folders down. */
const up = (file: string): string => '../'.repeat(file.split('/').length - 1) || './';

const battleFile = (b: Scenario): string => `battles/${slug(b.title)}/index.html`;

/** The name of the picture of a battle's map on the site. A search engine reads the name of a picture too, so it says what is on it. */
const mapName = (b: Scenario): string => `${slug(b.title)}-map.jpg`;

/** The picture of a battle's map as the game draws it, kept in the repository (scripts/site-shots.ts takes them). */
export const shotOf = (b: Scenario): string => `${treeOf(b)}/site/shots/${slug(b.title)}.jpg`;

/** "July 1-3, 1863" as "July 1–3, 1863". */
const dates = (d: string): string => d.replace(/(\d) ?- ?(\d)/g, '$1–$2').replace(/ - /g, ' – ');

const year = (b: Scenario): string => warOf(b.firstSide).year.exec(b.date)?.[0] ?? '';

/** The battle as the books call it: "the Battle of Gettysburg", "the Battle of the Wilderness". */
const battleOf = (b: Scenario): string => {
  const plain = PAPERS[b.id]?.wikipedia.split('/').pop()?.replace(/_/g, ' ').replace(/\s*\(.*\)$/, '');
  return plain && /^(First |Second |Third )?(Battle|Siege|Bombardment)/.test(plain) ? `the ${decodeURIComponent(plain)}` : `the fight at ${b.title}`;
};

const STYLE = `
:root { color-scheme: dark; }
html { background: #0b1433; }
body { margin: 0; color: #fffdf0; font: 17px/1.55 Georgia, 'Times New Roman', serif; }
a { color: #ffd84a; }
a:hover { color: #fff; }
header, main, footer { box-sizing: border-box; max-width: 780px; margin: 0 auto; padding: 0 22px; }
header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 22px; padding-top: 18px; padding-bottom: 12px; border-bottom: 1px solid #33406b; }
header .brand { font-size: 22px; font-weight: bold; text-decoration: none; color: #fffdf0; }
header nav { display: flex; flex-wrap: wrap; gap: 4px 18px; }
main { padding-top: 8px; padding-bottom: 28px; }
h1 { margin: 22px 0 4px; font-size: 34px; line-height: 1.15; }
h2 { margin: 30px 0 8px; font-size: 23px; }
h3 { margin: 20px 0 6px; font-size: 18px; }
p, ul, ol { margin: 0 0 12px; }
ul, ol { padding-left: 22px; }
.when { margin: 0 0 14px; color: #c9d7f5; font-style: italic; }
.crumbs { margin: 14px 0 0; padding: 0; list-style: none; font-size: 14px; color: #c9d7f5; }
.crumbs li { display: inline; }
.crumbs li + li::before { content: ' › '; }
.play { display: inline-block; margin: 6px 0 10px; padding: 10px 20px; border: 2px solid #0b1433; outline: 2px solid #ffd84a; background: #ffd84a; color: #0b1433; font-weight: bold; text-decoration: none; }
.play:hover { background: #fff; color: #0b1433; }
figure { margin: 18px 0; }
figure img { display: block; max-width: 100%; height: auto; border: 1px solid #33406b; }
figcaption { margin-top: 6px; font-size: 14px; color: #c9d7f5; }
.sides { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 0 28px; }
.paper { margin: 12px 0; padding: 16px 20px; background: #f3ead2; color: #1c1a17; }
.paper h3 { margin: 0 0 2px; font-size: 26px; line-height: 1.1; text-align: center; }
.paper .deck { margin: 0 0 12px; font-style: italic; text-align: center; }
.paper a { color: #1c3f8f; }
.paper figcaption { color: #4a4438; }
.paper figure img { border-color: #1c1a17; }
.list { padding: 0; list-style: none; }
.list li { margin: 0 0 14px; }
.list .when { margin: 0; }
.table { overflow-x: auto; margin: 0 0 14px; }
table { border-collapse: collapse; font-size: 15px; }
th, td { padding: 4px 9px; border: 1px solid #33406b; text-align: left; vertical-align: top; }
thead th { background: #16214a; }
code { font-size: 0.9em; }
.contents { columns: 2; column-gap: 28px; }
@media (max-width: 560px) { .contents { columns: 1; } }
.entry { display: flex; flex-wrap: wrap; gap: 6px 18px; margin: 0 0 26px; }
.entry > img { flex: none; align-self: flex-start; border: 1px solid #33406b; image-rendering: pixelated; }
.entry > div { flex: 1 1 300px; min-width: 0; }
.entry h2, .entry h3 { margin: 0 0 2px; }
.entry .when { margin: 0 0 6px; }
blockquote { margin: 0 0 8px; padding-left: 12px; border-left: 3px solid #ffd84a; font-style: italic; }
.names { columns: 3; column-gap: 24px; padding: 0; list-style: none; font-size: 15px; }
@media (max-width: 700px) { .names { columns: 2; } }
@media (max-width: 440px) { .names { columns: 1; } }
.thumbs { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 18px 16px; padding: 0; list-style: none; font-size: 15px; }
.thumbs img { display: block; width: 100%; height: auto; margin-bottom: 4px; border: 1px solid #33406b; image-rendering: pixelated; }
.thumbs .when { display: block; margin: 0; font-size: 14px; }
.faces { padding: 0; list-style: none; }
.faces li { display: grid; grid-template-columns: 49px 1fr; gap: 10px; align-items: center; margin: 0 0 8px; }
.faces img { border: 1px solid #33406b; image-rendering: pixelated; }
.unit { display: flex; gap: 10px; margin: 0 0 8px; }
.unit figure { margin: 0; }
.unit img { width: 96px; height: 96px; border: 1px solid #33406b; background: #7fa650; image-rendering: pixelated; }
.unit figcaption { text-align: center; }
.facts { display: grid; grid-template-columns: max-content 1fr; gap: 2px 14px; margin: 0 0 12px; }
.facts dt { color: #c9d7f5; }
.facts dd { margin: 0; }
.tune { margin: 0 0 24px; }
.tune h3 { margin: 0 0 2px; }
.tune p { margin: 0 0 6px; }
audio { display: block; width: 100%; max-width: 480px; }
.next { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 20px; margin-top: 26px; }
footer { padding-top: 14px; padding-bottom: 30px; border-top: 1px solid #33406b; font-size: 14px; color: #c9d7f5; }
`.trim();

interface Head {
  file: string;
  title: string;
  description: string;
  /** Where the page is in the site, after the home page: [name, file] and last the page itself. */
  crumbs: [string, string][];
  image?: { file: string; alt: string; width: number; height: number };
  /** More for search engines, as schema.org objects. */
  data?: object[];
  noindex?: boolean;
}

/** A whole page: the head that search engines and shared links read, the top and bottom of the site, and the body in between. */
function page(head: Head, body: string): string {
  const url = addressOf(head.file);
  const top = up(head.file);
  const picture = head.image ? addressOf(head.image.file) : `${SITE}/social-card.png`;
  const trail = [[NAME, 'index.html'] as [string, string], ...head.crumbs];
  const graph = [
    {
      '@type': 'WebPage',
      '@id': `${url}#page`,
      url,
      name: head.title,
      description: head.description,
      inLanguage: 'en',
      isPartOf: { '@id': `${W.website}/#website` },
      breadcrumb: { '@id': `${url}#crumbs` },
      ...(head.image ? { primaryImageOfPage: { '@type': 'ImageObject', url: picture, width: head.image.width, height: head.image.height, caption: head.image.alt } } : {}),
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#crumbs`,
      itemListElement: trail.map(([name, file], i) => ({ '@type': 'ListItem', position: i + 1, name, item: addressOf(file) })),
    },
    ...(head.data ?? []),
  ];
  const link = (file: string) => (file === 'index.html' ? top : top + file.replace(/index\.html$/, ''));
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(head.title)}</title>
<meta name="description" content="${esc(head.description)}">
${head.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">\n<meta name="robots" content="index, follow, max-image-preview:large">`}
<meta name="theme-color" content="#0b1433">
<link rel="icon" type="image/png" sizes="48x48" href="${top}favicon-48.png">
<link rel="icon" type="image/png" sizes="192x192" href="${top}icon-192.png">
<link rel="apple-touch-icon" href="${top}apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:site_name" content="${NAME}">
<meta property="og:locale" content="en_US">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(head.title)}">
<meta property="og:description" content="${esc(head.description)}">
<meta property="og:image" content="${picture}">
${head.image ? `<meta property="og:image:width" content="${head.image.width}">\n<meta property="og:image:height" content="${head.image.height}">\n<meta property="og:image:alt" content="${esc(head.image.alt)}">` : '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">'}
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>
<style>${STYLE}</style>
</head>
<body>
<header>
<a class="brand" href="${top}">${NAME}</a>
<nav aria-label="Site"><a href="${top}">Play the game</a> <a href="${top}battles/">The battles</a> <a href="${top}commanders/">The commanders</a> <a href="${top}places/">The places</a> <a href="${top}units/">The units</a> <a href="${top}music/">The music</a> <a href="${top}rules/">How to play</a></nav>
</header>
<main>
<ol class="crumbs" aria-label="You are here">${trail.map(([name, file], i) => `<li>${i < trail.length - 1 ? `<a href="${link(file)}">${esc(name)}</a>` : esc(name)}</li>`).join('')}</ol>
${body}
</main>
<footer>
<p>${fill(W.footer, top)}</p>
</footer>
</body>
</html>
`;
}

/** "9 infantry, 3 cavalry, 2 artillery": what a side brings, the most numerous kind first. */
function forces(units: UnitSpec[]): string {
  const count = new Map<string, number>();
  for (const u of units) count.set(UNIT_STATS[u.type].label, (count.get(UNIT_STATS[u.type].label) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1]).map(([label, n]) => `${n} ${label.toLowerCase()}`).join(', ');
}

/** The campaigns on offer that a battle is part of. */
const plansWith = (b: Scenario): Plan[] => openPlans().filter((p) => p.battles!.includes(b.id) && (!b.onlySide || b.onlySide === p.side));

/** One battle's page. */
function battlePage(b: Scenario, all: Scenario[], sizeOf: SizeOf): { page: Page; copies: Copy[] } {
  const war = warOf(b.firstSide);
  const sides = sidesOf(war);
  enterEra(b.firstSide);
  const file = battleFile(b);
  const top = up(file);
  const paper = PAPERS[b.id];
  const fought = battleOf(b);
  const where = paper?.place ?? '';
  // the period picture that the game's newspaper prints with what really happened
  const shot = paper && realPicture(paper);
  const shotSize = shot ? sizeOf(`${war.tree}/src/assets/papers/${shot.file}.jpg`) : null;
  const photo = shot && shotSize ? { file: `battles/${slug(b.title)}/${shot.file}.jpg`, alt: shot.caption, ...shotSize } : undefined;
  // the map as the game draws it
  const mapSize = sizeOf(shotOf(b));
  const places = [...new Set((b.labels ?? []).map((l) => l.text))];
  const image = mapSize
    ? { file: `battles/${slug(b.title)}/${mapName(b)}`, alt: `The map of ${fought} in ${NAME}, a pixel art tactics game: ${war.battle.onMap(b)} on turn 1${places.length ? `, with ${places.slice(0, 3).join(', ')}` : ''}.`, ...mapSize }
    : undefined;
  const led = (side: Side | 'neutral') =>
    b.characters
      .filter((c) => c.side === side && c.id !== 'narrator')
      .map((c) => {
        const known = cast().get(c.id);
        const face = known && portraitCut(c.id);
        return `<li>${face ? `<img src="${top}${face.to}" width="49" height="63" loading="lazy" alt="${esc(`${known.person.character.name}: pixel art portrait`)}">` : '<span></span>'}<span>${known ? `<a href="${top}${personLink(c.id)}">${esc(c.name)}</a>` : esc(c.name)}${c.title ? `, ${esc(c.title)}` : ''}</span></li>`;
      })
      .join('\n');
  const here = placesOf(b);
  const shown = new Set(here.flatMap((p) => p.battles.find((x) => x.id === b.id)!.labels));
  const others = places.filter((l) => !shown.has(l));
  const unitsOf = (side: Side) => {
    const first = b.units.filter((u) => u.side === side);
    const later = b.reinforcements.filter((r) => r.side === side);
    // the commanders over a unit: Buford over the two cavalry brigades that open Gettysburg. Not the unit's own leader a second time.
    const over = (u: UnitSpec) =>
      b.characters
        .filter((c) => c.units?.includes(u.id) && !u.leader.includes(c.name.replace(/ "[^"]*"/, '').split(' ').at(-1)!))
        .map((c) => (cast().has(c.id) ? `<a href="${top}${personLink(c.id)}">${esc(c.name)}</a>` : esc(c.name)));
    const row = (u: UnitSpec) => {
      const notes = [u.leader ? esc(u.leader) : '', over(u).length ? `under ${over(u).join(' and ')}` : ''].filter(Boolean);
      return `<li>${esc(u.name)}${notes.length ? ` <span class="when">(${notes.join(', ')})</span>` : ''}</li>`;
    };
    // whoever is in the battle with no unit of their own: the general over the army, the staff, a visitor. Where they were is not known here, so it is not said.
    const everyUnit = new Set([...b.units, ...b.reinforcements.flatMap((r) => r.units)].map((u) => u.id));
    const apart = b.characters
      .filter((c) => c.side === side && c.id !== 'narrator' && !(c.units ?? []).some((u) => everyUnit.has(u)))
      .map((c) => `${cast().has(c.id) ? `<a href="${top}${personLink(c.id)}">${esc(c.name)}</a>` : esc(c.name)}${c.title ? ` (${esc(c.title)})` : ''}`);
    return (
      (apart.length ? `<p>With no unit of their own on the map: ${apart.join(', ')}.</p>\n` : '') +
      `<p>On the field at the start: ${forces(first)}.</p>\n<ul>\n${first.map(row).join('\n')}\n</ul>` +
      later.map((r) => `\n<p>Arriving on turn ${r.turn}: ${forces(r.units)}.</p>\n<ul>\n${r.units.map(row).join('\n')}\n</ul>`).join('')
    );
  };
  const orders = (side: Side) => {
    const lines = b.briefing[side] ?? [];
    const goals = lines.filter((l) => /^(VICTORY|DEFEAT):/.test(l));
    const rest = lines.filter((l) => !goals.includes(l));
    return (
      rest.map((l) => `<p>${esc(l)}</p>`).join('\n') +
      (goals.length ? `\n<ul>\n${goals.map((l) => `<li><strong>${l.startsWith('V') ? 'You win:' : 'You lose:'}</strong> ${esc(l.replace(/^(VICTORY|DEFEAT): /, ''))}</li>`).join('\n')}\n</ul>` : '')
    );
  };
  const playable = sides.filter((s) => !b.onlySide || b.onlySide === s);
  const at = all.indexOf(b);
  const before = all[at - 1];
  const after = all[at + 1];
  const named = fought.startsWith('the fight at ') ? b.title : fought.replace(/^the /, '');
  const title = `${named} (${year(b)}): play it free in your browser | ${NAME}`;
  const description = `Fight ${fought} (${dates(b.date)}) turn by turn, as ${playable.map((s) => war.as(b, s)).join(' or ')}: a free tactics game in your browser. ${b.blurb}`;
  const body = `<h1>${esc(b.title)}</h1>
<p class="when">${esc(dates(b.date))}${where ? ` · ${esc(where)}` : ''}</p>
<p>${esc(b.blurb)}</p>
<p>In ${NAME} you fight ${esc(fought)} on a map of ${b.width} by ${b.height} tiles, in ${b.turnLimit} turns${b.onlySide ? `, as the ${sideIn(b, b.onlySide).name} side` : ', from either side'}: against the computer${b.onlySide ? '' : ', against a friend on the same screen'}, or watching the computer fight itself.</p>
<p><a class="play" href="${top}${battleLink(b.title)}">Play ${esc(b.title)} now</a></p>
<p>The game opens on this battle, and asks ${b.onlySide ? 'how you want to play it' : 'which side you command'}.${plansWith(b).length ? ` Or meet it in a campaign: ${plansWith(b).map((p) => `${esc(p.name)} (${sideIn(null, p.side!).name})`).join(', ')}.` : ''}</p>
${image ? `<figure><img src="${mapName(b)}" width="${image.width}" height="${image.height}" alt="${esc(image.alt)}"><figcaption>${esc(b.title)} as the game opens: turn 1 of ${b.turnLimit}.</figcaption></figure>` : ''}
<h2>The commanders</h2>
<div class="sides">
${sides.map((s) => `<section><h3>${sideIn(b, s).name}</h3>\n<ul class="faces">\n${led(s)}\n</ul></section>`).join('\n')}
${led('neutral') ? `<section><h3>Others</h3>\n<ul class="faces">\n${led('neutral')}\n</ul></section>` : ''}
</div>
<h2>Your orders</h2>
<div class="sides">
${playable.map((s) => `<section><h3>As the ${sideIn(b, s).name}</h3>\n${orders(s)}</section>`).join('\n')}
</div>
<h2>The armies on the map</h2>
<p>${war.battle.units} What each kind of unit can do is on the page of <a href="${top}units/">the units</a>.</p>
<div class="sides">
${sides.map((s) => `<section><h3>${sideIn(b, s).name}</h3>\n${unitsOf(s)}</section>`).join('\n')}
</div>
${
  paper
    ? `<h2>What really happened</h2>
<div class="paper">
<h3>${esc(paper.history.headline)}</h3>
<p class="deck">${esc(paper.history.deck)}</p>
${paper.history.text.split(/\n\n+/).map((t) => `<p>${esc(t)}</p>`).join('\n')}
<p>${esc(paper.history.losses)}</p>
${photo ? `<figure><img src="${shot!.file}.jpg" width="${photo.width}" height="${photo.height}" loading="lazy" alt="${esc(photo.alt)}"><figcaption>${esc(photo.alt)}</figcaption></figure>` : ''}
<p>More about ${esc(fought)}: <a href="${esc(paper.wikipedia)}">Wikipedia</a>.</p>
</div>
<p>${war.battle.afterward}</p>`
    : ''
}
${
  here.length
    ? `<h2 id="places">Places on the map</h2>
<p>The map names these places of the real battlefield.</p>
${here
  .map(
    (p) => `<section class="entry" id="${p.id}">
${placeImage(p, top)}
<div>
<h3>${esc(p.name)}</h3>
<p class="when">${esc(p.where)}</p>
<p>${esc(p.about)}</p>
${p.own ? `<p><a href="${esc(p.wikipedia)}">${esc(p.name)} on Wikipedia</a></p>` : ''}
</div>
</section>`,
  )
  .join('\n')}`
    : ''
}
${others.length ? `${here.length ? '' : '<h2 id="places">Places on the map</h2>\n'}<p>${here.length ? 'Also named on the map' : 'Named on the map'}: ${esc(others.join(', '))}.</p>` : ''}
${tunesOf(b).length ? `<h2>The music</h2>\n<p>The battle opens with this tune. <a href="${top}music/">All the music of the game</a> can be heard on a page of its own.</p>\n${tunesOf(b).map((t) => tuneEntry(t, top)).join('\n')}` : ''}
<nav class="next" aria-label="Other battles">
<span>${before ? `← <a href="${top}${battleFile(before).replace(/index\.html$/, '')}">${esc(before.title)}</a>` : ''}</span>
<span><a href="${top}battles/">All the battles</a></span>
<span>${after ? `<a href="${top}${battleFile(after).replace(/index\.html$/, '')}">${esc(after.title)}</a> →` : ''}</span>
</nav>`;
  const data = paper ? [{ '@type': 'Thing', '@id': `${addressOf(file)}#battle`, name: named, sameAs: paper.wikipedia }] : [];
  const html = page({ file, title, description, crumbs: [['The battles', 'battles/index.html'], [b.title, file]], image, data }, body);
  const copies = [...(photo ? [{ from: `${war.tree}/src/assets/papers/${shot!.file}.jpg`, to: photo.file }] : []), ...(image ? [{ from: shotOf(b), to: image.file }] : [])];
  return { page: { file, html, listed: true }, copies };
}

/** Someone of the battles on offer: who they are, and what they are in each of those battles. */
interface Cast {
  person: Person;
  side: Side | 'neutral';
  roles: { battle: Scenario; title: string; units: string[] }[];
}

let theCast: Map<string, Cast> | null = null;

/** Everyone who speaks or leads in a battle on offer, by id, in the order of the People screen. Made-up people are left out. */
function cast(): Map<string, Cast> {
  if (theCast) return theCast;
  const battles = openBattles();
  theCast = new Map();
  for (const person of everyone()) {
    const id = person.character.id;
    const roles = battles.flatMap((battle) => {
      const ch = battle.characters.find((c) => c.id === id);
      const all = [...battle.units, ...battle.reinforcements.flatMap((r) => r.units)];
      return ch ? [{ battle, title: ch.title, units: (ch.units ?? []).flatMap((u) => all.find((x) => x.id === u)?.name ?? []) }] : [];
    });
    if (roles.length && person.wikipedia) theCast.set(id, { person, side: person.character.side, roles });
  }
  return theCast;
}

const PEOPLE_FILE: Record<Side | 'neutral', string> = { ...forEvery((s) => `commanders/${sideOnSite(s).folder}/index.html`), neutral: 'commanders/index.html' };

/** From the top of the site to someone's entry: "commanders/union/#grant". */
const personLink = (id: string): string => `${PEOPLE_FILE[cast().get(id)!.side].replace(/index\.html$/, '')}#${id}`;

/** Where someone's portrait is on the site, by their name: "commanders/joshua-l-chamberlain.png". */
const portraitFile = (id: string): string => `commanders/${slug(cast().get(id)!.person.character.name)}.png`;

/** Where a picture is in the repository, from the address that the game loads it by. */
const fromRoot = (url: string): string => url.slice(url.lastIndexOf('/', url.indexOf('/src/assets/') - 1) + 1);

/** A portrait as wide as this, or nearly: each pixel of the sheet becomes 2, 3 or 4. */
const PORTRAIT_WIDTH = 196;

/** Someone's portrait, cut from its sheet. Null for someone who is still drawn in code. */
function portraitCut(id: string): Cut | null {
  const at = portraitOf(id);
  if (!at) return null;
  return { from: fromRoot(at.url), x: at.x, y: at.y, w: at.w, h: at.h, scale: Math.max(1, Math.round(PORTRAIT_WIDTH / at.w)), to: portraitFile(id) };
}

/** "Union officer", "President of the United States" would need more than the game knows: the side says enough. */
const portraitAlt = (c: Cast): string => {
  const side = c.side === 'neutral' ? undefined : sideOnSite(c.side).label;
  return `${c.person.character.name}${side ? `, ${side}` : ''}: pixel art portrait from ${NAME}`;
};

/** One person: portrait, years, what they said, a story, and their part in each battle. */
function personEntry(c: Cast, top: string): string {
  const { person } = c;
  const id = person.character.id;
  const face = portraitCut(id);
  return `<section class="entry" id="${id}">
${face ? `<img src="${top}${face.to}" width="${(face.w * face.scale) / 2}" height="${(face.h * face.scale) / 2}" loading="lazy" alt="${esc(portraitAlt(c))}">` : ''}
<div>
<h2>${esc(person.character.name)}</h2>
${person.years ? `<p class="when">${esc(person.years)}</p>` : ''}
${person.story?.quote ? `<blockquote>“${esc(person.story.quote)}”</blockquote>` : ''}
${person.story ? `<p>${esc(person.story.note)}</p>` : ''}
<ul>
${c.roles.map((r) => `<li><a href="${top}${battleFile(r.battle).replace(/index\.html$/, '')}">${esc(r.battle.title)}</a>${r.title ? `: ${esc(r.title)}` : ''}${r.units.length ? `. On the map: ${esc(r.units.join(', '))}` : ''}</li>`).join('\n')}
</ul>
<p><a href="${esc(person.wikipedia!)}">${esc(person.character.name)} on Wikipedia</a></p>
</div>
</section>`;
}

/** The people of the battles: a page for each side, and one that lists them all. */
function peoplePages(): { pages: Page[]; cuts: Cut[] } {
  const all = [...cast().values()];
  const of = (side: Side | 'neutral') => all.filter((c) => c.side === side);
  const few = (side: Side) => {
    // the best known first: those in the most battles
    const known = [...of(side)].sort((a, b) => b.roles.length - a.roles.length).slice(0, 3).map((c) => c.person.character.name.replace(/ "[^"]*"/, ''));
    return `${known.slice(0, -1).join(', ')} and ${known.at(-1)}`;
  };
  const names = (side: Side | 'neutral', top: string) =>
    `<ul class="names">\n${of(side).map((c) => `<li><a href="${top}${personLink(c.person.character.id)}">${esc(c.person.character.name)}</a></li>`).join('\n')}\n</ul>`;
  const sidePage = (side: Side): Page => {
    const { heading, short } = sideOnSite(side);
    const other = sideOnSite(otherSide(side));
    const file = PEOPLE_FILE[side];
    const top = up(file);
    const mine = of(side);
    const words = sideOnSite(side).page(mine.length, few(side));
    const people = {
      '@type': 'ItemList',
      name: `${heading} in ${NAME}`,
      numberOfItems: mine.length,
      itemListElement: mine.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: { '@type': 'Person', name: c.person.character.name, url: `${addressOf(file)}#${c.person.character.id}`, sameAs: c.person.wikipedia, ...(portraitCut(c.person.character.id) ? { image: `${SITE}/${portraitFile(c.person.character.id)}` } : {}) },
      })),
    };
    const html = page(
      {
        file,
        title: words.title,
        description: words.description,
        crumbs: [['The commanders', PEOPLE_FILE.neutral], [short, file]],
        data: [people],
      },
      `<h1>${heading}</h1>
<p>${fill(words.intro, top)}</p>
<p><a class="play" href="${top}">Play the game</a> <a href="${top}commanders/${other.folder}/">${other.heading}</a></p>
${names(side, top)}
${mine.map((c) => personEntry(c, top)).join('\n')}`,
    );
    return { file, html, listed: true };
  };
  const file = PEOPLE_FILE.neutral;
  const top = up(file);
  const words = W.people({ all: all.length, of: { ...forEvery((s) => of(s).length), neutral: of('neutral').length } });
  const hub = page(
    {
      file,
      title: words.title,
      description: words.description,
      crumbs: [['The commanders', file]],
    },
    `<h1>The commanders</h1>
<p>${fill(words.intro, top)}</p>
<p><a class="play" href="${top}">Play the game</a></p>
${ALL_SIDES.map((s) => `<h2><a href="${top}${PEOPLE_FILE[s].replace(/index\.html$/, '')}">${sideOnSite(s).heading}</a></h2>\n<p>${of(s).length} people, among them ${esc(few(s))}.</p>\n${names(s, top)}`).join('\n')}
${of('neutral').length ? `<h2>Others</h2>\n${of('neutral').map((c) => personEntry(c, top).replace(/<(\/?)h2>/g, '<$1h3>')).join('\n')}` : ''}`,
  );
  return { pages: [{ file, html: hub, listed: true }, ...ALL_SIDES.map(sidePage)], cuts: all.flatMap((c) => portraitCut(c.person.character.id) ?? []) };
}

/** The places that a battle's map names, by name. */
const placesOf = (b: Scenario): Place[] => everyPlace().filter((p) => p.battles.some((x) => x.id === b.id));

/** From the top of the site to a place's picture. */
const placePicture = (p: Place): string => `places/${p.id}.png`;

const warOfPlace = (p: Place): WarOnSite => warOf(battleById(p.battles[0].id).firstSide);

const placeSource = (p: Place): string => `${warOfPlace(p).tree}/src/assets/places/${p.id}.png`;

/** The picture of a place, or nothing where the war has none of it: not every war has one for each place its maps name. */
const placeImage = (p: Place, top: string): string =>
  existsSync(join(dirname(fileURLToPath(import.meta.url)), '..', placeSource(p))) ? `<img src="${top}${placePicture(p)}" width="192" height="144" loading="lazy" alt="${esc(placeAlt(p))}">` : '';

const placeAlt = (p: Place): string => `${p.name}, ${p.where.replace(/^[A-Z]/, (c) => (/^(Near|In|On|At|North|South|East|West|Between|Outside|Above|Below|Across) /.test(p.where) ? c.toLowerCase() : c))}: pixel art from ${NAME}`;

/** Every place named on the maps of the battles on offer, with its picture and the way to what happened there. */
function placesPage(): { page: Page; copies: Copy[] } {
  const file = 'places/index.html';
  const top = up(file);
  const open = openBattles();
  const all = everyPlace().filter((p) => open.some((b) => p.battles.some((x) => x.id === b.id)));
  const words = W.places(all.length, all[0].name, all.at(-1)!.name);
  const html = page(
    {
      file,
      title: words.title,
      description: words.description,
      crumbs: [['The places', file]],
    },
    `<h1>The places</h1>
<p>${fill(words.intro, top)}</p>
<p><a class="play" href="${top}">Play the game</a></p>
${byWar((war) => `<ul class="thumbs">
${all
  .filter((p) => warOfPlace(p) === war)
  .map((p) => {
    const mine = open.filter((b) => p.battles.some((x) => x.id === b.id));
    return `<li id="${p.id}">${placeImage(p, top)}<strong>${esc(p.name)}</strong><span class="when">${esc(p.where)}</span>${mine.map((b) => `<a href="${top}${battleFile(b).replace(/index\.html$/, '')}#${p.id}">${esc(b.title)}</a>`).join(', ')}</li>`;
  })
  .join('\n')}
</ul>`)}`,
  );
  return { page: { file, html, listed: true }, copies: all.filter((p) => placeImage(p, top)).map((p) => ({ from: placeSource(p), to: placePicture(p) })) };
}

/** The list of battles by campaign, as HTML: on the battles page, and under the game on the home page (`top` is the way from there to the site's top). */
export function battleList(top: string, heading: 'h2' | 'h3'): string {
  const battles = openBattles();
  const seen = new Set<string>();
  const list = (plans: Plan[], heading: string) => plans
    .filter((p) => p.side && pairOf(p.side)[0] === p.side)
    .map((p) => {
      const twin = plans.find((q) => q.side === otherSide(p.side!) && q.numeral === p.numeral);
      const mine = battles.filter((b) => p.battles!.includes(b.id) || twin?.battles!.includes(b.id));
      const rows = mine
        .filter((b) => !seen.has(b.id) && seen.add(b.id))
        .map((b) => `<li><a href="${top}${battleFile(b).replace(/index\.html$/, '')}">${esc(b.title)}</a> <span class="when">${esc(dates(b.date))}${PAPERS[b.id] ? ` · ${esc(PAPERS[b.id].place)}` : ''}</span><br>${esc(b.blurb)}</li>`);
      return `<${heading}>${esc(p.name)}${twin ? ` and ${esc(twin.name)}` : ''}</${heading}>\n<p>${esc(p.about)}</p>\n<ul class="list">\n${rows.join('\n')}\n</ul>`;
    })
    .join('\n');
  if (!ERAS.length) return list(openPlans(), heading);
  // era by era, where there are several
  return ERAS.map((e) => `<${heading}>${esc(e.war)}</${heading}>\n${list(openPlans().filter((p) => p.of === e.id), `h${Number(heading[1]) + 1}`)}`).join('\n');
}

/** The set of unit pictures that the game shows unless another is chosen (USUAL_STYLE in src/ui/settings.ts), and its rows of frames for each side. */
const unitSheet = (war: WarOnSite): string => `${war.tree}/src/assets/units/sets/giants.png`;

const unitPicture = ({ side, people = side }: Wearer, type: UnitType): Cut => {
  const war = warOf(side);
  const sheet = SET_SHEETS.find((s) => s.peoples.includes(people))!;
  return { from: unitSheet(war), x: sheet.column(type as never) * SET_CELL, y: sheet.peoples.indexOf(people) * war.unitRows * SET_CELL, w: SET_CELL, h: SET_CELL, scale: 3, to: `units/${side}-${type}.png` };
};

/** The kinds of unit in the battles on offer: a picture for each side, what the kind can do, how to use it, and where it fights. */
function unitsPage(): { page: Page; cuts: Cut[] } {
  const file = 'units/index.html';
  const top = up(file);
  const battles = openBattles();
  const all = (b: Scenario) => [...b.units, ...b.reinforcements.flatMap((r) => r.units)];
  const kinds = (Object.keys(UNIT_NOTES) as UnitType[]).filter((t) => battles.some((b) => all(b).some((u) => u.type === t)));
  // a sentence about a battle that is put away is left out
  const away = BATTLES.filter((b) => !battles.includes(b)).map((b) => b.title);
  const range = (t: UnitType) => {
    const s = UNIT_STATS[t];
    return !s.maxRange ? 'does not attack' : s.minRange === s.maxRange ? `${s.maxRange} ${s.maxRange === 1 ? 'tile' : 'tiles'}` : `${s.minRange} to ${s.maxRange} tiles`;
  };
  /** Those of a kind's peoples whose side has it in some battle. */
  const wearers = (t: UnitType) => wearersOf(battles, t).filter(({ side }) => battles.some((b) => all(b).some((u) => u.type === t && u.side === side)));
  const entry = (t: UnitType) => {
    const s = UNIT_STATS[t];
    const also = UNIT_NOTES[t].also;
    const hit = hitOf(t);
    const ship = can(t, 'sails');
    const where = battles.filter((b) => all(b).some((u) => u.type === t));
    return `<section id="${t}">
<h3>${esc(s.label)}</h3>
<div class="unit">
${wearers(t).map(({ side, name }) => `<figure><img src="${side}-${t}.png" width="192" height="192" loading="lazy" alt="${esc(`${name} ${s.label.toLowerCase()}: pixel art from ${NAME}`)}"><figcaption>${name}</figcaption></figure>`).join('\n')}
</div>
<p>${esc(s.description)}${also && !away.some((title) => also.includes(title)) ? ` ${esc(also)}` : ''}</p>
<dl class="facts">
<dt>Moves</dt><dd>${s.move} tiles a turn ${ship ? 'on deep water' : 'on open ground'}</dd>
<dt>Range</dt><dd>${range(t)}</dd>
${hit ? `<dt>Base damage</dt><dd>${damageSaid(hit)}${versusSaid(t).length ? ` (${esc(versusSaid(t).join(', '))})` : ''}</dd>\n<dt>Armor</dt><dd>${hit.armor}</dd>\n<dt>Toughness</dt><dd>${hit.toughness}</dd>` : ''}
${s.maxRange ? `<dt>Moves and attacks in one turn</dt><dd>${s.indirect ? 'no' : 'yes'}</dd>` : ''}
<dt>Takes objectives</dt><dd>${s.canCapture ? 'yes' : 'no'}</dd>
${s.nerve && !ship ? `<dt>Nerve</dt><dd>holds ${s.nerve} times in 10 when it is hit hard</dd>` : ''}
</dl>
<ul>
${UNIT_NOTES[t].tips.map((tip) => `<li>${esc(tip)}</li>`).join('\n')}
</ul>
<p>${where.length === battles.length ? 'In every battle.' : `In ${where.length} of the ${battles.length} battles: ${where.map((b) => `<a href="${top}${battleFile(b).replace(/index\.html$/, '')}">${esc(b.title)}</a>`).join(', ')}.`}</p>
</section>`;
  };
  const labels = kinds.map((t) => UNIT_STATS[t].label.toLowerCase());
  const words = W.units(labels);
  const html = page(
    {
      file,
      title: words.title,
      description: words.description,
      crumbs: [['The units', file]],
    },
    `<h1>The units</h1>
<p>${fill(words.intro, top)}</p>
<p><a class="play" href="${top}">Play the game</a></p>
${byWar((war) => {
  const its = kinds.filter((t) => warOf(wearers(t)[0].side) === war);
  return UNIT_GROUPS.filter((g) => its.some((t) => UNIT_NOTES[t].group === g))
    .map((g) => `<h2>${esc(g)}</h2>\n${its.filter((t) => UNIT_NOTES[t].group === g).map(entry).join('\n')}`)
    .join('\n');
})}${W.unitsEnd ? `\n<p>${W.unitsEnd}</p>` : ''}`,
  );
  const cuts = kinds.flatMap((t) => wearers(t).map((w) => unitPicture(w, t)));
  return { page: { file, html, listed: true }, cuts };
}

/** The war that has a tune: the sets of tunes are in the order of the wars (@setting/audio/tuneSets). */
const warOfTune = (t: TuneDef): WarOnSite => WARS[Math.max(0, TUNE_SETS.findIndex((s) => tunesIn(s.eras[0] ?? null).includes(t)))];

/** Where a tune's recording is in the repository, and from the top of the site. */
export const tuneSource = (t: TuneDef): string => `${warOfTune(t).tree}/site/music/${slug(t.title)}.m4a`;
const tuneFile = (t: TuneDef): string => `music/${slug(t.title)}.m4a`;
const root = fileURLToPath(new URL('..', import.meta.url));
/** With a mark of what is in the recording, so that no browser goes on playing the one it kept after the tune was recorded again. */
export const tuneLink = (t: TuneDef): string => `${tuneFile(t)}?v=${createHash('sha256').update(readFileSync(join(root, tuneSource(t)))).digest('hex').slice(0, 8)}`;

/** What a recording was made from. When it differs from what made.json says, the tune has changed since, and has to be recorded again. */
export const madeFrom = (t: TuneDef): string => createHash('sha256').update(JSON.stringify([t.bpm, t.style, t.fiddle ?? false, t.abc, t.harmony ?? '', ...(t.band ? [t.band] : [])])).digest('hex').slice(0, 16);

/** The tunes that a battle opens with. */
const tunesOf = (b: Scenario): TuneDef[] => PLAYED_TUNES.filter((t) => t.places?.includes(b.id));



const tuneEntry = (t: TuneDef, top: string): string => `<section class="tune" id="${t.id}">
<h3>${esc(t.title)}</h3>
<p>${esc(t.note)}</p>
<p class="when">${esc(warOfTune(t).players[t.style] ?? '')}</p>
<audio controls preload="none" src="${top}${tuneLink(t)}" aria-label="${esc(t.title)}"><a href="${top}${tuneLink(t)}">${esc(t.title)}</a></audio>
</section>`;

/** The music, to be heard without the game. */
function musicPage(): { page: Page; copies: Copy[] } {
  const file = 'music/index.html';
  const top = up(file);
  const words = W.music(PLAYED_TUNES.length);
  const groups: [string, (t: TuneDef) => boolean][] = [
    ['On the menus', (t) => t.where === 'menus' || t.where === 'idle'],
    ['On a campaign', (t) => t.where === 'campaign'],
    ['In battle', (t) => !t.where || t.where === 'battle'],
    ['When it is over', (t) => t.where === 'defeat' || t.where === 'costly'],
  ];
  const data = [
    {
      '@type': 'ItemList',
      name: `The music of ${NAME}`,
      numberOfItems: PLAYED_TUNES.length,
      itemListElement: PLAYED_TUNES.map((t, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'AudioObject', name: t.title, description: t.note, contentUrl: `${SITE}/${tuneLink(t)}`, encodingFormat: 'audio/mp4' } })),
    },
  ];
  const html = page(
    { file, title: words.title, description: words.description, crumbs: [['The music', file]], data },
    `<h1>The music</h1>
<p>${fill(words.intro, top)}</p>
<p><a class="play" href="${top}">Play the game</a></p>
${byWar((war) =>
  groups
    .map(([name, here]) => [name, PLAYED_TUNES.filter((t) => here(t) && warOfTune(t) === war)] as const)
    .filter(([, tunes]) => tunes.length)
    .map(([name, tunes]) => `<h2>${name}</h2>\n${tunes.map((t) => tuneEntry(t, top)).join('\n')}`)
    .join('\n'),
)}`,
  );
  return { page: { file, html, listed: true }, copies: PLAYED_TUNES.map((t) => ({ from: tuneSource(t), to: tuneFile(t) })) };
}

/** What a page was when it last changed: kept on the site itself (site-pages.json), so that the next build can tell. */
export type Dates = Record<string, { hash: string; date: string }>;

/**
 * The day each page last changed, for the sitemap: today for a page that is new or differs from the one on the site, and otherwise the day it had.
 * A search engine goes by these days only while they are true, so a page that did not change must not look new with every build.
 * `texts` is each file with what it says; `before` what the site has now, or null if that could not be read.
 */
export function datesOf(texts: Record<string, string>, before: Dates | null, today: string): Dates {
  const out: Dates = {};
  for (const [file, text] of Object.entries(texts)) {
    const hash = createHash('sha256').update(text).digest('hex').slice(0, 16);
    const was = before?.[file];
    out[file] = { hash, date: was && was.hash === hash && /^\d{4}-\d{2}-\d{2}$/.test(was.date) && was.date <= today ? was.date : today };
  }
  return out;
}

/** Where the notes are for whoever wants to read one that the site has no page for. */
const SOURCE = 'https://github.com/luck3y/uncivil/blob/main/';

/** The part of RULES.md that holds for every game. */
export const BOTH = 'The rules of every battle';

/**
 * How to play: the first steps in a few lines, then the rule book. `rules` is RULES.md. Left out of it: its first lines, which are for whoever
 * changes a rule, the part of the other game, the tables of every battle (the battles have pages of their own), the battles that are put away, and the
 * last part, which is not to be given away.
 */
export function rulesPage(rules: string): Page {
  const file = 'rules/index.html';
  // the book has a part for every battle, then one for each war, and a last one: headings with one #, and chapters with two
  const parts = new Map(rules.replace(/\r\n/g, '\n').split(/\n(?=# )/).map((p) => [/^# (.*)$/m.exec(p)![1], p.split(/\n(?=## )/).slice(1)]));
  const chaptersOf = (part: string) => {
    const found = parts.get(part)?.filter((c) => !/^## \d+\. (The battles|The ancient battles)\n/.test(c));
    if (!found?.length) throw new Error(`RULES.md has no part "${part}"`);
    return found;
  };
  const own = W.rules.chapters === 'all' ? null : W.rules.chapters;
  const shared = chaptersOf(BOTH);
  const parted = [W.rules.part].flat().flatMap(chaptersOf);
  const kept = own ? [] : [...shared, ...parted];
  // of the chapter that only some units use, its list
  const extra = own && shared.find((p) => /^## \d+\. What only some units can do/.test(p))?.replace(/^[\s\S]*?\n(?=1\. )/, '');
  if (own && !extra) throw new Error('RULES.md has no chapter of what only some units can do');
  // in a table that goes by battle, those that are put away are left out
  const away = BATTLES.filter((b) => !openBattles().includes(b)).map((b) => `| ${b.title} |`);
  const body = (extra ? [extra, ...parted.map((p) => p.replace(/^## \d+\. /, '## '))] : kept).join('\n').split('\n').filter((l) => !away.some((row) => l.startsWith(row))).join('\n');
  const here = new Set([...body.matchAll(/^#{2,5} (.*)$/gm)].map((m) => anchorOf(m[1])));
  const link = (href: string): string | null => (href.startsWith('#') ? (here.has(href.slice(1)) ? href : null) : /^https?:/.test(href) ? href : /^[A-Z]+\.md$/.test(href) ? SOURCE + href : null);
  const chapters = kept.map((p) => /^## (.*)$/m.exec(p)![1]);
  const html = page(
    {
      file,
      title: W.rules.title,
      description: W.rules.description,
      crumbs: [['How to play', file]],
    },
    `<h1>How to play ${NAME}</h1>
<p>${W.rules.intro}</p>
<p><a class="play" href="../">Play the game</a></p>
<h2 id="first-steps">The first steps</h2>
<ol>
${W.rules.steps.map((step) => `<li>${step}</li>`).join('\n')}
</ol>
<p>${W.rules.tutorial}</p>
${
  own
    ? `<h2 id="the-rules">${esc(own.heading)}</h2>\n<p>${own.intro}</p>`
    : `<h2 id="the-rule-book">The rule book</h2>
<ol class="contents">
${chapters.map((c) => `<li value="${parseInt(c, 10)}"><a href="#${anchorOf(c)}">${esc(c.replace(/^\d+\. /, ''))}</a></li>`).join('\n')}
</ol>`
}
${markdown(body, link, 1)}`,
  );
  return { file, html, listed: true };
}

/** What changed in each version, the latest first. `changes` is CHANGES.md, without its first lines, which say where the list is kept. */
export function changesPage(changes: string, say: NonNullable<typeof W.changes>): Page {
  const file = 'changes/index.html';
  const body = changes.replace(/\r\n/g, '\n').split(/\n(?=## )/).slice(1).join('\n');
  const versions = [...body.matchAll(/^## (.*)$/gm)].map((m) => m[1].trim());
  const words = say(esc(versions[0]));
  const html = page(
    {
      file,
      title: words.title,
      description: words.description,
      crumbs: [['Changes', file]],
    },
    `<h1>What is new in ${NAME}</h1>
<p>${words.intro}</p>
<p><a class="play" href="../">Play the game</a></p>
${markdown(body, (href) => (/^https?:/.test(href) ? href : null))}`,
  );
  return { file, html, listed: true };
}

/** Every page, and the pictures that go with them. `rules` is RULES.md, `changes` CHANGES.md. */
export function sitePages(sizeOf: SizeOf, rules: string, changes: string): { pages: Page[]; copies: Copy[]; cuts: Cut[] } {
  const people = peoplePages();
  const places = placesPage();
  const units = unitsPage();
  const tunes = musicPage();
  const battles = openBattles();
  const made = battles.map((b) => battlePage(b, battles, sizeOf));
  const first = battles[0];
  const last = battles[battles.length - 1];
  const words = W.battles(battles.length, first, last, [year(first), year(last)]);
  const index = page(
    {
      file: 'battles/index.html',
      title: words.title,
      description: words.description,
      crumbs: [['The battles', 'battles/index.html']],
    },
    `<h1>The battles</h1>
<p>${fill(words.intro, '../')}</p>
<p><a class="play" href="../">Play the game</a></p>
${battleList('../', 'h2')}`,
  );
  const lost = W.lost && page(
    { file: '404.html', title: `Nothing at this address | ${NAME}`, description: W.lost, crumbs: [['Not found', '404.html']], noindex: true },
    `<h1>Nothing at this address</h1>
<p>There is no page here. The game is on the first page of the site, and the battles have pages of their own.</p>
<p><a class="play" href="/">Play the game</a></p>
<p><a href="/battles/">The battles</a> · <a href="/commanders/">The commanders</a> · <a href="/places/">The places</a> · <a href="/units/">The units</a> · <a href="/music/">The music</a> · <a href="/rules/">How to play</a> · <a href="/changes/">Changes</a></p>`,
  )
    // the 404 page is shown at any address, so everything on it is linked from the top of the site
    .replace(/(href|src)="\.\//g, '$1="/');
  return {
    pages: [{ file: 'battles/index.html', html: index, listed: true }, ...made.map((m) => m.page), ...people.pages, places.page, units.page, tunes.page, rulesPage(rules), ...(W.changes ? [changesPage(changes, W.changes)] : []), ...(lost ? [{ file: '404.html', html: lost, listed: false }] : [])],
    copies: [...made.flatMap((m) => m.copies), ...places.copies, ...tunes.copies],
    cuts: [...people.cuts, ...units.cuts],
  };
}

/** The sitemap: the game's page and every page listed. `today` is the day of this build: the game changes with every one. */
export function siteMap(pages: Page[], dates: Dates): string {
  const files = ['index.html', ...pages.filter((p) => p.listed).map((p) => p.file)];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${files.map((f) => `  <url>\n    <loc>${esc(addressOf(f))}</loc>\n    <lastmod>${dates[f].date}</lastmod>\n  </url>`).join('\n')}
</urlset>
`;
}

/** The home page as built, with what only the build knows: the battles under the game, and the version and day for search engines. */
export function finishHome(html: string, version: string, today: string, sizeOf: SizeOf): string {
  for (const mark of ['<!-- site:picture -->', '<!-- site:battles -->', '"softwareVersion": ""', '"dateModified": ""']) if (!html.includes(mark)) throw new Error(`index.html has no ${mark}`);
  const shown = openBattles().find((b) => b.id === W.shown);
  const size = shown && sizeOf(shotOf(shown));
  const picture = shown && size
    ? `<figure><img src="battles/${slug(shown.title)}/${mapName(shown)}" width="${size.width}" height="${size.height}" loading="lazy" alt="${esc(W.homePicture(battleOf(shown)))}"><figcaption>${esc(shown.title)}, ${esc(dates(shown.date))}, as the game opens it.</figcaption></figure>`
    : '';
  return html
    .replace('<!-- site:picture -->', picture)
    .replace('<!-- site:battles -->', battleList('./', 'h3'))
    .replace('"softwareVersion": ""', `"softwareVersion": ${JSON.stringify(version)}`)
    .replace('"dateModified": ""', `"dateModified": ${JSON.stringify(today)}`);
}

/** Width and height of a JPEG file, read from its header. */
export const jpegSize: SizeOf = (file) => {
  if (!existsSync(file)) return null;
  const b = readFileSync(file);
  for (let i = 2; i < b.length && b[i] === 0xff; i += 2 + b.readUInt16BE(i + 2)) {
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
  }
  throw new Error(`${file} is not a JPEG`);
};

// run as a script: write it all into dist/
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  // where the game was built: another war says where (vite.config.ts)
  const dist = process.argv[2] ?? join(root, 'dist');
  if (!existsSync(join(dist, 'index.html'))) throw new Error(`${dist} has no index.html: build the game first`);
  const today = new Date().toISOString().slice(0, 10);
  const { pages, copies, cuts } = sitePages((file) => jpegSize(join(root, file)), readFileSync(join(root, 'RULES.md'), 'utf8'), readFileSync(join(root, 'CHANGES.md'), 'utf8'));
  const write = (file: string, text: string) => {
    mkdirSync(dirname(join(dist, file)), { recursive: true });
    writeFileSync(join(dist, file), text);
  };
  for (const p of pages) write(p.file, p.html);
  for (const c of copies) {
    mkdirSync(dirname(join(dist, c.to)), { recursive: true });
    copyFileSync(join(root, c.from), join(dist, c.to));
  }
  const sheets = new Map<string, Pixels>();
  for (const c of cuts) {
    if (!sheets.has(c.from)) sheets.set(c.from, readPng(readFileSync(join(root, c.from))));
    mkdirSync(dirname(join(dist, c.to)), { recursive: true });
    writeFileSync(join(dist, c.to), writePng(cut(sheets.get(c.from)!, c, c.scale)));
  }
  // the home page without its day, which is the answer: the page changed if anything else in it did
  const home = (day: string) => finishHome(readFileSync(join(dist, 'index.html'), 'utf8'), process.env.npm_package_version ?? '', day, (file) => jpegSize(join(root, file)));
  // only the build that is published asks the site what it has: a build on a desk is never seen by a search engine
  let before: Dates | null = null;
  if (process.env.GITHUB_ACTIONS) {
    try {
      const got = await fetch(`${SITE}/site-pages.json`, { signal: AbortSignal.timeout(10000) });
      if (got.ok) before = (await got.json()) as Dates;
    } catch {
      // the pages all get today's date
    }
  }
  const dates = datesOf({ 'index.html': home(''), ...Object.fromEntries(pages.filter((p) => p.listed).map((p) => [p.file, p.html])) }, before, today);
  write('site-pages.json', JSON.stringify(dates));
  write('sitemap.xml', siteMap(pages, dates));
  write('index.html', home(dates['index.html'].date));
  console.log(`site: ${pages.length} pages, ${copies.length + cuts.length} pictures, sitemap.xml (${Object.values(dates).filter((d) => d.date === today).length} pages new or changed${before ? '' : ': the days of the pages before were not read'})`);
}
