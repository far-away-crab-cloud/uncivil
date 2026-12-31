// A unit that gives ground on purpose looks as if it were driven back. Whoever fights it is not told, before or after (BattleScene, tells).

const GIVES = /, gives ground(?: and draws it on)?/;
const READY = /^(.*) is ready to give ground\.$/;

/** The battle log as somebody reads it who is not told of the trick: nobody of the other side is ready for anything, and whoever gave ground was driven back. */
export function withoutRuse(log: readonly string[], ours: (name: string) => boolean): string[] {
  return log
    .filter((line) => {
      const [, name] = READY.exec(line) ?? [];
      return !name || ours(name);
    })
    .map((line) => (GIVES.test(line) ? line.replace(', driven back', '').replace(GIVES, ', driven back') : line));
}
