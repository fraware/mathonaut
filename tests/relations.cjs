const assert = require("node:assert/strict");
const R = require("../docs/relations.js");
const { entries } = require("../docs/msc.json");
const g = R.subjects(entries);
assert.equal(g.ids.length, 63);
assert.equal(g.edges.length, 567);
const raw = Object.entries(entries).flatMap(([a, [, refs]]) =>
  refs.filter((b) => a.slice(0, 2) !== b.slice(0, 2)).map((b) => a + ">" + b),
);
assert.equal(raw.length, 2628);
assert.deepEqual(
  g.edges.flatMap((e) => e.refs.map(([a, b]) => a + ">" + b)).sort(),
  raw.sort(),
);
assert.deepEqual(g.weighted.route("18-XX", "60-XX"), [
  "18-XX",
  "68-XX",
  "60-XX",
]);
function near(x, y) {
  assert.ok(Math.abs(x - y) < 1e-8);
}
// Independent Floyd–Warshall oracle checks the length of every returned itinerary.
for (const mode of ["weighted", "hops"]) {
  const cost = (a, b) => {
    const edge = g.links.get(R.key(a, b));
    return !edge
      ? Infinity
      : mode === "hops"
        ? 1
        : 1 / Math.sqrt(1 + Math.log2(edge.refs.length));
  };
  const ids = g.ids,
    D = ids.map((a) => ids.map((b) => (a === b ? 0 : cost(a, b))));
  for (let k = 0; k < ids.length; k++)
    for (let i = 0; i < ids.length; i++)
      for (let j = 0; j < ids.length; j++)
        D[i][j] = Math.min(D[i][j], D[i][k] + D[k][j]);
  ids.forEach((a, i) =>
    ids.forEach((b, j) => {
      const path = g[mode].route(a, b);
      assert.equal(path[0], a);
      assert.equal(path.at(-1), b);
      near(
        path.slice(1).reduce((s, x, k) => s + cost(path[k], x), 0),
        D[i][j],
      );
      near(g[mode].distances.get(a).get(b), D[i][j]);
    }),
  );
}
const p = R.layout(g);
assert.deepEqual(p, R.layout(g));
for (const a of g.ids) {
  const d = g.hops.distances.get(a),
    max = Math.max(...d.values());
  R.shells(g, p, a).forEach((v, j) =>
    near(Math.hypot(...v), d.get(g.ids[j]) / max),
  );
}
const worlds = R.worldLayout();
assert.equal(R.bridges.length, 21);
assert.equal(worlds.length, 15);
for (const [i, v] of worlds.entries())
  for (const w of worlds.slice(0, i))
    assert.ok(Math.hypot(...v.map((x, k) => x - w[k])) >= 10 - 1e-8);
const ids = R.proof.map((row) => row[0]);
for (let i = 0; i < 256; i++) {
  const off = new Set(ids.filter((_, k) => i & (1 << k)));
  const routes = [
    ["sets", "bit", "delete", "sum", "pascal"],
    ["sets", "order", "factorial", "reduce", "pascal"],
  ];
  assert.equal(
    R.evaluate(off).get("pascal").ways,
    routes.filter((path) => path.every((x) => !off.has(x))).length,
  );
}
console.log(
  "Verified 7,938 itineraries, 63 hop layouts, world spacing and 256 proof states.",
);
