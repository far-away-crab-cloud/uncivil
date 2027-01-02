// Riders who get down and mount again, in every era: on foot each fights as a kind of its era, and is what it was once it is back in the saddle.
import { describe, expect, it } from 'vitest';
import { performAction } from '@core/engine/actions';
import { UNIT_STATS } from '@core/engine/data';
import { createGame, endTurn } from '@core/engine/rules';
import type { Side, UnitType } from '@core/engine/types';
import { workOptions } from '@core/engine/works';
import { arenaBattle, usualSetup } from '@core/war/arena';

const KINDS = Object.keys(UNIT_STATS) as UnitType[];
const RIDERS = KINDS.filter((k) => UNIT_STATS[k].afoot);
/** One unit of this kind by itself, with an enemy far off. */
const alone = (type: UnitType) => {
  const s = createGame(arenaBattle(usualSetup(), 0), 1);
  const [u] = s.units.filter((v) => v.side === s.active);
  const foe = s.units.find((v) => v.side !== s.active)!;
  s.units = [u, foe];
  u.type = type;
  return { s, u };
};
const offers = (s: ReturnType<typeof alone>['s'], u: ReturnType<typeof alone>['u']) => workOptions(s, u, { x: u.x, y: u.y }).map((o) => o.kind).filter((k) => k === 'mount' || k === 'dismount');
const again = (s: ReturnType<typeof alone>['s'], side: Side) => { do endTurn(s); while (s.active !== side); };

describe('getting off a horse', () => {
  it.each(RIDERS)('%s fights on foot, can take a place then, and mounts as what it was', (type) => {
    const { s, u } = alone(type);
    const side = u.side;
    expect(offers(s, u)).toEqual(['dismount']);
    performAction(s, { unitId: u.id, to: { x: u.x, y: u.y }, then: 'work', work: 'dismount', at: { x: u.x, y: u.y } });
    const on = s.units.find((v) => v.id === u.id)!;
    expect([on.type, UNIT_STATS[on.type].canCapture, on.acted]).toEqual([UNIT_STATS[type].afoot, true, true]);
    again(s, side);
    const foot = s.units.find((v) => v.id === u.id)!;
    expect(offers(s, foot)).toEqual(['mount']);
    performAction(s, { unitId: u.id, to: { x: foot.x, y: foot.y }, then: 'work', work: 'mount', at: { x: foot.x, y: foot.y } });
    const back = s.units.find((v) => v.id === u.id)!;
    expect([back.type, back.rode]).toEqual([type, undefined]);
  });

  it('is for whoever had a horse: a javelineer or an archer who came on foot has none to mount', () => {
    for (const k of KINDS.filter((t) => UNIT_STATS[t].canCapture && !UNIT_STATS[t].mounted)) {
      const { s, u } = alone(k);
      expect([k, offers(s, u)]).toEqual([k, []]);
    }
  });
});
