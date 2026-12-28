// The sounds recorded for this war, made with ElevenLabs by scripts/make-sounds.ts (SETTING=macedon) and saved in
// macedon/src/assets/sounds. The engine plays a recording where there is one and synthesizes the sound where there is none
// (src/audio/sfx.ts): these three are the attacks that burn no powder.
const FIELD = 'Ancient battle, outdoors on an open plain, realistic, dry close recording, no music, no bells, no chimes, no ringing metal.';

// blades-1.mp3 is not made here: it is a copy of ride-1.mp3, which the engine lays a few times over a clash of men on foot.
export const SOUNDS = {
  // iron on iron and bronze, with the men behind it: asked for as spears on wooden shields it came back as shield bashes that nobody could place
  clash: { text: 'Starts instantly: ancient infantry fighting hand to hand, many spear points and swords clashing on metal, sharp steel and bronze ringing, close and loud, with a crowd of men shouting and roaring in the background. No lead-in, no horses, no bells, no music.', dur: 2, takes: 6 }, // of the first three takes the third was dropped; three more were made so that a long battle does not repeat itself
  // blades from the first instant, for the attack is over quickly; the horses are heard as the cavalry moves, which is another sound
  ride: { text: 'Starts instantly with many swords striking metal at once: a tight burst of sharp steel clashes on bronze armour and iron shield rims, several blades together, close and loud, then a few more quick clashes. No lead-in, no horses, no hooves, no voices, no bells, no music.', dur: 1.5 }, // the third of three takes was kept; the engine plays it several times over for a squadron
  arrows: { text: `A volley of many arrows loosed at once: bowstrings twang, a rushing whoosh through the air, then soft thuds into earth and wooden shields. ${FIELD}`, dur: 2, takes: 2 },
};
