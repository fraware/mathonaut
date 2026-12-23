// Enumerate the left half, then reflect. For fixed k the column strictly increases.
// No row beyond t can contribute because every interior entry in row n is at least n.
function occurrences(t) {
  if (!Number.isSafeInteger(t) || t < 2 || t > 999999)
    throw RangeError("Choose an integer from 2 to 999999");
  function compare(n, k) {
    let v = 1n;
    for (let j = 1; j <= k; j++) {
      v = (v * BigInt(n - j + 1)) / BigInt(j);
      if (v > BigInt(t)) return 1;
    }
    return v === BigInt(t) ? 0 : -1;
  }
  const hits = [];
  for (let k = 1; compare(2 * k, k) <= 0; k++) {
    let lo = 2 * k,
      hi = t;
    while (lo < hi) {
      let mid = Math.floor((lo + hi) / 2);
      if (compare(mid, k) < 0) lo = mid + 1;
      else hi = mid;
    }
    if (compare(lo, k) === 0) {
      hits.push([lo, k]);
      if (2 * k !== lo) hits.push([lo, lo - k]);
    }
  }
  return hits.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
function partition(n, k, bit) {
  const groups = [[], []];
  for (let i = 0; i < 2 ** n; i++) {
    const w = i.toString(2).padStart(n, "0");
    if (w.split("1").length === k + 1) groups[Number(w[bit])].push(w);
  }
  return groups;
}
if (typeof module !== "undefined") module.exports = { occurrences, partition };
if (typeof document !== "undefined")
  (() => {
    const el = (id) => document.getElementById(id),
      box = el("voyage"),
      cv = el("cosmos"),
      ctx = cv.getContext("2d");
    const stages = [
        "Subject map",
        "Field",
        "Triangle",
        "Proof",
        "Open question",
      ],
      gold = "#ecd7ad",
      ice = "#91b6d6",
      lilac = "#c2a0ff";
    let index,
      records,
      fields = [],
      selected = "05-XX",
      busy,
      launchId = 0,
      stage = 0,
      z = 0,
      turn = 0,
      tilt = 0.22,
      clock = 0,
      prev = 0;
    let width,
      height,
      cx,
      cy,
      radius,
      hits = [],
      drag,
      raf,
      auto = false,
      deadline = 0,
      slow = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let n = 5,
      k = 2,
      bit = 4,
      groups = partition(n, k, bit),
      target = 10,
      solutions = occurrences(target),
      mirror = false,
      spin = true;
    let focusWord = "",
      chosenPair = 0,
      scenePoints = [],
      moving = false,
      markTime = 0;
    const clamp = (a, l, h) => Math.max(l, Math.min(a, h)),
      C = PathLab.choose,
      tau = 2 * Math.PI;
    const field = (id) => id.slice(0, 2) + "-XX",
      major = (id) => id.endsWith("-XX"),
      sub = (id) => id.endsWith("xx");
    const parent = (id) =>
      major(id)
        ? null
        : sub(id) || id[2] === "-"
          ? field(id)
          : id.slice(0, 3) + "xx";
    const label = (id) =>
      major(id) ? index.labels[id.slice(0, 2)] : records[id][0];
    const short = (s, m = 23) => (s.length > m ? s.slice(0, m - 1) + "…" : s);
    const tint = [
      "#9ab7d0",
      "#adc4dd",
      "#8aa9c6",
      "#bed1df",
      "#94b4cc",
      "#9ebcd6",
    ];
    let seed = 197;
    const rnd = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const dust = Array.from({ length: 135 }, () => [
      rnd() * tau,
      0.05 + rnd(),
      rnd(),
      rnd(),
    ]);
    const glows = new Map();
    function halo(x, y, r, col, a) {
      if (!glows.has(col)) {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 96;
        const g = canvas.getContext("2d"),
          v = g.createRadialGradient(48, 48, 0, 48, 48, 48);
        for (let [f, s] of [
          [0, "ff"],
          [0.09, "aa"],
          [0.3, "38"],
          [0.65, "10"],
          [1, "00"],
        ])
          v.addColorStop(f, col + s);
        g.fillStyle = v;
        g.fillRect(0, 0, 96, 96);
        glows.set(col, canvas);
      }
      ctx.globalAlpha = a;
      ctx.drawImage(glows.get(col), x - r, y - r, r * 2, r * 2);
    }
    function dot(x, y, r, col, a = 1) {
      ctx.globalAlpha = a;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      ctx.fill();
    }
    function line(x, y, X, Y, col, a, w = 1) {
      ctx.globalAlpha = a;
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(X, Y);
      ctx.stroke();
    }
    function text(x, y, t, col, size = 13, a = 1, font = "system-ui") {
      ctx.globalAlpha = a;
      ctx.font = "500 " + Math.min(size, 15) + "px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = col;
      ctx.shadowColor = "#000619";
      ctx.shadowBlur = 6;
      ctx.fillText(t, x, y);
      ctx.shadowBlur = 0;
    }
    function pick(x, y, r, action) {
      if (!moving) hits.push({ x, y, r, action });
    }
    function button(root, title, fn, sel = false) {
      const b = document.createElement("button");
      b.textContent = title;
      b.onclick = fn;
      if (sel) b.className = "selected";
      root.append(b);
      return b;
    }
    function resize() {
      width = box.clientWidth;
      height = box.clientHeight;
      let dpr = Math.min(devicePixelRatio, 1.8);
      if (
        cv.width !== Math.round(width * dpr) ||
        cv.height !== Math.round(height * dpr)
      ) {
        cv.width = Math.round(width * dpr);
        cv.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const top = height < 540 ? 52 : width <= 850 ? 110 : 104,
        bottom = el("deck").offsetTop - 8;
      cx = width / 2;
      cy = (top + bottom) / 2;
      radius = Math.max(50, Math.min(width * 0.435, (bottom - top) * 0.48));
    }
    function locate([x, y, d], zoom = 1) {
      const a = turn + 0.026 * clock,
        b = tilt;
      let u = x * Math.cos(a) - d * Math.sin(a),
        v = d * Math.cos(a) + x * Math.sin(a);
      let depth = 3.45 / (3.45 + v * Math.cos(b) + y * Math.sin(b));
      return [
        cx + radius * zoom * u * depth,
        cy + radius * zoom * (y * Math.cos(b) - v * Math.sin(b)) * depth,
        depth,
      ];
    }
    let graph,
      points,
      goal,
      shell = false,
      route = [],
      flight = null,
      depMode = false;
    const blocked = new Set();
    function buildMap() {
      graph = Relations.subjects(records);
      points = Relations.layout(graph).map((p) => p.map((x) => x * 0.87));
      goal = points;
      fields = graph.ids.map((id, j) => ({
        id,
        p: points[j].slice(),
        color: tint[j % 6],
        entries: graph.counts.get(id),
      }));
      updatePoints();
    }
    function updatePoints() {
      const kids = Object.keys(records).filter((id) => parent(id) === selected);
      const ids = kids.length ? kids : records[selected][1];
      // Project each branch toward the subjects referenced by its descendants.
      const center = points[graph.ids.indexOf(field(selected))];
      const vectors = new Map(ids.map((id) => [id, [0, 0, 0]]));
      for (const [code, [, refs]] of Object.entries(records)) {
        const v = vectors.get(code) || vectors.get(parent(code));
        if (!v) continue;
        for (const ref of refs) {
          const dest = points[graph.ids.indexOf(field(ref))];
          for (let k = 0; k < 3; k++) v[k] += dest[k] - center[k];
        }
      }
      scenePoints = ids.map((id, j) => {
        const angle = j * 2.39996,
          r = 0.37 + 0.63 * Math.sqrt((j + 0.2) / ids.length),
          v = vectors.get(id),
          d = Math.hypot(...v);
        const base = [
          Math.cos(angle) * r * 1.22,
          Math.sin(angle) * r,
          0.38 * Math.sin(2 * angle),
        ];
        return {
          id,
          p: d ? base.map((x, k) => 0.59 * x + (0.52 * v[k]) / d) : base,
        };
      });
    }
    function aim(id) {
      selected = id;
      updatePoints();
      goal = shell ? Relations.shells(graph, points, id) : points;
      panel();
    }
    function selectStar(id) {
      flight = null;
      auto = false;
      route = [];
      if (id === selected) chooseTopic(id);
      else aim(id);
    }
    function navigate(a, b, mode = "weighted") {
      route = graph[mode].route(a, b);
      if (!route.length) return;
      shell = mode === "hops";
      auto = false;
      el("vPane").hidden = true;
      flight = slow || a === b ? null : 0;
      aim(flight === null ? b : a);
    }
    function planner() {
      const root = pane(
        "Chart a flight",
        "<p>Follow MSC cross-references in either direction. Stronger links cost less in the weighted map. Choose hops to minimize the number of crossings.</p>",
      );
      const menus = ["From", "To"].map((name, i) => {
        const l = document.createElement("label"),
          s = document.createElement("select");
        l.textContent = name;
        for (const id of graph.ids)
          s.add(new Option(id.slice(0, 2) + "  " + label(id), id));
        s.value = i
          ? field(selected) === "60-XX"
            ? "18-XX"
            : "60-XX"
          : field(selected);
        l.append(s);
        root.append(l);
        return s;
      });
      for (const [name, mode] of [
        ["Weighted flight", "weighted"],
        ["Fewest hops", "hops"],
      ])
        button(root, name, () =>
          navigate(menus[0].value, menus[1].value, mode),
        );
    }
    function evidence() {
      const root = pane(
        "Where the links come from",
        "<p>Arrows follow the original references. A crossing can be flown either way. Pick an entry to explore it.</p>",
      );
      const start = field(selected);
      const pairs =
        route.length > 1
          ? route.slice(1).map((id, j) => [route[j], id])
          : graph.adj.get(start).map(([id]) => [start, id]);
      for (const [a, b] of pairs) {
        const e = graph.links.get(Relations.key(a, b)),
          details = document.createElement("details"),
          head = document.createElement("summary");
        head.textContent = label(a) + " ↔ " + label(b) + " · " + e.refs.length;
        details.append(head);
        root.append(details);
        if (route.length > 1) details.open = true;
        button(details, "Fly to " + label(b), () => navigate(a, b, "hops"));
        for (const [src, dst] of e.refs) {
          const p = document.createElement("p");
          details.append(p);
          button(p, src, () => chooseTopic(src));
          p.append(" → ");
          button(p, dst, () => chooseTopic(dst));
          p.append(
            document.createElement("br"),
            label(src) + " → " + label(dst),
          );
        }
      }
    }
    function drawMap(u) {
      const focusId = field(selected),
        via = new Set(
          route.slice(1).map((id, j) => Relations.key(route[j], id)),
        );
      const gal = fields
        .map((f) => ({ ...f, q: locate(f.p, width < 660 ? 0.86 : 1.1) }))
        .sort((a, b) => a.q[2] - b.q[2]);
      const lookup = new Map(gal.map((f) => [f.id, f]));
      if (flight !== null) {
        const j = Math.min(route.length - 2, Math.floor(flight)),
          t = flight - j,
          mix = t * t * (3 - 2 * t);
        const strength = Math.min(
          1,
          flight * 3,
          (route.length - 1 - flight) * 3,
        );
        const a = lookup.get(route[j]).q,
          b = lookup.get(route[j + 1]).q;
        const X = a[0] + (b[0] - a[0]) * mix,
          Y = a[1] + (b[1] - a[1]) * mix;
        for (const { q } of gal) {
          q[0] = cx + (q[0] - cx - (X - cx) * strength) * (1 + strength * 1.45);
          q[1] = cy + (q[1] - cy - (Y - cy) * strength) * (1 + strength * 1.45);
        }
      }
      const focus = lookup.get(focusId),
        used = [];
      for (const { a, b, refs } of graph.edges) {
        const lit = via.has(Relations.key(a, b)),
          near = !via.size && (a === focusId || b === focusId);
        if (!lit && !near && refs.length < 5) continue;
        const [x, y] = lookup.get(a).q,
          [X, Y] = lookup.get(b).q;
        const col = lit ? gold : ice;
        line(
          x,
          y,
          X,
          Y,
          col,
          u * (lit ? 0.91 : near ? 0.33 : 0.079),
          lit ? 2.3 : near ? 1.1 : 0.7,
        );
        if (lit || near) {
          let t = (clock * 0.23 + refs.length * 0.137) % 1;
          if (lit ? route.indexOf(b) < route.indexOf(a) : b === focusId)
            t = 1 - t;
          const px = x + (X - x) * t,
            py = y + (Y - y) * t;
          halo(px, py, lit ? 16 : 6, col, u * 0.75);
          dot(px, py, lit ? 2.8 : 1.25, col, u);
        }
      }
      for (const f of gal) {
        const [x, y, d] = f.q,
          hot = f === focus,
          col = hot || route.includes(f.id) ? gold : f.color;
        const r = (2 + Math.sqrt(f.entries) * 0.27) * d;
        const active = hot || route.includes(f.id);
        halo(x, y, r * (active ? 6 : 3), col, u * (active ? 0.52 : 0.29));
        dot(x, y, r, col, u * (active ? 1 : 0.73));
        if (active) {
          ctx.beginPath();
          ctx.arc(x, y, r + 4, 0, tau);
          ctx.strokeStyle = gold;
          ctx.lineWidth = 1;
          ctx.globalAlpha = u * 0.85;
          ctx.stroke();
        }
        pick(x, y, Math.max(11, 14 * d), () => selectStar(f.id));
      }
      for (const f of new Set([
        focus,
        ...route.map((id) => lookup.get(id)),
        ...gal.reverse(),
      ])) {
        const [x, y, d] = f.q,
          hot = f === focus;
        const t = label(f.id),
          w = t.length * 3.4 + 7;
        if (
          !hot &&
          (y > cy + radius * 0.92 ||
            y < cy - radius * 0.94 ||
            d < 0.93 ||
            x < w ||
            x > width - w ||
            used.some(
              ([a, b, c]) => Math.abs(a - x) < w + c && Math.abs(b - y) < 38,
            ))
        )
          continue;
        used.push([x, y, w]);
        text(
          x,
          y + 17,
          t,
          hot ? gold : "#e4eeff",
          hot ? 16 : 12,
          u,
          "system-ui",
        );
        pick(x, y + 17, 14, () => selectStar(f.id));
      }
    }
    function drawField(u) {
      let used = [[cx, cy]];
      halo(cx, cy, 134, gold, 0.34 * u);
      dot(cx, cy, 6, gold, u);
      const pts = scenePoints.map((f) => ({
        ...f,
        q: locate(f.p, width < 600 ? 0.92 : 1),
      }));
      for (let {
        id,
        q: [x, y, d],
      } of pts) {
        let col = id.startsWith("05A") ? gold : ice;
        line(cx, cy, x, y, col, 0.19 * u);
        halo(x, y, 22 * d, col, 0.8 * u);
        dot(x, y, 3.8 * d, "#e3faff", u);
        pick(x, y, 16, () => chooseTopic(id));
        if (
          x < 55 ||
          x > width - 55 ||
          used.some(
            ([a, b]) =>
              Math.abs(a - x) < (width < 630 ? 98 : 160) &&
              Math.abs(b - y) < 32,
          )
        )
          continue;
        used.push([x, y]);
        text(x, y + 15, short(label(id), width < 660 ? 15 : 24), col, 12, u);
      }
    }
    function node(d, j) {
      const unit = Math.min(radius * 0.245, width * 0.096);
      return [cx + (j - d / 2) * unit, cy + (d - 4) * unit * 0.89];
    }
    function drawTriangle(u) {
      for (let d = 0; d <= 8; d++)
        for (let j = 0; j <= d; j++) {
          let [x, y] = node(d, j);
          if (d < 8)
            for (let l = 0; l <= 1; l++) {
              let [X, Y] = node(d + 1, j + l),
                lit = d === n - 1 && j + l === k;
              line(
                x,
                y,
                X,
                Y,
                lit ? (l ? ice : gold) : "#95ceff",
                u * (lit ? 0.98 : 0.31),
                lit ? 2.8 : 0.8,
              );
            }
        }
      for (let d = 0; d <= 8; d++)
        for (let j = 0; j <= d; j++) {
          let [x, y] = node(d, j),
            on = d === n && j === k,
            par = d === n - 1 && (j === k || j === k - 1);
          let col = on ? gold : par ? (j === k ? gold : ice) : "#92bfff";
          let r = Math.min(18, radius * 0.082);
          halo(x, y, r * (on ? 4 : 2), col, u * (par || on ? 0.94 : 0.52));
          dot(x, y, r, on ? gold : par ? "#154052" : "#0a1c39", u);
          text(
            x,
            y,
            C(d, j),
            on ? "#0c182d" : par ? col : "#ebf4ff",
            clamp(r, 10, 15),
            u,
          );
          if (j > 0 && j < d)
            pick(x, y, r + 3, () => {
              if (n === d && k === j) go(3);
              else {
                n = d;
                k = j;
                bit = n - 1;
                resetProof();
                panel();
              }
            });
        }
    }
    const lastPositions = new Map();
    let origins = new Map(),
      detachedAt = 0;
    function resetProof() {
      origins = new Map(lastPositions);
      lastPositions.clear();
      groups = partition(n, k, bit);
      focusWord = "";
      markTime = clock;
    }
    function toggleStep(id) {
      if (id === "pascal") return;
      if (blocked.has(id)) blocked.delete(id);
      else blocked.add(id);
      auto = false;
      panel();
    }
    function drawDependencies(u) {
      const state = Relations.evaluate(blocked),
        pos = new Map(),
        layers = new Map();
      for (const [id, { depth }] of state) {
        if (!layers.has(depth)) layers.set(depth, []);
        layers.get(depth).push(id);
      }
      for (const [d, ids] of layers)
        ids.forEach((id, j) =>
          pos.set(id, [
            cx + (j - (ids.length - 1) / 2) * Math.min(width * 0.48, 360),
            cy + radius * 1.72 * (d / (layers.size - 1) - 0.5),
          ]),
        );
      for (const [id, , alts] of Relations.proof) {
        const [x, y] = pos.get(id);
        for (const src of alts.flat()) {
          const [X, Y] = pos.get(src),
            lit = state.get(src).ways && !blocked.has(id);
          line(X, Y, x, y, ice, u * (lit ? 0.6 : 0.15), 1.5);
          if (lit) {
            const t = clock % 1;
            dot(X + (x - X) * t, Y + (y - Y) * t, 2, gold, u);
          }
        }
      }
      for (const [id, name] of Relations.proof) {
        const [x, y] = pos.get(id),
          lit = state.get(id).ways,
          col = blocked.has(id)
            ? "#ff9988"
            : lit
              ? id === "pascal"
                ? gold
                : ice
              : "#798395";
        halo(x, y, lit ? 31 : 12, col, u * 0.7);
        dot(x, y, 5, col, u);
        text(
          x,
          y + 15,
          (blocked.has(id) ? "× " : "") + name,
          col,
          width < 650 ? 11 : 14,
          u,
        );
        if (id !== "pascal")
          pick(x, y + 6, Math.min(26, radius * 0.21), () => toggleStep(id));
      }
    }
    function drawProof(u) {
      if (depMode) return drawDependencies(u);
      const small = width < 640,
        spread = Math.min(width * 0.232, radius * 1.14);
      groups.forEach((g, b) => {
        const colour = b ? ice : gold,
          X = cx + (b ? 1 : -1) * spread;
        let cols = Math.max(1, Math.ceil(Math.sqrt(g.length * 0.63))),
          rows = Math.max(1, Math.ceil(g.length / cols));
        let dx = Math.min(115, (spread * 1.86) / cols),
          dy = Math.min(40, (radius * 1.41) / rows);
        const phase = slow ? 1 : clamp((clock - markTime) * 1.4, 0, 1);
        const settle = phase * phase * (3 - 2 * phase);
        const orbit = Math.min(spread * 0.96, radius * 0.79);
        for (let j = 0; j < 4; j++) {
          ctx.beginPath();
          ctx.ellipse(
            X,
            cy,
            orbit * (1 - 0.05 * j),
            orbit * (0.51 + 0.13 * j),
            clock * 0.09 * (b ? 1 : -1) + j * 0.34,
            0,
            tau,
          );
          ctx.strokeStyle = colour;
          ctx.globalAlpha = 0.16 * u;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        for (let j = 0; j < 24; j++) {
          const t = j * 2.39996 + clock * 0.12 * (b ? 1 : -1),
            r = orbit * (0.9 + 0.105 * Math.cos(j * 0.88 + clock * 0.49));
          dot(
            X + r * Math.cos(t),
            cy + r * Math.sin(t),
            1 + 0.45 * Math.sin(j),
            colour,
            0.47 * u,
          );
        }
        halo(X, cy, spread, colour, u * 0.26);
        text(
          X,
          cy - radius * 0.88,
          "Bit " + (bit + 1) + " = " + b,
          colour,
          small ? 13 : 16,
          u,
        );
        for (let i = 0; i < g.length; i++) {
          const w = g[i],
            x = X + ((i % cols) - (cols - 1) / 2) * dx,
            y = cy + (Math.floor(i / cols) - (rows - 1) / 2) * dy;
          const [ox, oy] = origins.get(w) || [cx, cy];
          const xx = x + (1 - settle) * (ox - x),
            yy =
              y +
              (1 - settle) * (oy - y) +
              Math.sin(phase * Math.PI) * Math.sign(ox - x) * radius * 0.26;
          lastPositions.set(w, [xx, yy]);
          if (phase < 1) line(ox, oy, xx, yy, colour, 0.38 * (1 - phase) * u);
          let active = w === focusWord;
          const size = Math.min(dx / (n * 0.71 + 1), dy * 0.57, 15);
          if (active) {
            halo(xx, yy, dx * 0.75, colour, u);
            const x0 = xx + (bit - (n - 1) / 2) * size * 0.66,
              fly = slow ? 1 : clamp((clock - detachedAt) * 2, 0, 1);
            const x1 = x0 + (X - x0) * fly,
              y1 = yy + (cy - radius * 0.67 - yy) * fly;
            line(x0, yy, x1, y1, colour, u * 0.6);
            halo(x1, y1, 24, colour, u);
            text(x1, y1, b, colour, 21, u);
          }
          if (size < 8) {
            for (let j = 0; j < n; j++)
              dot(
                xx + (j - (n - 1) / 2) * dx * 0.1,
                yy,
                dx * 0.037,
                j === bit ? colour : w[j] === "1" ? "#ffffff" : "#527495",
                u,
              );
          } else
            for (let j = 0; j < n; j++) {
              if (active && j === bit) continue;
              text(
                xx +
                  ((active && j > bit ? j - 1 : j) -
                    (n - (active ? 2 : 1)) / 2) *
                    size *
                    0.66,
                yy,
                w[j],
                j === bit ? colour : w[j] === "1" ? "#ffffff" : "#8299ba",
                size,
                u,
                "system-ui",
              );
            }
          pick(xx, yy, Math.min(dx, dy) * 0.51, () => {
            focusWord = focusWord === w ? "" : w;
            detachedAt = clock;
            panel();
          });
        }
        text(
          X,
          cy + radius * 0.9,
          g.length + (g.length === 1 ? " word" : " words"),
          colour,
          small ? 14 : 18,
          u,
          "system-ui",
        );
      });
    }
    function setTarget(v) {
      if (!Number.isInteger(v) || v < 2 || v > 999999) {
        el("skyNote").textContent = "Enter a whole number from 2 to 999999.";
        return;
      }
      target = v;
      solutions = occurrences(target);
      chosenPair = 0;
      panel();
    }
    function drawFront(u) {
      const shown = solutions.filter(([a, b]) => !mirror || b <= a / 2);
      const outer = Math.min(radius * 0.83, width * 0.345);
      for (let j = 0; j < 4; j++) {
        let r = outer * (0.46 + 0.18 * j);
        ctx.globalAlpha = u * 0.28;
        ctx.strokeStyle = j % 2 ? ice : lilac;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, tau);
        ctx.stroke();
      }
      halo(cx, cy, outer * 0.73, lilac, 0.57 * u);
      text(
        cx,
        cy - 8,
        target,
        gold,
        Math.min(36, outer * 0.29),
        u,
        "system-ui",
      );
      text(
        cx,
        cy + 18,
        shown.length + (mirror ? " orbits" : " entries"),
        ice,
        13,
        u,
      );
      shown.forEach(([a, b], j) => {
        const angle =
          (tau * j) / shown.length -
          Math.PI / 2 +
          0.065 * Math.sin(clock * 0.5) +
          turn * 0.4;
        const x = cx + outer * Math.cos(angle),
          y = cy + outer * Math.sin(angle);
        const hot = j === chosenPair,
          col = hot ? gold : b * 2 <= a ? ice : lilac;
        line(cx, cy, x, y, col, u * 0.42);
        for (let l = 0; l < 25; l++) {
          let f = (l / 25 + 0.16 * clock) % 1;
          dot(cx + (x - cx) * f, cy + (y - cy) * f, 1, col, 0.65 * u);
        }
        halo(x, y, hot ? 44 : 25, col, u);
        dot(x, y, hot ? 6 : 4, "#fffcee", u);
        text(
          x,
          y + 17,
          "(" + a + ", " + b + ")",
          col,
          width < 500 ? 11 : 14,
          u,
        );
        pick(x, y, 24, () => {
          chosenPair = j;
          panel();
        });
      });
    }
    function frame(now) {
      if (!box.open) return;
      let dt = Math.min(0.25, (now - prev) / 1000);
      prev = now;
      if (!el("vPane").hidden) dt = 0;
      if (spin && !slow) clock += dt;
      if (stage === 0) {
        for (const [j, f] of fields.entries())
          for (let k = 0; k < 3; k++)
            f.p[k] +=
              (goal[j][k] - f.p[k]) * (slow ? 1 : 1 - Math.exp(-dt * 5));
        if (flight !== null && spin) {
          flight += dt * 0.42;
          const id = route[Math.min(route.length - 1, Math.round(flight))];
          if (flight >= route.length - 1) {
            flight = null;
            aim(id);
          } else if (selected !== id) {
            selected = id;
            updatePoints();
            panel();
          }
        }
      }
      if (auto && performance.now() > deadline && el("vPane").hidden) {
        if (stage === 4) {
          auto = false;
          panel();
        } else go(stage + 1, true);
      }
      resize();
      const delta = stage - z;
      z =
        slow || Math.abs(delta) < 0.002
          ? stage
          : z +
            Math.sign(delta) *
              Math.min(
                Math.abs(delta),
                dt * (0.68 + Math.min(1, Math.abs(delta)) * 0.72),
              );
      moving = z !== stage;
      hits = [];
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      const warp = Math.sin(Math.PI * (z % 1));
      for (const [a, d, s, r] of dust) {
        const length = (d + z * 0.44 + clock * 0.003 * s) % 1,
          dist = Math.max(width, height) * length ** 2;
        const x = Math.cos(a) * dist,
          y = Math.sin(a) * dist;
        if (warp > 0.01)
          line(
            cx + x,
            cy + y,
            cx + x * (1 + 0.19 * warp),
            cy + y * (1 + 0.19 * warp),
            s > 0.5 ? ice : gold,
            warp * length * 0.85,
            1.1,
          );
        else dot(cx + x, cy + y, 0.4 + r * 1.1, "#c7e4ff", length * 0.9);
      }
      ctx.globalCompositeOperation = "source-over";
      for (let i = Math.floor(z); i <= Math.ceil(z); i++) {
        const off = z - i,
          alpha = 1 - Math.abs(off);
        if (alpha < 0.005) continue;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(3.35 ** off, 3.35 ** off);
        ctx.translate(-cx, -cy);
        if (off > 0 && i === 2) {
          let [x, y] = node(n, k);
          ctx.translate((cx - x) * off, (cy - y) * off);
        }
        if (off > 0 && i === 0 && fields.length) {
          const f = fields.find((f) => f.id === field(selected)),
            [x, y] = locate(f.p, width < 660 ? 0.86 : 1.1);
          ctx.translate((cx - x) * off, (cy - y) * off);
        }
        [drawMap, drawField, drawTriangle, drawProof, drawFront][i](alpha);
        ctx.restore();
      }
      raf = requestAnimationFrame(frame);
    }
    function chooseTopic(id) {
      selected = id;
      updatePoints();
      el("vPane").hidden = true;
      go(1);
    }
    function go(i, touring = false) {
      auto = touring;
      deadline = performance.now() + 6500;
      stage = clamp(i, 0, 4);
      flight = null;
      route = [];
      depMode = false;
      blocked.clear();
      if (stage === 0) {
        selected = field(selected);
        updatePoints();
        goal = shell ? Relations.shells(graph, points, selected) : points;
      }
      if (stage === 3) {
        resetProof();
        markTime += Math.min(1.7, Math.abs(stage - z) * 0.73);
      }
      if (stage === 4) {
        target = C(n, k) === 1 ? 3003 : C(n, k);
        solutions = occurrences(target);
        mirror = false;
        chosenPair = 0;
      }
      el("vPane").hidden = true;
      panel();
    }
    function panel() {
      const actions = el("vActions");
      actions.replaceChildren();
      const control = (name, fn, sel = false) =>
        button(
          actions,
          name,
          () => {
            auto = false;
            fn();
          },
          sel,
        );
      const cap = el("vCap"),
        title = el("vTitle"),
        body = el("vText"),
        note = el("skyNote");
      el("stops").value = String(stage);
      el("vMore").textContent = auto
        ? "Stop tour"
        : ["Map tools", "Field tools", "Tools", "Proof tools", "Find a number"][
            stage
          ];
      el("vBack").hidden = stage === 0;
      el("vAuto").textContent = auto ? "Stop" : "Tour";
      el("vBack").disabled = stage === 0;
      el("vExit").textContent =
        el("home").hidden && el("error").hidden ? "← Back" : "← Home";
      el("vNext").textContent = [
        "Explore field →",
        "Pascal’s triangle →",
        "See the proof →",
        C(n, k) === 1 ? "Find 3003 →" : "Find " + C(n, k) + " →",
        "Return to map",
      ][stage];
      el("vInfo").textContent = [
        "Sources",
        "Details",
        "Why?",
        "Full proof",
        "Research",
      ][stage];
      const strip = el("routeStrip");
      strip.hidden = stage !== 0 || route.length < 2;
      strip.replaceChildren();
      if (stage === 0) {
        const id = field(selected),
          count = graph.adj.get(id).length;
        cap.textContent = "Mathonaut   /   63 fields of mathematics";
        title.textContent = label(id);
        body.textContent =
          route.length > 1 && !shell
            ? "The highlighted route connects fields through published cross-references. Open Map tools → References for the entries behind each link."
            : shell
              ? "Each spherical layer is one more link from " +
                label(flight === null ? id : route[0]) +
                ". Drag to see depth."
              : count +
                " other fields connect here. Explore the branches of this subject, then count paths in Pascal’s triangle.";
        note.textContent =
          route.length > 1
            ? ""
            : "Drag to rotate the map. Select a point to see its connections.";
        control("Plot route", planner);
        control(
          shell ? "Global map" : "Hop layers",
          () => {
            flight = null;
            route = [];
            shell = !shell;
            aim(id);
          },
          shell,
        );
        control("References", evidence);
        if (route.length > 1) {
          route.forEach((v, j) => {
            if (j) strip.append(" → ");
            button(
              strip,
              short(label(v), width < 660 ? 11 : 24),
              () => {
                flight = null;
                aim(v);
              },
              v === id,
            );
          });
          if (!slow)
            button(strip, flight === null ? "Replay" : "Stop", () => {
              if (flight !== null) {
                flight = null;
                aim(id);
              } else
                navigate(route[0], route.at(-1), shell ? "hops" : "weighted");
            });
        } else
          control("Categories → Probability", () => navigate("18-XX", "60-XX"));
      } else if (stage === 1) {
        const kids = Object.keys(records).filter(
          (id) => parent(id) === selected,
        );
        cap.textContent =
          selected +
          "   /   " +
          (kids.length
            ? kids.length + " branches"
            : scenePoints.length + " outgoing references");
        title.textContent = short(label(selected), 55);
        body.textContent =
          field(selected) === "05-XX" || selected === "11B65"
            ? "How many paths lead to the same point? Pascal’s triangle counts them. Continue to see how the counts grow."
            : "Explore this field, or switch to the counting example in Pascal’s triangle for the next three steps.";
        note.textContent = kids.length
          ? "Select a topic, or open Field tools → Details for the full list."
          : "Select a linked topic to follow a reference.";
        const destinations = {
          "05": [6, "The Fold"],
          11: [13, "Pascal"],
          18: [11, "The Trinity"],
          42: [8, "The Choir"],
          60: [14, "The Rain"],
          83: [5, "The Horizon"],
          57: [0, "The Knot"],
          26: [1, "The Tide"],
          30: [9, "The Dial"],
          37: [4, "The Grove"],
          52: [3, "The Bloom"],
          94: [12, "The Lantern"],
        };
        const link = destinations[selected.slice(0, 2)];
        if (link && typeof window.flightWorld === "function")
          control(link[1] + " ↗", () => {
            box.close();
            window.flightWorld(link[0]);
          });
        if (parent(selected))
          control("↑ " + parent(selected), () => chooseTopic(parent(selected)));
        if (selected !== "05A10") control("05A10", () => chooseTopic("05A10"));
        if (selected === "05A10")
          control("11B65 ↗", () => chooseTopic("11B65"));
      } else if (stage === 2) {
        cap.textContent = "Mathonaut   /   Counting paths";
        title.textContent = "Why does " + C(n, k) + " appear here?";
        body.textContent =
          C(n, k) === 1
            ? "An edge point has just one parent. Every step must go in the same direction. Select an interior number to compare."
            : "Pick " +
              k +
              " positions out of " +
              n +
              ". Each path has one last step. Add the counts from the two points above to get the total.";
        note.textContent =
          "Select a number between the edges. Its two parents light up.";
        control("Path lab ↗", () => {
          box.close();
          PathLab.open();
        });
        control("Another cell", () => {
          n = n === 8 ? 3 : n + 1;
          k = Math.floor(n / 2);
          bit = n - 1;
          resetProof();
          panel();
        });
      } else if (stage === 3) {
        control(depMode ? "Bit split" : "Proof routes", () => {
          depMode = !depMode;
          panel();
        });
        if (depMode) {
          const ways = Relations.evaluate(blocked).get("pascal").ways;
          cap.textContent = "Mathonaut   /   Two proofs of Pascal’s identity";
          title.textContent = ways + " of 2 arguments available";
          body.textContent = ways
            ? "Follow the partition on the left or count orderings on the right. Toggle a step to test what depends on it."
            : "Both routes are blocked. The identity still holds. Restore a step to recover an argument.";
          note.textContent =
            "Each branch explains why adjacent numbers add to the number below. Select a step to remove or restore it.";
          control("Steps", () => {
            const root = pane(
              "Two proofs of Pascal’s identity",
              "<p>Toggle a premise or step. The two branches are alternatives.</p>",
            );
            for (const [id, name, , explanation] of Relations.proof) {
              if (id !== "pascal")
                button(
                  root,
                  (blocked.has(id) ? "Restore " : "Remove ") + name,
                  () => {
                    toggleStep(id);
                    el("vPane").hidden = true;
                  },
                );
              const p = document.createElement("p");
              p.textContent = explanation;
              root.append(p);
            }
          });
          control("Restore all", () => {
            blocked.clear();
            panel();
          });
          return;
        }
        cap.textContent = "Mathonaut   /   Pascal’s identity";
        title.textContent =
          C(n, k) + " = " + groups[0].length + " + " + groups[1].length;
        body.textContent = focusWord
          ? focusWord +
            " → " +
            (focusWord.slice(0, bit) + focusWord.slice(bit + 1)) +
            " after removing bit " +
            (bit + 1) +
            ". Insert " +
            focusWord[bit] +
            " there to undo the step."
          : C(n, k) === 1
            ? `There is only one path. All ${n} digits are ${k === 0 ? "0" : "1"}, so the other group is empty. The number 1 occurs in every row. The open question concerns numbers above 1.`
            : `Each path has ${n} steps. Exactly ${k} ${k === 1 ? "is" : "are"} marked 1. At position ${bit + 1}, every path has either 0 or 1. The two groups never overlap, so their counts add up.`;
        note.textContent =
          "Each string of digits represents a path. Select one to remove a digit.";
        for (let i = 0; i < n; i++)
          control(
            String(i + 1),
            () => {
              bit = i;
              resetProof();
              panel();
            },
            i === bit,
          );
      } else {
        const shown = solutions.filter(([a, b]) => !mirror || b <= a / 2);
        const [a, b] = shown[chosenPair];
        cap.textContent = "Mathonaut   /   Singmaster’s conjecture";
        title.textContent =
          target +
          " appears " +
          solutions.length +
          (solutions.length === 1 ? " time" : " times");
        body.textContent =
          "Row " +
          a +
          ", position " +
          b +
          " gives " +
          target +
          ". Is there a fixed limit on how many times any number above 1 can appear? This remains open.";
        note.textContent =
          "Each point marks the same number in Pascal’s triangle. Select one to see its row and position.";
        let input = document.createElement("input");
        input.type = "number";
        input.min = 2;
        input.max = 999999;
        input.value = target;
        input.setAttribute(
          "aria-label",
          "Integer to find in Pascal’s triangle",
        );
        input.onkeydown = (e) => {
          if (e.key === "Enter") {
            auto = false;
            setTarget(+input.value);
          }
        };
        actions.append(input);
        control("Find", () => setTarget(+input.value));
        control("3003", () => setTarget(3003));
        control(
          mirror ? "Unfold" : "Fold pairs",
          () => {
            mirror = !mirror;
            chosenPair = 0;
            panel();
          },
          mirror,
        );
      }
    }
    function pane(title, html) {
      auto = false;
      el("vAuto").textContent = "Tour";
      if (el("vMore").textContent === "Stop tour") panel();
      el("vPane").hidden = false;
      el("vPane").scrollTop = 0;
      el("vHeading").textContent = title;
      el("vBody").innerHTML = html;
      el("vClose").focus();
      return el("vBody");
    }
    function browse() {
      const root = pane(
        "Index",
        '<input id="vSearch" type="search" placeholder="Category theory, 05A10, symmetry…" aria-label="Search MSC2020"><p id="vCount"></p><div id="vMatches"></div>',
      );
      const input = el("vSearch"),
        list = el("vMatches");
      input.focus();
      input.oninput = () => {
        let query = input.value.toLowerCase().trim();
        let ids = query
          ? Object.keys(records).filter((id) =>
              (id + " " + label(id) + " " + records[id][0])
                .toLowerCase()
                .includes(query),
            )
          : fields.map((f) => f.id);
        list.replaceChildren();
        el("vCount").textContent = query
          ? ids.length + " matches"
          : "63 subjects · Search all 6,603 entries";
        let offset = 0;
        function more() {
          for (const id of ids.slice(offset, offset + 60))
            button(list, id + "  ·  " + label(id), () => chooseTopic(id));
          offset += 60;
          if (offset < ids.length) {
            let b = button(list, "More results", () => {
              b.remove();
              more();
            });
          }
        }
        more();
      };
      input.oninput();
    }
    function info() {
      if (stage === 0)
        pane(
          "Reading the sky",
          '<p>Each cluster is one subject. Larger points represent more classification entries, including branch headings. This is a map of published mathematical subjects. Subjects are linked by 2,628 cross-subject references. A link with m references costs 1/√(1 + log₂ m). The 3D layout approximates weighted shortest distances by minimizing relative errors. Hop layers instead use unweighted graph distance as radius. Projection distorts distances. Only strong, selected or routed links are drawn. Colors are decorative. Proximity does not imply a theorem depends on another.</p><p>MSC2020 © 2020 Mathematical Reviews and zbMATH. Display names simplified and references extracted from the TeX edition. The classification data retain the <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA</a> terms. <a href="https://msc2020.org/" target="_blank" rel="noopener">Project and sources ↗</a></p><p>The index navigates every entry. This edition includes one complete proof expedition through 05A10 and 11B65.</p>',
        );
      if (stage === 1) {
        let root = pane(selected, "");
        let p = document.createElement("p");
        p.textContent = records[selected][0];
        root.append(p);
        for (const [heading, ids] of [
          [
            "Branches",
            Object.keys(records).filter((id) => parent(id) === selected),
          ],
          ["References", records[selected][1]],
          [
            "Referenced by",
            Object.keys(records).filter((id) =>
              records[id][1].includes(selected),
            ),
          ],
        ]) {
          if (!ids.length) continue;
          let h = document.createElement("h3");
          h.textContent = heading;
          root.append(h);
          for (const id of ids)
            button(root, id + "  ·  " + label(id), () => chooseTopic(id));
        }
      }
      if (stage === 2)
        pane(
          "Reading the triangle",
          '<p>Start with 1 at the top. Each step goes down one row. Write 0 for left, 1 for right. Reaching position k of row n requires precisely k right turns. Choose their positions and the entire path is determined.</p><p class="formula">C(' +
            n +
            ", " +
            k +
            ") = " +
            C(n, k) +
            "</p><p>Every outside edge has one possible path. Each interior entry adds the counts arriving from its two parents.</p>",
        );
      if (stage === 3)
        pane(
          "A proof for every row",
          '<p>At either edge, all steps go the same way. The empty group contributes zero, using C(n,k) = 0 outside 0 ≤ k ≤ n.</p><p>Let n ≥ 2 and 1 ≤ k &lt; n. Write C(n,k) for the number of k-element subsets of n labeled positions. Mark membership with ones in a binary word.</p><h3>1 · Partition</h3><p>Fix any position. Its bit is either zero or one. These cases are disjoint and exhaust all words with k ones.</p><h3>2 · Remove and recover</h3><p>Delete the chosen zero. What remains is a word of length n − 1 with k ones. Reinsertion at that fixed position is its inverse. For the other group, deleting a one gives the same bijection with words containing k − 1 ones.</p><h3>3 · Add the counts</h3><p class="formula">C(n,k) = C(n−1,k) + C(n−1,k−1)</p><p>The argument uses no special property of the position or of the displayed row. Every choice of the split works. ∎</p>',
        );
      if (stage === 4)
        pane(
          "How far does it go?",
          "<h3>Computed exactly</h3><p>" +
            solutions.map(([a, b]) => "C(" + a + ", " + b + ")").join(" = ") +
            " = " +
            target +
            '.</p><p>Symmetry pairs k with n − k. The center counts once. For fixed k ≥ 1, C(n,k) increases with n. Search each half-column from 2k to the target using integer arithmetic. Stop when C(2k,k) exceeds the target. These central coefficients increase. No later row beyond the target can contribute because its smallest interior entry is its row number.</p><h3>The conjecture</h3><p>David Singmaster asked whether a single finite constant bounds every multiplicity for integers t ≥ 2. Finding all appearances of any one t leaves that question unresolved. Eight is a lower bound on any such constant, witnessed by 3003.</p><h3>A proved region · 2022</h3><p>Matomäki, Radziwiłł, Shao, Tao and Teräväinen proved at most four occurrences for sufficiently large t, for each fixed ε &gt; 0, when both k and n − k are at least exp((log n)^(2/3 + ε)). This leaves a region near the edges outside that theorem.</p><p><a target="_blank" rel="noopener" href="https://arxiv.org/abs/2106.03335">Read the paper ↗</a></p><h3>A different question · 2026</h3><p>Lupercio and Shaydurova study symmetries behind particular coincidences using representations of A₅. Their preprint offers a route into representation theory.</p><p><a target="_blank" rel="noopener" href="https://arxiv.org/abs/2610.00572">Seven Coincidences and Sixty Symmetries ↗</a></p>',
        );
      if (stage === 4)
        button(el("vBody"), "Explore 20C15 · Representation theory", () =>
          chooseTopic("20C15"),
        );
    }
    function setLoading(message, failed = false) {
      const loading = Boolean(message);
      el("loadState").hidden = !loading;
      el("loadMessage").textContent = message;
      el("vRetry").hidden = !failed;
      for (const id of ["stops", "vIndex", "vNext", "vMore", "vAuto", "vInfo"])
        el(id).disabled = loading;
      el("deck").hidden = loading;
      cv.inert = loading;
    }
    async function launch(start = 0, variant = "") {
      const request = ++launchId;
      if (el("lab").open) el("lab").close();
      if (!box.open) box.showModal();
      if (!index) {
        setLoading("Loading the subject map…");
        try {
          busy ??= fetch("./msc.json").then((r) => {
            if (!r.ok) throw Error();
            return r.json();
          });
          const data = await busy;
          if (request !== launchId || !box.open) return;
          records = data.entries;
          index = data;
          buildMap();
        } catch {
          if (request !== launchId) return;
          busy = null;
          index = null;
          setLoading(
            "The subject map could not load. Check your connection and try again.",
            true,
          );
          el("vRetry").onclick = () => launch(start, variant);
          return;
        }
      }
      setLoading("");
      const word = PathLab.state.word;
      n = word.length;
      k = PathLab.trace(word).at(-1);
      bit = n - 1;
      if (start === 0) {
        selected = "05-XX";
        updatePoints();
      }
      go(start);
      if (variant === "connections") navigate("18-XX", "60-XX");
      if (variant === "dependencies") {
        depMode = true;
        panel();
      }
      if (variant === "frontier") setTarget(3003);
      z = start;
      prev = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    }
    stages.forEach((name, i) =>
      el("stops").add(new Option(i + 1 + " / 5   " + name, i)),
    );
    el("stops").onchange = (e) => go(Number(e.target.value));
    el("vMore").addEventListener("click", (e) => {
      if (auto) {
        e.preventDefault();
        auto = false;
        panel();
      }
    });

    el("vExit").onclick = () => box.close();
    el("vIndex").onclick = browse;
    el("vBack").onclick = () => go(stage - 1);
    el("vNext").onclick = () => go((stage + 1) % 5);
    el("vAuto").onclick = () => {
      if (auto) {
        auto = false;
        panel();
        return;
      }
      if (stage === 4) go(0, true);
      else go(stage + 1, true);
    };
    el("vInfo").onclick = info;
    el("vClose").onclick = () => {
      el("vPane").hidden = true;
      el("vIndex").focus();
    };
    el("goProof").onclick = () => launch(3);
    el("proofPortal").onclick = () => launch(2);
    el("mapPortal").onclick = () => launch(0);
    el("goUniverse").onclick = el("goFallback").onclick = () => launch();
    cv.onpointerdown = (e) => {
      cv.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, m: 0 };
      auto = false;
      el("vAuto").textContent = "Tour";
      if (el("vMore").textContent === "Stop tour") panel();
    };
    cv.onpointermove = (e) => {
      if (!drag) return;
      let dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      turn += dx * 0.005;
      tilt = clamp(tilt + dy * 0.004, -1, 1);
      drag = {
        x: e.clientX,
        y: e.clientY,
        m: drag.m + Math.abs(dx) + Math.abs(dy),
      };
    };
    cv.onpointerup = (e) => {
      if (drag && drag.m < 7) {
        let nearest = null,
          best = Infinity;
        for (let h of hits) {
          let d = Math.hypot(e.clientX - h.x, e.clientY - h.y);
          if (d <= h.r && d < best) {
            nearest = h;
            best = d;
          }
        }
        if (nearest) nearest.action();
      }
      drag = null;
    };
    cv.onpointercancel = () => (drag = null);
    let lastWheel = 0;
    cv.onwheel = (e) => {
      if (!index) return;
      e.preventDefault();
      if (
        !moving &&
        performance.now() - lastWheel > 550 &&
        Math.abs(e.deltaY) > 2
      ) {
        lastWheel = performance.now();
        go(stage + Math.sign(e.deltaY));
      }
    };
    box.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (!index) return;
      if (e.key === "Escape" && !el("vPane").hidden) {
        e.preventDefault();
        el("vClose").click();
        return;
      }
      if (
        ["INPUT", "SELECT"].includes(e.target.tagName) ||
        !el("vPane").hidden ||
        el("toolbox").matches(":popover-open")
      )
        return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        go(stage + (e.key === "ArrowRight" ? 1 : -1));
      }
    });
    box.onclose = () => {
      // A new deep link can reopen the dialog before a queued close event runs.
      if (box.open) return;
      cancelAnimationFrame(raf);
      drag = null;
      auto = false;
    };
    function deep() {
      switch (location.hash) {
        case "#universe":
          return launch();
        case "#proof":
          return launch(3);
        case "#connections":
          return launch(0, "connections");
        case "#dependencies":
          return launch(3, "dependencies");
        case "#frontier":
          return launch(4, "frontier");
      }
    }
    window.addEventListener("load", deep);
    window.addEventListener("hashchange", deep);
  })();
