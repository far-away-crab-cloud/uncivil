// The plain pages of the site, which search engines read (scripts/site.ts): one for each battle on offer, their list,
// the page for a wrong address and the sitemap; and what the game's own page says about itself.

import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { addressOf, finishHome, jpegSize, openBattles, shotOf, SITE, siteMap, sitePages, slug } from '../scripts/site';
import { BATTLES } from '../src/scenario/index';
import { OFFERED } from '../src/scenario/openPlans';

const { pages, copies } = sitePages(jpegSize);
const home = readFileSync('index.html', 'utf8');
const battles = openBattles();
const pageOf = (file: string) => pages.find((p) => p.file === file)!;
const one = (html: string, find: RegExp) => [...html.matchAll(find)].map((m) => m[1]);
const titleOf = (html: string) => one(html, /<title>([^<]*)<\/title>/g);
const describedAs = (html: string) => one(html, /<meta name="description" content="([^"]*)"/g);
/** What a page tells search engines about itself, as schema.org objects. */
const dataOf = (html: string) => one(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g).flatMap((json) => (JSON.parse(json) as { '@graph': Record<string, unknown>[] })['@graph']);

describe('the names of the pages', () => {
  it('are made of the battle names, in small letters with hyphens', () => {
    expect(slug("Gaines's Mill")).toBe('gaines-mill');
    expect(slug("Sailor's Creek")).toBe('sailors-creek');
    expect(slug('The Wilderness')).toBe('the-wilderness');
    expect(slug('Appomattox Court House')).toBe('appomattox-court-house');
  });

  it('are different for every battle in the game, so that one coming back keeps a page of its own', () => {
    expect(new Set(BATTLES.map((b) => slug(b.title))).size).toBe(BATTLES.length);
  });
});

