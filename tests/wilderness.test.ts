// The Wilderness: the Union army can break although it holds the Brock Road crossroads, General Burnside's two brigades are late, and
// General Longstreet's flank attack is a bayonet charge.

import { describe, expect, it } from 'vitest';
import { canRout, checkVictory, createGame, shielded, STANDARD_RULES } from '../src/engine/rules';
import { battleBefore } from '../src/replay';
import { findBattle } from '@setting/scenario/index';

const battle = () => findBattle('wilderness-1864')!;
const comes = (sc: ReturnType<typeof battle>, id: string) => sc.reinforcements.find((r) => r.units.some((u) => u.id === id))?.turn;

describe('The Wilderness', () => {
  it('has a Union army that breaks at its mark with the crossroads untouched, and both briefings say so', () => {
    const s = createGame({ ...battle(), advanced: [...STANDARD_RULES], reinforcements: [] }, 3);
    for (const u of s.units) if (u.side === 'union') u.hp = 10;
    s.turn = 13;
    expect(s.objectives[0]).toMatchObject({ name: 'Brock Road crossroads', owner: 'union', capturePoints: 200 });
    expect([shielded(s, 'union'), canRout(s, 'union')]).toEqual([false, true]);
    checkVictory(s);
    expect(s.result).toMatchObject({ winner: 'confederate', reason: 'rout' });
    expect(battle().briefing.union.join(' ')).toContain('Holding the crossroads does not stop your army from breaking.');
    expect(battle().briefing.confederate.join(' ')).toContain('The Union army can break while it still holds the crossroads.');
  });

  it("brings General Burnside's two late brigades on turn 11, after everybody else, and tells the Union player", () => {
    const b = battle();
    expect([comes(b, 'u_hartranft'), comes(b, 'u_sgriffin'), comes(b, 'u_leasure'), comes(b, 'u_shaler')]).toEqual([11, 11, 9, 8]);
    expect(Math.max(...b.reinforcements.map((r) => r.turn))).toBe(11);
    expect(b.briefing.union.join(' ')).toContain('one brigade comes on turn 9, and two more only on turn 11, at the top of the map');
    for (const id of ['u_hartranft', 'u_sgriffin']) expect(b.history!.units[id].track[0].turn, id).toBe(11);
  });

  it("makes General Longstreet's flank attack a charge on turns 11 and 12, and names the brigades to both sides", () => {
    const b = battle();
    expect(b.charges).toEqual([{ from: 11, until: 12, units: ['c_mahone', 'c_wofford', 'c_gtanderson'], more: 0.25 }]);
    for (const id of b.charges![0].units) expect(comes(b, id), id).toBeLessThan(11);
    expect(b.briefing.confederate.join(' ')).toContain("On turns 11 and 12 Mahone's Virginians, Wofford's Georgians and Anderson's Georgians charge with the bayonet");
    expect(b.briefing.union.join(' ')).toContain('On turns 11 and 12 three of its brigades charge with the bayonet from the unfinished railroad');
  });

  it('warns the Confederate player of the cavalry regiment beside the headquarters', () => {
    expect(battle().briefing.confederate.join(' ')).toContain('drive it off before it takes your headquarters');
  });

  it('is played as it was in a replay from before level 46', () => {
    const [old, now] = [battleBefore(battle(), 45), battleBefore(battle(), 46)];
    expect([old.breaksAnyway, old.charges]).toEqual([undefined, undefined]);
    expect(old.reinforcements.find((r) => r.side === 'union' && r.turn === 8)!.units.map((u) => u.id)).toEqual(['u_hartranft', 'u_sgriffin', 'u_shaler', 'u_custer']);
    expect(old.reinforcements.some((r) => r.turn === 11)).toBe(false);
    expect(old.reinforcements.map((r) => [r.turn, r.side])).toEqual(now.reinforcements.filter((r) => r.turn !== 11).map((r) => [r.turn, r.side]));
    expect(now).toEqual(battle());
  });
});
