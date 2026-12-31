// The hero: one person and his guard, as one unit (UnitType 'hero', the trait `inspires`).

import { describe, expect, it } from 'vitest';
import { UNIT_STATS } from '@core/engine/data';
import { openHit } from '@core/engine/hits';
import { inPersonWith } from '@core/engine/history';
import { can } from '@core/engine/kinds';
import { HERO_STEADIES, moraleMods } from '@core/engine/morale';
import { checkVictory, createGame, getUnit, STANDARD_RULES } from '@core/engine/rules';
import type { GameState, Unit, UnitType } from '@core/engine/types';
import { BATTLES, TUTORIAL } from '@setting/scenario/index';
import { GAUGAMELA } from '@setting/scenario/gaugamela';
import { wearsCrown } from '@setting/ui/armySets';
import { UNIT_GROUPS, UNIT_NOTES } from '@setting/ui/unitNotes';

/** Gaugamela with only these units on it, each put where it is told. */
function field(...at: [string, number, number][]): GameState {
  const s = createGame({ ...GAUGAMELA, advanced: [...STANDARD_RULES] }, 331);
  s.units = s.units.filter((u) => at.some(([id]) => id === u.id));
  for (const [id, x, y] of at) Object.assign(getUnit(s, id)!, { x, y });
  return s;
}
const hit = (a: UnitType, d: UnitType) => openHit(a, d, 4.5);
const friendly = (s: GameState, u: Unit) => moraleMods(s, u, 0.2).filter((m) => m.why.includes('beside it'));

describe('a hero', () => {
  it('who wears a crown in his picture is Darius, and nobody else', () => {
    const crowned = BATTLES.flatMap((sc) => sc.units.filter((u) => wearsCrown(u.type, sc.sides?.[u.side]?.people ?? u.side)).map((u) => inPersonWith(sc, u)?.id));
    expect(crowned).toEqual(['darius', 'darius']);
  });

  it('makes a friendly unit beside him steadier than any other friend does, and says who he is', () => {
    const s = field(['m_companions', 5, 5], ['m_royal', 5, 6], ['m_hypaspists', 5, 4]);
    expect(friendly(s, getUnit(s, 'm_companions')!)).toEqual([{ n: HERO_STEADIES, why: 'with Alexander beside it' }]);
    // he is steadied as anybody is, not by himself
    expect(friendly(s, getUnit(s, 'm_royal')!)).toEqual([{ n: 1, why: 'with a friendly unit beside it' }]);
  });

  it('steadies nobody two tiles away, nobody of the other side, and nobody once he runs', () => {
    const away = field(['m_companions', 5, 5], ['m_royal', 5, 7]);
    expect(friendly(away, getUnit(away, 'm_companions')!)).toEqual([]);
    const enemy = field(['m_companions', 5, 5], ['p_kinsmen', 5, 6]);
    expect(friendly(enemy, getUnit(enemy, 'm_companions')!)).toEqual([]);
    const running = field(['m_companions', 5, 5], ['m_royal', 5, 6]);
    getUnit(running, 'm_royal')!.routed = true;
    expect(friendly(running, getUnit(running, 'm_companions')!)).toEqual([]);
  });

  it('beats any unit of foot he meets in the open, but for the phalanx', () => {
    for (const foot of ['guard', 'hoplite', 'levy', 'javelin', 'archer'] as const) expect(hit('hero', foot), foot).toBeGreaterThan(hit(foot, 'hero'));
    expect(hit('hero', 'pike')).toBeLessThan(hit('hero', 'hoplite'));
  });

  it('hits harder than heavy cavalry and is hurt less', () => {
    const kinds = (Object.keys(UNIT_STATS) as UnitType[]).filter((t) => !can(t, 'sails') && t !== 'garrison' && t !== 'engine');
    for (const t of kinds) {
      expect(hit('hero', t), `at ${t}`).toBeGreaterThanOrEqual(hit('lancer', t));
      expect(hit(t, 'hero'), `by ${t}`).toBeLessThanOrEqual(hit(t, 'lancer'));
    }
  });

  it('is in every battle a person who is on the field himself, and the Units screen has him', () => {
    for (const sc of [TUTORIAL, ...BATTLES]) for (const u of sc.units) if (u.type === 'hero') expect(inPersonWith(sc, u)?.name, `${sc.id} ${u.id}`).toBeDefined();
    expect(BATTLES.filter((sc) => sc.units.some((u) => u.type === 'hero')).map((sc) => sc.id)).toEqual(BATTLES.filter((sc) => !sc.walls && sc.id !== 'sabis-57bc').map((sc) => sc.id)); // a siege has none, and at the Sabis both commanders fought on foot
    expect(UNIT_GROUPS).toContain(UNIT_NOTES.hero.group);
  });

  it('does not end the battle when he falls, where the battle does not say so', () => {
    const s = createGame({ ...GAUGAMELA, advanced: [...STANDARD_RULES] }, 331);
    s.units = s.units.filter((u) => u.id !== 'm_royal');
    checkVictory(s);
    expect(s.result).toBeNull();
  });
});
