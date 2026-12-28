// The sounds recorded for this war, made with ElevenLabs by scripts/make-sounds.ts (SETTING=macedon) and saved in
// macedon/src/assets/sounds. The engine plays a recording where there is one and synthesizes the sound where there is none
// (src/audio/sfx.ts): these three are the attacks that burn no powder.
const FIELD = 'Ancient battle, outdoors on an open plain, realistic, dry close recording, no music, no bells, no chimes, no ringing metal.';

// blades-1.mp3 to blades-5.mp3 are not made here: they are the cavalry's first recordings, of blades alone with nobody shouting,
// which the engine lays a few times over a clash of men on foot and over the cavalry's own.
export const SOUNDS = {
  // iron on iron and bronze, with the men behind it: asked for as spears on wooden shields it came back as shield bashes that nobody could place
  clash: { text: 'Starts instantly: ancient infantry fighting hand to hand, many spear points and swords clashing on metal, sharp steel and bronze ringing, close and loud, with a crowd of men shouting and roaring in the background. No lead-in, no horses, no bells, no music.', dur: 2, takes: 6 }, // of the first three takes the third was dropped; three more were made so that a long battle does not repeat itself
  // blades from the first instant, for the attack is over quickly, and the men behind them; the horses are heard as the cavalry moves, which is another sound
  ride: { text: 'Starts instantly with many swords striking metal at once: a tight burst of sharp steel clashes on bronze armour and iron shield rims, several blades together, close and loud, with a crowd of men shouting and yelling in the background. No lead-in, no horses, no hooves, no bells, no music.', dur: 1.5, takes: 5 },
  arrows: { text: `A volley of many arrows loosed at once: bowstrings twang, a rushing whoosh through the air, then soft thuds into earth and wooden shields. ${FIELD}`, dur: 2, takes: 5 },
  // laid over an attack by the kinds that have them (UnitLook.over), a take picked each time
  trumpet: { text: 'An elephant trumpets once, loud and angry, close by: a single rising brass-like blast from the trunk, then a short rumble. Realistic animal recording, outdoors, no music, no people.', dur: 2, takes: 4 },
  horses: { text: 'Starts instantly: war horses in a fight, a sharp whinny, a snort and a scream from two or three horses close by. Realistic animal recording, outdoors, no hooves, no music, no people.', dur: 1.5, takes: 4 },
};
