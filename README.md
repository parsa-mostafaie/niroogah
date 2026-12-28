# Niroogah | نیروگاه

Two Persian-language labs for ninth-grade physics. Try the [pulley lab](https://parsa-mostafaie.github.io/niroogah/) or the [lever lab](https://parsa-mostafaie.github.io/niroogah/lever.html). Each includes guided experiments, free construction and three missions.

## Run offline

Open `Niroogah.html` for pulleys or `Niroogah-lever.html` for levers. Each file includes its own scripts, styles, font and license. Put both in one folder to switch labs offline. Both lessons are embedded. The [lever mystery](film/lever-story.md) and the pulley story share Persian voices, short word-synced captions, and stereo effects. No server or install is required.

## Experiment controls

Open «گرانش، دقت و مکث» below the apparatus. Choose a gravity preset or enter 0–30 m/s². Changing gravity starts a fresh trial. Shared layouts include gravity, and missions use 9.8 m/s². Select up to four decimal places to see the rounding difference, run for a chosen interval, or advance by 1/240 s. Enable «مکث برای پرسش» in the lever player for three optional prediction questions.

## Live charts

Select «نمودار» on either scene to review up to ten seconds of simulation time. Switch between vertical velocity, average acceleration, relative height and energy. Up is positive. Independent pulley ends have separate traces. The lever tracks its first load. Select a point to freeze readings while motion continues, then use «نمایش زنده» to catch up. Pausing preserves the trace and resetting starts a new one. Direct pulley positioning does not advance the clock.

## Classroom tools

Use «اول حدس بزن» to overlay a prediction. Set two time markers to estimate displacement and acceleration, compare two trials, then export CSV or PNG. «طرح‌های من» keeps named layouts on this device; the link contains physical settings only. «کلاس درس» provides projector mode, hidden answers, reduced motion, automatic pause at balance and separate printable worksheets and answers.

«بدن من، اهرم من» connects a neck, foot and forearm to equivalent levers. Try a mirrored model and compare tendon attachment points. «خط‌کش و سکه» records three real measurements. The optional hinge, rope mass and elasticity are educational approximations. The forearm uses static torque and the rope mass is split between the ends.

For the hosted PWA, open the app online once and wait for «آمادهٔ آفلاین». Save each film separately in the offline menu. Serving under HTTPS or localhost is required for the service worker. The two independent HTML files need no service worker.

## Develop and test

Open index.html or lever.html directly. With Python 3.12 and Chrome installed, run from the root:

    python -m pip install playwright
    python -X utf8 build.py --site
    python -X utf8 tests/suite.py

The build checks public files and links. The ten checks write logs, screenshots and numerical diagnostics to review/. See [production notes](AGENTS.md) for the film workflow and [the roadmap](FUTURE.md) for classroom ideas.
