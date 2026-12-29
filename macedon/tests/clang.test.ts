// The bronze crab's ringing (src/audio/sfx.ts): the larger the bell, the lower and longer it rings.
import { expect, it } from 'vitest';
import { SfxSynth } from '@core/audio/sfx';

/** What a sound asks of the audio, with nothing played: its tones' pitches and when the last one stops. */
function heard(play: (s: SfxSynth) => void) {
  const pitches: number[] = [];
  let end = 0;
  const param = (note?: (v: number) => void) => ({ value: 0, setValueAtTime: (v: number) => note?.(v), linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, setTargetAtTime: () => {} });
  const node = (pitch: boolean) => ({ connect: (to: unknown) => to, start: () => {}, stop: (t: number) => (end = Math.max(end, t)), gain: param(), Q: param(), frequency: param(pitch ? (v) => pitches.push(v) : undefined), type: '', buffer: null, loop: false });
  const ctx = { sampleRate: 100, currentTime: 0, createBuffer: (_: number, n: number) => ({ duration: 2, getChannelData: () => new Float32Array(n) }), createOscillator: () => node(true), createBufferSource: () => node(false), createBiquadFilter: () => node(false), createGain: () => node(false) };
  play(new SfxSynth(ctx as unknown as BaseAudioContext, node(false) as unknown as AudioNode));
  return { low: Math.min(...pitches), end };
}

it('rings lower and longer the larger it is, and the great bell most of all', () => {
  const [claw, hit, body, bell] = [heard((s) => s.clang(0, 0.7)), heard((s) => s.clang(0)), heard((s) => s.clang(0, 1.7)), heard((s) => s.toll(0))];
  for (const [small, large] of [[claw, hit], [hit, body], [body, bell]]) {
    expect(large.low).toBeLessThan(small.low);
    expect(large.end).toBeGreaterThan(small.end);
  }
});
