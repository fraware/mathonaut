// Geometry is a projection. Use the graph, never a screen distance, for a route.
const Relations = (() => {
  const key = (a, b) => (a < b ? a + "|" + b : b + "|" + a);
  const field = (x) => x.slice(0, 2) + "-XX";
  const parent = (x) =>
    x.endsWith("-XX")
      ? null
      : x.endsWith("xx") || x[2] === "-"
        ? field(x)
        : x.slice(0, 3) + "xx";
  function subjects(entries) {
    const ids = Object.keys(entries)
      .filter((x) => !parent(x))
      .sort();
    const pairs = new Map(),
      counts = new Map(ids.map((i) => [i, 0]));
    for (const [id, [, refs]] of Object.entries(entries)) {
      const a = field(id);
      counts.set(a, counts.get(a) + 1);
      for (const to of refs) {
        const b = field(to);
        if (a === b) continue;
        const tag = key(a, b);
        if (!pairs.has(tag))
          pairs.set(tag, { a: a < b ? a : b, b: a < b ? b : a, refs: [] });
        pairs.get(tag).refs.push([id, to]);
      }
    }
    const edges = [...pairs.values()].sort((a, b) =>
      key(a.a, a.b).localeCompare(key(b.a, b.b)),
    );
    for (const e of edges) e.cost = 1 / Math.sqrt(1 + Math.log2(e.refs.length));
    return { ...network(ids, edges), counts };
  }
  function network(ids, edges) {
    const adj = new Map(ids.map((i) => [i, []])),
      links = new Map();
    for (const e of edges) {
      if (
        !(e.cost > 0) ||
        !Number.isFinite(e.cost) ||
        e.a === e.b ||
        links.has(key(e.a, e.b))
      )
        throw Error("Invalid relation");
      links.set(key(e.a, e.b), e);
      adj.get(e.a).push([e.b, e.cost]);
      adj.get(e.b).push([e.a, e.cost]);
    }
    // All pairs on the small quotient graph. A hop lens prices every reference equally.
    function shortest(hops = false) {
      const distances = new Map(),
        parents = new Map();
      for (const source of ids) {
        const d = new Map(ids.map((i) => [i, Infinity])),
          via = new Map(),
          todo = new Set(ids);
        d.set(source, 0);
        while (todo.size) {
          let u = null;
          for (const v of todo) if (u === null || d.get(v) < d.get(u)) u = v;
          todo.delete(u);
          if (!Number.isFinite(d.get(u))) break;
          for (const [v, cost] of adj.get(u)) {
            let t = d.get(u) + (hops ? 1 : cost);
            if (t < d.get(v) - 1e-12) {
              d.set(v, t);
              via.set(v, u);
            }
          }
        }
        distances.set(source, d);
        parents.set(source, via);
      }
      return {
        distances,
        route(a, b) {
          if (!Number.isFinite(distances.get(a)?.get(b))) return [];
          let path = [b];
          while (path[0] !== a) path.unshift(parents.get(a).get(path[0]));
          return path;
        },
      };
    }
    return {
      ids,
      edges,
      adj,
      links,
      weighted: shortest(),
      hops: shortest(true),
    };
  }
  // Stress majorization with inverse-square weights and damped simultaneous updates.
  // Initial orientation is deterministic. Separation targets come from shortest paths.
  function layout(graph) {
    const { ids, weighted } = graph,
      N = ids.length;
    let pos = ids.map((_, j) => {
      let y = 1 - (2 * (j + 0.5)) / N,
        r = Math.sqrt(1 - y * y);
      return [r * Math.cos(j * 2.4), y, r * Math.sin(j * 2.4)];
    });
    const d = ids.map((a) => ids.map((b) => weighted.distances.get(a).get(b)));
    for (let count = 0; count < 170; count++) {
      pos = pos.map(([x, y, z], i) => {
        let sx = 0,
          sy = 0,
          sz = 0,
          w = 0;
        for (let j = 0; j < N; j++) {
          if (j === i) continue;
          let [u, v, t] = pos[j],
            target = d[i][j],
            weight = 1 / (target * target);
          let ratio =
            target /
            Math.max(
              0.00001,
              Math.sqrt((x - u) ** 2 + (y - v) ** 2 + (z - t) ** 2),
            );
          sx += weight * (u + (x - u) * ratio);
          sy += weight * (v + (y - v) * ratio);
          sz += weight * (t + (z - t) * ratio);
          w += weight;
        }
        return [
          0.32 * x + (0.68 * sx) / w,
          0.32 * y + (0.68 * sy) / w,
          0.32 * z + (0.68 * sz) / w,
        ];
      });
    }
    const center = [0, 1, 2].map((j) => pos.reduce((a, p) => a + p[j], 0) / N);
    return pos.map((p) => p.map((x, j) => x - center[j]));
  }
  // First shell = one crossing. Preserve direction from the global embedding.
  function shells(graph, points, origin) {
    const center = points[graph.ids.indexOf(origin)],
      d = graph.hops.distances.get(origin),
      max = Math.max(...d.values());
    return points.map((p, j) => {
      const r = d.get(graph.ids[j]),
        a = p.map((v, k) => v - center[k]);
      const len = Math.max(0.00001, Math.hypot(...a));
      return a.map((x) => ((x / len) * r) / max);
    });
  }
  // Curated connections between the actual models, distinct from MSC references.
  const bridges = [
    [7, 8, "Resolve one pluck into sine modes."],
    [8, 9, "Project a rotating radius to make one harmonic."],
    [7, 10, "Pair the first and third modes of the centered pluck."],
    [9, 10, "Use two circular projections to trace a Lissajous curve."],
    [1, 9, "Phase is an angle. A half-turn reverses a wave."],
    [1, 7, "Superposition adds wave displacements point by point."],
    [3, 9, "Successive seed directions are rotations of the circle."],
    [3, 11, "A third of a turn generates three rotations."],
    [9, 11, "Three equally spaced phases form a cyclic group."],
    [0, 9, "Two angular frequencies wind a curve on a torus."],
    [0, 3, "Periodic angular steps close after whole revolutions."],
    [5, 9, "Polar angle parametrizes the ray in its orbital plane."],
    [4, 2, "A branching tree is a graph without cycles."],
    [6, 2, "Keep the vertices and edges of the projected hypercube."],
    [6, 12, "Count the bit flips between cube vertices."],
    [2, 12, "Graph distance counts edges in a shortest path."],
    [12, 13, "Group binary words by their distance from zero."],
    [13, 14, "Weight each family of paths by its coin probability."],
    [
      4,
      13,
      "Repeated branching generates paths that can be grouped by endpoint.",
    ],
    [2, 0, "A polygonal knot is a cycle embedded in three dimensions."],
    [4, 3, "Branch directions and seed positions both use repeated rotations."],
  ];
  function worldLayout() {
    const g = network(
      Array.from({ length: 15 }, (_, i) => i),
      bridges.map(([a, b, note]) => ({ a, b, note, cost: 1 })),
    );
    const xyz = layout(g),
      center = xyz[7];
    let min = Infinity;
    for (let i = 0; i < 15; i++)
      for (let j = 0; j < i; j++)
        min = Math.min(min, Math.hypot(...xyz[i].map((v, k) => v - xyz[j][k])));
    return xyz.map((p) => p.map((x, k) => ((x - center[k]) * 10) / min));
  }
  // A node needs all inputs in at least one group. Sources have one empty group.
  const proof = [
    [
      "sets",
      "Choose k of n",
      [[]],
      "C(n,k) counts subsets of k positions among n. Assume n ≥ 2 and 1 ≤ k < n.",
    ],
    [
      "bit",
      "Split by a bit",
      [["sets"]],
      "Fix one position. Membership and nonmembership are mutually exclusive and cover all subsets.",
    ],
    [
      "order",
      "Order the choices",
      [["sets"]],
      "Count ordered selections by multiplying k factors from n down to n−k+1. Each subset has k! orderings.",
    ],
    [
      "delete",
      "Delete and restore",
      [["bit"]],
      "Deleting the chosen position is reversible within each class. The two counts are C(n−1,k−1) and C(n−1,k).",
    ],
    [
      "factorial",
      "Factorial formula",
      [["order"]],
      "Dividing the ordered count by k! gives C(n,k) = n! / (k! (n−k)!). Use 0! = 1.",
    ],
    [
      "sum",
      "Add the classes",
      [["delete"]],
      "The two classes are disjoint, so the sum of their sizes equals the size of the original set.",
    ],
    [
      "reduce",
      "Common denominator",
      [["factorial"]],
      "Write both parent counts over k!(n−k)!. Their numerators sum to [k + (n−k)](n−1)! = n!.",
    ],
    [
      "pascal",
      "Pascal’s identity",
      [["sum"], ["reduce"]],
      "C(n,k) = C(n−1,k−1) + C(n−1,k). Either argument suffices. Removing an ingredient only disables modeled derivations.",
    ],
  ];
  function evaluate(blocked = new Set()) {
    const state = new Map();
    for (const [id, , alts] of proof) {
      const inputs = alts.flat(),
        depth = inputs.length
          ? 1 + Math.max(...inputs.map((x) => state.get(x).depth))
          : 0;
      const ways = blocked.has(id)
        ? 0
        : alts.reduce(
            (s, group) => s + group.reduce((p, x) => p * state.get(x).ways, 1),
            0,
          );
      state.set(id, { ways, depth });
    }
    return state;
  }
  return {
    subjects,
    network,
    layout,
    shells,
    key,
    field,
    parent,
    bridges,
    worldLayout,
    proof,
    evaluate,
  };
})();
if (typeof module !== "undefined") module.exports = Relations;
