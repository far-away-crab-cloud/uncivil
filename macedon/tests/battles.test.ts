// The battles of this war, fought by the computer from both sides: with the usual rules, with every rule there is, and until
// one army is destroyed. After every order the battle is checked for anything impossible (tests/playOut.ts).

import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PAPER_FILES } from '@setting/scenario/paperFiles';
import { OPENING, PAPERS } from '@setting/scenario/papers';
import { TERRAIN } from '@core/engine/data';
import { ADVANCED_RULES, attack, attackRange, canFireAt, createGame, endTurn, getUnit, key, manhattan, moveUnit, parseMap, reachableTiles, STANDARD_RULES, targetsFrom } from '@core/engine/rules';
import type { Scenario } from '@core/engine/types';
import { soundings, takesOf } from '@core/audio/soundList';
import { UNIT_LOOKS } from '@setting/ui/unitLooks';
import { hasHistory, inPersonWith } from '@core/engine/history';
import { divide, menFielded, menLost, recordLoss } from '@core/engine/casualties';
import { SIDES } from '@core/engine/sides';
import { annihilationVersion } from '@core/war/annihilation';
import { spanOf, whenFought } from '@core/war/campaigns';
import { COMMANDS, everyUnit } from '@core/war/command';
import { linksIn } from '@core/war/placeNames';
import { BATTLES, TUTORIAL } from '@setting/scenario/index';
import { OFFERED } from '@setting/scenario/openPlans';
import { KINDS, tryBattle } from '../../tests/playOut';

function versions(sc: Scenario): [string, Scenario][] {
  const usual: [string, Scenario][] = [['standard', { ...sc, advanced: [...STANDARD_RULES] }], ['every rule', { ...sc, advanced: ADVANCED_RULES.map((r) => r.id) }]];
  return sc.tutorial ? usual : [...usual, ['annihilation', annihilationVersion(sc)]];
}

it('places its battles in time by their dates, years before Christ included', () => {
  for (const sc of BATTLES) {
    expect(whenFought(sc), sc.id).toBeGreaterThanOrEqual(0);
    expect(whenFought(sc), sc.id).toBeLessThan(12 * 140);
  }
  for (const id of OFFERED) expect(spanOf(id), id).toMatch(/BC/);
});

const twice = (list: string[]) => list.filter((v, i) => list.indexOf(v) !== i);

describe.each(BATTLES.map((sc) => [sc.id, sc] as const))('%s', (_, sc) => {
  for (const kind of KINDS) it(`is fought to its end: ${kind}`, () => tryBattle(sc, kind, 331));
});

describe.each([TUTORIAL, ...BATTLES].map((sc) => [sc.id, sc] as const))('%s', (_, sc) => {
  it('has no text that the links to people and places choke on', () => {
    // the lesson names no place: a list of no names once found the empty word everywhere, and the orders never got past their first line
    const texts: string[] = [];
    const gather = (v: unknown): void => {
      if (typeof v === 'string') texts.push(v);
      else if (v && typeof v === 'object') Object.values(v).forEach(gather);
    };
    gather([sc.blurb, sc.briefing, sc.outro, sc.events, sc.tutorial]);
    expect(texts.length).toBeGreaterThan(0);
    for (const text of texts) for (const link of linksIn(text, sc)) expect(link.who, text).toBeDefined();
  });

  it('has a map that fits the board', () => {
    expect(() => parseMap(sc)).not.toThrow();
    expect(sc.width).toBeLessThanOrEqual(22);
    expect(sc.height).toBeLessThanOrEqual(15);
  });

  it('starts every unit on ground it can stand on, on a tile of its own, at no more than full strength', () => {
    const wrong = new Set<string>();
    for (const [name, v] of versions(sc)) {
      const ground = parseMap(v);
      for (const u of twice(v.units.map((u) => `${u.x},${u.y}`))) wrong.add(`${name}: two units at ${u}`);
      for (const u of v.units) if (!isFinite(TERRAIN[ground[u.y][u.x]].cost[u.type])) wrong.add(`${name}: ${u.id} in ${ground[u.y][u.x]}`);
      for (const u of [...v.units, ...v.reinforcements.flatMap((r) => r.units)]) if (!((u.hp ?? 100) > 0 && (u.hp ?? 100) <= 100)) wrong.add(`${name}: ${u.id} at strength ${u.hp}`);
    }
    expect([...wrong]).toEqual([]);
  });

  it('names units, people and objectives that are there', () => {
    const units = [...sc.units.map((u) => u.id), ...sc.reinforcements.flatMap((r) => r.units.map((u) => u.id))];
    expect(twice(units)).toEqual([]);
    expect(twice(sc.events.map((e) => e.id))).toEqual([]);
    expect(twice(sc.characters.map((c) => c.id))).toEqual([]);
    const named = [...sc.characters.flatMap((c) => c.units ?? []), ...Object.values(sc.heart ?? {}).map((h) => h.unit)];
    expect(named.filter((id) => !units.includes(id))).toEqual([]);
    for (const o of sc.objectives) expect(sc.map[o.y]?.[o.x], o.name).toBeDefined();
  });

  it('has a commander for every unit', () => {
    const units = [...sc.units, ...sc.reinforcements.flatMap((r) => r.units)].map((u) => u.id);
    const led = COMMANDS[sc.id].flatMap(everyUnit);
    expect(units.filter((id) => !led.includes(id)), 'under nobody').toEqual([]);
  });
});

