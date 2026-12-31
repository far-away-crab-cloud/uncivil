// Okehazama, and what every battle of Japan's Warring States has to have: a map that fits, units on ground they can stand on, somebody over each of
// them, pictures for everybody, and a computer that can fight it to its end from both sides.

import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nextAIAction } from '@core/engine/ai';
import { performAction } from '@core/engine/actions';
import { TERRAIN } from '@core/engine/data';
import { ADVANCED_RULES, createGame, endTurn, holdsAll, parseMap, STANDARD_RULES } from '@core/engine/rules';
import { enterEra } from '@core/engine/sides';
import type { Scenario } from '@core/engine/types';
import { parseAbc } from '@core/audio/abc';
import { everyUnit } from '@core/war/command';
import { linksIn } from '@core/war/placeNames';
import { tryBattle } from '../../tests/playOut';
import * as tunes from '../src/audio/tunes';
import { crabPerformance } from '../src/audio/crabTune';
import { OKEHAZAMA } from '../src/scenario/okehazama';
import { COMMANDS } from '../src/scenario/chains';
import { BATTLES, CAMPAIGN_STORY } from '../src/scenario/index';
import { QUALITY } from '../src/scenario/knownBrigades';
import { MEN_IN } from '../src/scenario/menCounts';
import { GOALS } from '../src/scenario/medalGoals';
import { PAPERS } from '../src/scenario/papers';
import { PAPER_FILES } from '../src/scenario/paperFiles';
import { everyone } from '../src/scenario/people';
import { everyPlace, faceOf } from '../src/scenario/places';
import { REAL } from '../src/scenario/realLosses';
import { STORIES } from '../src/scenario/stories';
import { BATTLE_PLACES } from '../src/scenario/where';
import { PEOPLES, SET_SHEETS } from '../src/ui/armySets';
import { SHEETS } from '../src/ui/portraitSheets';
import { HITS, UNIT_STATS, type UnitType } from '../src/units';
import { conditions } from '@core/war/conditions';

const all = (sc: Scenario) => [...sc.units, ...sc.reinforcements.flatMap((r) => r.units)];
/** What is said in an event, where it does not depend on the battle. */
const said = (e: Scenario['events'][number]) => (typeof e.lines === 'function' ? [] : e.lines);
const twice = (list: string[]) => list.filter((v, i) => list.indexOf(v) !== i);
const rules = { usual: [...STANDARD_RULES], 'every rule': ADVANCED_RULES.map((r) => r.id) };

describe.each(BATTLES.map((b) => [b.title, b] as const))('%s', (_, sc) => {
  it('has a map that fits the board, with every unit on a tile of its own that it can stand on', () => {
    const ground = parseMap(sc);
    expect([sc.width <= 22, sc.height <= 15]).toEqual([true, true]);
    expect(twice(sc.units.map((u) => `${u.x},${u.y}`))).toEqual([]);
    expect(all(sc).filter((u) => !isFinite(TERRAIN[ground[u.y][u.x]].cost[u.type])).map((u) => u.id)).toEqual([]);
    for (const o of sc.objectives) expect(sc.map[o.y][o.x], o.name).toBe('*');
  });

  it('knows everybody and everything it names', () => {
    const ids = all(sc).map((u) => u.id);
    expect(twice([...ids, ...sc.events.map((e) => e.id), ...sc.characters.map((c) => c.id)])).toEqual([]);
    expect([...ids].sort()).toEqual(COMMANDS[sc.id].flatMap(everyUnit).sort());
    expect(sc.characters.flatMap((c) => c.units ?? []).filter((u) => !ids.includes(u))).toEqual([]);
    expect(Object.keys(MEN_IN[sc.id] ? Object.fromEntries(MEN_IN[sc.id]) : {}).sort()).toEqual([...ids].sort());
    const faces = SHEETS.flatMap((s) => s.who);
    const speak = [...sc.events.flatMap(said), ...([sc.outro.unifier, sc.outro.warlord].flatMap((o) => (typeof o === "function" ? [] : o)))];
    for (const l of speak) for (const who of [l.speaker, l.to].filter(Boolean)) expect(sc.characters.map((c) => c.id), who).toContain(who);
    for (const l of speak) for (const u of l.units ?? []) expect(ids).toContain(u);
    for (const c of sc.characters.filter((x) => x.side !== 'neutral')) expect(faces, c.id).toContain(c.id);
  });

  it('has what is told before it, after it and about it', () => {
    for (const has of [CAMPAIGN_STORY, GOALS, PAPERS, REAL, BATTLE_PLACES]) expect(has[sc.id]).toBeDefined();
    for (const p of Object.values(PAPERS[sc.id].pictures)) if (p) expect(existsSync(`sengoku/src/assets/papers/${p.file}.jpg`) && p.file in PAPER_FILES, p.file).toBe(true);
    expect(existsSync(`sengoku/src/assets/places/${faceOf(sc.id)!.id}.png`)).toBe(true);
    const labels = sc.labels!.map((l) => l.text);
    for (const p of everyPlace()) for (const l of p.battles.find((b) => b.id === sc.id)?.labels ?? []) expect(labels, p.name).toContain(l);
    const texts = [sc.blurb, ...sc.briefing.unifier, ...sc.briefing.warlord, ...sc.events.flatMap((e) => said(e).map((l) => l.text))];
    for (const text of texts) for (const link of linksIn(text, sc)) expect(link.who, text).toBeDefined();
  });

  it.each(Object.entries(rules))('is fought to its end by the computer: %s', (_name, advanced) => {
    enterEra(sc.firstSide);
    const s = createGame({ ...sc, advanced }, 1560);
    let orders = 0;
    while (!s.result && s.turn < 40) {
      for (let a = nextAIAction(s); a && !s.result; a = nextAIAction(s)) {
        performAction(s, a);
        orders++;
      }
      if (!s.result) endTurn(s);
    }
    expect(s.result).toBeTruthy();
    expect(orders).toBeGreaterThan(50);
  });
  it('is played by the computer without anything impossible', () => tryBattle(sc, 'the usual rules' as never, 1560));
});

