# VELORA reel kit

How every reel is made (1080×1920, 30 fps, English only):

1. Copy a template from `templates/` into a work folder together with `kit.js`, `base.css`, the fonts and `sphere.png` from `assets/`, and the clips you need from `clips/`.
2. Fix the `<script src=...>` paths so they point at `person.js` and `person3.js` in this folder (templates were written with `/home/claude/ig/kit/`).
3. Each template exposes `render(t)`. Check frames with `python3 film2.py reel.html <END> 1.0 3.0 ...` (writes check_*.jpg), then render all frames with `python3 film2.py reel.html <END>`.
4. Music: `music.bed(path, dur, ...)` in `music.py` (original, made in numpy). Voices: add `voice/scripts/<id>.json` (`{"text","voice":"Kore","style":"warm","speed":"normal"}`), push, and the workflow writes `voice/out/<id>.wav`. The TTS quota allows about 10 lines a minute, so push at most 10 scripts at a time.
5. Encode: `ffmpeg -framerate 30 -i frames/%05d.jpg -i mix.wav -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart reel.mp4`.

Characters: `PersonHuman` (person3.js) is the house character (the founder chose the illustrated person, not AI photos). Poses come from `POSES`, `poseMix`, `poseWalk` in person.js.

Real app footage: `clips/quiz.mp4` (attach PDF → quiz → tap the right answer → explanation) and `clips/plan.mp4` (plan for Monday). They were recorded from the real app running locally (`clips/rec.py` with `clips/server9.mjs`; the answers come from a test model, so never call them "live" or "unedited").
