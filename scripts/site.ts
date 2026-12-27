// The pages of the site that are plain HTML, for search engines and for anyone who wants to read before playing.
// The game itself is drawn on a canvas, which a search engine cannot read: these pages say in words what is in it.
//
//   npm run build   -> writes them into dist/ after the game is built (the last step of the build)
//
// Everything is made from the game's own data, so a page cannot say what the game does not have:
//   battles/                 the battles that can be played for now, by campaign (src/scenario/openPlans.ts)
//   battles/<name>/          one page for each: what it is, who fights, how it is won, what really happened
//   404.html                 for an address that is not there
//   sitemap.xml              every page, for search engines; robots.txt (in public/) points to it
// and in dist/index.html the list of battles under the game, and the version in what it tells search engines.

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { UNIT_STATS } from '../src/engine/data';
import type { Scenario, Side, UnitSpec } from '../src/engine/types';
import { battlesIn, PLANS, type Plan } from '../src/scenario/campaigns';
import { BATTLES } from '../src/scenario/index';
import { notOffered } from '../src/scenario/openPlans';
import { PAPERS, realPicture } from '../src/scenario/papers';
import { everyone } from '../src/scenario/people';

/** The battle whose map is pictured on the home page. */
const SHOWN = 'gettysburg-1863';

/** Where the site is. The canonical address of every page begins with it. */
export const SITE = 'https://uncivil.zaptillion.net';
export const NAME = 'Most Uncivil';

export interface Page {
  /** Where it is written under dist/, and so its address: "battles/gettysburg/index.html" is /battles/gettysburg/. */
  file: string;
  html: string;
  /** In the sitemap, or not (the 404 page). */
  listed: boolean;
}

/** A file copied beside the pages: a period picture from src/assets/papers. */
export interface Copy {
  from: string;
  to: string;
}

/** Width and height of a picture, so that the page does not jump when it loads. */
export type SizeOf = (file: string) => { width: number; height: number } | null;

const SIDES: Side[] = ['union', 'confederate'];
const SIDE_NAME: Record<Side, string> = { union: 'Union', confederate: 'Confederate' };
/** "as the Union or the Confederacy". */
const AS: Record<Side, string> = { union: 'the Union', confederate: 'the Confederacy' };

