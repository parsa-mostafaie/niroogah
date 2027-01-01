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
- Add new runtime files to the allowlist in build.py (used by .github/workflows/pages.yml). Keep both standalone files outside the Pages artifact.

The scripts share globals. `build.py` matches literal stylesheet and script tags. If you change those tags or add a script, update the build and verify that the standalone file still works offline. Keep the Vazirmatn font and its license (`font.woff2` and `OFL.txt`) together.

- The shared toolbar, live explanation, static equilibrium range and mobile return control are in classroom.js and classroom.css. Balance uses the unrounded force at the initial position. Hide worked results during missions and classroom concealment.
- Gravity is in m/s², a trailing number in shared layouts (legacy default 9.8). Missions reset gravity. Display rounding never changes the solver. The 240 Hz hinged lever clock uses four internal subdivisions per step.

## Classroom and films

- Lever speech/motion revision `lever-smooth-20270101-143455`: all 55 cues compared from actual audio with Gemini 3.5 Flash-Lite; selected 40 first + 7 second Flash TTS takes and retained 8 prior takes. Preserves intended دَماغ / جَرَقِه; acoustic review is not a pronunciation guarantee. The selected final dry clips and provenance are in `film/lever-takes/manifest.json`; `lever_voice.py` uses them without double filtering and no private synthesis cache is required. Native Leda/Puck/Charon pitch is preserved. Smooth emotion/pose transitions fix the objection head turn and countdown finale. Final H.264/AAC stereo master: 3577 frames, 149.041667 s, 159 caption groups, 260 aligned words; decode and motion checks passed. All 11 publication suite checks passed (workbench on retry after a page-load timeout); offline reconstruction matched 60 files. User authorized GitHub publication. Previous masters remain in Git history and `review/lever-backups/`; prior candidates and all comparison evidence remain in `review/lever-smooth-20270101-143455/`. See `film/lever-review.md`.

- Historical user-corrected vowels candidate is in review/lever-pronunciation-20270101-132530-vowels (REPORT.md, selection.json, rebuild.py). It replaces L02 with Leda vowel2 (دَماغ) and L03 with Puck vowel1 (جَرَقِه), preserving the previous selected L16. Gemini 3.7 Flash compared actual audio and favored these takes; experimental Persian phones support the vowels but cannot guarantee them. Earlier machine acceptance of original L03 is superseded by the user's correction. Run that revision's rebuild.py, then set NIROOGAH_LEVER_WORK to its candidate folder and run film/render-lever.py --render. Old retake.py spellings/cache remain historical; normal legacy commands do not select this revision. Final candidate: 3688 frames / 153.666667 s, 260 aligned words, full decode passed; 53 dry clips unchanged from the prior candidate, published assets and all prior backup hashes unchanged. Both full intermediate renders and all four new raw alternatives are retained. Await human listening before promotion.

- The lever film uses selected Flash retakes in retake.py and a voice-driven finale. The final AAC track was reviewed with Gemini audio understanding. The optional three question pauses use transcript cue starts in classroom.js.
- Pronunciation review: `review/lever-pronunciation-20270101-011159/REPORT.md` records the full local ASR audit, four pinned Flash TTS alternatives and a Gemini 3.7 Flash comparison. Only L16 changed in the unpromoted candidate; all 54 other dry clips and published assets were hash-checked unchanged. The previous master, caches and review sources are backed up there. `NIROOGAH_LEVER_WORK` selects an isolated output folder for lever_voice.py and render-lever.py; the revision's rebuild.py selects its candidate take without editing the active retake cache. Persian phoneme predictions are experimental, not proof of correct vowels; whole-film remote review hit repeated 503 errors.

