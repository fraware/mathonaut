const assert = require("node:assert/strict");
const { occurrences, partition } = require("../public/voyage.js");
const { choose } = require("../public/paths.js");
const { entries, labels } = require("../public/msc.json");
assert.equal(Object.keys(entries).length, 6603);
assert.equal(Object.keys(labels).length, 63);
let references = 0;
for (const [id, [title, links]] of Object.entries(entries)) {
  assert.ok(labels[id.slice(0, 2)] && title);
  for (const link of links) {
    assert.ok(entries[link]);
    references++;
  }
  if (!id.endsWith("-XX") && !id.endsWith("xx") && id[2] !== "-")
    assert.ok(entries[id.slice(0, 3) + "xx"]);
}
assert.equal(references, 3114);
assert.ok(entries["05A10"][1].includes("11B65"));
let cases = 0;
for (let n = 2; n <= 8; n++)
  for (let k = 1; k < n; k++)
    for (let j = 0; j < n; j++) {
      const groups = partition(n, k, j);
      assert.equal(new Set(groups.flat()).size, choose(n, k));
      for (let b = 0; b <= 1; b++) {
        assert.equal(groups[b].length, choose(n - 1, k - b));
        for (const w of groups[b]) {
          const shorter = w.slice(0, j) + w.slice(j + 1);
          assert.equal(shorter.replaceAll("0", "").length, k - b);
          assert.equal(shorter.slice(0, j) + b + shorter.slice(j), w);
        }
      }
      cases++;
    }
// Independent Pascal recurrence with values capped beyond the target range.
const limit = 3003,
  expected = Array.from({ length: limit + 1 }, () => []);
let previous = [1];
for (let r = 1; r <= limit; r++) {
  let row = [1];
  for (let k = 1; k < r; k++) {
    let t = Math.min(limit + 1, previous[k - 1] + previous[k]);
    row.push(t);
    if (t <= limit) expected[t].push([r, k]);
  }
  row.push(1);
  previous = row;
}
for (let t = 2; t <= limit; t++) assert.deepEqual(occurrences(t), expected[t]);
assert.equal(occurrences(3003).length, 8);
assert.throws(() => occurrences(1));
assert.throws(() => occurrences(1e6));
for (const [n, k] of occurrences(999999)) assert.equal(choose(n, k), 999999);
console.log(
  "Verified " +
    references +
    " links, " +
    cases +
    " reversible splits and every multiplicity from 2 through 3003.",
);