/** Text as HTML. */
export const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** "Gaines's Mill" as "gaines-mill", for an address. */
export const slug = (title: string): string =>
  title.toLowerCase().replace(/s['’]s\b/g, 's').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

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

/** The picture of a battle's map as the game draws it, kept in the repository (scripts/site-shots.ts takes them). */
export const shotOf = (b: Scenario): string => `site/shots/${slug(b.title)}.jpg`;

/** "July 1-3, 1863" as "July 1–3, 1863". */
const dates = (d: string): string => d.replace(/(\d) ?- ?(\d)/g, '$1–$2').replace(/ - /g, ' – ');

const year = (b: Scenario): string => /\d{4}/.exec(b.date)?.[0] ?? '';

/** The battle as the books call it: "the Battle of Gettysburg", "the Battle of the Wilderness". */
const battleOf = (b: Scenario): string => {
  const plain = PAPERS[b.id]?.wikipedia.split('/').pop()?.replace(/_/g, ' ').replace(/\s*\(.*\)$/, '');
  return plain && /^(First |Second |Third )?(Battle|Siege|Bombardment)/.test(plain) ? `the ${decodeURIComponent(plain)}` : b.title;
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
      isPartOf: { '@id': `${SITE}/#website` },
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
<nav aria-label="Site"><a href="${top}">Play the game</a> <a href="${top}battles/">The battles</a></nav>
</header>
<main>
<ol class="crumbs" aria-label="You are here">${trail.map(([name, file], i) => `<li>${i < trail.length - 1 ? `<a href="${link(file)}">${esc(name)}</a>` : esc(name)}</li>`).join('')}</ol>
${body}
</main>
<footer>
<p>${NAME} is a free turn-based tactics game of the American Civil War. It plays in a browser, on a computer or a phone, with nothing to download and no account. <a href="${top}">Play it here.</a></p>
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
  const file = battleFile(b);
  const top = up(file);
  const paper = PAPERS[b.id];
  const people = new Map(everyone().map((p) => [p.character.id, p]));
  const fought = battleOf(b);
  const where = paper?.place ?? '';
  // the period picture that the game's newspaper prints with what really happened
  const shot = paper && realPicture(paper);
  const shotSize = shot ? sizeOf(`src/assets/papers/${shot.file}.jpg`) : null;
  const photo = shot && shotSize ? { file: `battles/${slug(b.title)}/${shot.file}.jpg`, alt: shot.caption, ...shotSize } : undefined;
  // the map as the game draws it
  const mapSize = sizeOf(shotOf(b));
  const places = [...new Set((b.labels ?? []).map((l) => l.text))];
  const image = mapSize
    ? { file: `battles/${slug(b.title)}/map.jpg`, alt: `The map of ${fought} in ${NAME}, a pixel art tactics game: Union and Confederate units on turn 1${places.length ? `, with ${places.slice(0, 3).join(', ')}` : ''}.`, ...mapSize }
    : undefined;
  const led = (side: Side) =>
    b.characters
      .filter((c) => c.side === side)
      .map((c) => {
        const wiki = people.get(c.id)?.wikipedia;
        return `<li>${wiki ? `<a href="${esc(wiki)}">${esc(c.name)}</a>` : esc(c.name)}${c.title ? `, ${esc(c.title)}` : ''}</li>`;
      })
      .join('\n');
  const unitsOf = (side: Side) => {
    const first = b.units.filter((u) => u.side === side);
    const later = b.reinforcements.filter((r) => r.side === side);
    const row = (u: UnitSpec) => `<li>${esc(u.name)}${u.leader ? ` <span class="when">(${esc(u.leader)})</span>` : ''}</li>`;
    return (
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
  const playable = SIDES.filter((s) => !b.onlySide || b.onlySide === s);
  const at = all.indexOf(b);
  const before = all[at - 1];
  const after = all[at + 1];
  const named = fought.replace(/^the /, '');
  const title = `${named} (${year(b)}): play it free in your browser | ${NAME}`;
  const description = `Fight ${fought} (${dates(b.date)}) turn by turn, as ${playable.map((s) => AS[s]).join(' or ')}: a free tactics game in your browser. ${b.blurb}`;
  const body = `<h1>${esc(b.title)}</h1>
<p class="when">${esc(dates(b.date))}${where ? ` · ${esc(where)}` : ''}</p>
<p>${esc(b.blurb)}</p>
<p>In ${NAME} you fight ${esc(fought)} on a map of ${b.width} by ${b.height} tiles, in ${b.turnLimit} turns${b.onlySide ? `, as the ${SIDE_NAME[b.onlySide]} side` : ', from either side'}: against the computer${b.onlySide ? '' : ', against a friend on the same screen'}, or watching the computer fight itself.</p>
<p><a class="play" href="${top}">Play ${esc(b.title)} now</a></p>
<p>The game opens on its main menu. Choose <strong>Play game</strong>, then <strong>Select battle</strong> and ${esc(b.title)}${plansWith(b).length ? `, or meet it in a campaign: ${plansWith(b).map((p) => `${esc(p.name)} (${SIDE_NAME[p.side!]})`).join(', ')}` : ''}.</p>
${image ? `<figure><img src="map.jpg" width="${image.width}" height="${image.height}" alt="${esc(image.alt)}"><figcaption>${esc(b.title)} as the game opens: turn 1 of ${b.turnLimit}.</figcaption></figure>` : ''}
<h2>The commanders</h2>
<div class="sides">
${SIDES.map((s) => `<section><h3>${SIDE_NAME[s]}</h3>\n<ul>\n${led(s)}\n</ul></section>`).join('\n')}
</div>
<h2>Your orders</h2>
<div class="sides">
${playable.map((s) => `<section><h3>As the ${SIDE_NAME[s]}</h3>\n${orders(s)}</section>`).join('\n')}
</div>
<h2>The armies on the map</h2>
<p>Each unit is a brigade, a regiment, a group of cannon or a ship of the real battle, under the officer who led it.</p>
<div class="sides">
${SIDES.map((s) => `<section><h3>${SIDE_NAME[s]}</h3>\n${unitsOf(s)}</section>`).join('\n')}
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
<p>In the game the battle may end differently. A newspaper reports your result afterwards, and historical mode shows where each unit really went.</p>`
    : ''
}
${b.labels?.length ? `<h2>Places on the map</h2>\n<p>${esc([...new Set(b.labels.map((l) => l.text))].join(', '))}.</p>` : ''}
<nav class="next" aria-label="Other battles">
<span>${before ? `← <a href="${top}${battleFile(before).replace(/index\.html$/, '')}">${esc(before.title)}</a>` : ''}</span>
<span><a href="${top}battles/">All the battles</a></span>
<span>${after ? `<a href="${top}${battleFile(after).replace(/index\.html$/, '')}">${esc(after.title)}</a> →` : ''}</span>
</nav>`;
  const data = paper ? [{ '@type': 'Thing', '@id': `${addressOf(file)}#battle`, name: fought.replace(/^the /, ''), sameAs: paper.wikipedia }] : [];
  const html = page({ file, title, description, crumbs: [['The battles', 'battles/index.html'], [b.title, file]], image, data }, body);
  const copies = [...(photo ? [{ from: `src/assets/papers/${shot!.file}.jpg`, to: photo.file }] : []), ...(image ? [{ from: shotOf(b), to: image.file }] : [])];
  return { page: { file, html, listed: true }, copies };
}

/** The list of battles by campaign, as HTML: on the battles page, and under the game on the home page (`top` is the way from there to the site's top). */
export function battleList(top: string, heading: 'h2' | 'h3'): string {
  const battles = openBattles();
  const seen = new Set<string>();
  return openPlans()
    .filter((p) => p.side === 'union')
    .map((p) => {
      const twin = openPlans().find((q) => q.side === 'confederate' && q.numeral === p.numeral);
      const mine = battles.filter((b) => p.battles!.includes(b.id) || twin?.battles!.includes(b.id));
      const rows = mine
        .filter((b) => !seen.has(b.id) && seen.add(b.id))
        .map((b) => `<li><a href="${top}${battleFile(b).replace(/index\.html$/, '')}">${esc(b.title)}</a> <span class="when">${esc(dates(b.date))}${PAPERS[b.id] ? ` · ${esc(PAPERS[b.id].place)}` : ''}</span><br>${esc(b.blurb)}</li>`);
      return `<${heading}>${esc(p.name)}${twin ? ` and ${esc(twin.name)}` : ''}</${heading}>\n<p>${esc(p.about)}</p>\n<ul class="list">\n${rows.join('\n')}\n</ul>`;
    })
    .join('\n');
}

/** Every page, and the pictures that go with them. */
export function sitePages(sizeOf: SizeOf): { pages: Page[]; copies: Copy[] } {
  const battles = openBattles();
  const made = battles.map((b) => battlePage(b, battles, sizeOf));
  const first = battles[0];
  const last = battles[battles.length - 1];
  const index = page(
    {
      file: 'battles/index.html',
      title: `The ${battles.length} Civil War battles you can play, ${first.title} to ${last.title.replace(/ Court House$/, '')} | ${NAME}`,
      description: `The ${battles.length} battles of the American Civil War in ${NAME}, from ${first.title} (${year(first)}) to ${last.title} (${year(last)}): what each one is, who fights it, and how it is won. Free to play in your browser.`,
      crumbs: [['The battles', 'battles/index.html']],
    },
    `<h1>The battles</h1>
<p>${NAME} has ${battles.length} battles of the American Civil War to play for now, in the order they were fought in Virginia, Maryland and Pennsylvania between ${year(first)} and ${year(last)}. The Union leads the Army of the Potomac through them in three campaigns, and the Confederacy the Army of Northern Virginia. Each battle can also be fought by itself, from either side. More battles, in the West and at sea, come back with their campaigns.</p>
<p><a class="play" href="../">Play the game</a></p>
${battleList('../', 'h2')}`,
  );
  const lost = page(
    { file: '404.html', title: `Nothing at this address | ${NAME}`, description: `There is no page at this address. ${NAME} is a free tactics game of the American Civil War.`, crumbs: [['Not found', '404.html']], noindex: true },
    `<h1>Nothing at this address</h1>
<p>There is no page here. The game is on the first page of the site, and the battles have pages of their own.</p>
<p><a class="play" href="/">Play the game</a></p>
<p><a href="/battles/">The battles</a></p>`,
  )
    // the 404 page is shown at any address, so everything on it is linked from the top of the site
    .replace(/(href|src)="\.\//g, '$1="/');
  return {
    pages: [{ file: 'battles/index.html', html: index, listed: true }, ...made.map((m) => m.page), { file: '404.html', html: lost, listed: false }],
    copies: made.flatMap((m) => m.copies),
  };
}

/** The sitemap: the game's page and every page listed. `today` is the day of this build: the game changes with every one. */
export function siteMap(pages: Page[], today: string): string {
  const urls = [`${SITE}/`, ...pages.filter((p) => p.listed).map((p) => addressOf(p.file))];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>\n    <loc>${esc(u)}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n')}
</urlset>
`;
}

/** The home page as built, with what only the build knows: the battles under the game, and the version and day for search engines. */
export function finishHome(html: string, version: string, today: string, sizeOf: SizeOf): string {
  for (const mark of ['<!-- site:picture -->', '<!-- site:battles -->', '"softwareVersion": ""', '"dateModified": ""']) if (!html.includes(mark)) throw new Error(`index.html has no ${mark}`);
  const shown = openBattles().find((b) => b.id === SHOWN);
  const size = shown && sizeOf(shotOf(shown));
  const picture = shown && size
    ? `<figure><img src="battles/${slug(shown.title)}/map.jpg" width="${size.width}" height="${size.height}" loading="lazy" alt="${NAME}, a pixel art tactics game of the American Civil War: the map of ${esc(battleOf(shown))} on turn 1, with Union and Confederate units, the objective and the side panel."><figcaption>${esc(shown.title)}, ${esc(dates(shown.date))}, as the game opens it.</figcaption></figure>`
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
  const dist = join(root, 'dist');
  if (!existsSync(join(dist, 'index.html'))) throw new Error('dist/index.html is not there: build the game first');
  const today = new Date().toISOString().slice(0, 10);
  const { pages, copies } = sitePages((file) => jpegSize(join(root, file)));
  const write = (file: string, text: string) => {
    mkdirSync(dirname(join(dist, file)), { recursive: true });
    writeFileSync(join(dist, file), text);
  };
  for (const p of pages) write(p.file, p.html);
  for (const c of copies) {
    mkdirSync(dirname(join(dist, c.to)), { recursive: true });
    copyFileSync(join(root, c.from), join(dist, c.to));
  }
  write('sitemap.xml', siteMap(pages, today));
  write('index.html', finishHome(readFileSync(join(dist, 'index.html'), 'utf8'), process.env.npm_package_version ?? '', today, (file) => jpegSize(join(root, file))));
  console.log(`site: ${pages.length} pages, ${copies.length} pictures, sitemap.xml`);
}