- Both labs load charts.js before the lab controller, then transcripts.js and classroom.js. Only the lever lab adds anatomy.js. The online pages use offline.js and sw.js. Generate runtime.js and transcripts.js via build.py, never edit them manually. A new worker waits for old clients to close. Films are opt-in downloads, versioned separately from the shell.
- The shared custom player in experience.js pauses the trial, follows the clickable transcript and places optional questions over the video in both labs. Its fullscreen container includes the questions and controls. Both H.264/AAC stereo masters are 1280×720 at 24 fps. film/Jargheh-lever.mp4 is 3577 frames (149.041667 s); film/Jargheh-v2.mp4 is 3081 frames (128.375 s). Keep the filmtest.py expectations in sync.
- experience.js also owns modal scroll locking, the weight drag preview and optional synthesized interface sounds. experiencetest.py checks these interactions at phone and desktop widths. Keep keyboard focus visible while suppressing pointer-only scene outlines.
- Read persian-motion-video and google-ai-bridge before narration changes. Jargheh = Leda (r), narrator = Puck (n), judge = Charon (j, lever only). Keep both native pitch and character direction. Use the user's .minimax/skills/google-ai-bridge/scripts/tts.mjs via film/retake.py for changed lines only. Pin gemini-3.8-flash-tts for retakes. Keep original Flash-Lite recordings and manifests; do not silently accept a fallback. The private film/gemini-lever cache is only needed to rebuild historical takes; current selected clips are tracked in film/lever-takes. No API credentials belong in Git.
- film/lever-cues.txt uses story seconds, role and slash breaks. The clock in lever-timeline.json maps story to playback time. film/gemini.py holds pulley lines; film/align.py selects and trims recordings. Both use the PMV align_fa.py helper on final dry audio. Preserve 1–2 unboxed RTL words, a fixed baseline, exactly one active word during speech, no highlight during gaps. film/studio.js shares puppet, captions and optics. film/foley.py mixes stereo effects under voices.
- From the root run python film/lever_voice.py then python film/render-lever.py. For pulleys run python film/score.py then python film/render.py and python film/render.py --cover. Examine contact sheets in review/lever-voice and review before adding --render to the rendering commands. Requires NumPy, SciPy, requests, Pillow, ONNX Runtime, Playwright, Chrome and FFmpeg. Validate with PMV media.py check, sheet and listen. Verify cast, speech, mouth timing, force directions, text and the final scene before promotion.
- After approval run python film/promote-lever.py. For pulleys promote review/Jargheh-v2.mp4, cover.jpg, voices-v2.json and pulley-voice/alignment/aligned.srt (as film/Jargheh-v2.srt) together. Back up old masters outside the distribution. The v1 MP4 and Edge takes are historical.

## Build and verify

`Niroogah.html` and `Niroogah-lever.html` are tracked standalone deliverables. Keep them side by side for offline navigation. Edit the sources and regenerate it after changes. Tests open these files, so an old build can hide a regression.

Use Python 3 and installed Google Chrome. If Playwright is missing, run `python -m pip install playwright`. From the root in PowerShell run

```powershell
$env:PYTHONUTF8 = '1'
python build.py --site
python tests/suite.py
git status --short
```

- tests/suite.py runs the six original checks, classroomtest.py (both layouts, downloads, models, sharing), offlinetest.py (migration, ranges, offline reload), stability.py (step and display rates), conditions.py (gravity, timed pause, precision and sharing) and workbench.py (equilibrium, mobile layout and carriage collisions). Inspect review/*.log on failure.
- `test.py` checks balance, motion, energy and all three missions. Look for `OK` and `missions OK`.
- `tests/checkmeter.py` checks freezing and resetting readings. The displayed time should freeze while simulation time advances.
- `tests/swingtest.py` exercises rope tension, slack, pendulums, dragging and custom builds. Look for `swing passed`.
- `tests/filmtest.py` checks both films offline, including seeking, close and resume at desktop and mobile widths.

- `tests/levertest.py` checks torque, inertia, friction thresholds, energy, stops and all three lever missions. Review `review/lever{1366,390}.jpg` and `review/mission{1366,390}.jpg`.

- `tests/charttest.py` checks the shared time plots, including vertical speed signs, acceleration, energy, scrubbing, freeze and reset. Graph samples use simulation seconds from the page controllers. Keep the two independent pulley traces separate.

Check exit codes and printed browser errors. For UI edits, inspect `review/ui.jpg` and `review/mob.jpg` and try the changed controls in the standalone file at desktop and phone widths. Tests overwrite screenshots in the ignored `review/` folder. Preserve unrelated local experiments there. Check the source diff and include the rebuilt HTML when it changes.
