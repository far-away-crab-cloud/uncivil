// A build that is not the released game keeps its saves in a room of its own (src/store.ts).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cacheName, ROOM, roomKey, store } from '../src/store';

describe('where the game keeps things', () => {
  it('is where it always was for the released game', () => {
    expect(ROOM).toBe('');
    expect(roomKey('uncivil.campaign')).toBe('uncivil.campaign');
    store.setItem('uncivil.test', 'a');
    expect(localStorage.getItem('uncivil.test')).toBe('a');
    expect(store.getItem('uncivil.test')).toBe('a');
    store.removeItem('uncivil.test');
    expect(localStorage.getItem('uncivil.test')).toBeNull();
  });

  it('is under another name in another room, for every key of the game', () => {
    expect(roomKey('uncivil.campaign', 'uncivil-next')).toBe('uncivil-next.campaign');
    expect(roomKey('uncivil.rule.facing', 'macedon')).toBe('macedon.rule.facing');
    // nothing of one room can be read as a key of another
    expect(roomKey('uncivil.next.x', '')).not.toBe(roomKey('uncivil.x', 'uncivil-next'));
  });

  it('is reached by no other way: no file of the game asks the browser itself', () => {
    const files = Object.keys(import.meta.glob(['../src/**/*.ts', '../uncivil/src/**/*.ts', '../macedon/src/**/*.ts', '../crusades/src/**/*.ts', '../sengoku/src/**/*.ts', '../napoleon/src/**/*.ts'])).filter((f) => !f.endsWith('/src/store.ts'));
    expect(files.length).toBeGreaterThan(300);
    const direct = files.filter((f) => /\b(local|session)Storage\.\w+\(/.test(readFileSync(new URL(f, import.meta.url), 'utf8')));
    expect(direct).toEqual([]);
  });

  it('has an offline cache of its own in a folder, by the same rule as the service worker', () => {
    expect([cacheName('/'), cacheName('/next/')]).toEqual(['uncivil-files', 'uncivil-files/next/']);
    const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
    expect(sw).toContain("FOLDER === '/' ? 'uncivil-files' : `uncivil-files${FOLDER}`");
  });
});
