// The small picture on the buttons that lead to the soldiers is each war's own (src/ui/widgets.ts).
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('has a hat for its soldiers, in the size of the other pictures on the buttons', () => {
  const png = readFileSync('macedon/src/assets/menu/soldier.png');
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([32, 32]);
});