describe('the lesson', () => {
  const { steps, enemy } = TUTORIAL.tutorial!;

  it('can be done from its first step to its last: every tile it marks can be reached, and every target hit from there', () => {
    const state = createGame(TUTORIAL, 1);
    for (const { title, task, routs } of steps) {
      for (const id of routs ?? []) expect(getUnit(state, id)?.side, `${title}: ${id} is the enemy's`).not.toBe(state.active);
      if ('unit' in task) {
        const unit = getUnit(state, task.unit)!;
        expect(unit.side, title).toBe(state.active);
        expect(reachableTiles(state, unit).has(key(task.to.x, task.to.y)), `${title}: ${unit.name} reaches ${task.to.x},${task.to.y}`).toBe(true);
        moveUnit(state, unit, task.to.x, task.to.y);
        if (task.target) {
          const target = getUnit(state, task.target)!;
          const { min, max } = attackRange(state, unit, unit);
          expect(manhattan(unit, target) >= min && manhattan(unit, target) <= max && canFireAt(state, unit, unit, target), `${title}: ${target.name} is in reach`).toBe(true);
          attack(state, unit, target);
        } else unit.acted = true;
      } else {
        const turn = state.turn;
        endTurn(state);
        expect(enemy[turn]?.length || routs?.some((id) => getUnit(state, id)), `${title}, turn ${turn}: the other side does something for the player to watch`).toBeTruthy();
        for (const order of enemy[turn] ?? []) {
          const unit = getUnit(state, order.unitId);
          if (!unit) continue;
          // as the battle screen does it: an order that can't be carried out is passed over, and the player watches nothing happen
          expect(reachableTiles(state, unit).has(key(order.to.x, order.to.y)), `turn ${turn}: ${unit.name} reaches ${order.to.x},${order.to.y}`).toBe(true);
          moveUnit(state, unit, order.to.x, order.to.y);
          if (!order.targetId) continue;
          const target = targetsFrom(state, unit, unit).find((t) => t.id === order.targetId);
          expect(target, `turn ${turn}: ${unit.name} can attack ${order.targetId}`).toBeDefined();
          attack(state, unit, target!);
        }
        if (!state.result) endTurn(state);
      }
    }
    // and then it is over: nobody is left ending turns with nothing to do
    expect(state.result).toBeTruthy();
    expect(TUTORIAL.turnLimit).toBe(steps.filter(({ task }) => 'endTurn' in task).length);
  });
  const shots = steps.flatMap(({ title, task }) => ('unit' in task && task.target ? [[title, task.unit, task.to, task.target] as const] : []));

  it.each(shots)('%s: the target can be hit from there', (_title, id, to, targetId) => {
    const state = createGame({ ...TUTORIAL, units: [...TUTORIAL.units, ...TUTORIAL.reinforcements.flatMap((r) => r.units)] }, 1);
    const [unit, target] = [getUnit(state, id)!, getUnit(state, targetId)!];
    const places = [{ x: target.x, y: target.y }, ...Object.values(enemy).flat().filter((a) => a.unitId === targetId).map((a) => a.to)];
    const { min, max } = attackRange(state, unit, to);
    expect(places.some((p) => manhattan(to, p) >= min && manhattan(to, p) <= max && canFireAt(state, unit, to, p))).toBe(true);
  });
});

