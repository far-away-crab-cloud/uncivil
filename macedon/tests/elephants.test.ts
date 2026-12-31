// Two strategies that need what only an ancient battle has (src/engine/strategies.ts): elephants, and a city with walls.

import { describe, expect, it } from 'vitest';
import { nextAIAction } from '@core/engine/ai';
import { createGame, terrainAt } from '@core/engine/rules';
import { STRATEGIES, type Look } from '@core/engine/strategies';
import type { GameState } from '@core/engine/types';
import { TYRE } from '@setting/scenario/tyre';
import { ZAMA } from '@setting/scenario/zama';
import { afterLosses } from '../../tests/losses';

const drawn = (s: GameState) => {
  nextAIAction(s);
  return s.designs![s.active]!;
};
/** What the strategy was asked while the commander chose. */
const asked = (id: string, s: GameState): Look[] => {
  const one = STRATEGIES.find((x) => x.id === id)!;
  const { fits } = one;
  const looks: Look[] = [];
  one.fits = (look) => {
    const fit = fits(look);
    if (fit && looks.length < 6) looks.push(look);
    return fit;
  };
  drawn(s);
  one.fits = fits;
  return looks;
};

describe('Sending his elephants back at him', () => {
  const zama = (): GameState => {
    const s = createGame({ ...ZAMA, advanced: [] }, 1);
    s.active = 'macedon';
    return s;
  };

  it('has those who can throw go for the elephants, and the others wait', () => {
    const s = zama();
    const d = drawn(s);
    expect(d.strategy).toMatchObject({ id: 'elephants', go: false });
    const struck = Object.values(d.tasks).filter((t) => t.as === 'strike');
    expect(struck.length).toBeGreaterThan(0);
    for (const t of struck) expect(s.units.find((u) => u.id === t.place)!.type).toBe('elephant');
    expect(Object.values(d.tasks).some((t) => t.as === 'reserve')).toBe(true);
  });

  it('is over when they are gone', () => {
    const s = zama();
    drawn(s);
    s.units = s.units.filter((u) => u.type !== 'elephant');
    s.turn = 2;
    expect(drawn(s).strategy?.id).not.toBe('elephants');
  });

  it('copes with losses', () => {
    const looks = asked('elephants', zama());
    expect(looks.length).toBeGreaterThan(0);
    expect(looks.flatMap((l) => afterLosses(STRATEGIES.find((x) => x.id === 'elephants')!, l))).toEqual([]);
  });
});

describe('Holding the walls when he is inside', () => {
  const siege = (inside = true): GameState => {
    const s = createGame({ ...TYRE, advanced: [] }, 1);
    s.active = TYRE.walls!.side!;
    if (inside) Object.assign(s.units.find((v) => v.side !== s.active && v.type === 'pike')!, { x: 10, y: 8 });
    return s;
  };

  it('keeps those on the wall there, and gets the others off the streets', () => {
    const s = siege();
    const d = drawn(s);
    expect(d.strategy?.id).toBe('inside');
    const up = s.units.filter((u) => u.side === s.active && terrainAt(s, u.x, u.y) === 'wall' && d.tasks[u.id]?.as === 'back');
    expect(up.length).toBeGreaterThan(0);
    for (const u of up) expect(d.tasks[u.id].place, u.name).toBe(`${u.x},${u.y}`);
  });

  it('is not for a city that he has not broken into', () => {
    expect(drawn(siege(false)).strategy?.id).not.toBe('inside');
  });

  it('copes with losses', () => {
    const looks = asked('inside', siege());
    expect(looks.length).toBeGreaterThan(0);
    expect(looks.flatMap((l) => afterLosses(STRATEGIES.find((x) => x.id === 'inside')!, l))).toEqual([]);
  });
});
