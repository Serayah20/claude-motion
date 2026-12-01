---
description: Apply a motion preset (glass-widgets, documentary, orbit, kallaway-split, spotlight, checklist) to an uploaded talking-head video, with timeline-synced SFX under the voice
argument-hint: <preset> <path/to/video.mp4> [notes: key points, headline, chart data, brand colors]
---

# /effects

Apply an effect preset to a video the user uploaded, using Remotion for the picture and the `sfx` engine for sound placed under the original voice.

Arguments: `$ARGUMENTS`

Parse them as `<preset> <video path> [free-text notes]`. Presets can be combined with `+` (for example `spotlight+checklist`). If the preset or the path is missing, list the presets below and ask; don't guess. If the path doesn't exist, look in the working directory, `public/`, and `uploads/` before asking.

Before touching any code, read `.claude/skills/motion-design/SKILL.md`, `.claude/skills/review-loop/SKILL.md` and `.claude/skills/sound-design/SKILL.md`. Every rule there applies: animation as a pure function of `useCurrentFrame()`, no hardcoded times, palette and fonts from one object.

## Presets

| Preset | Look | Beats it needs in the timeline |
|---|---|---|
| `glass-widgets` | 2–4 frosted UI cards (backdrop blur 24–32 px, 1 px `lineHi` border, 18–24 px radius, soft shadow) float around the speaker, each showing a stat, a quote or an icon + label tied to what is being said. Cards drift ±6 px on a slow sine and never cover the face. | `cards[]`: `{in, out, side, text}` |
| `documentary` | Full-frame high-contrast B&W (grayscale, contrast 1.35–1.5, slight crush of blacks, `Grain` at 0.06–0.09). Bold condensed uppercase headlines stamp in: scale 1.18 → 1 in 4–6 frames, a 2–3 frame white flash, then 1–2 px shake that settles. One accent color allowed for an underline or stamp box. | `stamps[]`: `{at, out, text}` |
| `orbit` | Speaker cut out and kept in front; 5–8 thumbnails (rounded 12 px, slight blur by depth) orbit behind on a tilted ellipse, scaled and dimmed by depth so the back of the ring passes behind the head. One full turn takes 10–14 s; the ring eases in from scale 0.6. | `orbitIn`, `orbitOut`, `thumbs[]` (image paths or text tiles) |
| `kallaway-split` | Vertical split: top 45–50 % is an animated bar chart on a clean panel, bottom is the talking head cropped to the face. Bars grow from zero with staggered springs (60–90 ms apart), values roll up with `Roll`, the highlighted bar takes the accent color when it is mentioned. | `chartIn`, `bars[]`: `{label, value, at}`, `highlight` |
| `spotlight` | Radial vignette darkening the frame by 55–75 % outside an ellipse centred on the speaker, with a 30–40 % feathered edge and a faint warm lift inside. It tightens slightly (ellipse −8 %) on emphasis beats and breathes back out. | `emphasis[]`: times; optional `center` `{x, y}` per segment |
| `checklist` | A card on the free side of the frame listing the key points. Each item writes on as it is spoken; at its beat the box draws a check (stroke-dashoffset over 8–12 frames, `easeOut`), the label dims to `creamDim` with a strike-through, and the next item lifts slightly. | `items[]`: `{text, in, check}` |

Combine at most one framing preset (`documentary`, `kallaway-split`, `spotlight`) with one overlay preset (`glass-widgets`, `orbit`, `checklist`).

## Steps

1. **Inspect the source.**
   `ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate,duration -of json <video>`.
   Copy it to `public/effects/<name>.mp4` (`<name>` = kebab-case file stem). If it is variable frame rate or not H.264, transcode first: `ffmpeg -y -i <video> -c:v libx264 -crf 16 -r 60 -c:a aac -b:a 256k public/effects/<name>.mp4`.
   Extract the voice for mixing: `ffmpeg -y -i public/effects/<name>.mp4 -vn -ac 2 -ar 48000 public/effects/<name>-voice.wav`.

2. **Get the words and their times.** The presets are driven by what the speaker says.
   - If `whisper`/`whisper-ctranslate2` is installed, transcribe with word timestamps to `out/effects/<name>.words.json`.
   - Otherwise ask the user for the key points with rough timestamps, or for a transcript/SRT. Don't invent what they said.
   - Presets that don't need words (`spotlight`) can take their emphasis beats from loudness peaks in the voice track instead: 50 ms RMS envelope, smoothed, strongest peaks at least 1.5 s apart, beat at the onset of the burst.
   Pick the beats from the transcript: the moment a word is spoken is when its element lands (lead it by 2–4 frames so the eye arrives with the ear).

3. **Locate the speaker.** Pull a few stills (`ffmpeg -ss <t> -i <video> -frames:v 1 out/effects/<name>-<t>.png`) across the clip and look at them. Note the face box and the free side of the frame per segment, in normalized 0..1 coordinates. Overlays go in free space; nothing covers the eyes or mouth. For `orbit` the speaker needs a matte: use a provided alpha/greenscreen version, or ask the user to supply one; if neither exists, fall back to a soft elliptical mask around the speaker and say so.

