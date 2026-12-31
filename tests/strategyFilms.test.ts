import { describe, expect, it } from 'vitest';
import { STRATEGIES } from '../src/engine/strategies';
import { COLUMNS, type Film, filmAt, filmLength, named, ROWS, STRATEGY_FILMS, stepEnds } from '../src/ui/strategyFilms';

const films = Object.entries(STRATEGY_FILMS);

/** What does not make sense in a diagram at this moment. */
function wrong(film: Film, ms: number): string[] {
  const { units } = filmAt(film, ms);
  const out = units.filter((u) => u.x < 0 || u.y < 0 || u.x > COLUMNS - 1 || u.y > ROWS - 1).map((u) => `${u.name} is off the field at ${u.x}, ${u.y}`);
  units.forEach((u, i) => {
    for (const v of units.slice(i + 1)) if (Math.abs(u.x - v.x) < 0.85 && Math.abs(u.y - v.y) < 0.85) out.push(`${u.name} stands on ${v.name} at ${u.x}, ${u.y}`);
  });
  return out;
}

describe('The moving diagrams of the strategies', () => {
  it('are there for every strategy', () => expect(Object.keys(STRATEGY_FILMS).sort()).toEqual(STRATEGIES.map((s) => s.id).sort()));

  it.each(films)('%s: everybody has room, before it begins and after every step', (_, film) => {
    expect([0, ...stepEnds(film)].flatMap((ms, i) => wrong(film, ms).map((w) => `step ${i}: ${w}`))).toEqual([]);
  });

  it.each(films)('%s: names only those who are there, and both sides', (_, film) => {
    for (const s of film.steps) {
      const names = [...Object.keys(s.go ?? {}), ...Object.keys(s.fire ?? {}), ...Object.values(s.fire ?? {}).filter((to) => typeof to === 'string'), s.hit ?? [], s.gone ?? []].flat().map(String);
      for (const n of names) {
        const those = named(film, n);
        expect(those.length, n).toBeGreaterThan(0);
        for (const u of those) expect(film.units[u], u).toBeDefined();
      }
    }
    const kinds = Object.values(film.units).map(([k]) => k);
    expect(kinds.some((k) => k === k.toLowerCase()) && kinds.some((k) => k === k.toUpperCase())).toBe(true);
  });

  it('end as the last step leaves them, and take 5 to 20 seconds', () => {
    for (const [, film] of films) {
      expect(filmAt(film, filmLength(film))).toEqual(filmAt(film, stepEnds(film).at(-1)! + 500));
      expect(filmLength(film)).toBeGreaterThan(5000);
      expect(filmLength(film)).toBeLessThan(20000);
    }
  });
});
