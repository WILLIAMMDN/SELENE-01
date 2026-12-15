"""Original cinematic trailer & presentation score for SELENE-01 (180 s)."""
from pathlib import Path
import wave
import numpy as np

OUT = Path(__file__).resolve().parent / 'score.wav'
SR = 48000
DUR = 180
n = SR * DUR
t = np.arange(n, dtype=np.float32) / SR
left = np.zeros(n, dtype=np.float32)
right = np.zeros(n, dtype=np.float32)


def smooth_range(start, end, fade=1.5):
    return np.clip((t - start) / fade, 0, 1) * np.clip((end - t) / fade, 0, 1)


def tone(freq, amp, a, b, phase=0, fade=2):
    global left, right
    env = smooth_range(a, b, fade)
    signal = (np.sin(2 * np.pi * freq * t + phase) + .26 * np.sin(2 * np.pi * (freq * 2) * t + phase * .5)) * .8
    left += amp * env * signal
    right += amp * env * np.sin(2 * np.pi * (freq * 1.0007) * t + phase + .06)


progression = [
    (0, 22, [73.42, 110.00, 146.83]),   # D minor (Trailer cold open)
    (22, 46, [58.27, 116.54, 146.83]),  # B flat (Campus Artemisa)
    (46, 70, [65.41, 110.00, 174.61]),  # F (Hangar ODYSSEY)
    (70, 92, [65.41, 98.00, 130.81]),   # C (Launch pad & tradeoffs)
    (92, 114, [73.42, 110.00, 146.83]), # Dm (Liftoff & lunar orbit)
    (114, 136, [58.27, 116.54, 146.83]),# Bb (Report & Moon base)
    (136, 158, [65.41, 110.00, 174.61]),# F (Mars & 3D geometry)
    (158, 180, [73.42, 110.00, 185.00]),# Dmaj/sus (Graphics & Finale)
]
for a, b, notes in progression:
    for i, f in enumerate(notes):
        tone(f, .022 if i == 0 else .013, a, b, phase=i * .85, fade=3)
        tone(f / 2, .012, a, b, phase=i * .4, fade=3)

rng = np.random.default_rng(1017)

# Movie-trailer opening tension pulse & riser (9s -> 19s)
for sec in [9.0, 12.2, 15.2]:
    idx = int(sec * SR)
    length = min(int(1.6 * SR), n - idx)
    u = np.arange(length, dtype=np.float32) / SR
    hit = .034 * np.sin(2 * np.pi * (48 + 26 * np.exp(-u * 6)) * u) * np.exp(-u * 4.0)
    air = .009 * rng.standard_normal(length).astype(np.float32) * np.exp(-u * 4.5)
    left[idx:idx + length] += hit + air
    right[idx:idx + length] += hit * .95 - air * .75

riser_mask = (t >= 15.2) & (t < 19.0)
ru = (t[riser_mask] - 15.2) / 3.8
riser = .024 * (ru ** 1.8) * np.sin(2 * np.pi * (55 + 110 * ru) * t[riser_mask])
left[riser_mask] += riser
right[riser_mask] += riser * .94

# Rhythmic underscore
beat = .625
for sec in np.arange(21, 174, beat):
    active = (sec < 78 or 87 < sec < 112 or sec > 143)
    if not active:
        continue
    idx = int(sec * SR)
    length = min(int(.37 * SR), n - idx)
    u = np.arange(length, dtype=np.float32) / SR
    seq = int(round((sec - 21) / beat))
    amp = .022 if 87 < sec < 112 else .011
    kick = amp * np.sin(2 * np.pi * (58 + 45 * np.exp(-u * 20)) * u) * np.exp(-u * 16)
    left[idx:idx + length] += kick
    right[idx:idx + length] += kick * .92
    if seq % 2 == 1:
        noise = rng.standard_normal(length).astype(np.float32)
        tick = .0034 * noise * np.exp(-u * 40)
        left[idx:idx + length] += tick
        right[idx:idx + length] += tick * .8

# Chapter hits
for sec in [0.3, 19.0, 48.0, 92.0, 124.0, 146.0, 173.0]:
    idx = int(sec * SR)
    length = min(int(2.2 * SR), n - idx)
    u = np.arange(length, dtype=np.float32) / SR
    impact = .040 * np.sin(2 * np.pi * (45 + 18 * np.exp(-u * 5)) * u) * np.exp(-u * 3.3)
    air = .009 * rng.standard_normal(length).astype(np.float32) * np.exp(-u * 4)
    left[idx:idx + length] += impact + air
    right[idx:idx + length] += impact * .94 - air * .7

# Subtle high harmonic pings
for sec in np.arange(15, 175, 5):
    idx = int(sec * SR)
    length = min(int(1.8 * SR), n - idx)
    u = np.arange(length, dtype=np.float32) / SR
    hz = 440 if int(sec) % 2 else 587.33
    bell = .0055 * (np.sin(2 * np.pi * hz * u) + .3 * np.sin(2 * np.pi * hz * 2.03 * u)) * np.exp(-u * 2.3)
    left[idx:idx + length] += bell * .8
    right[idx:idx + length] += bell

master = np.clip(t / 1.5, 0, 1) * np.clip((DUR - t) / 2.8, 0, 1)
audio = np.stack([left * master, right * master], axis=1)
peak = float(np.max(np.abs(audio)))
audio = (audio / max(peak, .15) * .35).clip(-1, 1)
with wave.open(str(OUT), 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((audio * 32767).astype('<i2').tobytes())
print(OUT, OUT.stat().st_size, 'peak', peak)
