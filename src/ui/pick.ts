/** One line from a set, at random. */
export const pick = (lines: readonly string[]): string => lines[Math.floor(Math.random() * lines.length)];
