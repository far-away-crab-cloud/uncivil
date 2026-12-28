// Cold Harbor: from a turn on, infantry can dig itself in.
import { expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { createGame, endTurn, fireEvents, parseMap, STANDARD_RULES } from '../src/engine/rules';
import { workTiles } from '../src/engine/works';
import { BATTLES } from '@setting/scenario/index';
import { field, the, u } from './field';

const start = () => field(['.....', '.....'], [u('a', 'union', 0, 0), u('guns', 'union', 0, 1, 'artillery'), u('foe', 'confederate', 4, 0)], { allDig: 2 });

it('infantry digs only from that turn on, only where it stands, and only if it has not moved', () => {
  const s = start();
  const can = (id: string, x = the(s, id).x) => workTiles(s, the(s, id), { x, y: the(s, id).y }, 'dig');
  expect(can('a')).toEqual([]);
  s.turn = 2;
  expect(can('a')).toEqual([{ x: 0, y: 0 }]);
  expect([can('a', 1), can('guns'), workTiles(s, the(s, 'a'), { x: 0, y: 0 }, 'spike')]).toEqual([[], [], []]);
  expect(performAction(s, { unitId: 'a', to: { x: 0, y: 0 }, then: 'work', work: 'dig', at: { x: 0, y: 0 } }).ok).toBe(true);
  expect([s.terrain[0][0], the(s, 'a').acted]).toEqual(['works', true]);
  the(s, 'a').acted = the(s, 'a').moved = false;
  expect(can('a')).toEqual([]);
});

it('the computer has men dig who hold their ground near the enemy', () => {
  const hold = (id: string, side: 'union' | 'confederate', x: number) => ({ ...u(id, side, x, 0), order: { kind: 'hold' as const, radius: 0 } });
  const s = field(['.....'], [hold('a', 'union', 0), hold('foe', 'confederate', 4)], { allDig: 1 });
  expect(nextAIAction(s)).toMatchObject({ unitId: 'a', then: 'work', work: 'dig' });
});

const COLD_HARBOR = BATTLES.find((b) => b.id === 'cold-harbor-1864')!;
const HANCOCK = ['u_miles', 'u_brooke', 'u_byrnes', 'u_mckeen', 'u_tyler', 'u_smyth'];

it("Hancock's corps has orders for the southern end of the trench until turn 12, and for New Cold Harbor after that", () => {
  const ground = parseMap(COLD_HARBOR);
  const corps = COLD_HARBOR.reinforcements.flatMap((r) => r.units).filter((v) => HANCOCK.includes(v.id));
  expect(corps).toHaveLength(HANCOCK.length);
  for (const v of corps) {
    expect(v.order).toMatchObject({ kind: 'defend', untilTurn: 12, then: { kind: 'attack' } });
    const post = v.order as { x: number; y: number };
    expect(post.y, `${v.id} south of the road`).toBeGreaterThan(7);
    // its post is the open ground in front of the trench, in the first rank or the second
    expect(ground[post.y][post.x]).not.toBe('fort');
    expect([ground[post.y][post.x - 1], ground[post.y][post.x - 2]], `${v.id} in front of the trench`).toContain('fort');
  }
});

it('with the computer leading both armies, the corps is in the south on turn 10 and not on the road with the rest', () => {
  const s = createGame({ ...COLD_HARBOR, advanced: [...STANDARD_RULES] }, 1);
  fireEvents(s, 'start');
  for (let n = 0; n < 8000 && !s.result && s.turn < 10; n++) {
    const a = nextAIAction(s);
    if (a) performAction(s, a);
    else endTurn(s);
  }
  const corps = s.units.filter((v) => HANCOCK.includes(v.id));
  expect(corps.length).toBeGreaterThan(2);
  expect(corps.filter((v) => v.y > 7).length).toBeGreaterThanOrEqual(corps.length - 1);
});
