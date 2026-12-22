# Mathonaut

**[Open Mathonaut on GitHub Pages ↗](https://fraware.github.io/mathonaut/)** · [Universe](https://fraware.github.io/mathonaut/#universe) · [Proof](https://fraware.github.io/mathonaut/#proof) · [Research frontier](https://fraware.github.io/mathonaut/#frontier)

**A mathematical universe you can fly through.**

Explore fifteen mathematical worlds in WebGL. The ten starting worlds include a vibrating string, a torus link, a projected hypercube and a graph. Experiments open five more destinations.

## Navigate the geometry

- [Fly from category theory to probability](https://fraware.github.io/mathonaut/#connections). Choose **Map tools → References** to inspect the directed MSC entries behind each leg. **Plot route** compares weighted paths with routes using the fewest crossings. **Hop layers** centers the selected subject and makes each spherical radius proportional to the minimum number of links.
- In **Free flight**, open **Connections** to follow a luminous arc through a model. Each of the 21 connections explains a mathematical relationship between two of the 15 worlds. These are curated teaching choices.
- [Take apart two proofs of Pascal’s identity](https://fraware.github.io/mathonaut/#dependencies). Remove a step and follow the loss of downstream arguments. Both branches share a starting definition. The experiment tracks available derivations in this diagram only. It is not a formal proof checker.

The map aggregates 2,628 directed cross-subject MSC references into 567 undirected pairs. A pair with m references costs 1/√(1 + log₂ m). This heuristic favors frequently linked fields and can favor large subjects. The world graph instead assigns unit cost to every link. A deterministic 3D stress layout fits shortest-path lengths in each graph. Screen distances are approximate. Subtopics blend a spacing pattern with the directions of outgoing references. In the proof diagram, depth follows the longest chain of prerequisites.

## GitHub Pages

The publishing source is `main` → `/docs` under **Settings → Pages → Deploy from a branch**. Edit the site in `docs/` and keep asset URLs relative to the project path. The empty `.nojekyll` file keeps the static files unchanged.

## Run locally

Serve the `docs` directory with Python 3 and visit http://localhost:8000.

```sh
python3 -m http.server 8000 --directory docs
```

With Node.js 20 or later, run the checks and generate a clean static release.

```sh
node tests/check.mjs
node tests/journey.cjs
node tests/voyage.cjs
node tests/relations.cjs
node tools/build.mjs
```

The optional build copies `docs/` into `dist/` for local verification. GitHub Pages serves `docs/` directly. No package install, API keys or database are needed. Three.js r160 is vendored with its MIT notice. The original sky texture is archived and no longer loaded. The optional generator in tools emits raw 4096 by 2048 RGB pixels on stdout.

## First flight

Choose **Explore → Free flight**. Drag the sky to turn, use WASD to move, Q/E to descend or rise and Z/X to roll. Space brakes. Select a world for an assisted approach and steer to interrupt it. Drag a nearby form or use the slider. Use **Explore → Flight atlas** to recover your bearings. The flight atlas remembers visits, discoveries, the current word and the coin bias in browser-local storage. If storage is blocked, progress lasts for the session.

| Experiment | Passage |
|---|---|
| Pluck the String at 50% | Overtones, a family of normalized 1 to 3 Lissajous curves |
| Set the Bloom to 120° | The Trinity, a one-object category with three rotations |
| Rotate the Fold by 90° | The Lantern, distance layers in the four-dimensional cube graph |
| Build a four-bit word with two ones in Path lab | Pascal, a triangle of path counts |
| Predict the number of five-bit words with two ones | The Rain, a binomial distribution |

## Follow one word

Choose **Explore → Path lab**. Flip bits to follow a path on Pascal’s triangle. Every 1 increases the distance from the zero vertex by one edge. The highlighted endpoint counts **all** words with that weight. Adjust the probability of heads to see the bars change while the counts stay fixed. For independent tosses with the same head probability, each word of weight k has probability pᵏ(1−p)ⁿ⁻ᵏ. Bars represent exact binomial probabilities up to floating-point rounding. Falling lights are illustrative.

The 2D experiment also works when WebGL is unavailable. The 3D journey requires WebGL. The flight atlas shows which discoveries lead to other worlds.

The passage settings are designed discovery prompts. The scenery and travel distances are illustrative. The string uses 12 modes and slow visual motion. The Horizon integrates a sample orbit without gravitational lensing. The fallback video is an accelerated, scored demonstration.

## Development

The independent counting model and interactive diagram live in docs/paths.js. Edit docs/atlas.js for world geometry, sound and navigation. The interface uses docs/index.html, docs/interface.js and docs/interface.css alongside the model and map styles. The automated checks cover static assets, binary words, binomial normalization, discovery and storage behavior, graph degrees, rotation norms and Fourier coefficients against quadrature. Test camera controls, audio and discovery paths manually in a WebGL-enabled browser before release.

For the optional browser checks, install Python Playwright and its Chromium browser, start the local server on port 8000, then run `python3 tests/navigation.py`. The checks require WebGL and test two viewport sizes.

Use `#paths` to open the lab directly or `#path=1100&heads=50` to load a specific experiment. The link encodes only bits and the heads percentage. It does not grant site access.

## From the universe to a proof

Choose **Start on the map** or open `#universe`. Drag to orbit, scroll or use the arrow keys to move between stages. The index searches the MSC2020 hierarchy and lets you follow classification references. These references indicate subject relationships. They do not encode proof dependencies. Each field has a single marker sized by its entry count.

The first complete route connects 05A10 and 11B65. Choose an interior cell in rows 2 through 8, split words by any position, and select one word to see how deleting its distinguished bit gives a reversible map. **Proof tools → Full proof** gives the argument for arbitrary rows. Open `#proof` directly to reuse the current path lab count where possible.

In **Open question**, inspect all appearances of an integer from 2 through 999999. Open `#frontier` for 3003. The search uses BigInt comparison, monotonicity in each column, and reflection, counting central entries once. This solves each finite query. Singmaster's conjecture concerns a bound independent of the query. The [interior theorem](https://arxiv.org/abs/2106.03335) and [representation-theory preprint](https://arxiv.org/abs/2610.00572) address different aspects of the problem.

Run `node tests/voyage.cjs` to validate references, every displayed split and an independent Pascal-recurrence check of all target values through 3003. The scale explorer uses Canvas 2D with perspective projection. The original 15-world free-flight engine uses WebGL.

### Classification data

[MSC2020](https://msc2020.org/) © 2020 Mathematical Reviews and zbMATH, CC BY-NC-SA. The separate docs/msc.json dataset retains those terms. It contains simplified titles, editorial short field names and extracted references from MSC_2020.tex. The original file SHA-256 is recorded in the dataset. These terms apply to the classification data. No endorsement is implied.
