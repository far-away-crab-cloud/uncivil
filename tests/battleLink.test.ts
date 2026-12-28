// The address that opens the game on one battle (src/battleLink.ts): the pages of the site link to the game with it.

import { describe, expect, it } from 'vitest';
import { askedBattle, battleLink, slug } from '../src/battleLink';
import { battleOffered } from '@setting/scenario/campaigns';
import { BATTLES } from '@setting/scenario/index';

const offered = BATTLES.filter((b) => battleOffered(b.id));
const away = BATTLES.filter((b) => !battleOffered(b.id));

describe('the address that opens a battle', () => {
  it('finds every battle on offer by the name in its link, and by its id', () => {
    expect(offered.length).toBeGreaterThan(0);
    for (const b of offered) {
      expect(askedBattle(battleLink(b.title)), b.title).toBe(b.id);
      expect(askedBattle(`?battle=${b.id}`), b.id).toBe(b.id);
    }
    expect(battleLink("Gaines's Mill")).toBe('?battle=gaines-mill');
    expect(askedBattle('?from=share&battle=Gettysburg')).toBe('gettysburg-1863');
  });

  it('opens nothing for no battle, one that the game does not have, or one that is put away', () => {
    expect(askedBattle('')).toBeNull();
    expect(askedBattle('?battle=')).toBeNull();
    expect(askedBattle('?battle=waterloo')).toBeNull();
    expect(askedBattle('?battles=gettysburg')).toBeNull();
    for (const b of away) expect(askedBattle(battleLink(b.title)), b.title).toBeNull();
  });

  it('has a name of its own for every battle', () => {
    expect(new Set(BATTLES.map((b) => slug(b.title))).size).toBe(BATTLES.length);
  });
});
