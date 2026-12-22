// The same binary word determines a cube vertex, a lattice path and a coin sequence.
const PathLab = (() => {
  function choose(n, k) {
    if (k < 0 || k > n) return 0;
    k = Math.min(k, n - k);
    let v = 1;
    for (let i = 1; i <= k; i++) v = (v * (n - i + 1)) / i;
    return v;
  }
  function probability(n, k, p) {
    return k < 0 || k > n ? 0 : choose(n, k) * p ** k * (1 - p) ** (n - k);
  }
  function trace(bits) {
    let k = 0;
    return [0, ...Array.from(bits, (x) => (k += Number(x)))];
  }
  const key = "mathonaut.flight.v1";
  let saved = {},
    persistent = true;
  try {
    saved = JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    persistent = false;
  }
  const indexList = (a, max) =>
    Array.isArray(a)
      ? a.filter((x) => Number.isInteger(x) && x >= 0 && x < max)
      : [];
  let word = /^[01]{4,8}$/.test(String(saved.word))
    ? String(saved.word)
    : "1000";
  let percent =
    Number.isInteger(saved.percent) &&
    saved.percent >= 0 &&
    saved.percent <= 100
      ? saved.percent
      : 50;
  let predicted = saved.predicted === true,
    found = saved.found === true || predicted;
  let visits = indexList(saved.visits, 15),
    gates = indexList(saved.gates, 3);
  let onFlight = null,
    openPortal = null;
  function save() {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ word, percent, predicted, found, visits, gates }),
      );
      persistent = true;
    } catch {
      persistent = false;
    }
  }
  const by = (id) => document.getElementById(id);
  const number = (x) =>
    x === 0
      ? "0%"
      : x < 0.00001
        ? "<0.001%"
        : Number((x * 100).toFixed(3)) + "%";
  const sup = (n) => "⁰¹²³⁴⁵⁶⁷⁸"[n];
  function draw() {
    const n = word.length,
      path = trace(word),
      k = path[n],
      p = percent / 100;
    const at = (d, j) => [250 + (j - d / 2) * 53, 24 + 38 * d];
    const svg = by("lattice");
    let lines = "",
      nodes = "",
      bars = "";
    for (let d = 0; d <= n; d++)
      for (let j = 0; j <= d; j++) {
        const [x, y] = at(d, j),
          on = path[d] === j;
        if (d < n)
          for (let bit = 0; bit <= 1; bit++) {
            const [u, v] = at(d + 1, j + bit),
              lit = on && path[d + 1] === j + bit;
            lines +=
              '<path d="M' +
              x +
              " " +
              y +
              "L" +
              u +
              " " +
              v +
              '" stroke="' +
              (lit ? "#ffcd79" : "#426380") +
              '" stroke-width="' +
              (lit ? 3 : 1) +
              '"/>';
          }
        nodes +=
          '<g transform="translate(' +
          x +
          " " +
          y +
          ')"><circle r="15" fill="' +
          (on ? "#ffd18a" : "#102640") +
          '" stroke="' +
          (on ? "#ffefc2" : "#4b7198") +
          '"/><text y="5" fill="' +
          (on ? "#071528" : "#e5f6ff") +
          '">' +
          choose(d, j) +
          "</text></g>";
        if (d === n) {
          let h = 72 * probability(n, j, p);
          bars +=
            '<rect x="' +
            (x - 12) +
            '" y="' +
            (y + 102 - h) +
            '" width="24" height="' +
            h +
            '" rx="3" fill="' +
            (on ? "#ffcb71" : "#6de5ef") +
            '"/><text x="' +
            x +
            '" y="' +
            (y + 120) +
            '" fill="#c6d9ec">' +
            j +
            "</text>";
        }
      }
    svg.setAttribute("viewBox", "0 0 500 " + (38 * n + 154));
    svg.innerHTML = lines + nodes + bars;
    svg.setAttribute(
      "aria-label",
      "Path " +
        word +
        " ends at row " +
        n +
        ", column " +
        k +
        ". Probability by count from zero to " +
        n,
    );
    by("bits").replaceChildren(
      ...Array.from(word, (bit, i) => {
        const b = document.createElement("button");
        b.textContent = bit;
        b.setAttribute("aria-label", "Bit " + (i + 1));
        b.setAttribute("aria-pressed", String(bit === "1"));
        b.onclick = () => {
          word =
            word.slice(0, i) + (bit === "1" ? "0" : "1") + word.slice(i + 1);
          draw();
          by("bits").children[i].focus();
        };
        return b;
      }),
    );
    by("less").disabled = n === 4;
    by("more").disabled = n === 8;
    by("bias").value = percent;
    by("odds").textContent = percent + "%";
    by("summary").textContent =
      k +
      " edge" +
      (k === 1 ? "" : "s") +
      " from zero  ·  " +
      choose(n, k) +
      " of " +
      2 ** n +
      " words have " +
      k +
      (k === 1 ? " one" : " ones");
    by("chance").textContent =
      "P(exactly " +
      k +
      (k === 1 ? " head) = " : " heads) = ") +
      number(probability(n, k, p));
    by("proof").textContent =
      choose(n, k) +
      " = " +
      choose(n - 1, k) +
      " + " +
      choose(n - 1, k - 1) +
      ". Of these words, " +
      choose(n - 1, k) +
      (choose(n - 1, k) === 1 ? " ends" : " end") +
      " in 0 and " +
      choose(n - 1, k - 1) +
      (choose(n - 1, k - 1) === 1 ? " ends" : " end") +
      " in 1. Each has probability p" +
      sup(k) +
      " × (1 − p)" +
      sup(n - k) +
      ".";
    if (n === 4 && k === 2) found = true;
    by("challenge").hidden = !found || predicted;
    by("labHint").textContent = !found
      ? "Make a four-bit word with exactly two ones."
      : !predicted
        ? "Six paths meet. What happens with one more bit?"
        : "Ten paths meet at (5, 2). Change the coin bias to separate counting from probability.";
    by("backFlight").hidden = !onFlight;
    by("backFlight").textContent = predicted
      ? "Fly to the Rain ↗"
      : found
        ? "Fly to Pascal ↗"
        : "Fly to the Fold ↗";
    if (openPortal) openPortal();
    save();
    by("savedState").textContent = persistent
      ? "Saved in this browser"
      : "Session only · storage unavailable";
  }
  function open() {
    if (by("modal").open) by("modal").close();
    by("lab").showModal();
    draw();
  }
  function setup() {
    // A link contains only the experiment. Keep local visits and predictions private.
    if (typeof location !== "undefined") {
      const restoreLink = () => {
        const match = /^#path=([01]{4,8})&heads=(100|[1-9]?[0-9])$/.exec(
          location.hash,
        );
        if (!match && location.hash !== "#paths") return;
        if (match) {
          word = match[1];
          percent = Number(match[2]);
        }
        open();
      };
      window.addEventListener("load", restoreLink);
      window.addEventListener("hashchange", restoreLink);
      by("link8").onclick = async () => {
        const url = new URL(location.href);
        url.hash = "path=" + word + "&heads=" + percent;
        try {
          await navigator.clipboard.writeText(url.href);
          by("link8").textContent = "Copied";
          setTimeout(() => (by("link8").textContent = "Copy link"), 1700);
        } catch {
          window.prompt("Copy this experiment link", url.href);
        }
      };
    }
    by("labClose").onclick = () => by("lab").close();
    by("less").onclick = () => {
      word = word.slice(0, -1);
      draw();
    };
    by("more").onclick = () => {
      word += "0";
      draw();
    };
    by("bias").oninput = (e) => {
      percent = Number(e.target.value);
      draw();
    };
    by("fair").onclick = () => {
      percent = 50;
      draw();
    };
    by("answers").onclick = (e) => {
      if (!e.target.matches("button")) return;
      let v = Number(e.target.textContent);
      if (v === choose(5, 2)) {
        predicted = true;
        word = word.length === 4 && trace(word)[4] === 2 ? word + "0" : "11000";
        by("feedback").textContent = "6 endings in 0 + 4 endings in 1 = 10.";
        draw();
      } else
        by("feedback").textContent =
          v === 20
            ? "That counts both orders of each pair. A word only records the positions."
            : "Those six words end in 0 after you append a zero. Count the words ending in 1 too.";
    };
    by("backFlight").onclick = () => {
      by("lab").close();
      onFlight(predicted ? 14 : found ? 13 : 6);
    };
    by("labOpen").onclick =
      by("labFallback").onclick =
      by("labNear").onclick =
        open;
    by("lab").addEventListener("keydown", (e) => e.stopPropagation());
  }
  return {
    setBias(v) {
      percent = v;
      save();
    },
    choose,
    probability,
    trace,
    open,
    setup,
    number,
    get state() {
      return {
        word,
        percent,
        predicted,
        found,
        visits: [...visits],
        gates: [...gates],
        persistent,
      };
    },
    bind(fly, sync) {
      onFlight = fly;
      openPortal = sync;
    },
    record(reached, opened) {
      visits = [...reached];
      gates = [...opened].filter((n) => n < 3);
      save();
    },
  };
})();
if (typeof document !== "undefined") PathLab.setup();
if (typeof module !== "undefined") module.exports = PathLab;
