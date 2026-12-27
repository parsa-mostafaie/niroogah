# Niroogah | نیروگاه

A Persian-language pulley simulator for ninth-grade physics. Explore fixed, movable, and compound pulleys, build custom rope systems, and compare measured forces in three challenges.

## Run offline

Open `Niroogah.html` in a browser. This file includes the scripts, styles, font, and the animated Persian lesson. No server is required.

## Develop and test

Open `index.html` to run the editable source. After making changes, run the following from the repository root with Python 3 and Google Chrome installed.

```sh
python build.py
python -m pip install playwright
python test.py
python tests/checkmeter.py
python tests/swingtest.py
python tests/filmtest.py
```

The tests use Chrome through Playwright and write screenshots to the local review folder.

## Model

The guided experiments use a fixed rope ratio. Free build supports a shared carriage or independent bodies in two dimensions. Rope sag and collisions are approximate. The independent solver uses a 1/240-second step.

The bundled Vazirmatn font is distributed under the [SIL Open Font License](OFL.txt).

See [FUTURE.md](FUTURE.md) for the deployment setup and planned improvements.
