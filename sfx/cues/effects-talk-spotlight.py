"""Spotlight on the uploaded talk clip: a low whoosh as the light closes in and on each tighten.

    python3 -m sfx sfx/cues/effects-talk-spotlight.py
"""

from sfx.synth import whoosh

TIMELINE = "timelines/effects-talk-spotlight.json"
OUT = "public/effects/talk-spotlight-sfx.wav"
TARGET_LUFS = -28.0

PEAK = 0.35
DUR = 0.6


def score(mix, tl):
    s = tl["spotlight"]
    # peak of the whoosh lands on the beat
    lead = DUR * PEAK
    mix.put(max(0, s["in"]), whoosh(s["settle"] + 0.2, 700, 160, peak=0.5), 0.14)
    for i, e in enumerate(s["emphasis"]):
        mix.put(e - lead, whoosh(DUR, 900, 180, peak=PEAK, q=0.7), 0.2, [-0.15, 0.15, 0][i % 3])
