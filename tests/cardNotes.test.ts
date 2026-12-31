// The notes on a unit's card: a few words each, three lines at most, and what is always true of the unit is the first to go.

import { describe, expect, it } from 'vitest';
import { notesThatFit, stampFor, STAMPS, unitRow } from '../src/ui/unitRow';
import { field, the, u } from './field';

const open = (n: number) => Array.from({ length: n }, () => '.'.repeat(n));
/** A card with room for so many notes. */
const room = (n: number) => (notes: string[]) => notes.length <= n;

describe("the notes on a unit's card", () => {
  it('drops what is always true of the unit first, from the last of it, and then the news from its end', () => {
    const row = { notes: ['Started at 60 health: a small unit', 'Pinned: cannot move next turn', 'Enemy at its side: −1 Nerve', 'Faces west', 'Never fires back'], standing: ['Started at 60 health: a small unit', 'Faces west', 'Never fires back'] };
    expect(notesThatFit(row, () => true)).toEqual(row.notes);
    expect(notesThatFit(row, room(4))).toEqual(row.notes.slice(0, 4));
    expect(notesThatFit(row, room(2))).toEqual(['Pinned: cannot move next turn', 'Enemy at its side: −1 Nerve']);
    expect(notesThatFit(row, room(1))).toEqual(['Pinned: cannot move next turn']);
    // one always stays
    expect(notesThatFit(row, () => false)).toEqual(['Pinned: cannot move next turn']);
    expect(notesThatFit({ notes: [], standing: [] }, () => false)).toEqual([]);
  });

  it('marks as always true: where it started, which way it faces, and what its kind does', () => {
    const s = field(open(7), [u('a', 'union', 2, 2, 'artillery'), u('d', 'confederate', 5, 5)], { advanced: ['facing', 'morale'] });
    the(s, 'a').start = 60;
    const row = unitRow(s, the(s, 'a'));
    expect(row.standing).toEqual([row.notes[0], expect.stringMatching(/^Faces /), '+1 range on a hill or in a fort']);
    // what its Nerve comes to is said when Nerve is pointed at, and takes no room among the notes
    expect(row.nerveNow).toBeDefined();
    expect(row.notes.join()).not.toMatch(/in 10/);
    // once it has turned to face an attack, that is news
    the(s, 'a').faced = true;
    expect(unitRow(s, the(s, 'a')).standing.join()).not.toContain('Faces');
  });

  it('says nothing that the map or a column says already', () => {
    const s = field(open(7), [u('a', 'union', 2, 2), u('d', 'confederate', 5, 5)], { advanced: ['facing', 'morale'], objectives: [{ id: 'o', name: 'The crest', x: 3, y: 3, owner: 'confederate', capturedBy: 'union' }] });
    expect(unitRow(s, the(s, 'a')).notes.join()).not.toContain('Takes objectives');
    // every unit of the side that waits has done
    the(s, 'a').acted = true;
    the(s, 'd').acted = true;
    expect(unitRow(s, the(s, s.active === 'union' ? 'a' : 'd')).notes).toContain('Done this turn');
    expect(unitRow(s, the(s, s.active === 'union' ? 'd' : 'a')).notes).not.toContain('Done this turn');
  });
});

describe("the stamp across a unit's picture on its card", () => {
  it('is one word for what holds the unit back, the worst first, and nothing for a unit with nothing the matter', () => {
    const s = field(open(7), [u('a', 'union', 2, 2), u('d', 'confederate', 5, 5)], { advanced: ['morale', 'ammo'] });
    const a = the(s, 'a');
    expect(stampFor(s, a)).toBeNull();
    a.volleys = 0;
    expect(stampFor(s, a)).toBe('NO AMMO');
    a.pinned = true;
    expect(stampFor(s, a)).toBe('PINNED');
    a.shaken = true;
    expect(stampFor(s, a)).toBe('STUNNED');
    a.shaken = false;
    a.stunned = true;
    expect(stampFor(s, a)).toBe('STUNNED');
    a.routed = true;
    expect(stampFor(s, a)).toBe('ROUTED');
    // the enemy's card says it as well: whoever is looking has to know
    expect(stampFor(s, the(s, 'd'))).toBeNull();
    // short enough to go across a picture 42 pixels wide
    for (const word of STAMPS) expect(word.length, word).toBeLessThanOrEqual(7);
  });
});

describe('what is said of a unit\'s nerve where it stands', () => {
  it('says that the 1 more is for a friendly unit beside it, on the card of a unit that does not fight too', () => {
    const s = field(open(7), [u('a', 'union', 2, 2, 'signal'), u('b', 'union', 3, 2), u('d', 'confederate', 5, 5)], { advanced: ['morale'] });
    const note = unitRow(s, the(s, 'a')).nerveNow;
    expect(note).toMatch(/^Hit hard where it stands now, it would hold \d+ times in 10: \+1 with a friendly unit beside it$/);
    const alone = field(open(7), [u('a', 'union', 2, 2, 'signal'), u('d', 'confederate', 5, 5)], { advanced: ['morale'] });
    expect(unitRow(alone, the(alone, 'a')).nerveNow).toMatch(/^Hit hard where it stands now, it would hold \d+ times in 10$/);
  });
});
