// The Archives of the game of all eras: each era has its own people, armies, kinds of unit, tunes and dispatches, and all eras together have them all.
import { describe, expect, it } from 'vitest';
import { ALL_TUNES, erasOfTune, tunesIn } from '@core/audio/allTunes';
import { createGame, getUnit } from '@core/engine/rules';
import { enterEra } from '@core/engine/sides';
import { runs } from '@core/engine/morale';
import { battlesOfEra, findBattles } from '@core/ui/battleSearch';
import { archive } from '@core/ui/frontPages';
import { sorted } from '@core/war/armyChart';
import { levelsIn, eraOfFormation } from '@core/war/commands';
import { crowdsOf, ERAS, eraShown, livedIn, showEra, showEraOf } from '@core/war/eras';
import { kindsIn, kindsOfWar } from '@core/war/kindsIn';
import { wearersOf } from '@core/war/peoples';
import { BATTLES, TUTORIAL } from '@setting/scenario';
import { formations } from '@setting/scenario/orderOfBattle';
import { everyone } from '@setting/scenario/people';
import { UNIT_STYLES } from '@setting/ui/armySets';
import { CRABS } from '@setting/ui/crab';
import { everyone as ancients } from '../../macedon/src/scenario/people';
import { everyone as samurai } from '../../sengoku/src/scenario/people';
import { everyone as crusaders } from '../../crusades/src/scenario/people';
import { everyone as napoleonic } from '../../napoleon/src/scenario/people';
import { everyone as civil } from '../../uncivil/src/scenario/people';

const ids = ERAS.map((e) => e.id);
const WAR = ids.at(-1)!;

it('has an era for each war, the oldest first', () => expect(ids).toEqual(['asia', 'hannibal', 'gaul', 'crusades', 'sengoku', 'napoleon', 'civil-war']));

it('opens at the era of the campaign that somebody is in, until they pick one', () => {
  expect(eraShown()).toBe('asia');
  showEraOf('no such campaign');
  expect(eraShown()).toBe('asia');
  showEraOf('potomac-1');
  expect(eraShown()).toBe('civil-war');
  showEra('hannibal');
  showEraOf('potomac-1');
  expect(eraShown()).toBe('hannibal');
  showEra('asia');
});

it('lists the battles of the era that is shown on Select battle, and finds among those', () => {
  const each = ids.map((e) => battlesOfEra('', e));
  expect(each.every((l) => l.length > 0)).toBe(true);
  expect(each.flat().sort((a, b) => a - b)).toEqual(findBattles(''));
  expect(battlesOfEra('', null)).toEqual(findBattles(''));
  const names = (typed: string) => battlesOfEra(typed).map((i) => BATTLES[i].title);
  expect(names('').includes('Gaugamela')).toBe(true);
  showEra('hannibal');
  expect([names('').includes('Gaugamela'), names('cannae'), names('gaugamela')]).toEqual([false, ['Cannae'], []]);
  showEra('asia');
});

describe('People', () => {
  it('has everybody of every tree once, under an id of their own', () => {
    const all = everyone().map((p) => p.character.id);
    expect(new Set(all).size).toBe(all.length);
    const each = [ancients, crusaders, samurai, napoleonic, civil].flatMap((of) => of().map((p) => p.character.id).filter((id) => !/crab/.test(id)));
    expect(each.filter((id, i) => each.indexOf(id) !== i)).toEqual([]);
    for (const p of everyone()) expect(ids.some((e) => livedIn(e, p)), p.character.id).toBe(true);
  });

  it.each(ids)('%s has a tab for each of its peoples, with everybody in one of them', (era) => {
    const crowds = crowdsOf(era, everyone());
    const listed = crowds.flatMap((c) => c.people);
    expect(new Set(listed).size).toBe(listed.length);
    expect(listed.length).toBe(everyone().filter((p) => livedIn(era, p)).length);
  });

  it('keeps the four divisions of the Civil War', () => {
    expect(new Set(crowdsOf(WAR, everyone()).map((c) => c.name))).toEqual(new Set(['Union', 'Confederate', 'Politicians', 'Others']));
  });
});

