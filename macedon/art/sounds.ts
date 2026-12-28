// The sounds recorded for this war, made with ElevenLabs by scripts/make-sounds.ts (SETTING=macedon) and saved in
// macedon/src/assets/sounds. The engine plays a recording where there is one and synthesizes the sound where there is none
// (src/audio/sfx.ts): these three are the attacks that burn no powder.
const FIELD = 'Ancient battle, outdoors on an open plain, realistic, dry close recording, no music, no bells, no chimes, no ringing metal.';

export const SOUNDS = {
  clash: { text: `Two lines of ancient infantry crash together: heavy dull thuds of wooden shields struck by spears, shafts cracking, a low roar and grunts of many men pushing. ${FIELD}`, dur: 2, takes: 3 },
  ride: { text: `Ancient cavalry charges into a line of foot soldiers: hooves pounding on dry earth, then heavy thuds on wooden shields, horses snorting, men shouting. ${FIELD}`, dur: 2.5, takes: 2 },
  arrows: { text: `A volley of many arrows loosed at once: bowstrings twang, a rushing whoosh through the air, then soft thuds into earth and wooden shields. ${FIELD}`, dur: 2, takes: 2 },
};
