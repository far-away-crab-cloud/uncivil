import { describe, expect, it } from 'vitest';
import { everyone } from '@setting/scenario/people';
import { search, typedBy } from '../src/ui/search';
import { battleOffered, offeredBattles, offeredPlans } from '../src/war/campaigns';
import { BATTLES } from '@setting/scenario/index';
import { OFFERED } from '@setting/scenario/openPlans';
import { findBattles } from '../src/ui/battleSearch';

const people = everyone();
const find = (typed: string) => search(people, typed, (p) => p.character.name, (p) => [p.character.title, p.years, ...p.about].join(' ')).map((p) => p.character.name);

it('is opened by a letter or a digit, and by no other key', () => {
  const key = (k: string, more = {}) => typedBy({ key: k, ctrlKey: false, altKey: false, metaKey: false, ...more });
  expect(['g', 'G', '7', 'é'].map((k) => key(k))).toEqual(['g', 'G', '7', 'é']);
  expect([' ', 'Enter', 'Escape', 'ArrowDown', 'F5', '/'].map((k) => key(k)).join('')).toBe('');
  expect(key('r', { ctrlKey: true }) + key('c', { metaKey: true })).toBe('');
});

describe('the search on the People screen', () => {
  it('finds people by any part of their name, however it is typed', () => {
    expect(find('chamberlain')).toContain('Joshua L. Chamberlain');
    expect(find('CHAM josh')).toEqual(['Joshua L. Chamberlain']);
    expect(find('  ')).toHaveLength(people.length);
    const things = ['Régis de Trobriand', "Edward O'Neal", 'Lee'];
    const of = (typed: string) => search(things, typed, (t) => t, () => '');
    expect([of('regis'), of('oneal'), of("o'n"), of('ee')]).toEqual([[things[0]], [things[1]], [things[1]], []]);
  });

  it('gives those of that name alone, and without any, those it is said about', () => {
    expect(find('lee').every((n) => /\bLee/.test(n))).toBe(true);
    expect(find('lee').length).toBeGreaterThan(0);
    expect(find('perryville')).toContain('Braxton Bragg');
    expect(find('xyzzy')).toEqual([]);
  });
});

describe('the battles that can be picked for now', () => {
  it('are those of the campaigns on offer, in the order they were fought, and no others', () => {
    const picked = findBattles('').map((i) => BATTLES[i].id);
    const open = new Set(offeredPlans().flatMap((p) => p.battles ?? BATTLES.map((b) => b.id)));
    expect(picked).toEqual(BATTLES.filter((b) => open.has(b.id)).map((b) => b.id));
    expect(picked[0]).toBe('fort-sumter-1861');
    // while only the Potomac's and Northern Virginia's are offered, a battle in the west is not on the list, and is in the game
    if (OFFERED.only) expect([picked.includes('shiloh-1862'), battleOffered('shiloh-1862'), findBattles('shiloh', true).length]).toEqual([false, false, 1]);
    expect(offeredBattles().map((b) => b.id)).toEqual(picked);
  });
});

describe('the search in Select battle', () => {
  // among all the battles, as the newspapers are searched
  const found = (typed: string) => findBattles(typed, true).map((i) => BATTLES[i].title);

  it('finds battles by any part of their name, in the order they were fought', () => {
    expect(found('')).toEqual(BATTLES.map((b) => b.title));
    expect(found('bull run')).toEqual(['First Bull Run', 'Second Bull Run']);
    expect(found('CORIN')).toEqual(['Corinth']);
    expect(found('WILD')).toEqual(['The Wilderness']);
  });

  it('or else by state, date, commander or kind of unit', () => {
    expect(found('pennsylvania')).toEqual(['Gettysburg']);
    expect(found('july 1861')).toEqual(['First Bull Run']);
    expect(found('chamberlain')).toContain('Gettysburg');
    expect(found('mortars')).toContain('Fort Sumter');
    expect(found('xyzzy')).toEqual([]);
  });
});