describe('the pages of the battles', () => {
  it('has one for every battle that can be played for now, and for no other', () => {
    expect(pages.filter((p) => /^battles\/.+\/index\.html$/.test(p.file)).map((p) => p.file)).toEqual(battles.map((b) => `battles/${slug(b.title)}/index.html`));
    expect(battles[0].id).toBe('fort-sumter-1861');
    if (OFFERED.only) expect(pages.some((p) => p.file.includes('shiloh'))).toBe(false);
  });

  it('gives every page a title and a description of its own, one heading, and its own address as the one to index', () => {
    const listed = pages.filter((p) => p.listed);
    for (const p of listed) {
      expect(titleOf(p.html), p.file).toHaveLength(1);
      expect(describedAs(p.html), p.file).toHaveLength(1);
      expect(one(p.html, /<(h1)[ >]/g), p.file).toHaveLength(1);
      expect(one(p.html, /<link rel="canonical" href="([^"]*)"/g), p.file).toEqual([addressOf(p.file)]);
      expect(p.html, p.file).toContain('<html lang="en">');
    }
    expect(new Set(listed.map((p) => titleOf(p.html)[0])).size).toBe(listed.length);
    expect(new Set(listed.map((p) => describedAs(p.html)[0])).size).toBe(listed.length);
  });

  it('says of each battle what the game has: the commanders, the orders of the sides that can be led, the units and what really happened', () => {
    for (const b of battles) {
      const { html } = pageOf(`battles/${slug(b.title)}/index.html`);
      const text = html.replace(/&amp;/g, '&').replace(/&quot;/g, '"');
      expect(html, b.id).toContain(`<h1>${b.title.replace(/&/g, '&amp;')}</h1>`);
      for (const c of b.characters.filter((ch) => ch.side !== 'neutral')) expect(text, `${b.id}: ${c.name}`).toContain(c.name);
      for (const u of b.units) expect(text, `${b.id}: ${u.name}`).toContain(u.name);
      expect(html, b.id).toContain('<h2>What really happened</h2>');
      expect(html.includes('<h3>As the Confederate</h3>'), b.id).toBe(b.onlySide !== 'union');
      expect(html, b.id).toContain('<strong>You win:</strong>');
    }
  });

  it('shows the map as the game draws it, with words for those who cannot see it', () => {
    for (const b of battles) {
      const { html } = pageOf(`battles/${slug(b.title)}/index.html`);
      expect(existsSync(shotOf(b)), `${shotOf(b)}: take it with scripts/site-shots.ts`).toBe(true);
      expect(html, b.id).toMatch(/<img src="map\.jpg" width="1280" height="720" alt="The map of [^"]+"/);
    }
    expect(home).not.toMatch(/<img(?![^>]*\balt="[^"]+")/);
    for (const p of pages) expect(p.html, p.file).not.toMatch(/<img(?![^>]*\balt="[^"]+")/);
  });

  it('links only to pages and pictures that are there', () => {
    const files = new Set([...pages.map((p) => p.file), ...copies.map((c) => c.to), 'index.html', 'favicon-48.png', 'icon-192.png', 'apple-touch-icon.png']);
    for (const c of copies) expect(existsSync(c.from), c.from).toBe(true);
    for (const p of pages) {
      const folder = p.file.split('/').slice(0, -1);
      for (const link of [...one(p.html, /href="([^"]*)"/g), ...one(p.html, /src="([^"]*)"/g)]) {
        if (/^https?:/.test(link)) continue;
        const parts = link.startsWith('/') ? [] : [...folder];
        for (const step of link.split('/')) if (step === '..') parts.pop(); else if (step && step !== '.') parts.push(step);
        const file = parts.join('/');
        expect(files.has(file) || files.has(file ? `${file}/index.html` : 'index.html'), `${p.file} links to ${link}`).toBe(true);
      }
    }
  });

  it('tells search engines where each page is in the site, in words that the page shows', () => {
    for (const p of pages.filter((q) => q.listed)) {
      const data = dataOf(p.html);
      const crumbs = data.find((d) => d['@type'] === 'BreadcrumbList') as { itemListElement: { position: number; name: string; item: string }[] };
      expect(crumbs.itemListElement.map((c) => c.position), p.file).toEqual(crumbs.itemListElement.map((_, i) => i + 1));
      expect(crumbs.itemListElement[0].item).toBe(`${SITE}/`);
      expect(crumbs.itemListElement.at(-1)!.item).toBe(addressOf(p.file));
      for (const c of crumbs.itemListElement) expect(p.html.replace(/&amp;/g, '&'), p.file).toContain(`>${c.name}<`);
      expect((data.find((d) => d['@type'] === 'WebPage') as { name: string }).name).toBe(titleOf(p.html)[0].replace(/&amp;/g, '&'));
    }
  });
});

describe('the page for a wrong address', () => {
  const lost = pageOf('404.html');

  it('is kept out of search engines, and links from the top of the site, wherever it is shown', () => {
    expect(lost.listed).toBe(false);
    expect(lost.html).toContain('<meta name="robots" content="noindex">');
    expect(lost.html).not.toContain('rel="canonical"');
    for (const link of [...one(lost.html, /href="([^"]*)"/g), ...one(lost.html, /src="([^"]*)"/g)]) expect(link, link).toMatch(/^(\/|https:)/);
  });
});

describe('the sitemap', () => {
  const map = siteMap(pages, '2026-12-27');

  it('lists the game and every page that is to be found, once, by its full address', () => {
    const urls = one(map, /<loc>([^<]*)<\/loc>/g);
    expect(urls).toEqual([`${SITE}/`, `${SITE}/battles/`, ...battles.map((b) => `${SITE}/battles/${slug(b.title)}/`)]);
    expect(one(map, /<lastmod>([^<]*)<\/lastmod>/g).every((d) => d === '2026-12-27')).toBe(true);
    expect(map).not.toContain('404');
  });

  it('is where robots.txt says it is', () => {
    expect(readFileSync('public/robots.txt', 'utf8')).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  });
});

describe("the game's own page", () => {
  it('says what it is to search engines, and only what the game has', () => {
    expect(titleOf(home)).toHaveLength(1);
    expect(describedAs(home)).toHaveLength(1);
    expect(one(home, /<link rel="canonical" href="([^"]*)"/g)).toEqual([`${SITE}/`]);
    expect(home).toContain('name="google-site-verification"');
    // the number of battles changes with the campaigns on offer: the build writes the list, and the words give no number
    expect(home).not.toMatch(/\b61\b|random battle/i);
    const data = dataOf(home);
    const game = data.find((d) => d['@id'] === `${SITE}/#game`)!;
    // a game alone gets no listing as software: it is a web application too
    expect(game['@type']).toEqual(['VideoGame', 'WebApplication']);
    expect(game.applicationCategory).toBe('GameApplication');
    expect((game.offers as { price: string }).price).toBe('0');
    // nobody has rated it, and a rating that is made up is against the rules of search engines
    expect(game.aggregateRating).toBeUndefined();
    expect(data.find((d) => d['@type'] === 'WebSite')).toMatchObject({ name: 'Most Uncivil', url: `${SITE}/` });
  });

  it('gets the battles and the version when it is built', () => {
    const built = finishHome(home, '1.2.3', '2026-12-27', jpegSize);
    for (const b of battles) expect(built, b.id).toContain(`<a href="./battles/${slug(b.title)}/">`);
    expect(built).toContain('"softwareVersion": "1.2.3"');
    expect(built).toContain('"dateModified": "2026-12-27"');
    expect(built).toContain('<img src="battles/gettysburg/map.jpg" width="1280" height="720"');
    expect(built).not.toContain('<!-- site:');
    expect(dataOf(built).length).toBe(dataOf(home).length);
    expect(() => finishHome('<html></html>', '1.2.3', '2026-12-27', jpegSize)).toThrow(/site:picture/);
  });
});
