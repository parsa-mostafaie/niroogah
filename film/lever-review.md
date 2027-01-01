# Lever film speech and motion review

Revision: lever-smooth-20270101-143455. Published master: 1280×720 H.264, 24 fps, 3577 frames (149.041667 seconds), stereo AAC.

All 55 dialogues received softer alternatives generated with pinned gemini-3.8-flash-tts, preserving native Leda (Jargheh), Puck (narrator) and Charon (judge) pitch. Actual-audio comparisons used gemini-3.5-flash-lite in 17 successful batches. Selected 40 first alternatives, seven targeted second alternatives and eight previous takes. The previous takes are L00,L05,L07,L09,L16,L19,L43,L44; the targeted second takes are L01,L14,L15,L39,L40,L41,L42. Selection reasons and actual generation models are recorded per clip in lever-takes/manifest.json.

The intended pronunciations دَماغ and جَرَقِه were reviewed from actual audio. Automated audio and experimental phoneme evidence cannot guarantee every vowel. Questionable replacements were rejected. Display captions retain ordinary spelling.

Interpolated emotion and pose transitions smooth the head turn after the objection and the countdown scene change. At the final 24 fps clock, peak head rotation at the early transition decreased from 12.413 to 1.237 degrees per frame; peak finale head displacement decreased from 15.713 to 1.092 pixels per frame. Default shared puppet rendering was pixel-identical in eight mood/stage comparisons.

Validation: full FFmpeg decode; final encoded contact-sheet inspection; 159 caption groups with 260 aligned words and at most two words per group; film playback, seeking, transcript and questions on desktop and mobile. All 11 publication suite checks passed (workbench passed on retry after an initial page-load timeout). Offline reconstruction without the private original cache reproduced all 55 dry clips and the dialogue, mix, clock, alignment plan and movie data byte for byte (60 files).

Rebuild from the repository root:

```powershell
python film/lever_voice.py
python film/render-lever.py
# Inspect the generated contact sheets before the full render:
python film/render-lever.py --render
```

The alignment helper and runtime dependencies described in AGENTS.md are still required. No Google API request is needed for the selected clips. NIROOGAH_LEVER_WORK selects an isolated output directory. NIROOGAH_LEVER_SOURCES optionally selects drawing sources. After review, film/promote-lever.py validates and promotes the synchronized assets, first backing up the previous assets under review/lever-backups/. Rebuild standalone and site deliverables with python build.py --site.

The prior published version remains in Git history; local backups, alternatives, source snapshots and detailed comparison evidence remain under review/lever-smooth-20270101-143455/ and review/lever-backups/. Credentials and private request bodies are excluded from publication.

Master SHA256: ad86554552b2c09abe3e921f47916af5cfd8b4b73fe485431a7a11b6fbea2dc3.
