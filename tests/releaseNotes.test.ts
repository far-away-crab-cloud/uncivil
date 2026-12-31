// What a release says of itself (scripts/release-notes.ts).
import { expect, it } from 'vitest';
import { notesFor } from '../scripts/release-notes';

const changes = '# Changes\n\nWhat changed.\n\n## 2.10.0\n\n- Ten.\n\n## 2.9.1\n\n- Nine and one.\n\n## 2.9.0\n\n- Nine.\n\n## 0.1.0\n\n- First.\n';

it('has every version after the last release, by number and not by letter', () => {
  expect(notesFor(changes, '2.10.0', '2.9.0')).toBe('## 2.10.0\n\n- Ten.\n\n## 2.9.1\n\n- Nine and one.');
});

it('has nothing of a version that is still to come', () => expect(notesFor(changes, '2.9.1', '2.9.0')).toBe('## 2.9.1\n\n- Nine and one.'));

it('says something for a version with no changes of its own', () => expect(notesFor(changes, '2.10.1', '2.10.0')).toBe('Small fixes.'));
