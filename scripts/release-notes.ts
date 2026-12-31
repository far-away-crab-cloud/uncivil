// The notes of a release: what CHANGES.md says of every version since the last one, up to its own.
//   node scripts/release-notes.ts 2.35.0 2.12.0
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const newer = (a: string, b: string): boolean => {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  const at = x.findIndex((n, i) => n !== y[i]);
  return at >= 0 && x[at] > y[at];
};

/** The parts of the list of changes after `last`, up to and with `version`. A small version may have none. */
export function notesFor(changes: string, version: string, last: string): string {
  const parts = changes.replaceAll('\r\n', '\n').split(/^(?=## )/m).filter((p) => p.startsWith('## '));
  const those = parts.filter((p) => {
    const its = /^## (\d+\.\d+\.\d+)/.exec(p)?.[1];
    return !!its && newer(its, last) && !newer(its, version);
  });
  return those.map((p) => p.trim()).join('\n\n') || 'Small fixes.';
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) console.log(notesFor(readFileSync('CHANGES.md', 'utf8'), process.argv[2], process.argv[3]));
