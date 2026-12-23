import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { Script, runInNewContext } from "node:vm";
const code = readFileSync("docs/atlas.js", "utf8");
new Script(code);
const startup = readFileSync("docs/interface.js", "utf8");
new Script(startup);
for (const [, file] of startup.matchAll(/import\("\.\/([^"]+)"\)/g))
  assert.ok(existsSync("docs/" + file), file);
const page = readFileSync("docs/index.html", "utf8");
for (const [, file] of page.matchAll(/(?:src|href)="\.\/([^"]+)"/g))
  assert.ok(existsSync("docs/" + file), file);
const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
assert.equal(ids.length, new Set(ids).size);
assert.ok(existsSync("docs/sky.jpg"));
// Exercise the pure production routines without a browser or graphics driver.
function block(start, end) {
  const a = code.indexOf(start),
    b = code.indexOf(end, a);
  assert.ok(a >= 0 && b > a);
  return code.slice(a, b);
}
const math = runInNewContext(
  block("const corner =", "function projected(") +
    block("const modes =", "let pluckAt =") +
    ";({corner,neighbor,rotate4,coeff,triangle})",
  { s: Math.sin, c: Math.cos, pi: Math.PI },
);
let edges = 0;
for (let i = 0; i < 16; i++) {
  assert.equal(math.corner.filter((_, j) => math.neighbor(i, j)).length, 4);
  for (let j = 0; j < i; j++) if (math.neighbor(i, j)) edges++;
  for (let a = 0; a <= 180; a++) {
    const v = math.rotate4(math.corner[i], (a * Math.PI) / 180);
    assert.ok(Math.abs(Math.hypot(...v) - 2) < 1e-12);
  }
}
assert.equal(edges, 32);
for (let p = 5; p <= 95; p++)
  for (let n = 1; n <= 12; n++) {
    let sum = 0;
    for (let j = 1; j < 2000; j++) {
      const x = j / 2000;
      sum += (math.triangle(x, p) * Math.sin(n * Math.PI * x)) / 1000;
    }
    assert.ok(Math.abs(sum - math.coeff(n, p)) < 1e-6);
    if (p === 50 && n % 2 === 0) assert.equal(math.coeff(n, p), 0);
  }
console.log(
  "Passed asset, syntax, cube graph, rotation and 1,092 Fourier checks.",
);
