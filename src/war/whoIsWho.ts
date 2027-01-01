// Everyone of a war for the People screen, from its battles: whoever leads or speaks in one, with their years and a page to read more.
// A war gives its battles, the lives and the stories (scenario/people.ts of its tree).
import type { Character, Scenario, Side } from '../engine/types';

/** A quote or an anecdote about somebody. */
export interface Story {
  /** In their own words, unless the note says otherwise. Without quote marks. */
  quote?: string;
  note: string;
}

export type Tab = Side | 'politicians' | 'people';

export interface Person {
  character: Character;
  tab: Tab;
  years: string;
  wikipedia: string | null;
  /** What to say about them. For a commander, their battles in date order and their place in each. */
  about: string[];
  /** A quote or an anecdote. */
  story: Story | null;
  /** They have a portrait, but are in no battle yet. */
  waiting?: boolean;
  /** In a game with several eras, the one they belong to, where their battles do not say it. */
  era?: string;
}

export interface Named {
  person: Person;
  from: number;
  to: number;
}

export interface WhoIsWho {
  /** Asked when it is needed: the battles and the people of a war are loaded in no order. */
  battles: () => Scenario[];
  /** Wikipedia page and years, by character id. */
  lives: Record<string, [page: string, years: string]>;
  stories: Record<string, Story>;
  /** A name as it is sorted and matched. */
  surname: (name: string) => string;
  /** What may stand before a name in a text and belongs to its link, as a pattern, and what may stand after it. */
  titles: string;
  after?: string;
}

export function whoIsWho({ battles, lives, stories, surname, titles, after = '' }: WhoIsWho) {
  let all: Person[] | null = null;

  function everyone(): Person[] {
    if (all) return all;
    const people = new Map<string, Person>();
    for (const battle of battles()) {
      for (const ch of battle.characters) {
        if (ch.id === 'narrator') continue;
        const life = lives[ch.id];
        const p = people.get(ch.id) ?? { character: ch, tab: ch.side === 'neutral' ? 'people' : ch.side, years: life?.[1] ?? '', wikipedia: life ? `https://en.wikipedia.org/wiki/${life[0]}` : null, about: [], story: stories[ch.id] ?? null };
        // whoever changed sides is with the side he ended on
        if (ch.side !== 'neutral') [p.character, p.tab] = [ch, ch.side];
        p.about.push(`${battle.title}: ${ch.title}`);
        people.set(ch.id, p);
      }
    }
    return (all = [...people.values()].sort((a, b) => a.character.name.localeCompare(b.character.name)));
  }

  /** Who a unit's leader, as a battle spells it, is on the People screen. */
  function personNamed(battle: Scenario, side: Side, name: string): Person | null {
    const here = new Set(battle.characters.filter((ch) => ch.side === side).map((ch) => ch.id));
    const named = everyone().filter((p) => surname(p.character.name) === surname(name));
    // one who is in this battle on that side comes first: he may have been on the other in another
    const found = named.some((p) => here.has(p.character.id)) ? named.filter((p) => here.has(p.character.id)) : named.filter((p) => p.character.side === side);
    return found.length === 1 ? found[0] : null;
  }

  let called: Map<string, Set<string>> | null = null;
  /** Every surname that a person has in any battle: General Bonaparte is the Emperor Napoleon later on. */
  function surnamesOf({ character: { id, name } }: Person): string[] {
    if (!called) {
      called = new Map();
      for (const ch of battles().flatMap((b) => b.characters)) called.set(ch.id, (called.get(ch.id) ?? new Set()).add(surname(ch.name)));
    }
    return [...new Set([surname(name), ...(called.get(id) ?? [])])];
  }

  /** From a commander's name, as a battle or a chain of command spells it, to the person. */
  function personOf(battle: string, side: Side, leader: string): Character | null {
    const here = battles().find((b) => b.id === battle)?.characters.find((c) => c.side === side && surname(c.name) === surname(leader));
    return here ?? everyone().find((p) => p.character.side === side && surname(p.character.name) === surname(leader))?.character ?? null;
  }

  /** Everyone named in `text`, in order, so that their names open their pages (src/ui/links.ts). A title before the name belongs to the link. */
  function namedIn(text: string, _battle?: Scenario | null): Named[] {
    const found: Named[] = [];
    for (const person of everyone()) {
      const re = new RegExp(`(?:(?:${titles}) )?\\b(?:${surnamesOf(person).join('|')})\\b${after}`, 'g');
      for (let m = re.exec(text); m; m = re.exec(text)) found.push({ person, from: m.index, to: m.index + m[0].length });
    }
    return found.sort((a, b) => a.from - b.from).filter((n, i, list) => !i || n.from >= list[i - 1].to);
  }

  return { everyone, personNamed, personOf, namedIn };
}
