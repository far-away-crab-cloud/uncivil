// Ilipa: the lines the wrong way round, what the orders promise, how it ends, and who tells it.

import { describe, expect, it } from 'vitest';
import { nextAIAction } from '@core/engine/ai';
import { type Look, STRATEGIES, WINGS } from '@core/engine/strategies';
import { UNIT_STATS } from '@core/engine/data';
import { inPersonWith } from '@core/engine/history';
import { checkVictory, createGame, endTurn, parseMap, STANDARD_RULES } from '@core/engine/rules';
import type { DialogLine, GameState } from '@core/engine/types';
import { BATTLES } from '@setting/scenario/index';
import { ILIPA } from '@setting/scenario/ilipa';
import { everyone, personNamed } from '@setting/scenario/people';
import { ZAMA } from '@setting/scenario/zama';
import { afterLosses } from '../../tests/losses';

const game = (): GameState => createGame({ ...ILIPA, advanced: [...STANDARD_RULES] }, 206);
const of = (side: 'macedon' | 'persia', type: string) => ILIPA.units.filter((u) => u.side === side && u.type === type);
const said = (sc: typeof ILIPA): DialogLine[] => [...sc.events.flatMap((e) => (Array.isArray(e.lines) ? e.lines : [])), ...Object.values(sc.outro).flat().filter((l): l is DialogLine => typeof l !== 'function')];

describe('the lines', () => {
  it('has the legions on both wings, opposite the Spaniards of Carthage, and the Spaniards of Rome opposite the Libyans', () => {
    const middle = of('persia', 'hoplite').map((u) => u.y);
    const [top, bottom] = [Math.min(...middle), Math.max(...middle)];
    for (const u of of('macedon', 'warband')) expect(u.y >= top && u.y <= bottom, u.name).toBe(true);
    for (const u of of('macedon', 'legion')) expect(u.y < top || u.y > bottom, u.name).toBe(true);
    for (const u of [...of('persia', 'warband'), ...of('persia', 'elephant')]) expect(u.y < top || u.y > bottom, u.name).toBe(true);
  });

  it('has both generals in person, and nobody on ground he could not stand on', () => {
    expect(inPersonWith(ILIPA, ILIPA.units.find((u) => u.id === 'm_scipio')!)?.name).toBe('Scipio');
    expect(inPersonWith(ILIPA, ILIPA.units.find((u) => u.id === 'p_hasdrubal')!)?.name).toBe('Hasdrubal son of Gesco');
    const map = parseMap(ILIPA);
    for (const u of ILIPA.units) expect(map[u.y][u.x], u.name).toBe('plain');
    expect(new Set(ILIPA.units.map((u) => `${u.x},${u.y}`)).size).toBe(ILIPA.units.length);
  });
});

describe('what the orders say', () => {
  it('is so: the last turn, the reach of a sling, and who is where', () => {
    for (const side of ['macedon', 'persia'] as const) expect(ILIPA.briefing[side].join(' ')).toContain(`the end of turn ${ILIPA.turnLimit}`);
    expect(ILIPA.briefing.persia.join(' ')).toContain(`slingers reach ${UNIT_STATS.slinger.maxRange} tiles`);
    expect(of('persia', 'hoplite')).toHaveLength(4);
    expect(of('macedon', 'warband')).toHaveLength(3);
    // the foot of Carthage has had no breakfast, and its cards say so
    for (const u of ILIPA.units) expect([u.hp, !!u.under], u.name).toEqual(u.side === 'persia' && ['warband', 'levy', 'hoplite', 'slinger'].includes(u.type) ? [90, true] : [undefined, false]);
    for (const side of ['macedon', 'persia'] as const) expect(ILIPA.briefing[side].join(' ')).toContain('they start at 90 health');
  });
});

describe('how it ends', () => {
  it('is won by Carthage when the storm breaks and the camp is still its own', () => {
    const s = game();
    checkVictory(s);
    expect(s.result).toBeFalsy();
    for (let i = 0; i < 2 * ILIPA.turnLimit + 2 && !s.result; i++) endTurn(s);
    expect(s.result?.winner).toBe('persia');
    expect(s.result?.detail).toContain(ILIPA.nightfall);
  });
  it.each([['macedon', 'persia'], ['persia', 'macedon']] as const)('is lost by the %s side below a fifth of its strength, once the camp is touched', (loser, winner) => {
    const s = game();
    for (const u of s.units) if (u.side === loser) u.hp = 10;
    s.objectives[0].capturePoints = 100;
    checkVictory(s);
    expect(s.result?.winner).toBe(winner);
  });
});

