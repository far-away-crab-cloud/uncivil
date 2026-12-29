"""Rebuild a plucked note that pulses as it rings, from its own overtones.

    python macedon/art/steady_note.py macedon/art/notes-unused/lyre-B4.mp3 71.1 macedon/src/assets/notes/lyre-B4-steady.mp3

The pulse is in the overtones themselves: each swells and dips at its own pace, so turning the whole note up and down does not cure
it. The pluck stays as it was recorded. After it every overtone sounds again at its own pitch and loudness, and only ever fades.
Needs numpy and av.
"""
import sys

import av
import numpy as np

RATE = 44100
PLUCK = 0.045  # seconds kept as recorded
FADE = 0.03


def read(path):
    with av.open(path) as f:
        to = av.AudioResampler(format='flt', layout='mono', rate=RATE)
        out = [r.to_ndarray().ravel() for fr in f.decode(audio=0) for r in to.resample(fr)]
    return np.concatenate(out).astype(float)


def write(path, d):
    with av.open(path, 'w') as f:
        s = f.add_stream('libmp3lame', rate=RATE)
        s.bit_rate = 64000
        s.layout = 'mono'
        fr = av.AudioFrame.from_ndarray((np.clip(d, -1, 1) * 32767).astype(np.int16)[None, :], format='s16', layout='mono')
        fr.sample_rate = RATE
        to = av.AudioResampler(format=s.format.name, layout='mono', rate=RATE, frame_size=s.frame_size or 1152)
        for r in to.resample(fr) + to.resample(None):
            for p in s.encode(r):
                f.mux(p)
        for p in s.encode(None):
            f.mux(p)


def smooth(x, seconds):
    n = int(seconds * RATE) | 1
    w = np.hanning(n)
    w /= w.sum()
    return np.convolve(np.pad(x, n // 2, mode='edge'), w, mode='valid')


def rebuild(d, midi):
    f0 = 440 * 2 ** ((midi - 69) / 12)
    n = len(d)
    # silence after it, or the pluck comes round to the end
    spec = np.fft.fft(d, 2 * n)
    hz = np.fft.fftfreq(2 * n, 1 / RATE)
    t = np.arange(n) / RATE
    start = int(PLUCK * RATE)
    out = np.zeros(n)
    k = 1
    while (k + 0.5) * f0 < 12000:
        # one overtone alone, as a turning arrow: its length is the loudness
        band = np.exp(-(((hz - k * f0) / (0.22 * f0)) ** 4))
        a = np.fft.ifft(2 * spec * band * (hz > 0))[:n]
        loud = np.abs(a)
        # the pitch it settles at, weighed by loudness
        turn = np.unwrap(np.angle(a))
        ring = slice(start, int(0.9 * RATE))
        f = np.sum(np.diff(turn)[ring] * loud[1:][ring] ** 2) / np.sum(loud[1:][ring] ** 2) * RATE / (2 * np.pi)
        # never softer than what is still to come, and no corners
        fades = np.maximum.accumulate(loud[::-1])[::-1]
        fades = np.exp(smooth(np.log(fades + 1e-7), 0.12))
        fades = np.maximum.accumulate(fades[::-1])[::-1]
        out += fades * np.cos(2 * np.pi * f * (t - t[start]) + turn[start])
        k += 1
    mix = np.clip((t - PLUCK) / FADE, 0, 1)
    mix = 0.5 - 0.5 * np.cos(np.pi * mix)
    end = np.clip((t[-1] - t) / 0.15, 0, 1)
    return (d * np.cos(mix * np.pi / 2) ** 2 + out * np.sin(mix * np.pi / 2) ** 2) * end


def report(name, d, midi):
    f0 = 440 * 2 ** ((midi - 69) / 12)
    spec = np.fft.fft(d, 2 * len(d))
    hz = np.fft.fftfreq(2 * len(d), 1 / RATE)
    w = int(0.04 * RATE)
    for k in (0, 1, 2, 3):
        x = d if k == 0 else np.abs(np.fft.ifft(2 * spec * np.exp(-(((hz - k * f0) / (0.22 * f0)) ** 4)) * (hz > 0)))
        e = [10 * np.log10(np.mean(x[i:i + w] ** 2) + 1e-9) for i in range(0, RATE, w)]
        print(name, 'whole' if k == 0 else f'overtone {k}', ' '.join(f'{v - max(e):.0f}' for v in e))


if __name__ == '__main__':
    source, midi, target = sys.argv[1], float(sys.argv[2]), sys.argv[3]
    d = read(source)
    report('before', d, midi)
    write(target, rebuild(d, midi))
    report('after ', read(target), midi)
