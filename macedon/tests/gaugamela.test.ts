// Gaugamela: what ends it, and that its three kinds with rules of their own are in it.

import { describe, expect, it } from 'vitest';
import { performAction } from '@core/engine/actions';
import { settleDesign } from '@core/engine/ai';
import { wholeOf } from '@core/engine/data';
import { angleDamage } from '@core/engine/facing';
import { can } from '@core/engine/kinds';
import { chargeSpent, checkVictory, createGame, endTurn, followUnits, getUnit, shielded, shielding, STANDARD_RULES } from '@core/engine/rules';
import { untilTaken } from '@core/engine/why';
import { objectiveNote, objectiveStatus } from '@core/ui/goalLine';
import { shieldLine } from '@core/war/nights';
import type { GameState, Unit } from '@core/engine/types';
import { battleBefore } from '@setting/scenario/before';
import { BATTLES } from '@setting/scenario/index';
import { GAUGAMELA } from '@setting/scenario/gaugamela';
import { QUALITY } from '@setting/scenario/knownBrigades';

const game = (): GameState => createGame({ ...GAUGAMELA, advanced: [...STANDARD_RULES] }, 331);
const unit = (s: GameState, id: string): Unit => getUnit(s, id)!;
/** Put a unit somewhere, and whoever stood there out of the way. */
function put(s: GameState, id: string, x: number, y: number) {
  s.units = s.units.filter((u) => u.id === id || u.x !== x || u.y !== y);
  Object.assign(unit(s, id), { x, y });
}

describe('how Gaugamela ends', () => {
  it('begins undecided, the Macedonians first', () => {
    const s = game();
    checkVictory(s);
    expect(s.result).toBeNull();
    expect(s.active).toBe('macedon');
  });

  it('is won by the Macedonians when the kinsmen round the Great King are destroyed', () => {
    const s = game();
    s.units = s.units.filter((u) => u.id !== 'p_kinsmen');
    checkVictory(s);
    expect(s.result).toMatchObject({ winner: 'macedon', reason: 'objective' });
    expect(s.result?.detail).toContain('fled');
  });

  it('is won by the Macedonians when they rout', () => {
    const s = game();
    unit(s, 'p_kinsmen').routed = true;
    checkVictory(s);
    expect(s.result).toMatchObject({ winner: 'macedon', reason: 'objective' });
  });

  it('is not lost by the Macedonians when the Royal Squadron is destroyed: Alexander is the player, and the army fights on', () => {
    const s = game();
    s.units = s.units.filter((u) => u.id !== 'm_royal');
    checkVictory(s);
    expect(s.result).toBeNull();
  });

  it('has Darius himself as the objective: it goes where he goes, and his health is its points', () => {
    const s = game();
    const king = s.objectives.find((o) => o.unit === 'p_kinsmen')!;
    expect([king.name, king.x, king.y, king.capturePoints, wholeOf(king)]).toEqual(['Darius', 15, 7, 100, 100]);
    expect(shielded(s, 'persia')).toBe(true);
    endTurn(s);
    expect(performAction(s, { unitId: 'p_kinsmen', to: { x: 16, y: 7 }, then: 'wait' }).ok).toBe(true);
    expect([king.x, king.y]).toEqual([16, 7]);
    expect(shielded(s, 'persia')).toBe(true);
    unit(s, 'p_kinsmen').hp = 74;
    checkVictory(s);
    expect(king.capturePoints).toBe(74);
    expect(shielded(s, 'persia')).toBe(false);
    expect(s.result).toBeNull();
    expect(s.log.some((l) => l.includes('can break now'))).toBe(true);
  });

  it('says of Darius that he has to be beaten, and not captured', () => {
    const s = game();
    const king = s.objectives.find((o) => o.unit)!;
    expect(objectiveStatus(king, true, true)).toBe('100/100 health');
    expect(objectiveNote(s, king)).toContain('win by destroying it or making it run');
    expect(untilTaken('Persians', shielding(s, 'persia'))).toBe('Persians cannot break until you do damage to Darius.');
    expect(shieldLine(GAUGAMELA, 'macedon')).toContain('Darius is at 100/100 health: damage that unit');
    for (const o of [king]) expect([objectiveStatus(o, false), objectiveNote(s, o), shieldLine(GAUGAMELA, 'persia')].join(), o.name).not.toMatch(/captur|take it/);
  });

  it('gives nobody anything for standing where Darius was', () => {
    const s = game();
    put(s, 'p_kinsmen', 21, 14);
    put(s, 'm_hypaspists', 15, 7);
    followUnits(s);
    performAction(s, { unitId: 'm_hypaspists', to: { x: 15, y: 7 }, then: 'capture' });
    expect(s.objectives.find((o) => o.unit)!.capturePoints).toBe(100);
  });

  it('sends the computer after Darius, or to the camp, and plays an old replay with the chariot', () => {
    const s = game();
    expect(settleDesign(s)?.main).toBe('darius');
    for (const b of BATTLES.filter((x) => x.objectives.some((o) => o.unit))) {
      expect(b.objectives.filter((o) => o.unit).map((o) => b.heart?.[o.owner]?.unit), b.id).toEqual(b.objectives.filter((o) => o.unit).map((o) => o.unit));
      const then = battleBefore(b, 70).objectives;
      expect(then.some((o) => o.unit), b.id).toBe(false);
      expect(["Darius's chariot", "Porus's standard"], b.id).toContain(then[0].name);
    }
  });

  it('is won by the Persians when they take the Macedonian camp', () => {
    const s = game();
    const camp = s.objectives.find((o) => o.id === 'camp')!;
    s.units = s.units.filter((u) => u.side === 'persia' || u.id === 'm_thessalians');
    put(s, 'p_apple', camp.x, camp.y);
    endTurn(s);
    for (let turn = 0; turn < 12 && !s.result; turn++) {
      if (s.active === 'persia') expect(performAction(s, { unitId: 'p_apple', to: { x: camp.x, y: camp.y }, then: 'capture' }).ok).toBe(true);
      if (!s.result) endTurn(s);
    }
    expect(s.result).toMatchObject({ winner: 'persia' });
  });

  it('is won by the Persians when evening comes and the Great King has not moved', () => {
    const s = game();
    // both armies stand and look at each other
    for (let i = 0; i < 2 * GAUGAMELA.turnLimit + 2 && !s.result; i++) endTurn(s);
    expect(s.result?.winner).toBe('persia');
    expect(s.result?.detail).toContain(GAUGAMELA.nightfall);
    expect(s.turn).toBeGreaterThanOrEqual(GAUGAMELA.turnLimit);
  });
});

