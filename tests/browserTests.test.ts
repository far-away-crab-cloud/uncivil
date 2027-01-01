// What the browser tests (e2e/) must not do, found out here in a moment and not at night.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('a browser test that starts a scene does not hand the scene back: the browser would copy the whole game, for most of a minute, and then lose the page', () => {
  const found = readdirSync('e2e').filter((f) => f.endsWith('.ts')).flatMap((f) => readFileSync(`e2e/${f}`, 'utf8').split('\n').flatMap((line, i) => (/=> window\.__game!?\..*\.scene\.(start|restart|stop|launch|switch)\(/.test(line) ? [`${f}:${i + 1}`] : [])));
  expect(found, 'write `() => void window.__game…`').toEqual([]);
});
