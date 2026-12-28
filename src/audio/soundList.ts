// Every sound effect of the war that is played, by what makes it: each kind of unit, and what happens in a battle. For the
// Sound screen of the Archives (src/scenes/SoundsScene.ts), where each can be listened to.

import { UNIT_STATS } from '../engine/data';
import type { UnitType } from '../engine/types';
import type { SfxSynth } from './sfx';

const SOUND_FILES = import.meta.glob<string>('../assets/sounds/*.mp3', { query: '?url', import: 'default', eager: true });
/** What happens in other wars' battles and is never heard in this one: nothing. */
export const NOT_HEARD: readonly string[] = [];

/** One sound that can be played. */
export interface Heard {
  /** When it is heard: "Moves", "Attacks". */
  label: string;
  /** The recording it plays if the war has one (src/audio/clips.ts); without one the game makes the sound as it plays. */
  clip?: string;
  play: (s: SfxSynth, at: number) => void;
}

/** What makes sounds: a kind of unit or something that happens, and its sounds. `id` is the kind, or the happening's name in NOT_HEARD. */
export interface Sounding {
  id: string;
  name: string;
  /** A kind of unit, or something that happens in a battle. */
  unit: boolean;
  sounds: Heard[];
}

/** How many takes of a recording this war has; 0 where the game makes the sound itself. */
export const takesOf = (clip: string | undefined, files: Record<string, string> = SOUND_FILES): number =>
  clip ? Object.keys(files).filter((path) => path.replace(/^.*\/|-\d+\.mp3$/g, '') === clip).length : 0;

/** The sounds of one kind of unit: how it moves, and how it attacks if it can. As src/audio/sfx.ts chooses them by kind. */
function ofKind(type: UnitType): Heard[] {
  const moves = type === 'cavalry' ? 'gallop' : type === 'ironclad' || type === 'gunboat' ? 'steamer' : undefined;
  const heard: Heard[] = [{ label: 'Moves', clip: moves, play: (s, at) => s.move(at, type, 1.4, 4, [], true) }];
  const { guns, maxRange } = UNIT_STATS[type];
  if (!maxRange) return heard; // it can't attack
  if (guns) heard.push({ label: 'Fires', clip: 'cannon', play: (s, at) => s.cannon(at, 0.8) });
  else heard.push({ label: 'Attacks', clip: type === 'cavalry' ? 'charge' : type === 'horse' ? 'cannon' : type === 'sharpshooter' ? 'shot' : 'volley', play: (s, at) => s.strike(at, type, 1) });
  return heard;
}

/** What happens in a battle of any war, and the sound of each. */
const HAPPENINGS: Omit<Sounding, 'unit'>[] = [
  {
    id: 'turn',
    name: 'A turn begins',
    sounds: [
      { label: 'Yours', clip: 'turn-human', play: (s, at) => s.turn(at, true) },
      { label: "The computer's", clip: 'turn-computer', play: (s, at) => s.turn(at, false) },
    ],
  },
  {
    id: 'objective',
    name: 'An objective',
    sounds: [
      { label: 'Being taken', clip: 'capturing', play: (s, at) => s.capturing(at) },
      { label: 'Taken', clip: 'captured', play: (s, at) => s.captured(at) },
    ],
  },
  { id: 'reinforcements', name: 'Reinforcements arrive', sounds: [{ label: 'On the field', clip: 'reinforcements', play: (s, at) => s.reinforcements(at) }] },
  { id: 'train', name: 'Reinforcements by train', sounds: [{ label: 'The train', clip: 'train', play: (s, at) => s.train(at) }] },
  { id: 'destroyed', name: 'A unit is destroyed', sounds: [{ label: 'Destroyed', clip: 'destroyed', play: (s, at) => s.destroyed(at) }] },
  { id: 'shell', name: 'A shell bursts', sounds: [{ label: 'The burst', clip: 'explosion', play: (s, at) => s.explosion(at) }] },
  { id: 'rocks', name: 'Rocks are thrown', sounds: [{ label: 'Rocks', play: (s, at) => s.rocks(at) }] },
  { id: 'ford', name: 'A ford is crossed', sounds: [{ label: 'The splash', clip: 'splash', play: (s, at) => s.move(at, 'infantry', 0.3, 1, [0]) }] },
  { id: 'thunder', name: 'Thunder', sounds: [{ label: 'A clap', clip: 'thunder', play: (s, at) => s.thunder(at) }] },
  {
    id: 'far',
    name: 'Guns far away',
    sounds: [
      { label: 'Cannon', clip: 'cannon-far', play: (s, at) => s.acrossTheField('cannon', at, 0.7, 0) },
      { label: 'Musketry', clip: 'volley-far', play: (s, at) => s.acrossTheField('volley', at, 0.7, 0) },
    ],
  },
  {
    id: 'news',
    name: 'The news arrives',
    sounds: [
      { label: 'Whirling in', clip: 'paper-spin', play: (s, at) => s.newspaper(at, 1.2, 'spin') },
      { label: 'Off the press', clip: 'paper-press', play: (s, at) => s.newspaper(at, 1.6, 'press') },
      { label: 'Unfolded', clip: 'paper-open', play: (s, at) => s.newspaper(at, 1.6, 'open') },
      { label: 'From the next room', clip: 'paper-room', play: (s, at) => s.newspaper(at, 2, 'room') },
    ],
  },
  {
    id: 'end',
    name: 'The battle ends',
    sounds: [
      { label: 'Victory', clip: 'victory', play: (s, at) => s.victory(at) },
      { label: 'Defeat', clip: 'defeat', play: (s, at) => s.defeat(at) },
    ],
  },
];

/** Everything that makes a sound in this war: its kinds of units first, then what happens in its battles. */
export function soundings(): Sounding[] {
  const kinds = (Object.keys(UNIT_STATS) as UnitType[]).map((type) => ({ id: type, name: UNIT_STATS[type].label, unit: true, sounds: ofKind(type) }));
  return [...kinds, ...HAPPENINGS.filter((h) => !NOT_HEARD.includes(h.id)).map((h) => ({ ...h, unit: false }))];
}

/** The names in NOT_HEARD that a war may use. */
export const HAPPENING_IDS = HAPPENINGS.map((h) => h.id);
