// The plain pages of this war, which search engines read (scripts/site.ts with macedon/src/site.ts), and what its first page
// says about itself (macedon/page.json and about.html, put into index.html by vite.config.ts).

import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { UNIT_STATS } from '@core/engine/data';
import { PLAYED_TUNES } from '@core/audio/allTunes';
import { SITE_WORDS } from '@setting/site';
import { askedBattle, battleLink } from '@core/battleLink';
import { BATTLES } from '@setting/scenario/index';
import { addressOf, finishHome, jpegSize, madeFrom, openBattles, shotOf, SITE, sitePages, slug, tuneLink, tuneSource } from '../../scripts/site';
import config from '../../vite.config';

const { pages, copies, cuts } = sitePages(jpegSize, readFileSync('RULES.md', 'utf8'), readFileSync('CHANGES.md', 'utf8'));
const one = (html: string, find: RegExp) => [...html.matchAll(find)].map((m) => m[1]);
const pageOf = (file: string) => pages.find((p) => p.file === file)!.html;
const plain = (html: string) => html.replace(/&quot;/g, '"').replace(/&amp;/g, '&');

describe('the pages', () => {
  it('has one for each battle, and those of the commanders, places, units and rules', () => {
    expect(openBattles()).toHaveLength(BATTLES.length);
    expect(pages.map((p) => p.file).sort()).toEqual(
      ['battles/index.html', ...BATTLES.map((b) => `battles/${slug(b.title)}/index.html`), 'commanders/index.html', 'commanders/macedon/index.html', 'commanders/against-macedon/index.html', 'places/index.html', 'units/index.html', 'music/index.html', 'rules/index.html'].sort(),
    );
  });

  it('gives each an address under its own folder, and a title and a description of its own', () => {
    expect(SITE).toBe('https://uncivil.zaptillion.net/macedon');
    for (const p of pages) {
      expect(one(p.html, /<link rel="canonical" href="([^"]*)"/g), p.file).toEqual([addressOf(p.file)]);
      expect(p.html, p.file).toContain('content="index, follow');
      expect(one(p.html, /<(h1)[ >]/g), p.file).toHaveLength(1);
      expect(p.html, p.file).not.toMatch(/undefined|\{top\}|<img(?![^>]*\balt="[^"]+")/);
    }
    for (const find of [/<title>([^<]*)</g, /<meta name="description" content="([^"]*)"/g]) expect(new Set(pages.flatMap((p) => one(p.html, find))).size).toBe(pages.length);
  });

  it('says nothing of the other war, but that it is a game on the same engine', () => {
    for (const p of pages) expect(p.html.replaceAll('a tactics game of the American Civil War', ''), p.file).not.toMatch(/Civil War|\bUnion\b|Confederate|newspaper/);
  });

  it('says of each battle who fights by the names it has there, with its map and the way into the game', () => {
    for (const b of BATTLES) {
      const html = plain(pageOf(`battles/${slug(b.title)}/index.html`));
      for (const c of b.characters.filter((x) => x.side !== 'neutral')) expect(html, `${b.id}: ${c.name}`).toContain(c.name);
      for (const u of b.units) expect(html, `${b.id}: ${u.name}`).toContain(u.name);
      expect(existsSync(shotOf(b)), `${shotOf(b)}: take it with scripts/site-shots.ts`).toBe(true);
      expect(html, b.id).toContain(`href="../../${battleLink(b.title)}"`);
      expect(askedBattle(battleLink(b.title))).toBe(b.id);
      expect(html, b.id).toContain('<h2>What really happened</h2>');
      expect(html, b.id).toMatch(/<title>[^<]*\(\d+ BC\)/);
    }
    expect(pageOf('battles/the-hydaspes/index.html')).toContain('<h3>As the Indian</h3>');
    expect(pageOf('battles/tyre/index.html')).toContain('<h3>As the Tyrian</h3>');
  });

  it('has the units, the damage and the ground of its own rule book on the page of the rules', () => {
    const page = pageOf('rules/index.html');
    for (const h of ['The ancient units', 'Ancient sieges', 'Ancient damage table: melee', 'Ancient damage table: ranged', 'Ancient terrain table', 'Famous ancient commanders']) expect(page, h).toContain(`>${h}</h`);
    expect(page).not.toContain('UPDATE_RULES');
    for (const h of ['The ancient battles', 'The brigades, guns and ships', 'The turn', 'The giant enemy crab']) expect(page, h).not.toContain(`>${h}</h`);
    expect(page).not.toContain('](');
  });
  it('has every kind of unit, and the rules that only this war uses', () => {
    const kinds = new Set(BATTLES.flatMap((b) => b.units.map((u) => u.type)));
    for (const t of kinds) expect(plain(pageOf('units/index.html')), t).toContain(`<h3>${UNIT_STATS[t].label}</h3>`);
    for (const rule of ['A hedge of pikes', 'One charge', 'Frightened horses', 'Heroes', 'Sieges', 'Line relief', 'Giving ground']) expect(pageOf('rules/index.html'), rule).toContain(`<strong>${rule}.</strong>`);
  });

  it('links only to pages and pictures that are there', () => {
    const files = new Set([...pages.map((p) => p.file), ...copies.map((c) => c.to), ...cuts.map((c) => c.to), 'index.html', 'favicon-48.png', 'icon-192.png', 'apple-touch-icon.png']);
    for (const c of [...copies, ...cuts]) expect(existsSync(c.from), c.from).toBe(true);
    for (const p of pages) {
      for (const link of one(p.html, /(?:href|src)="([^"]*)"/g)) {
        if (/^https?:/.test(link)) continue;
        const [path, place] = link.split('#');
        const at = new URL(path.split('?')[0], `https://x/${p.file}`).pathname.slice(1);
        const file = files.has(at) ? at : `${at}index.html`;
        expect(files.has(file), `${p.file} links to ${link}`).toBe(true);
        if (place) expect(pageOf(file), `${p.file} links to ${link}`).toContain(` id="${place}"`);
      }
    }
  });
});

