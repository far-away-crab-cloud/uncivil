// The worker left where a game used to be published (gone/): it clears the old game out of a browser that kept it.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { cacheName } from '../src/store';

describe('the worker left at an address that is gone', () => {
  it('drops the copy of the game that was there, no other, and then itself', async () => {
    const done: string[] = [];
    const on = new Map<string, (e: { waitUntil: (p: Promise<unknown>) => void }) => void>();
    let waits: Promise<unknown> = Promise.resolve();
    const self = {
      addEventListener: (name: string, f: (e: { waitUntil: (p: Promise<unknown>) => void }) => void) => on.set(name, f),
      skipWaiting: () => done.push('takes over'),
      registration: { unregister: () => Promise.resolve(done.push('gone')) },
    };
    const caches = { delete: (name: string) => Promise.resolve(done.push(name)) };
    runInNewContext(readFileSync('gone/macedon/sw.js', 'utf8'), { self, caches });
    for (const name of ['install', 'activate']) on.get(name)!({ waitUntil: (p) => { waits = p; } });
    await waits;
    expect(done).toEqual(['takes over', cacheName('/macedon/'), 'gone']);
    // without this, it would go on answering for the page
    expect(on.has('fetch')).toBe(false);
  });
});
