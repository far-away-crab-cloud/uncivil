// The plain pages of the game of all eras, which search engines read (scripts/site.ts with game/src/site.ts), and what its first
// page says about itself. What is on the page of one battle or one person is tested with the war it is from (tests/site.test.ts,
// macedon/tests/site.test.ts); here is that the pages have all of the wars, each with its own words and pictures.

import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PLAYED_TUNES } from '@core/audio/allTunes';
import { askedBattle, battleLink } from '@core/battleLink';
import { UNIT_STATS } from '@core/engine/data';
import { ERAS } from '@setting/scenario/eras';
import { SITE_WORDS } from '@setting/site';
import { TITLE } from '@setting/title';
import { pngSize } from '../../scripts/png';
import { addressOf, datesOf, finishHome, jpegSize, openBattles, shotOf, SITE, siteMap, sitePages, slug, tuneSource } from '../../scripts/site';

const { pages, copies, cuts } = sitePages(jpegSize, readFileSync('RULES.md', 'utf8'), readFileSync('CHANGES.md', 'utf8'));
const home = readFileSync('index.html', 'utf8');
const battles = openBattles();
const one = (html: string, find: RegExp) => [...html.matchAll(find)].map((m) => m[1]);
const plain = (html: string) => html.replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const pageOf = (file: string) => plain(pages.find((p) => p.file === file)!.html);
const seen = (html: string) => html.split(/<\/?(?:script|style)\b[^>]*>/i).filter((_, i) => i % 2 === 0).join(''); // every other piece is inside one
const SIDES = ['macedon', 'against-macedon', 'crusader', 'saladin', 'nobunaga', 'against-nobunaga', 'french', 'against-napoleon', 'union', 'confederate'];