describe('the two historians', () => {
  it.each(BATTLES.filter((b) => b.characters.some((c) => c.id === 'polybius')))('tell $title, on nobody\'s side, and each has more than a line', (sc) => {
    for (const id of ['polybius', 'livy']) {
      expect(sc.characters.find((c) => c.id === id)?.side, id).toBe('neutral');
      expect(said(sc).filter((l) => l.speaker === id).length, id).toBeGreaterThan(1);
    }
    expect(said(sc).filter((l) => l.speaker === 'narrator')).toEqual([]);
  });
  it('are on the People screen, of neither side', () => {
    for (const id of ['polybius', 'livy']) expect(everyone().find((p) => p.character.id === id)).toMatchObject({ tab: 'people', about: BATTLES.filter((b) => b.characters.some((c) => c.id === id)).map((b) => `${b.title}: Historian, of ${id === 'livy' ? 'Padua' : 'Megalopolis'}`) });
  });
});

describe('Masinissa, who changed sides', () => {
  it('is on the side he ended on, and is found from the units he leads in both battles', () => {
    expect(everyone().filter((p) => p.character.id === 'masinissa')).toHaveLength(1);
    expect(everyone().find((p) => p.character.id === 'masinissa')!.tab).toBe('macedon');
    expect(personNamed(ILIPA, 'persia', 'Masinissa')?.character.id).toBe('masinissa');
    expect(personNamed(ZAMA, 'macedon', 'Masinissa')?.character.id).toBe('masinissa');
    expect(personNamed(ZAMA, 'persia', 'Masinissa')).toBeNull();
  });
  it('did what only Labienus and Pullo have done since, a hundred and fifty years later', () => {
    const sides = new Map<string, Set<string>>();
    for (const b of BATTLES) for (const c of b.characters) if (c.side !== 'neutral') sides.set(c.id, (sides.get(c.id) ?? new Set()).add(c.side));
    expect([...sides].filter(([, s]) => s.size > 1).map(([id]) => id)).toEqual(['masinissa', 'labienus', 'pullo']);
  });
});

describe('what Scipio does when the computer leads him', () => {
  const plan = (s: GameState) => {
    nextAIAction(s);
    return s.designs!.macedon!;
  };

  it('has the Spaniards stop short of the Libyans, and goes for both wings', () => {
    const s = game();
    const d = plan(s);
    expect(d.strategy).toMatchObject({ id: 'wings', go: false });
    const foes = s.units.filter((u) => u.side === 'persia');
    for (const u of of('macedon', 'warband')) {
      expect(d.tasks[u.id].as, u.name).toBe('back');
      const [x, y] = d.tasks[u.id].place.split(',').map(Number);
      expect(Math.min(...foes.map((e) => Math.abs(e.x - x) + Math.abs(e.y - y))), u.name).toBeGreaterThanOrEqual(WINGS.waits);
    }
    const struck = Object.values(d.tasks).filter((t) => t.as === 'strike').map((t) => ILIPA.units.find((u) => u.id === t.place)!);
    expect(struck.filter((u) => u.type === 'hoplite')).toEqual([]);
    expect(struck.some((u) => u.y < 4) && struck.some((u) => u.y > 8)).toBe(true);
  });

  it('goes in with everybody once a wing is worn', () => {
    const s = game();
    plan(s);
    for (const u of s.units) if (u.side === 'persia' && u.y < 4) u.hp = 40;
    s.turn = 2;
    expect(plan(s).strategy).toMatchObject({ id: 'wings', go: true });
  });

  it('does something else against a line that is the same all along, or with only a few', () => {
    const same = game();
    for (const u of same.units) if (u.type === 'hoplite') u.type = 'warband';
    expect(plan(same).strategy?.id).not.toBe('wings');
    const few = game();
    few.units = few.units.filter((u) => u.side === 'persia' || ['legion', 'hero'].includes(u.type) && u.y < 9);
    expect(plan(few).strategy?.id).not.toBe('wings');
  });

  it('copes with losses', () => {
    const wings = STRATEGIES.find((x) => x.id === 'wings')!;
    const { fits } = wings;
    const looks: Look[] = [];
    wings.fits = (look) => {
      if (looks.length < 6) looks.push(look);
      return fits(look);
    };
    plan(game());
    wings.fits = fits;
    expect(looks.length).toBeGreaterThan(0);
    expect(looks.flatMap((l) => afterLosses(wings, l))).toEqual([]);
  });
});