describe('Okehazama', () => {
  const held = (s: ReturnType<typeof createGame>, id: string, owner: string) => Object.assign(s.objectives.find((o) => o.id === id)!, { owner, capturePoints: 0 });

  it('is over when Yoshimoto is dead, whoever else is left', () => {
    const s = createGame(OKEHAZAMA, 1);
    const [lord, guard] = ['i_yoshimoto', 'o_guard'].map((id) => s.units.find((u) => u.id === id)!);
    s.units = s.units.filter((u) => u.x !== lord.x - 1 || u.y !== lord.y);
    Object.assign(guard, { x: lord.x - 1, y: lord.y });
    lord.hp = 1;
    performAction(s, { unitId: guard.id, to: { x: guard.x, y: guard.y }, then: 'attack', targetId: lord.id });
    expect(s.result?.winner).toBe('unifier');
  });

  it('is won with the hill, and lost with the fort', () => {
    const s = createGame(OKEHAZAMA, 1);
    held(s, 'camp', 'unifier');
    expect(holdsAll(s)).toBe('unifier');
    const t = createGame(OKEHAZAMA, 1);
    held(t, 'nakajima', 'warlord');
    expect(holdsAll(t)).toBe('warlord');
  });

  it('has a storm, and an army that does not hit back while it lasts', () => {
    expect([1, 2, 3, 4].map((t) => OKEHAZAMA.skies![t])).toEqual(['cloudy', 'storm', 'storm', 'cloudy']);
    expect(OKEHAZAMA.unready!.until).toBe(4);
    expect(OKEHAZAMA.unready!.units).toContain('i_yoshimoto');
    expect(OKEHAZAMA.unready!.units).not.toContain('i_ii');
  });
});

describe('the people, units and tunes', () => {
  it('have a story each, and a place on the sheets', () => {
    for (const p of everyone()) if (!['old-ashigaru', 'palanquin-bearer'].includes(p.character.id)) expect(STORIES[p.character.id], p.character.id).toBeDefined();
    expect(SET_SHEETS.flatMap((s) => s.peoples)).toEqual(PEOPLES);
    for (const t of Object.keys(UNIT_STATS) as UnitType[]) for (const s of SET_SHEETS) expect(s.column(t as never), t).toBeGreaterThanOrEqual(0);
  });

  it('are in some battle, those known to be better or worse than others', () => {
    const named = BATTLES.flatMap((b) => all(b).map((u) => `${u.side}:${u.name}`));
    for (const known of Object.keys(QUALITY)) expect(named, known).toContain(known);
  });

  it('has guns that hit hardest from afar, and spears that stop horses', () => {
    expect(HITS.teppo.far!.damage).toBeGreaterThan(HITS.yumi.far!.damage);
    expect(HITS.yari.versus?.horse).toBeGreaterThan(1);
  });

  const played = [tunes.TITLE_TUNE, ...tunes.MENU_TUNES, tunes.CAMPAIGN_TUNE, ...tunes.CAMPAIGN_TUNES, tunes.IDLE_TUNE, tunes.DEFEAT_TUNE, tunes.COSTLY_TUNE, ...tunes.MARCHES];
  it.each(played.map((t) => [t.title, t] as const))('%s: every bar is full', (_, t) => {
    const lines = t.abc.split('\n').map((l) => l.trim());
    const head = lines.filter((l) => /^[A-Z]:/.test(l)).join('\n');
    const m = parseAbc(t.abc);
    const beats = (m.meter.num * 4) / m.meter.den;
    const bars = lines.filter((l) => !/^[A-Z]:/.test(l)).join('').split(/\|:|:\||\|/).filter((b) => b.trim());
    expect(bars.slice(m.pickup ? 1 : 0, m.pickup ? -1 : undefined).filter((b) => Math.abs(parseAbc(`${head}\n${b}`).length - beats) > 1e-6)).toEqual([]);
  });

  it('has a boss tune for the crab that fits its length', () => {
    const { cues, length } = crabPerformance();
    expect(cues.length).toBeGreaterThan(300);
    expect(cues.every((c, i) => c.at < length && (!i || c.at >= cues[i - 1].at))).toBe(true);
  });
});

it('tells whoever reads about the battle that it may rain', () => {
  expect(conditions(OKEHAZAMA)).toContain('there may be heavy rain');
});
