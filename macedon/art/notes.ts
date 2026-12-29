// The single notes of this war's instruments, made with ElevenLabs by scripts/make-sounds.ts (SETTING=macedon, --notes) and saved in
// macedon/src/assets/notes. The generator often plays another note than the one asked for: the measured ones are in
// macedon/src/audio/instruments.ts. No recording of any of these can exist, and only pieces of a few of them were ever dug up,
// so the prompts describe how each was built and what the ancient writers say it sounded like.
const ONE = 'One single isolated note, solo, dry studio sample, no reverb, no melody, no other instruments, no voice.';
const HIT = 'One single isolated hit, starts instantly, solo, dry studio sample, no reverb, no other instruments, no voice.';
const string = (note: string) => ({ text: `Ancient Greek lyre with gut strings and a tortoiseshell sound box, the note ${note} plucked once with a plectrum, warm and woody, left to ring out. ${ONE}`, dur: 2.5 });
const reed = (note: string) => ({ text: `Ancient Greek aulos, a double-reed pipe like a duduk crossed with a bagpipe chanter, buzzing and reedy, holding the steady note ${note}, straight tone without vibrato. ${ONE}`, dur: 3 });
const pipe = (note: string) => ({ text: `Pan pipes made of reed cane, soft and breathy, holding the steady note ${note}, straight tone. ${ONE}`, dur: 3 });
const flute = (note: string) => ({ text: `Low wooden flute, warm, round and breathy like an Indian bansuri, holding the steady note ${note}, straight tone. ${ONE}`, dur: 3 });
// asked for as a Roman tuba, it came back as the tuba of an orchestra: soft and low, and kept for the bass
const trumpet = (note: string) => ({ text: `Natural trumpet, long and straight, without valves, clear, noble and warm, not harsh, holding the steady note ${note}, straight tone. ${ONE}`, dur: 3 });
const horn = (note: string) => ({ text: `Ancient Roman cornu, a huge curved bronze horn, deep, dark and round like a natural horn, holding the steady low note ${note}, straight tone. ${ONE}`, dur: 3 });

export const NOTES = {
  'lyre-A2': string('A2, low'), 'lyre-D3': string('D3, low'), 'lyre-A3': string('A3'), 'lyre-E4': string('E4'), 'lyre-B4': string('B4, high'), 'lyre-C4': string('C4, middle'), 'lyre-G4': string('G4'), 'lyre-D5': string('D5, high'), 'lyre-F4': string('F4'),
  'aulos-D4': reed('D4'), 'aulos-G4': reed('G4'), 'aulos-C5': reed('C5'), 'aulos-A3': reed('A3, low'),
  'panpipes-G4': pipe('G4'), 'panpipes-D5': pipe('D5'), 'panpipes-A5': pipe('A5, high'),
  'flute-D4': flute('D4, low'), 'flute-G4': flute('G4'), 'flute-C5': flute('C5'), 'flute-F5': flute('F5'),
  'trumpet-E4': trumpet('E4'), 'trumpet-A4': trumpet('A4'), 'trumpet-D5': trumpet('D5, high'),
  'horn-G2': horn('G2'), 'horn-C3': horn('C3'), 'horn-G3': horn('G3'),
  'carnyx-A2': { text: `Celtic carnyx, a tall bronze war trumpet with a boar's head, rough, growling and brassy, holding one steady low note A2. ${ONE}`, dur: 3 },
  'carnyx-D3': { text: `Celtic carnyx, a tall bronze war trumpet with a boar's head, rough, growling and brassy, holding one steady note D3. ${ONE}`, dur: 3 },
  'conch-A3': { text: `Indian war conch, a large sea shell blown as a horn, hollow and mournful, holding one steady note A3. ${ONE}`, dur: 3 },
  'dum-1': { text: `Large goatskin frame drum struck once near the middle with the palm, deep, warm, booming. ${HIT}`, dur: 1.2 },
  'dum-2': { text: `Big ancient frame drum with a loose goat skin, one low soft thud with the thumb. ${HIT}`, dur: 1.2 },
  'tak-1': { text: `Goatskin frame drum tapped once at the rim with a finger, short, dry, high tak. ${HIT}`, dur: 0.6 },
  'tak-2': { text: `Hand frame drum, one crisp finger snap on the edge of the skin, short and bright. ${HIT}`, dur: 0.6 },
  'tak-3': { text: `Loud darbuka rim stroke, one sharp dry tak of a finger on the edge of the skin, close microphone. ${HIT}`, dur: 0.6 },
  'tak-4': { text: `Loud tambourine without jingles struck once at the edge with the fingertips, crisp and dry, close microphone. ${HIT}`, dur: 0.6 },
  'dum-3': { text: `Loud deep frame drum stroke, one warm low boom with a soft attack, close microphone. ${HIT}`, dur: 1.2 },
  'clap-1': { text: `Ancient Greek krotala, wooden hand clappers like large castanets, one short dry wooden clack. ${HIT}`, dur: 0.6 },
  'clap-2': { text: `Two pieces of hard wood clapped together once, a short dry clack. ${HIT}`, dur: 0.6 },
};
