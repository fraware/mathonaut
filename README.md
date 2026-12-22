# Mathonaut

**A mathematical universe you can fly through.**

Explore thirteen mathematical worlds in WebGL. The ten starting worlds include a vibrating string, a torus link, a projected hypercube and a graph. Experiments open three more destinations.

## Run locally

Serve the public directory with Python 3 and visit http://localhost:8000.

```sh
python3 -m http.server 8000 --directory public
```

With Node.js 20 or later, run the checks and generate a clean static release.

```sh
node tests/check.mjs
node tools/build.mjs
```

The build copies public into dist. Deploy only the contents of dist. No package install, API keys or database are needed. Three.js r160 is vendored with its MIT notice. The sky texture is included. The optional generator in tools emits raw 4096 by 2048 RGB pixels on stdout.

## First flight

Choose Free flight. Drag the sky to turn, use WASD to move, Q/E to descend or rise and Z/X to roll. Space brakes. Select a world for an assisted approach and steer to interrupt it. Drag a nearby form or use the slider. Use the Atlas button to recover your bearings. Progress resets on reload.

| Experiment | Passage |
|---|---|
| Pluck the String at 50% | Overtones, a family of normalized 1 to 3 Lissajous curves |
| Set the Bloom to 120° | The Trinity, a one-object category with three rotations |
| Rotate the Fold by 90° | The Lantern, distance layers in the four-dimensional cube graph |

The passage settings are designed discovery prompts. The scenery and travel distances are illustrative. The string uses 12 modes and slow visual motion. The Horizon integrates a sample orbit without gravitational lensing. The fallback video is an accelerated, scored demonstration.

## Development

Edit public/atlas.js for world geometry, sound and navigation. The interface lives in public/index.html and public/atlas.css. The automated checks cover static assets, graph degrees, rotation norms and Fourier coefficients against quadrature. Test camera controls, audio and discovery paths manually in a WebGL-enabled browser before release.