describe('units with a Nerve of their own', () => {
  it('are all in some battle, by side and name', () => {
    const names = BATTLES.flatMap((b) => b.units).map((u) => `${u.side}:${u.name}`);
    for (const k of Object.keys(QUALITY)) expect(names, k).toContain(k);
  });
});

describe('the three rules that no other war uses', () => {
  it('has a phalanx that is hurt less from its front', () => {
    const s = game();
    const pikes = unit(s, 'm_coenus');
    expect(can(pikes.type, 'frontStrong')).toBe(true);
    // the Macedonians face east: an attack from the east meets the pikes
    expect(angleDamage(s, { ...unit(s, 'p_carians'), x: pikes.x + 1, y: pikes.y }, pikes)).toBeLessThan(1);
    // it turns to face the first attack of a turn; the next one, from behind, finds it as it stands
    pikes.faced = true;
    expect(angleDamage(s, { ...unit(s, 'p_carians'), x: pikes.x - 1, y: pikes.y }, pikes)).toBeGreaterThan(1);
  });

  it('has chariots with one charge in them, and none when they are attacked first', () => {
    const s = game();
    const chariots = unit(s, 'p_chariots3');
    // it is the Macedonians' turn: attacked now, the chariots have not got going
    expect(chargeSpent(s, chariots)).toBe(true);
    endTurn(s);
    expect(chargeSpent(s, chariots)).toBe(false);
    chariots.charged = true;
    expect(chargeSpent(s, chariots)).toBe(true);
  });

  it('has elephants, and every mounted kind and the chariots are afraid of them', () => {
    const s = game();
    expect(can(unit(s, 'p_elephants').type, 'frightensHorses')).toBe(true);
    for (const id of ['m_companions', 'm_prodromoi', 'p_dahae', 'p_chariots1']) expect(can(unit(s, id).type, 'horses'), id).toBe(true);
    for (const id of ['m_coenus', 'm_hypaspists', 'p_carians']) expect(can(unit(s, id).type, 'horses'), id).toBe(false);
  });
});
