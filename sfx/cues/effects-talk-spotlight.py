"""Spotlight, brand badge and payout card on the uploaded talk clip. Sits under the voice.

    python3 -m sfx sfx/cues/effects-talk-spotlight.py
"""

from sfx.synth import chime, click, pop, whoosh

TIMELINE = "timelines/effects-talk-spotlight.json"
OUT = "public/effects/talk-spotlight-sfx.wav"
TARGET_LUFS = -28.0

# D major throughout
LAND = [587.33, 739.99, 880.0, 1174.66]
PEAK = 0.35
DUR = 0.6
TICKS = 12


def ease_out_inv(k):
    """Time fraction at which bezier(0.16, 1, 0.3, 1) reaches k, approximated by 1-(1-k)^(1/4)."""
    return 1 - (1 - k) ** 0.25


def score(mix, tl):
    s, b, p = tl["spotlight"], tl["badge"], tl["payout"]

    # spotlight: low whoosh as the light closes in and on each tighten, peak on the beat
    mix.put(s["in"], whoosh(s["settle"] + 0.2, 700, 160, peak=0.5), 0.14)
    for i, e in enumerate(s["emphasis"]):
        mix.put(e - DUR * PEAK, whoosh(DUR, 900, 180, peak=PEAK, q=0.7), 0.16, [-0.15, 0.15, 0][i % 3])

    # brand badge drops in from the top
    mix.put(b["in"] - 0.12, whoosh(0.35, 2600, 800, peak=0.6), 0.1)
    mix.put(b["in"], pop(880, 440), 0.26)

    # payout card rises, amount counts up (ticks follow the ease, so they slow down), lands
    mix.put(p["in"] - 0.1, whoosh(0.4, 500, 2200, peak=0.6), 0.12)
    mix.put(p["in"] + 0.05, pop(587.33, 293.66), 0.22)
    span = p["land"] - p["count"]
    for k in range(1, TICKS):
        mix.put(p["count"] + span * ease_out_inv(k / TICKS), click(2200 + k * 60), 0.1, 0.1)
    mix.put(p["land"], chime(LAND, dur=1.4, tau=0.5), 0.2)
