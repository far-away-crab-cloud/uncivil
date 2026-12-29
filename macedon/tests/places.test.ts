import { existsSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { everyPlace } from '../src/scenario/places';

const FOLDER = 'macedon/src/assets/places';

it('every place has a picture, and every picture a place', () => {
  const ids = everyPlace().map((p) => p.id);
  expect(ids.filter((id) => !existsSync(`${FOLDER}/${id}.png`))).toEqual([]);
  expect(readdirSync(FOLDER).filter((f) => !ids.includes(f.replace('.png', '')))).toEqual([]);
});
