import { describe, expect, it } from 'vitest';
import { withoutRuse } from '../src/ui/ruse';

const ours = (name: string) => name === 'Our Celts';

describe('the log for somebody who is not told of a trick', () => {
  it('says that whoever gave ground was driven back', () => {
    expect(withoutRuse(['Hastati attacks Celts: -9%, counter -4%, gives ground and draws it on'], ours)).toEqual(['Hastati attacks Celts: -9%, counter -4%, driven back']);
    expect(withoutRuse(['Hastati attacks Celts: -9%, gives ground, pinned'], ours)).toEqual(['Hastati attacks Celts: -9%, driven back, pinned']);
  });

  it('says it once when the nerve failed too', () => {
    expect(withoutRuse(['Hastati attacks Celts: -9%, gives ground, driven back'], ours)).toEqual(['Hastati attacks Celts: -9%, driven back']);
  });

  it('leaves out who is ready for it on the other side, and only there', () => {
    expect(withoutRuse(['Celts is ready to give ground.', 'Our Celts is ready to give ground.', 'Celts attacks Hastati: -5%, driven back'], ours)).toEqual(['Our Celts is ready to give ground.', 'Celts attacks Hastati: -5%, driven back']);
  });
});