describe('the battle summary', () => {
  it.each([TUTORIAL, ...BATTLES].map((sc) => [sc.id, sc] as const))('%s: every number of men is a number', (_, sc) => {
    const state = createGame(sc, 1);
    recordLoss(state, state.units[0].side, state.units[0].type, 40, false);
    for (const side of SIDES) {
      const lost = menLost(state, side);
      expect(Number.isFinite(lost)).toBe(true);
      expect(Number.isFinite(menFielded(sc, side))).toBe(true);
      // how the losses divide is left out where nobody knows, and never made of nothing
      for (const part of Object.values(divide(sc, side, lost) ?? {})) expect(Number.isFinite(part)).toBe(true);
    }
  });
});

describe('the pictures on the scrolls', () => {
  it('each has its file, its source beside it, its line in the credits, and is loaded by the game', () => {
    const at = 'macedon/src/assets/papers';
    const credits = readFileSync(`${at}/CREDITS.md`, 'utf8');
    const files = [...Object.values(PAPERS).flatMap((p) => Object.values(p.pictures).map((x) => x.file)), OPENING.picture.file];
    expect(files.length).toBeGreaterThan(3);
    const lacking = files.filter((f) => !existsSync(`${at}/${f}.jpg`) || !/^From: +https:/m.test(existsSync(`${at}/${f}.txt`) ? readFileSync(`${at}/${f}.txt`, 'utf8') : '') || !credits.includes(`\`${f}.jpg\``) || !PAPER_FILES[f]);
    expect(lacking).toEqual([]);
  });

  it('every battle has one, whichever side wins', () => {
    // the lesson has no reports of its own, only what really happened
    const told = BATTLES.filter((b) => PAPERS[b.id]?.won);
    expect(told.length).toBeGreaterThan(12);
    expect(told.filter((b) => !PAPERS[b.id]?.pictures.macedon || !PAPERS[b.id]?.pictures.persia).map((b) => b.id)).toEqual([]);
  });
});

describe('the Sound screen', () => {
  it('lists this war alone: its kinds, its recordings, and no trains or shells', () => {
    const all = soundings();
    expect(all.filter((s) => s.unit).map((s) => s.name)).toContain('Phalanx');
    expect(all.map((s) => s.id)).not.toContain('train');
    expect(all.map((s) => s.id)).not.toContain('shell');
    const attack = all.find((s) => s.id === 'pike')!.sounds.find((h) => h.label === 'Attacks')!;
    expect(attack.clip).toBe('clash');
    expect(takesOf(attack.clip)).toBeGreaterThan(1);
  });
});

describe('a commander in person', () => {
  it('is with a unit of his own side that is in the battle', () => {
    for (const battle of BATTLES)
      for (const c of battle.characters.filter((c) => c.inPerson)) {
        const unit = battle.units.find((u) => u.id === c.units?.[0]);
        expect(unit?.side, `${battle.id}: ${c.name}`).toBe(c.side);
        expect(inPersonWith(battle, unit!)?.id).toBe(c.id);
      }
  });
  it('Alexander rides with the Royal Squadron and Darius with his Kinsmen, and nobody with the phalanx', () => {
    const battle = BATTLES.find((b) => b.id === 'gaugamela-331bc')!;
    const unit = (id: string) => battle.units.find((u) => u.id === id)!;
    expect(inPersonWith(battle, unit('m_royal'))?.name).toBe('Alexander');
    expect(inPersonWith(battle, unit('p_kinsmen'))?.name).toBe('Darius');
    expect(inPersonWith(battle, unit('p_apple'))).toBeUndefined();
    expect(inPersonWith(battle, unit('m_coenus'))).toBeUndefined();
  });
});

describe('Historical mode', () => {
  it('has nothing to show where no battle has a record of what its units did', () => {
    expect(hasHistory(BATTLES[0], [])).toBe(!!BATTLES[0].history);
    expect(hasHistory(undefined, BATTLES)).toBe(BATTLES.some((b) => b.history));
    expect(hasHistory(undefined, [])).toBe(false);
  });
});

describe('what is laid over an attack', () => {
  it('is a recording the war has, and is listed on the Sound screen: an elephant trumpets, horses scream', () => {
    for (const [type, look] of Object.entries(UNIT_LOOKS)) for (const name of look.over ?? []) expect(takesOf(name), `${type}: ${name}`).toBeGreaterThan(1);
    const labels = (id: string) => soundings().find((s) => s.id === id)!.sounds.map((h) => h.label);
    expect(labels('elephant')).toContain('Over its attack: trumpet');
    expect(labels('lancer')).toContain('Over its attack: horses');
    expect(labels('pike')).toEqual(['Moves', 'Attacks']);
  });
});
