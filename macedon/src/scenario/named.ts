// Finds the people of the People screen in a text, so that their names open their pages (src/ui/links.ts).
import type { Scenario } from '@core/engine/types';
import { everyone, surname, type Person } from './people';

export interface Named {
  person: Person;
  from: number;
  to: number;
}

/** Everyone on the People screen named in `text`, in order. A title before the name ("King Alexander", "General Parmenion") belongs to the link. */
export function namedIn(text: string, _battle?: Scenario | null): Named[] {
  const found: Named[] = [];
  for (const person of everyone()) {
    const name = surname(person.character.name);
    const re = new RegExp(`(?:(?:King|Great King|General|Satrap) )?\\b${name}\\b(?: the Black)?`, 'g');
    for (let m = re.exec(text); m; m = re.exec(text)) found.push({ person, from: m.index, to: m.index + m[0].length });
  }
  return found.sort((a, b) => a.from - b.from).filter((n, i, list) => !i || n.from >= list[i - 1].to);
}
