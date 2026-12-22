# Mathonaut

**A mathematical universe you can fly through.**

Explore fifteen mathematical worlds in WebGL. The ten starting worlds include a vibrating string, a torus link, a projected hypercube and a graph. Experiments open five more destinations.

## Run locally

Serve the public directory with Python 3 and visit http://localhost:8000.

```sh
python3 -m http.server 8000 --directory public
```

With Node.js 20 or later, run the checks and generate a clean static release.

```sh
node tests/check.mjs
node tests/journey.cjs
node tools/build.mjs
```

The build copies public into dist. Deploy only the contents of dist. No package install, API keys or database are needed. Three.js r160 is vendored with its MIT notice. The sky texture is included. The optional generator in tools emits raw 4096 by 2048 RGB pixels on stdout.

## First flight

Choose Free flight. Drag the sky to turn, use WASD to move, Q/E to descend or rise and Z/X to roll. Space brakes. Select a world for an assisted approach and steer to interrupt it. Drag a nearby form or use the slider. Use the Atlas button to recover your bearings. The flight atlas remembers visits, discoveries, the current word and the coin bias in browser-local storage. If storage is blocked, progress lasts for the session.

| Experiment | Passage |
|---|---|
| Pluck the String at 50% | Overtones, a family of normalized 1 to 3 Lissajous curves |
| Set the Bloom to 120° | The Trinity, a one-object category with three rotations |
| Rotate the Fold by 90° | The Lantern, distance layers in the four-dimensional cube graph |
| Build a four-bit word with two ones in Path lab | Pascal, a triangle of path counts |
| Predict the number of five-bit words with two ones | The Rain, a binomial distribution |

## Follow one word

Open **Path lab** on the start screen. Flip bits to follow a path on Pascal’s triangle. Every 1 increases the distance from the zero vertex by one edge. The gold endpoint counts **all** words with that weight. Adjust the probability of heads to see the bars change while the counts stay fixed. For independent tosses with the same head probability, each word of weight k has probability pᵏ(1−p)ⁿ⁻ᵏ. Bars represent exact binomial probabilities up to floating-point rounding. Falling lights are illustrative.

The 2D experiment also works when WebGL is unavailable. The 3D journey requires WebGL. The flight atlas shows which discoveries lead to other worlds.

The passage settings are designed discovery prompts. The scenery and travel distances are illustrative. The string uses 12 modes and slow visual motion. The Horizon integrates a sample orbit without gravitational lensing. The fallback video is an accelerated, scored demonstration.

## Development

The independent counting model and interactive diagram live in public/paths.js. Edit public/atlas.js for world geometry, sound and navigation. The interface lives in public/index.html and public/atlas.css. The automated checks cover static assets, binary words, binomial normalization, discovery and storage behavior, graph degrees, rotation norms and Fourier coefficients against quadrature. Test camera controls, audio and discovery paths manually in a WebGL-enabled browser before release.

Use `#paths` to open the lab directly or `#path=1100&heads=50` to load a specific experiment. The link encodes only bits and the heads percentage. It does not grant site access.