4. **Write the timeline first:** `timelines/effects-<name>.json` with `fps`, `width`, `height`, `duration` (from the source), `src`, `voice`, `presets`, and the per-preset beats from the table above. Put every number that is *not* a time (face boxes, spotlight ellipse, palette overrides) under a `layout` key: the sheet and wave scripts treat any other number as a beat. Every time in components and cue sheets is read from this file.

5. **Build the composition.**
   - `src/effects/EffectsVideo.tsx` takes the timeline as a prop, renders the source with `<OffthreadVideo src={staticFile(tl.src)} muted />` (sound comes from the final mix, not Remotion), and stacks the preset layers in order: framing → video → overlay → `Grain`.
   - One component per preset in `src/effects/presets/` (`GlassWidgets.tsx`, `Documentary.tsx`, `Orbit.tsx`, `KallawaySplit.tsx`, `Spotlight.tsx`, `Checklist.tsx`), each reading only its own slice of the timeline. Create the ones this run needs; reuse them if they already exist and extend rather than fork.
   - Reuse `Mask`, `Roll`, `Spark`, `Grain`, `WobbleFilter` from `src/components/primitives.tsx` and `prog`, `band`, `sp`, `easeOut`, `easeInOut` from `src/lib.ts`.
   - Put the palette and fonts in `src/effects/theme.ts` (default to `C`/`F` from `src/lib.ts`; apply brand overrides from the notes or the timeline).
   - Register `<Composition id="Effects-<name>" ... defaultProps={{tl}}>` in `src/Root.tsx` using the source's width, height, fps and duration.
   - Run `npm run typecheck`.

6. **Review loop (mandatory).** If Remotion can't download its browser (blocked network), add `--browser-executable=<path to chrome-headless-shell>` to every render (in cloud sessions: `/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell`). Draft render:
   `npx remotion render Effects-<name> out/effects/<name>-silent.mp4 --scale=0.5`
   then `npm run sheet -- --video out/effects/<name>-silent.mp4 --timeline timelines/effects-<name>.json` and look at every sheet. Check against the review-loop checklist plus: face never covered, overlays readable on the actual footage, each element lands on its spoken word, `documentary` stamps are legible at phone size, `orbit` ring correctly passes behind the head. Fix and repeat until a full pass is clean.

7. **Sound.** Write `sfx/cues/effects-<name>.py` against the same timeline. SFX sit *under* the voice, so the stem is mastered quiet:
   ```python
   TIMELINE = "timelines/effects-<name>.json"
   OUT = "public/effects/<name>-sfx.wav"
   TARGET_LUFS = -28.0
   ```
   Cue vocabulary per preset (keep everything in one key; no music bed unless asked, and if asked, duck it hard while speaking):
   - `glass-widgets`: soft `whoosh` + `pop` per card in, panned toward its side; quiet reversed whoosh out.
   - `documentary`: one `impact` on the first stamp, `click(900)` + short low `blip` on each later stamp.
   - `orbit`: one long low `whoosh` as the ring forms, faint `blip`s as thumbnails pass the front.
   - `kallaway-split`: `pop`s rising in pitch per bar, `chime` on the highlight.
   - `spotlight`: low `whoosh` on each tighten, nothing else.
   - `checklist`: `click(2400)` + rising `blip` per check, a `chime` on the last one.
   Render: `python3 -m sfx sfx/cues/effects-<name>.py`.

8. **Final render, mix, mux.** Phone recordings are often very quiet (−40 LUFS or lower), so bring the voice to −16 LUFS *before* mixing, or the −28 LUFS SFX stem will bury it. Measure with `ffmpeg -i <wav> -af ebur128 -f null -` and use the measured value for `<gain>`.
   ```bash
   npx remotion render Effects-<name> out/effects/<name>-silent.mp4
   ```
   ```bash
   ffmpeg -y -i public/effects/<name>-voice.wav -af "highpass=f=70,volume=<gain>dB,alimiter=limit=0.8:level=false" out/effects/<name>-voice-norm.wav
   ```
   ```bash
   ffmpeg -y -i out/effects/<name>-voice-norm.wav -i public/effects/<name>-sfx.wav -filter_complex "[0:a][1:a]amix=inputs=2:normalize=0[a]" -map "[a]" -ar 48000 out/effects/<name>-premix.wav
   ```
   Measure the premix, then set gain to land at −14 LUFS (one-pass `loudnorm` misses by over 1 LU on short clips):
   ```bash
   ffmpeg -y -i out/effects/<name>-premix.wav -af "volume=<-14 minus measured>dB,alimiter=limit=0.84:level=false" out/effects/<name>-mix.wav
   ```
   ```bash
   ffmpeg -y -i out/effects/<name>-silent.mp4 -i out/effects/<name>-mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart -shortest out/effects/<name>.mp4
   ```
   Check it: `npm run wave -- out/effects/<name>.mp4 --timeline timelines/effects-<name>.json`. The voice must stay louder than every cue in the waveform and the file must land at −14 LUFS ±1, true peak ≤ −1 dBFS.

9. **Report.** Give the path to `out/effects/<name>.mp4`, the presets applied, what each beat is tied to in the transcript, and anything you had to approximate (missing matte, no transcript, guessed face position).
