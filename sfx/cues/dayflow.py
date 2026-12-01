"""DayFlow demo. Every time comes from timelines/dayflow.json.

    python3 -m sfx sfx/cues/dayflow.py
"""

from sfx.synth import blip, chime, click, envelope, pad, pop, whoosh

TIMELINE = "timelines/dayflow.json"
OUT = "public/dayflow.wav"
TARGET_LUFS = -14.0

TYPED = "Cooking / Meal Prep"

# F major, warm and soft like the app
BED_A = [174.61, 261.63, 349.23, 440.0, 523.25]
BED_B = [174.61, 261.63, 349.23, 440.0, 659.25]
TICK_NOTES = [698.46, 880.0, 1046.5]
STAT_NOTES = [1046.5, 1174.66, 1396.91]
DONE = [698.46, 880.0, 1046.5, 1396.91]
END = [523.25, 659.25, 783.99, 1046.5]


def score(mix, tl):
    s1, s2, s3, s4, s5 = (tl[k] for k in ("s1", "s2", "s3", "s4", "s5"))
    dur = tl["duration"]
    put = mix.put
    hero = s3["ticks"][-1]

    volume = envelope([(0, 0), (0.6, 1), (hero, 1), (hero + 0.5, 1.2), (dur - 0.9, 1.2), (dur, 0)])
    mix.put_stereo(0, *pad(dur, [(0, BED_A), (s4["sheet"], BED_B)], volume=volume), gain=0.03)

    # intro logo
    put(s1["logo"], pop(523.25, 261.63), 0.24)
    put(s1["logo"] + 0.05, whoosh(0.5, 400, 2400, peak=0.3), 0.08)
    put(s1["exit"], whoosh(0.4, 2400, 600, peak=0.4), 0.1)

    # plan: cards land, typing, add
    put(s2["header"], whoosh(0.45, 300, 1600, peak=0.5), 0.12)
    for i, c in enumerate(s2["cards"]):
        put(c + 0.06, pop(700 + i * 140, 330 + i * 60), 0.22, -0.2 + i * 0.2)
    mix.typing(s2["typeStart"], s2["typeEnd"], len(TYPED))
    put(s2["add"] - 0.02, click(1800), 0.24)
    put(s2["add"], whoosh(0.5, 900, 2600, peak=0.6), 0.12, 0.2)
    put(s2["add"] + 0.5, pop(980, 470), 0.22, 0.1)

    # tick it off: rising notes, payoff chime on the last
    for i, t in enumerate(s3["ticks"]):
        put(t, click(2400 + i * 200), 0.26, -0.2 + i * 0.2)
        put(t + 0.01, blip(TICK_NOTES[i], dur=0.45, tau=0.13), 0.18, -0.2 + i * 0.2)
    put(hero + 0.08, chime(DONE, dur=1.8, tau=0.6), 0.2)

    # keep: sheet, stats, bars, day cards
    put(s4["sheet"] - 0.05, whoosh(0.6, 300, 1900, peak=0.45), 0.16)
    for i, t in enumerate(s4["stats"]):
        put(t, pop(STAT_NOTES[i], STAT_NOTES[i] / 2), 0.16, -0.4 + i * 0.4)
    put(s4["chart"] + 0.05, blip(698.46, dur=0.35, tau=0.1), 0.1, 0.4)
    put(s4["chart"] + 0.15, blip(880.0, dur=0.4, tau=0.12), 0.12, 0.5)
    for t in (s4["today"], s4["yesterday"]):
        put(t, whoosh(0.35, 500, 2000, peak=0.5), 0.07)

    # end card
    put(s5["exit"], whoosh(0.45, 2200, 500, peak=0.4), 0.12)
    put(s5["logo"], pop(523.25, 261.63), 0.24)
    put(s5["url"], chime(END, dur=1.4, tau=0.55), 0.16)
