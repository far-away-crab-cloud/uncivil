// The files this game writes: named after it and marked as its own, so that another game's are told apart.

import { describe, expect, it } from 'vitest';
import { fileName, readReplay, replayFile } from '@core/replays';
import { readSave } from '@core/saves';
import type { Replay } from '@core/replay';
import { TITLE } from '@setting/title';

const replay = { v: 1, when: Date.UTC(2026, 11, 28), build: 'test', battle: 'issus-333bc', mode: 'watch' } as Replay;

describe('the files of the game', () => {
  it('are named after the game', () => {
    expect(TITLE.file).toBe('rather-ancient');
    expect(fileName(replay)).toBe('rather-ancient-replay-issus-333bc-2026-12-28');
  });
  it('are marked as its own inside', () => {
    expect(JSON.parse(replayFile(replay).text).game).toBe('rather-ancient-replay');
  });
  it("turn away another game's save and replay, by the game's own name", async () => {
    expect(readSave('{"game":"most-uncivil","version":2}')).toBe("That file isn't a Rather Ancient save.");
    expect(await readReplay('{"game":"most-uncivil-replay","replay":{}}')).toBe("That file isn't a Rather Ancient replay.");
  });
});
