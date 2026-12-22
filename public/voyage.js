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
    const stages = ["Universe", "Field", "Triangle", "Proof", "Frontier"],
      gold = "#ffcf80",
      ice = "#74eaff",
      lilac = "#c2a0ff";
    let index,
      records,
      fields = [],
      selected = "05-XX",
      busy,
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
      "#8dadff",
      "#77e4f9",
      "#c699ff",
      "#ffa99d",
      "#83eac1",
      "#ffda95",
    ];
    let seed = 197;
    const rnd = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const dust = Array.from({ length: 990 }, () => [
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
      ctx.font = "500 " + size + "px " + font;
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
      const top = height < 540 ? 42 : width <= 850 ? 127 : 104,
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
    function buildMap() {
      fields = Object.keys(records)
        .filter(major)
        .map((id, j) => {
          const angle = j * 2.39996,
            r = 0.13 + Math.sqrt(j / 63) * 0.92;
          const count = Object.keys(records).filter(
            (x) => field(x) === id,
          ).length;
          return {
            id,
            p: [
              Math.cos(angle) * r * 1.35,
              Math.sin(angle) * r,
              0.56 * Math.sin(3 * angle),
            ],
            color: tint[j % 6],
            stars: Array.from({ length: count }, (_, l) => [
              l * 2.4,
              0.15 + Math.sqrt(rnd()),
              rnd() - 0.5,
            ]),
          };
        });
      updatePoints();
    }
    function updatePoints() {
      const kids = Object.keys(records).filter((id) => parent(id) === selected);
      const ids = kids.length ? kids : records[selected][1];
      scenePoints = ids.map((id, j) => {
        const angle = j * 2.39996,
          r = 0.37 + 0.63 * Math.sqrt((j + 0.2) / ids.length);
        return {
          id,
          p: [
            Math.cos(angle) * r * 1.22,
            Math.sin(angle) * r,
            0.38 * Math.sin(2 * angle),
          ],
        };
      });
    }
    function drawMap(u, scale) {
      const gal = fields
        .map((f) => ({ ...f, q: locate(f.p, width < 660 ? 0.72 : 1) }))
        .sort((a, b) => a.q[2] - b.q[2]);
      const focus = gal.find((f) => f.id === field(selected)),
        used = [];
      for (const f of gal) {
        const [x, y, d] = f.q,
          hot = f === focus,
          col = hot ? gold : f.color;
        const r = (hot ? 30 : 14) * d * Math.min(1.3, radius / 165);
        halo(x, y, r * 2.2, col, u * 0.7);
        ctx.fillStyle = col;
        for (let [a, l, b] of f.stars) {
          const t = a + clock * 0.036 + l * 2.5;
          const dx = r * l * Math.cos(t),
            dy = r * l * Math.sin(t) * 0.43 + b * 3;
          ctx.globalAlpha = u * (0.4 + l * 0.47);
          ctx.fillRect(x + dx, y + dy, 1.1 * d, 1.1 * d);
        }
        dot(x, y, hot ? 4 : 2.1 * d, "#fff8df", u);
        pick(x, y, Math.max(11, 14 * d), () => chooseTopic(f.id));
      }
      for (const f of [focus, ...gal.reverse()]) {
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
          hot ? "Georgia" : "system-ui",
        );
        pick(x, y + 17, 14, () => chooseTopic(f.id));
      }
    }
    function drawField(u) {
      let used = [];
      halo(cx, cy, 134, gold, 0.34 * u);
      for (let i = 0; i < 120; i++) {
        const a = i * 2.4 + clock * 0.2,
          r = 23 + 13 * Math.cos(i * 0.52);
        dot(cx + r * Math.cos(a), cy + r * Math.sin(a), 1.2, gold, 0.68 * u);
      }
      text(cx, cy, selected, gold, 15, u);
      const pts = scenePoints.map((f) => ({
        ...f,
        q: locate(f.p, width < 600 ? 0.76 : 1),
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
          used.some(
            ([a, b]) =>
              Math.abs(a - x) < (width < 630 ? 52 : 126) &&
              Math.abs(b - y) < 32,
          )
        )
          continue;
        used.push([x, y]);
        text(
          x,
          y + 15,
          width < 660 ? id : id + " · " + short(label(id), 17),
          col,
          12,
          u,
        );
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
    function drawProof(u) {
      const small = width < 640,
        spread = Math.min(width * 0.232, radius * 1.14);
      groups.forEach((g, b) => {
        const colour = b ? ice : gold,
          X = cx + (b ? 1 : -1) * spread;
        let cols = Math.max(1, Math.ceil(Math.sqrt(g.length * 0.63))),
          rows = Math.ceil(g.length / cols);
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
        for (let j = 0; j < 140; j++) {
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
          const size = Math.min(dx / (n * 0.71 + 1), dy * 0.57, 21);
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
                "monospace",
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
          "Georgia",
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
      text(cx, cy - 8, target, gold, Math.min(36, outer * 0.29), u, "Georgia");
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
            [x, y] = locate(f.p, width < 660 ? 0.72 : 1);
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
      if (stage === 3) {
        resetProof();
        markTime += Math.min(1.7, Math.abs(stage - z) * 0.73);
      }
      if (stage === 4) {
        target = C(n, k);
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
      Array.from(el("stops").children).forEach((b, j) =>
        b.setAttribute("aria-current", String(j === stage)),
      );
      el("vAuto").textContent = auto ? "Stop" : "Tour";
      el("vBack").disabled = stage === 0;
      el("vNext").textContent = [
        "Enter field",
        "Fly to Pascal",
        "Enter proof",
        "Follow " + C(n, k),
        "Back to stars",
      ][stage];
      el("vInfo").textContent = [
        "Sources",
        "Details",
        "Why?",
        "Full proof",
        "Research",
      ][stage];
      if (stage === 0) {
        cap.textContent = "MSC2020   /   63 subjects   ·   6,603 entries";
        title.textContent = "The mathematical universe";
        body.textContent =
          "Choose a cluster or follow a single question. How many different paths lead to the same point?";
        note.textContent =
          "Drag to orbit  ·  Scroll to fly  ·  Choose a star to enter its field";
        control("05  Combinatorics", () => chooseTopic("05-XX"));
        control("18  Categories", () => chooseTopic("18-XX"));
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
            ? "One family of numbers connects counting and number theory. Follow 05A10 into Pascal’s triangle."
            : "Explore the local topics or change course to the worked proof in combinatorics (05A10).";
        note.textContent = kids.length
          ? "Select a branch to go deeper. Details lists every topic."
          : "Select a reference to cross fields. References indicate related reading.";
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
        cap.textContent = "05A10   /   Counting paths";
        title.textContent = "Why does " + C(n, k) + " appear here?";
        body.textContent =
          "Pick " +
          k +
          " positions out of " +
          n +
          ". Each word of zeros and ones marks a choice. The two parents count the ways to arrive here.";
        note.textContent =
          "Choose an interior number. Tap it again to fly inside.";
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
        cap.textContent = "Proof   /   Pascal’s identity";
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
          : "Remove bit " +
            (bit + 1) +
            ". A zero leaves " +
            k +
            " ones. A one leaves " +
            (k - 1) +
            ". Every word belongs to exactly one group, and reinserting its bit recovers it.";
        note.textContent =
          "Pick any word to remove a bit. Change the split below.";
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
        cap.textContent = "11B65   /   Singmaster’s conjecture";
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
          ". Is there one bound that works for every integer greater than one?";
        note.textContent =
          "Exact search  ·  (row, position), both starting at 0  ·  Try 3003";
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
          '<p>Each cluster is one subject. Its stars count classification entries, including branch headings. This is a map of published mathematical subjects. Positions, sizes and colors are editorial. Proximity does not imply a theorem depends on another.</p><p>MSC2020 © 2020 Mathematical Reviews and zbMATH. Display names simplified and references extracted from the TeX edition. The classification data retain the <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA</a> terms. <a href="https://msc2020.org/" target="_blank" rel="noopener">Project and sources ↗</a></p><p>The index navigates every entry. This edition includes one complete proof expedition through 05A10 and 11B65.</p>',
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
          '<p>Let n ≥ 2 and 1 ≤ k &lt; n. Write C(n,k) for the number of k-element subsets of n labeled positions. Mark membership with ones in a binary word.</p><h3>1 · Partition</h3><p>Fix any position. Its bit is either zero or one. These cases are disjoint and exhaust all words with k ones.</p><h3>2 · Remove and recover</h3><p>Delete the chosen zero. What remains is a word of length n − 1 with k ones. Reinsertion at that fixed position is its inverse. For the other group, deleting a one gives the same bijection with words containing k − 1 ones.</p><h3>3 · Add the counts</h3><p class="formula">C(n,k) = C(n−1,k) + C(n−1,k−1)</p><p>The argument uses no special property of the position or of the displayed row. Every choice of the split works. ∎</p>',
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
    async function launch(start = 0) {
      if (el("lab").open) el("lab").close();
      if (!box.open) box.showModal();
      try {
        if (!index) {
          busy ??= fetch("./msc.json").then((r) => {
            if (!r.ok) throw Error();
            return r.json();
          });
          index = await busy;
          records = index.entries;
          buildMap();
        }
      } catch {
        busy = null;
        el("skyNote").textContent =
          "The index could not load. Check the connection and reopen this journey.";
        return;
      }
      const word = PathLab.state.word,
        ones = PathLab.trace(word).at(-1);
      if (ones && ones < word.length) {
        n = word.length;
        k = ones;
        bit = n - 1;
      }
      if (start === 0) {
        selected = "05-XX";
        updatePoints();
      }
      go(start);
      z = start;
      prev = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    }
    stages.forEach((s, i) => button(el("stops"), s, () => go(i)));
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
      if (e.key === "Escape" && !el("vPane").hidden) {
        e.preventDefault();
        el("vClose").click();
        return;
      }
      if (e.target.tagName === "INPUT" || !el("vPane").hidden) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        go(stage + (e.key === "ArrowRight" ? 1 : -1));
      }
    });
    box.onclose = () => {
      cancelAnimationFrame(raf);
      drag = null;
      auto = false;
    };
    function deep() {
      if (location.hash === "#universe") launch();
      if (location.hash === "#proof") launch(3);
      if (location.hash === "#frontier") launch(4).then(() => setTarget(3003));
    }
    window.addEventListener("load", deep);
    window.addEventListener("hashchange", deep);
  })();
