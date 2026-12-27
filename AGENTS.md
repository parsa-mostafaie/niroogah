# Niroogah | نیروگاه

This is an offline Persian pulley and lever simulator for ninth-grade physics. Work from the repository root. On this machine the root is `D:\1- BTJam\teachers\سلیمانی\vid\vid1\workspace`. Use PowerShell `-LiteralPath` and quote the path. The PDF and images one directory up are reference material outside Git.

## Where to make changes

Open `index.html` or `lever.html` directly for development. No server, npm install, or GPU is needed. Keep the student interface in Persian, preserve RTL layout and Persian digits, and check that units and direction arrows read correctly.

- `index.html` and `style.css` define controls, layout and responsive styles.
- `scene.js` draws the guided rigs and cargo. `physics.js` contains the guided model and motion integrator. Check energy, friction and travel limits when changing it.
- `builder.js` handles custom rigs with a shared carriage. `swing.js` handles independent bodies, rope constraints, slack and dragging. Its solver uses a 1/240 second step.
- `app.js` connects the modes, controls, animation loop, meters and challenges.

- Both pages load `icons.js` and `charts.js` first. The pulley page then loads physics, scene, builder, swing and app in that order.
- `lever.html` loads `lever.js` (SI physics and mission conditions) before `lever-scene.js` (SVG, controls, reports, plans and animation). Use clockwise-positive angles, vertical forces positive down, fixed 1/240 s steps and the first load for geometric advantage. Check signed work against potential change, kinetic energy, friction heat and impact losses. The ideal toggle removes beam mass and both friction torques.
- Add new runtime files to the allowlist in `.github/workflows/pages.yml`. Keep both standalone files outside the Pages artifact.

The scripts share globals. `build.py` matches literal stylesheet and script tags. If you change those tags or add a script, update the build and verify that the standalone file still works offline. Keep the Vazirmatn font and its license (`font.woff2` and `OFL.txt`) together.

## Lever story

`film/lever-story.md` holds the freeze-game mystery, three anatomical levers, caption cues and future pipeline. Preserve Jargheh (Leda) and the narrator (Puck) from the original lesson. No lever audio or video has been produced. The lever dialog shows a coming-soon message. The build and Pages workflow include `film/Jargheh-lever.mp4` if present. When the video is ready, extend the playback tests and adapt the placeholder check in `tests/levertest.py`. Keep all lever audio caches, timelines and artwork separate from the pulley film.

## Animated pulley lesson

The film button opens a native video dialog and pauses the experiment. Keep the matching MP4 path in index.html and build.py. The verified offline build embeds film/Jargheh-v2.mp4 (H.264/AAC, 1280×720, 24 fps, 3035 frames, 126.458 s). Chrome hides the native playback bar after inactivity. It can cover captions temporarily.

- film/story.md covers the concept and credits. film/gemini.py holds v2 lines and styles. Run python film/gemini.py only for changed speech (AvalAI gemini-3.8-flash-lite-tts, requests, key prompt on cache misses). Keep keyed WAVs under film/gemini. The Edge TTS sources, voices.json, takes and v1 MP4 are historical.
- From the root create review/ if absent. Run python film/score.py (NumPy, SciPy, requests) to build the mix, voices-v2.json and review/timeline-v2.json. film/align.py estimates word times with hand corrections. Recheck edits after a retake and keep captions to 1–3 words.
- Run python film/render.py (film/film.js, Playwright, Chrome, Pillow) to check review/v2-frames.jpg. Use --cover for film/cover.jpg or --render for review/Jargheh-v2.mp4 (FFmpeg). Inspect decoded frames and listen before promoting a new version. Update filmtest.py duration and seek targets if timing changes.

## Build and verify

`Niroogah.html` and `Niroogah-lever.html` are tracked standalone deliverables. Keep them side by side for offline navigation. Edit the sources and regenerate it after changes. Tests open these files, so an old build can hide a regression.

Use Python 3 and installed Google Chrome. If Playwright is missing, run `python -m pip install playwright`. From the root in PowerShell run

```powershell
$env:PYTHONUTF8 = '1'
python build.py
python test.py
python tests/checkmeter.py
python tests/swingtest.py
python tests/filmtest.py
python tests/levertest.py
python tests/charttest.py
git status --short
```

- `test.py` checks balance, motion, energy and all three missions. Look for `OK` and `missions OK`.
- `tests/checkmeter.py` checks freezing and resetting readings. The displayed time should freeze while simulation time advances.
- `tests/swingtest.py` exercises rope tension, slack, pendulums, dragging and custom builds. Look for `swing passed`.
- `tests/filmtest.py` checks offline playback, seeking, close and resume at desktop and mobile widths.

- `tests/levertest.py` checks torque, inertia, friction thresholds, energy, stops and all three lever missions. Review `review/lever{1366,390}.jpg` and `review/mission{1366,390}.jpg`.

- `tests/charttest.py` checks the shared time plots, including vertical speed signs, acceleration, energy, scrubbing, freeze and reset. Graph samples use simulation seconds from the page controllers. Keep the two independent pulley traces separate.

Check exit codes and printed browser errors. For UI edits, inspect `review/ui.jpg` and `review/mob.jpg` and try the changed controls in the standalone file at desktop and phone widths. Tests overwrite screenshots in the ignored `review/` folder. Preserve unrelated local experiments there. Check the source diff and include the rebuilt HTML when it changes.
