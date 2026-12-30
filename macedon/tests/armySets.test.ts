import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ARMY_SETS, PEOPLES, SET_CELL, SET_SHEETS, STYLE_NOTES } from '@setting/ui/armySets';
import { SITE_WORDS } from '@setting/site';

describe('the big heads', () => {
  it.each(ARMY_SETS)('%s has every column, and eight frames of motion for each people', (set) => {
    const b = readFileSync(`macedon/src/assets/units/sets/${set}.png`);
    expect(b.readUInt32BE(16)).toBe(SET_SHEETS[0].columns * SET_CELL);
    const rows = b.readUInt32BE(20) / SET_CELL / PEOPLES.length;
    expect(rows).toBe(8);
    // the page of the units cuts its pictures from the first frame
    expect(SITE_WORDS.unitRows).toBe(rows);
    expect(STYLE_NOTES[set]).toContain('They move.');
  });
});
