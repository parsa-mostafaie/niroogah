# Niroogah | نیروگاه

Two Persian-language labs for ninth-grade physics. Try the [pulley lab](https://parsa-mostafaie.github.io/niroogah/) or the [lever lab](https://parsa-mostafaie.github.io/niroogah/lever.html). Each includes guided experiments, free construction and three missions.

## Run offline

Open `Niroogah.html` for pulleys or `Niroogah-lever.html` for levers. Each file includes its own scripts, styles, font and license. Put both in one folder to switch labs offline. The pulley lesson is embedded. The lever lesson shows a preview message until the [story](film/lever-story.md) is produced. No server or install is required.

## Live charts

Select «نمودار» on either scene to review up to ten seconds of simulation time. Switch between vertical velocity, average acceleration, relative height and energy. Up is positive. Independent pulley ends have separate traces. The lever tracks its first load. Select a point to freeze readings while motion continues, then use «نمایش زنده» to catch up. Pausing preserves the trace and resetting starts a new one. Direct pulley positioning does not advance the clock.

## Develop and test

Open `index.html` or `lever.html` to run the editable source. After making changes, run the following from the repository root with Python 3 and Google Chrome installed.

```sh
python build.py
python -m pip install playwright
python test.py
python tests/checkmeter.py
python tests/swingtest.py
python tests/filmtest.py
python tests/levertest.py
python tests/charttest.py
```

The tests use Chrome through Playwright and write screenshots to the local review folder.

## Model

The guided pulley experiments use a fixed rope ratio. Free build supports a shared carriage or independent bodies in two dimensions. Rope sag and collisions are approximate. The independent solver uses a 1/240-second step.

The lever lab models a uniform 2 m beam with attached point masses, gravity at 9.8 m/s², separate static and sliding axle friction, and inelastic stops at ±20°. Positive angles are clockwise. Try a signed vertical force, an attached driving mass or a vertical hand drag. Changing the setup starts a new trial. Free build accepts up to four loads. The mechanical advantage uses the first load. Work uses signed vertical displacement. The report separates axle and impact losses. Simple lifting efficiency is omitted if the beam supplies energy or net load work is negative.

GitHub Pages publishes only the runtime files listed in [.github/workflows/pages.yml](.github/workflows/pages.yml). The standalone files are available from the repository.

The bundled Vazirmatn font is distributed under the [SIL Open Font License](OFL.txt).

See [FUTURE.md](FUTURE.md) for the deployment setup and planned improvements.
