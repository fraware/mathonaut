# Contributing to Mathonaut

Contributions from learners, teachers, mathematicians, designers and developers are welcome. A precise description of where you lost the thread can be as useful as a patch.

## Start with an observation

Check [existing issues](https://github.com/fraware/mathonaut/issues) for the same observation. Add a new example to an existing report or [open an issue](https://github.com/fraware/mathonaut/issues/new/choose). You can also submit a small correction directly.

- For a mathematical correction, quote the claim and give an input, counterexample, derivation or source that would help someone check it.
- For an accessibility or usability problem, describe the task, where it became difficult and what you expected. Mention input method or assistive technology when relevant. Remove personal information from screenshots.
- For a new model, name the mathematical question, the action the learner takes and the change they should observe. A sketch is sufficient. Discuss substantial additions before investing in an implementation.

For example, a reader might ask why 3003 appears eight times when only four points are visible. A helpful report would say that **Fold pairs** is enabled, name one reflected pair and suggest explaining what a single point represents.

## Find the relevant file

| Area | Start here |
| --- | --- |
| Navigation, labels and shared styles | [index.html](docs/index.html), [interface.js](docs/interface.js), [interface.css](docs/interface.css) |
| Subject graph, distances and proof dependencies | [relations.js](docs/relations.js), [methods](METHODS.md) |
| Map, counting example and repeated-entry search | [voyage.js](docs/voyage.js), [voyage.css](docs/voyage.css) |
| Coin tosses, paths and probabilities | [paths.js](docs/paths.js) |
| 3D models, audio and flight | [atlas.js](docs/atlas.js), [atlas.css](docs/atlas.css) |

## Work locally

Fork the repository, clone your fork and create a branch from the latest main. Follow the [local server instructions](README.md#run-locally). Edit the source in `docs/`. Keep asset paths relative so the site works under the GitHub Pages project path.

Run the following checks from the repository root with Node.js 24. They use built-in Node modules and the bundled Three.js library.

```sh
node tests/check.mjs
node tests/journey.cjs
node tests/voyage.cjs
node tests/relations.cjs
node tools/build.mjs
```

The first check covers assets, cube geometry and Fourier coefficients. The journey test uses a simulated browser environment. The other tests compare the counting and routing algorithms against independent calculations. The build replaces the local `dist/` directory with a copy of `docs/`. Keep work out of `dist/`.

For interface changes, try the relevant direct link on narrow and wide screens. Check keyboard navigation, visible focus, touch targets and reduced motion. Verify that a visitor can identify the subject, take the next step and return.

The optional browser test uses Python, Playwright and WebGL. With the local server running, use a separate terminal in a Python virtual environment.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/navigation.py
```

Set `CHROMIUM` to an existing Chromium executable or `MATHONAUT_URL` to another test server if needed. The test runs at 390 × 844 and 1024 × 720. Check audio and free flight manually on a device with WebGL.

## Submit a change

Open a pull request against main. Describe one user-visible outcome, explain any mathematical assumptions and list the checks you ran. Include a small regression case for a corrected calculation. Documentation-only changes can be checked by reading the rendered page and following its links.

Keep data attribution and third-party notices intact. Submit only material you have permission to share. Original code contributions use the [MIT license](LICENSE). For data, artwork or media, describe the source and proposed terms before adding files.

Follow the [community guidelines](CODE_OF_CONDUCT.md). Keep reports about people or private security details out of public issues.
