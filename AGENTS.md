# Niroogah | نیروگاه

This is an offline Persian pulley simulator for ninth-grade physics. Work from the repository root. On this machine the root is `D:\1- BTJam\teachers\سلیمانی\vid\vid1\workspace`. Use PowerShell `-LiteralPath` and quote the path. The PDF and images one directory up are reference material outside Git.

## Where to make changes

Open `index.html` directly for development. No server, npm install, or GPU is needed. Keep the student interface in Persian, preserve RTL layout and Persian digits, and check that units and direction arrows read correctly.

- `index.html` and `style.css` define controls, layout and responsive styles.
- `scene.js` draws the guided rigs and cargo. `physics.js` contains the guided model and motion integrator. Check energy, friction and travel limits when changing it.
- `builder.js` handles custom rigs with a shared carriage. `swing.js` handles independent bodies, rope constraints, slack and dragging. Its solver uses a 1/240 second step.
- `app.js` connects the modes, controls, animation loop, meters and challenges.

The scripts share globals and load in the order above. `build.py` matches literal stylesheet and script tags. If you change those tags or add a script, update the build and verify that the standalone file still works offline. Keep the Vazirmatn font and its license (`font.woff2` and `OFL.txt`) together.

## Animated lesson

The film button opens a native video dialog and pauses the experiment. Keep the matching MP4 path in index.html and build.py. The verified offline build embeds film/Jargheh-v2.mp4 (H.264/AAC, 1280×720, 24 fps, 3035 frames, 126.458 s). Chrome hides the native playback bar after inactivity. It can cover captions temporarily.

- film/story.md covers the concept and credits. film/gemini.py holds v2 lines and styles. Run python film/gemini.py only for changed speech (AvalAI gemini-3.8-flash-lite-tts, requests, key prompt on cache misses). Keep keyed WAVs under film/gemini. The Edge TTS sources, voices.json, takes and v1 MP4 are historical.
- From the root create review/ if absent. Run python film/score.py (NumPy, SciPy, requests) to build the mix, voices-v2.json and review/timeline-v2.json. film/align.py estimates word times with hand corrections. Recheck edits after a retake and keep captions to 1–3 words.
- Run python film/render.py (film/film.js, Playwright, Chrome, Pillow) to check review/v2-frames.jpg. Use --cover for film/cover.jpg or --render for review/Jargheh-v2.mp4 (FFmpeg). Inspect decoded frames and listen before promoting a new version. Update filmtest.py duration and seek targets if timing changes.

## Build and verify

`Niroogah.html` is the tracked standalone deliverable. Edit the sources and regenerate it after changes. Tests open this file, so an old build can hide a regression.

Use Python 3 and installed Google Chrome. If Playwright is missing, run `python -m pip install playwright`. From the root in PowerShell run

```powershell
$env:PYTHONUTF8 = '1'
python build.py
python test.py
python tests/checkmeter.py
python tests/swingtest.py
python tests/filmtest.py
git status --short
```

- `test.py` checks balance, motion, energy and all three missions. Look for `OK` and `missions OK`.
- `tests/checkmeter.py` checks freezing and resetting readings. The displayed time should freeze while simulation time advances.
- `tests/swingtest.py` exercises rope tension, slack, pendulums, dragging and custom builds. Look for `swing passed`.
- `tests/filmtest.py` checks offline playback, seeking, close and resume at desktop and mobile widths.

Check exit codes and printed browser errors. For UI edits, inspect `review/ui.jpg` and `review/mob.jpg` and try the changed controls in the standalone file at desktop and phone widths. Tests overwrite screenshots in the ignored `review/` folder. Preserve unrelated local experiments there. Check the source diff and include the rebuilt HTML when it changes.