describe('the page of the music', () => {
  const html = pageOf('music/index.html');
  const made = JSON.parse(readFileSync(`${SITE_WORDS.tree}/site/music/made.json`, 'utf8')) as Record<string, string>;

  it('has every tune with a player, and its recording is of the tune as it is now', () => {
    expect(one(html, /<section class="tune" id="([^"]*)"/g).sort()).toEqual(PLAYED_TUNES.map((t) => t.id).sort());
    expect(Object.keys(made)).toEqual(PLAYED_TUNES.map((t) => t.id));
    for (const t of PLAYED_TUNES) {
      expect(made[t.id], `${t.id}: record it with scripts/site-music.ts`).toBe(madeFrom(t));
      expect(html, t.id).toContain(`<audio controls preload="none" src="../${tuneLink(t)}"`);
      expect(tuneLink(t), t.id).toMatch(new RegExp(`^music/${slug(t.title)}\\.m4a\\?v=[0-9a-f]{8}$`));
      expect(readFileSync(tuneSource(t)).subarray(4, 11).toString('latin1'), t.id).toBe('ftypM4A');
      expect(SITE_WORDS.players[t.style], t.style).toBeTruthy();
    }
  });
});

describe('the first page', () => {
  const made = config({ mode: 'production', command: 'build' });
  const plugin = made.plugins!.flat().find((p) => p && 'name' in p && p.name === 'war-page') as unknown as { transformIndexHtml(html: string): string };
  const home = plugin.transformIndexHtml(readFileSync('index.html', 'utf8'));

  it('is about this game to a search engine and in a shared link, and may be found', () => {
    expect(one(home, /<link rel="canonical" href="([^"]*)"/g)).toEqual([`${SITE}/`]);
    expect(home).toContain('content="index, follow');
    // its title, every meta tag, the data and the text under the game: what a reader or a search engine is given
    const said = [/<title>([^<]*)</g, /<meta [^>]*content="([^"]*)"/g, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, /<main id="about">([\s\S]*?)<\/main>/g].map((find) => one(home, find));
    for (const part of said) expect(part.length).toBeGreaterThan(0);
    expect(said.flat().join('\n').replace('a tactics game of the American Civil War', '')).not.toMatch(/Civil War|Confedera|Gettysburg/);
    expect(home).toContain('name="google-site-verification"');
    const data = JSON.parse(one(home, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)[0]) as { '@graph': { name?: string }[] };
    expect(data['@graph'].some((d) => d.name === 'Rather Ancient')).toBe(true);
    expect(existsSync('macedon/site/social-card.png')).toBe(true);
    expect(made.plugins!.flat().some((p) => p && 'name' in p && p.name === 'not-for-search')).toBe(false);
  });

  it('gets its battles, a picture and the version from the build', () => {
    const done = finishHome(home, '9.9.9', '2026-12-28', jpegSize);
    expect(done).toContain('battles/gaugamela/gaugamela-map.jpg');
    expect(done).toContain('"softwareVersion": "9.9.9"');
    for (const b of BATTLES) expect(done, b.id).toContain(`href="./battles/${slug(b.title)}/"`);
  });
});