describe('Units', () => {
  it.each(ids)('%s has no level without a formation', (era) => {
    expect(levelsIn(era).length).toBeGreaterThan(0);
    for (const level of levelsIn(era)) expect(formations().some((f) => f.level === level && eraOfFormation(f) === era), level).toBe(true);
  });

  it('keeps the small commands of a war with many armies together, and loses none', () => {
    const armies = formations().filter((f) => f.level === 'Armies' && eraOfFormation(f) === WAR);
    const { main, others } = sorted(armies, (f) => f.outings as never);
    expect(main.length).toBeLessThan(armies.length / 2);
    expect(others.length).toBe(2);
    expect(main.length + others.reduce((n, o) => n + o.armies.length, 0)).toBe(armies.length);
  });
});

describe('Kinds of unit', () => {
  it('are those that fight in the era', () => {
    expect(kindsIn(WAR)).toContain('infantry');
    expect(kindsIn(WAR)).not.toContain('siegeship');
    expect(kindsIn('asia')).not.toContain('infantry');
  });

  it('are worn by the armies of their own war', () => {
    expect(wearersOf(BATTLES, 'infantry').map((w) => w.side).sort()).toEqual(['confederate', 'union']);
  });

  it('are the same in the Army style window of a battle', () => {
    enterEra('union');
    const civilKinds = kindsOfWar('union').types;
    expect(civilKinds).toContain('gunboat');
    expect(civilKinds).not.toContain('elephant');
    expect(kindsOfWar('macedon').types).toContain('elephant');
    expect(kindsOfWar('macedon').types).not.toContain('gunboat');
    expect(kindsOfWar('france').types).toContain('cuirassier');
    expect(kindsOfWar('france').types).not.toContain('infantry');
    expect(kindsOfWar('crusader').types).toContain('mountedbow');
    expect(kindsOfWar('crusader').types).not.toContain('phalanx');
    expect(UNIT_STYLES).toEqual(['giants', 'traditional']);
  });
});

it('has tunes and dispatches for each era, and all of them together', () => {
  const pages = archive();
  for (const era of ids) {
    expect(tunesIn(era).length, era).toBeGreaterThan(5);
    expect(pages.some((r) => r.era === era), era).toBe(true);
  }
  expect(new Set(ids.flatMap((era) => tunesIn(era)))).toEqual(new Set(ALL_TUNES));
  // and every tune knows its own
  for (const t of ALL_TUNES) expect(erasOfTune(t.id), t.title).toEqual(expect.arrayContaining(ids.filter((era) => tunesIn(era).includes(t))));
  expect(erasOfTune(undefined)).toEqual([]);
  expect(pages.every((r) => ids.includes(r.era!))).toBe(true);
});

it('has a crab for each era, with pictures of its own: only the senator is still in office in the days of Caesar', () => {
  for (const e of ERAS) expect(CRABS.filter((c) => c.eras.includes(e.id)).length, e.id).toBe(1);
  const drawn = CRABS.filter((c) => !c.eras.includes('gaul'));
  expect(new Set(drawn.map((c) => c.CRAB_ART.poses)).size).toBe(drawn.length);
  expect(new Set(CRABS.map((c) => c.CRAB_NAME)).size).toBe(CRABS.length);
});

it('ends the tutorial with the enemy routed', () => {
  const s = createGame(TUTORIAL, 1);
  const { routs } = TUTORIAL.tutorial!.steps.at(-1)!;
  expect(routs?.length).toBeGreaterThan(0);
  for (const id of routs!) {
    const u = getUnit(s, id)!;
    const from = { x: u.x, y: u.y };
    runs(s, u);
    expect(u.routed).toBe(true);
    expect({ x: u.x, y: u.y }).not.toEqual(from);
  }
});