describe('the pages of all eras', () => {
  it('has a page for each battle on offer, the oldest first, and one of each other kind', () => {
    expect(battles[0].id).toBe('chaeronea-338bc');
    expect(battles.at(-1)!.title).toBe('Appomattox Court House');
    expect(pages.filter((p) => p.listed).map((p) => p.file)).toEqual([
      'battles/index.html', ...battles.map((b) => `battles/${slug(b.title)}/index.html`), 'commanders/index.html', ...SIDES.map((s) => `commanders/${s}/index.html`),
      'places/index.html', 'units/index.html', 'music/index.html', 'rules/index.html', 'changes/index.html',
    ]);
  });

  it('gives each a title, a description, one heading and an address of its own, and leaves nothing unsaid', () => {
    expect(SITE).toBe('https://uncivil.zaptillion.net');
    const listed = pages.filter((p) => p.listed);
    for (const p of listed) {
      expect(one(p.html, /<link rel="canonical" href="([^"]*)"/g), p.file).toEqual([addressOf(p.file)]);
      expect(one(p.html, /<(h1)[ >]/g), p.file).toHaveLength(1);
      expect(one(p.html, /<title>([^<]*)</g)[0], p.file).toContain(TITLE.name);
      const ids = one(p.html, / id="([^"]*)"/g);
      expect(ids.filter((id, i) => ids.indexOf(id) !== i), p.file).toEqual([]);
    }
    for (const p of pages) expect(p.html, p.file).not.toMatch(/undefined|\{top\}|<h[1-6][^>]*><\/h|<img(?![^>]*\balt="[^"]+")/);
    for (const find of [/<title>([^<]*)</g, /<meta name="description" content="([^"]*)"/g]) expect(new Set(listed.flatMap((p) => one(p.html, find))).size).toBe(listed.length);
  });

  it('calls the game by its name', () => {
    // but for the notes of what changed, and the line that says it once had another
    for (const p of pages.filter((q) => q.file !== 'changes/index.html')) expect(seen(p.html), p.file).not.toMatch(/Most Uncivil|Rather Ancient|first game on this engine/);
  });

  it('links only to pages and pictures that are there', () => {
    const files = new Set([...pages.map((p) => p.file), ...copies.map((c) => c.to), ...cuts.map((c) => c.to), 'index.html', 'favicon-48.png', 'icon-192.png', 'apple-touch-icon.png']);
    const ids = new Map(pages.map((p) => [p.file, new Set(one(p.html, / id="([^"]*)"/g))]));
    for (const c of copies) expect(existsSync(c.from), c.from).toBe(true);
    for (const p of pages) {
      for (const link of one(p.html, /(?:href|src)="([^"]*)"/g)) {
        if (/^https?:/.test(link)) continue;
        const [path, place] = link.split('#');
        const at = new URL(path, `https://x/${p.file}`).pathname.slice(1);
        const file = files.has(at) ? at : `${at}index.html`;
        expect(files.has(file), `${p.file} links to ${link}`).toBe(true);
        if (place) expect(ids.get(file)!.has(place), `${p.file} links to ${link}`).toBe(true);
      }
    }
  });

  it('cuts every portrait and soldier out of a sheet of its own war, from inside it', () => {
    const sizes = new Map([...new Set(cuts.map((c) => c.from))].map((from) => [from, pngSize(readFileSync(from))!]));
    expect(new Set([...sizes.keys()].map((from) => from.split('/')[0]))).toEqual(new Set(['macedon', 'crusades', 'sengoku', 'napoleon', 'uncivil']));
    for (const c of cuts) expect(c.x >= 0 && c.y >= 0 && c.x + c.w <= sizes.get(c.from)!.width && c.y + c.h <= sizes.get(c.from)!.height, c.to).toBe(true);
    const made = [...copies, ...cuts].map((c) => c.to);
    expect(made.filter((to, i) => made.indexOf(to) !== i && !to.startsWith('places/'))).toEqual([]);
    const from = (to: string) => cuts.find((c) => c.to === to)!.from;
    expect(from('units/macedon-hero.png')).toMatch(/^macedon\//);
    expect(from('units/union-infantry.png')).toMatch(/^uncivil\//);
  });

  it('writes of each battle in the words of its own war', () => {
    expect(pageOf('battles/tyre/index.html')).toContain('<h3>As the Tyrian</h3>');
    expect(pageOf('battles/tyre/index.html')).toMatch(/<title>[^<]*\(332 BC\)/);
    expect(pageOf('battles/gettysburg/index.html')).toContain('<h3>As the Confederate</h3>');
    expect(pageOf('battles/gettysburg/index.html')).toMatch(/<title>[^<]*\(1863\)/);
    for (const b of battles) {
      expect(existsSync(shotOf(b)), shotOf(b)).toBe(true);
      const html = pageOf(`battles/${slug(b.title)}/index.html`);
      expect(html, b.id).toContain(`href="../../${battleLink(b.title)}"`);
      expect(askedBattle(battleLink(b.title))).toBe(b.id);
      for (const c of b.characters.filter((x) => x.side !== 'neutral')) expect(html, `${b.id}: ${c.name}`).toContain(c.name);
    }
  });

  it('has every era on the list of battles, every kind of unit and every tune, each under its war', () => {
    for (const e of ERAS) expect(pageOf('battles/index.html')).toContain(`<h2>${e.war}</h2>`);
    for (const page of ['places', 'units', 'music']) expect(one(seen(pageOf(`${page}/index.html`)), /<h2>([^<]*)</g)).toEqual(SITE_WORDS.wars!.map((w) => w.heading));
    const kinds = new Set(battles.flatMap((b) => [...b.units, ...b.reinforcements.flatMap((r) => r.units)].map((u) => u.type)));
    expect(one(pageOf('units/index.html'), /<section id="([^"]*)">/g).sort()).toEqual([...kinds].sort());
    for (const t of kinds) expect(pageOf('units/index.html')).toContain(`>${UNIT_STATS[t].label}</h`);
    expect(one(pageOf('music/index.html'), /<section class="tune" id="([^"]*)"/g).sort()).toEqual(PLAYED_TUNES.map((t) => t.id).sort());
    for (const t of PLAYED_TUNES) expect(existsSync(tuneSource(t)), tuneSource(t)).toBe(true);
    for (const t of PLAYED_TUNES) expect(SITE_WORDS.players[t.style], t.style).toBeTruthy();
  });

  it('has the rules of every war, in the order of the rule book', () => {
    const chapters = one(pageOf('rules/index.html'), /<h3 id="[^"]*">(\d+)\. /g).map(Number);
    expect(chapters.length).toBeGreaterThan(18);
    expect(chapters).toEqual([...chapters].sort((a, b) => a - b));
    for (const h of ['Terrain table', 'Ancient terrain table', 'Napoleonic damage table: melee', 'Damage table of the Crusades: melee']) expect(pageOf('rules/index.html')).toContain(`>${h}</h`);
  });

  it('is all in the sitemap', () => {
    const texts = Object.fromEntries([['index.html', home], ...pages.filter((p) => p.listed).map((p) => [p.file, p.html])]) as Record<string, string>;
    expect(one(siteMap(pages, datesOf(texts, null, '2026-12-29')), /<loc>([^<]*)</g)).toEqual([`${SITE}/`, ...pages.filter((p) => p.listed).map((p) => addressOf(p.file))]);
  });
});

describe("the game's own page", () => {
  const dataOf = (html: string) => one(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g).flatMap((json) => (JSON.parse(json) as { '@graph': Record<string, unknown>[] })['@graph']);

  it('says what the game is to search engines and in a shared link', () => {
    expect(one(home, /<title>([^<]*)<\/title>/g)).toHaveLength(1);
    expect(one(home, /<link rel="canonical" href="([^"]*)"/g)).toEqual([`${SITE}/`]);
    expect(home).toContain('name="google-site-verification"');
    for (const name of ['og:title', 'og:site_name', 'twitter:title', 'apple-mobile-web-app-title']) expect(one(home, new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`, 'g'))[0], name).toContain(TITLE.name);
    expect(home).toContain(TITLE.tagline);
    // the build writes the list of battles, and the words give no number that changes with the campaigns on offer
    expect(home).not.toMatch(/random battle|\b35 battles/i);
    const data = dataOf(home);
    const game = data.find((d) => d['@id'] === `${SITE}/#game`)!;
    // a game alone gets no listing as software: it is a web application too
    expect(game['@type']).toEqual(['VideoGame', 'WebApplication']);
    expect(game.applicationCategory).toBe('GameApplication');
    expect((game.offers as { price: string }).price).toBe('0');
    // nobody has rated it, and a rating that is made up is against the rules of search engines
    expect(game.aggregateRating).toBeUndefined();
    // whoever searches for it by its old name finds it
    expect(data.find((d) => d['@type'] === 'WebSite')).toMatchObject({ name: TITLE.name, alternateName: expect.arrayContaining(['Most Uncivil']) as unknown, url: `${SITE}/` });
    expect(JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'))).toMatchObject({ id: '/', name: TITLE.name });
  });

  it('gets the battles, a picture and the version when it is built', () => {
    const built = finishHome(home, '1.2.3', '2026-12-27', jpegSize);
    for (const b of battles) expect(built, b.id).toContain(`<a href="./battles/${slug(b.title)}/">`);
    expect(built).toContain('"softwareVersion": "1.2.3"');
    expect(built).toContain('"dateModified": "2026-12-27"');
    expect(built).toMatch(/<img src="battles\/[a-z-]+\/[a-z-]+-map\.jpg" width="1280" height="720"/);
    expect(built).not.toContain('<!-- site:');
    expect(dataOf(built).length).toBe(dataOf(home).length);
    expect(() => finishHome('<html></html>', '1.2.3', '2026-12-27', jpegSize)).toThrow(/site:picture/);
  });
});
