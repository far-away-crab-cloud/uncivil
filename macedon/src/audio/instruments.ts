// The instruments of the ancient band: single notes made with ElevenLabs (macedon/art/notes.ts), with the pitch that was measured
// in each. They are played softer than the originals would have been: a pipe with a double reed was built to be heard over an army.

import type { Stroke, Voice } from '@core/audio/players';

const FILES = import.meta.glob<string>('../assets/notes/*.mp3', { query: '?url', import: 'default', eager: true });
const url = (file: string) => FILES[`../assets/notes/${file}.mp3`];
const note = (file: string, midi: number, from: number, to: number) => ({ file: url(file), midi, from, to });

export const VOICES: Record<string, Voice> = {
  // two of them pulsed as they rang, and were rebuilt to fade evenly: macedon/art/steady_note.py
  lyre: {
    plucked: true,
    tone: 5000,
    notes: [
      note('lyre-A2', 45.15, 0, 2.3), note('lyre-D3', 50.4, 0, 2.3), note('lyre-E4', 52.3, 0, 2.3), note('lyre-A3', 57.2, 0, 2.3), note('lyre-C4-steady', 60.1, 0, 2.3),
      note('lyre-D5', 62.2, 0, 2.3), note('lyre-F4', 65.1, 0, 2.3), note('lyre-B4-steady', 71.1, 0, 2.3),
    ],
  },
  // the reed is buzzing and shrill as it was recorded: the tone is turned well down
  aulos: { attack: 0.06, vibrato: 6, tone: 1700, notes: [note('aulos-D4', 50.05, 0.2, 2.5), note('aulos-A3', 57.3, 0.3, 2.5), note('aulos-G4', 67, 0.7, 2.6), note('aulos-C5', 72.25, 0.3, 2.3)] },
  panpipes: { attack: 0.07, vibrato: 7, tone: 3500, notes: [note('panpipes-D5', 73.95, 0.15, 1), note('panpipes-G4', 79.05, 0.15, 1.1), note('panpipes-A5', 80.8, 0.4, 1.4)] },
  horn: { attack: 0.12, tone: 1100, notes: [note('trumpet-C4', 36.05, 0.4, 2.2), note('trumpet-G4', 43.27, 0.4, 2.5), note('horn-C3', 48.4, 0.4, 1.5), note('carnyx-D3', 62, 0.2, 2.4), note('carnyx-A2', 68.87, 0.5, 1.6)] },
};

export const STROKES: Record<string, Stroke> = {
  dum: { files: ['dum-1', 'dum-2'].map(url), rate: 1.25, tone: [500, 900] },
  tak: { files: ['clap-1', 'clap-2'].map(url), rate: 0.8, tone: [900, 2200] },
};

/** From the engine: a wooden flute, and a horn without valves. */
export const BORROWED: string[] | null = ['flute', 'bugle'];
