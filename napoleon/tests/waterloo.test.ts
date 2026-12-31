// Waterloo, 1815: who holds the farms, when the Prussians come, and who wears what. The checks that every battle has to pass are in austerlitz.test.ts.
import { describe, expect, it } from 'vitest';
import { WATERLOO } from '../src/scenario/waterloo';
import { PLANS } from '../src/scenario/plans';
import { BATTLES } from '../src/scenario';

const later = WATERLOO.reinforcements!.flatMap((r) => r.units.map((u) => ({ ...u, turn: r.turn })));

describe('Waterloo', () => {
  it('has the farms in front of the ridge held from the start', () => {
    for (const [name, x, y] of [['Hougoumont', 6, 7], ['La Haye Sainte', 10, 5], ['Papelotte', 15, 5]] as const) {
      expect(WATERLOO.labels!.some((l) => l.text === name), name).toBe(true);
      expect(WATERLOO.units.find((u) => u.x === x && u.y === y)?.side, name).toBe('allies');
    }
  });

  it('brings nobody but Prussians later, from the east, and none before the afternoon is half over', () => {
    expect(new Set(later.map((u) => u.people))).toEqual(new Set(['prussia']));
    expect(WATERLOO.reinforcements!.every((r) => r.from === 'east')).toBe(true);
    const { from, each } = WATERLOO.clock!;
    // half past four
    expect(Math.min(...later.map((u) => from + (u.turn - 1) * each))).toBeGreaterThanOrEqual(16.5);
  });

  it('puts the rest of the Allies in British uniforms', () => {
    expect(new Set(WATERLOO.units.filter((u) => u.side === 'allies').map((u) => u.people))).toEqual(new Set(['britain']));
  });

  it('is the last battle of both campaigns, which hold every battle there is', () => {
    for (const p of PLANS) {
      expect(p.battles).toEqual(BATTLES.map((b) => b.id));
      expect(p.battles!.at(-1)).toBe(WATERLOO.id);
    }
  });
});
