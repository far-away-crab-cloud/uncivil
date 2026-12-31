// Friedland, 1807: a sack with the river around it, and who comes when. The checks that every battle has to pass are in austerlitz.test.ts.
import { describe, expect, it } from 'vitest';
import { createGame, shielded } from '@core/engine/rules';
import { FRIEDLAND } from '../src/scenario/friedland';

const men = (side: string, until: number) =>
  FRIEDLAND.units.filter((u) => u.side === side).length + FRIEDLAND.reinforcements!.filter((r) => r.side === side && r.turn <= until).reduce((n, r) => n + r.units.length, 0);

describe('Friedland', () => {
  it('has the river around the town on every side but the west', () => {
    const { x, y } = FRIEDLAND.objectives[0];
    // flood the map from the town over everything but the river and what crosses it: the east bank is out of reach
    const wet = (cx: number, cy: number) => '~B'.includes(FRIEDLAND.map[cy][cx]) || (FRIEDLAND.map[cy][cx] === 'F' && cx === 16);
    const seen = new Set([`${x},${y}`]);
    const queue = [[x, y]];
    while (queue.length) {
      const [cx, cy] = queue.pop()!;
      for (const [nx, ny] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]]) {
        if (nx < 0 || ny < 0 || nx >= FRIEDLAND.width || ny >= FRIEDLAND.height || seen.has(`${nx},${ny}`) || wet(nx, ny)) continue;
        seen.add(`${nx},${ny}`);
        queue.push([nx, ny]);
      }
    }
    expect(seen.has('0,8')).toBe(true);
    expect(seen.has('21,8')).toBe(false);
  });

  it('leaves Lannes with far fewer men until the Emperor comes', () => {
    expect(men('allies', 4)).toBeGreaterThan(men('france', 4) * 1.3);
    expect(men('france', 6)).toBeGreaterThanOrEqual(men('allies', 6) - 2);
    expect(FRIEDLAND.reinforcements!.find((r) => r.eventId === 'emperor_comes')!.turn).toBe(5);
  });

  it('lets the Russians break with the town still theirs', () => {
    expect(shielded(createGame(FRIEDLAND, 1), 'allies')).toBe(false);
  });
});
