// The orders of the computer's commander in a replay: as he gave them, and not worked out again (src/replay.ts).
import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { createGame, endTurn, fireEvents, STANDARD_RULES } from '../src/engine/rules';
import type { GameState } from '../src/engine/types';
import { ordersAt, Player, Recorder, type Replay } from '../src/replay';
import { readReplay, replayCode, replayOk } from '../src/replays';
import { marksOf } from '../src/ui/orderWords';
import { withClimate } from '@setting/scenario/climate';
import { BATTLES } from '@setting/scenario/index';

const battle = withClimate({ ...BATTLES[0], advanced: [...STANDARD_RULES] });
const said = (s: GameState, designs = s.designs) => {
  const m = marksOf({ ...s, designs }, s.active);
  return m && { line: m.line, marks: m.marks.map((x) => [x.unit.id, x.word, x.to, x.target]) };
};

/** The first turns of a battle the computer fights against itself, and what its orders looked like at each move. */
function fought(turns: number, note = true) {
  const s = createGame(battle, 7);
  s.difficulty = 'normal';
  const rec = new Recorder(s, { battle: battle.id, mode: 'watch', annihilation: false, advanced: [...STANDARD_RULES], build: 'test' });
  rec.replay.difficulty = 'normal';
  fireEvents(s, 'start');
  const seen = new Map<number, ReturnType<typeof said>>();
  while (!s.result && s.turn <= turns) {
    const a = nextAIAction(s);
    if (!a) {
      endTurn(s);
      rec.note(s, 'e');
      continue;
    }
    if (note) seen.set(rec.replay.steps.length, said(s));
    const was = structuredClone(a);
    performAction(s, a);
    rec.note(s, 'a', was);
  }
  return { rec, s, seen, replay: rec.finish(s.result, 1) };
}

describe('The orders of the commander in a replay', () => {
  it('are drawn as they were in the battle, at every move of either side', () => {
    const { replay, seen } = fought(5);
    const p = new Player(replay);
    const s = p.begin()!;
    let targets = 0;
    for (const [step, was] of seen) {
      p.skipTo(s, step);
      const now = said(s, ordersAt(replay, step));
      expect(now, `step ${step}`).toEqual(was);
      targets += now!.marks.filter((m) => m[3]).length;
    }
    expect(p.drifted).toBe(0);
    expect(targets).toBeGreaterThan(0);
  });

  it('go with it into a file or a bug report and back', async () => {
    const { replay } = fought(3, false);
    const back = (await readReplay((await replayCode(replay))!)) as Replay;
    expect(back.orders).toEqual(replay.orders);
    expect(replayOk({ ...replay, orders: [[0, 'nobody', null, []]] })).toBe(false);
    expect(replayOk({ ...replay, orders: [[0, replay.orders![0][1], null, [9999, 0]]] })).toBe(false);
  });

  it('are taken back with a move that is undone, and go on in a saved battle', () => {
    const { rec, s, replay } = fought(3, false);
    const before = structuredClone(replay);
    const undo = rec.mark();
    const go = (r: Recorder, state: GameState) => {
      for (let i = 0; i < 3; i++) {
        const a = nextAIAction(state)!;
        const was = structuredClone(a);
        performAction(state, a);
        r.note(state, 'a', was);
      }
    };
    const loaded = structuredClone({ ...s, scenario: undefined });
    go(rec, s);
    const on = structuredClone(rec.replay);
    expect(on.orders!.length).toBeGreaterThan(before.orders!.length);
    // Redo writes the same down again, and it can be taken back once more
    const redo = undo();
    expect(rec.replay).toEqual(before);
    redo();
    expect(rec.replay).toEqual(on);
    undo();
    expect(rec.replay.orders).toEqual(before.orders);
    const again = new Recorder({ ...loaded, scenario: battle }, { battle: battle.id, mode: 'watch', annihilation: false, advanced: [], build: 'test' }, before);
    go(again, { ...loaded, scenario: battle });
    expect(again.replay.orders).toEqual(on.orders);
  });

  it('are not made up for a replay that has none', () => {
    const { replay } = fought(2, false);
    delete replay.orders;
    expect(replayOk(replay)).toBe(true);
    expect(ordersAt(replay, 99)).toEqual({});
  });

  it('keep what he thought, and the place that they were after', async () => {
    const { replay } = fought(1);
    const head = replay.orders!.find(([, , h]) => h)!;
    const [at, side] = head;
    head[2]!.splice(5, 2, head[2]![5] ?? null, ['place', 0.95, 'camp']);
    const back = (await readReplay((await replayCode(replay))!)) as Replay;
    expect(ordersAt(back, at)[side]!.hunch).toMatchObject({ id: 'place', sure: 0.95, at: 'camp' });
  });
});
