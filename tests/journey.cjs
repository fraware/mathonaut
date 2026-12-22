const assert = require("node:assert/strict");
const fs = require("node:fs"),
  vm = require("node:vm");
const { choose, trace, probability } = require("../docs/paths.js");
for (let n = 4; n <= 8; n++) {
  const totals = Array(n + 1).fill(0);
  for (let i = 0; i < 2 ** n; i++) {
    const path = trace(i.toString(2).padStart(n, "0"));
    assert.equal(path.length, n + 1);
    totals[path.at(-1)]++;
  }
  for (let k = 0; k <= n; k++) {
    assert.equal(choose(n, k), totals[k]);
    assert.equal(choose(n, k), choose(n - 1, k - 1) + choose(n - 1, k));
    assert.equal(probability(n, k, 0.5), totals[k] / 2 ** n);
  }
  for (let j = 0; j <= 100; j++) {
    const mass = totals.reduce((a, _, k) => a + probability(n, k, j / 100), 0);
    assert.ok(Math.abs(mass - 1) < 1e-12);
  }
}
// Real Three.js object graph, stubbed DOM and GPU. No visual assertions here.
const THREE = require("../docs/vendor/three.min.js");
class Element {
  constructor() {
    this.style = { setProperty() {} };
    this.classList = {
      toggle() {},
      contains() {
        return false;
      },
    };
    this.children = [];
  }
  setAttribute() {}
  addEventListener() {}
  showModal() {
    this.open = true;
  }
  close() {
    this.open = false;
  }
  append(...c) {
    this.children.push(...c);
  }
  replaceChildren(...c) {
    this.children = c;
  }
  focus() {}
  getContext() {
    return {
      createRadialGradient: () => ({ addColorStop() {} }),
      fillRect() {},
      fillText() {},
    };
  }
}
let data;
function boot(blocked = false) {
  const el = new Map();
  function get(id) {
    if (!el.has(id)) el.set(id, new Element());
    return el.get(id);
  }
  const context = vm.createContext({
    THREE: {
      ...THREE,
      WebGLRenderer: class {
        setPixelRatio() {}
        setSize() {}
        render() {}
      },
      TextureLoader: class {
        load() {
          return new THREE.Texture();
        }
      },
    },
    document: {
      getElementById: get,
      createElement: () => new Element(),
      body: new Element(),
    },
    window: {},
    matchMedia: () => ({ matches: false }),
    devicePixelRatio: 1,
    innerWidth: 1280,
    innerHeight: 800,
    requestAnimationFrame() {},
    localStorage: {
      getItem() {
        if (blocked) throw Error();
        return data;
      },
      setItem(k, v) {
        if (blocked) throw Error();
        data = v;
      },
    },
  });
  const run = (s) => vm.runInContext(s, context);
  for (const file of ["relations", "paths", "atlas"])
    run(fs.readFileSync("docs/" + file + ".js", "utf8"));
  return { run, get };
}
const { run, get } = boot();
assert.equal(run("bodies.length"), 15);
get("labOpen").onclick();
get("bits").children[1].onclick();
assert.equal(run("bodies[13].visible"), true);
function predict(v) {
  get("answers").onclick({ target: { matches: () => true, textContent: v } });
}
predict("20");
assert.equal(run("bodies[14].visible"), false);
predict("10");
assert.equal(run("bodies[14].visible"), true);
get("backFlight").onclick();
run("pilot.route.t=20;frame()");
assert.equal(run("pilot.focus"), 14);
run(
  "for(let i=0;i<3;i++)openWorld([7,3,6][i],i);for(let i=0;i<15;i++){glide(i);pilot.route.t=20;frame()}",
);
assert.equal(run("visited.size"), 15);
assert.equal(boot().run("visited.size===15&&unlocked.size===5"), true);
assert.equal(boot(true).run("PathLab.state.persistent"), false);
console.log(
  "Passed 496 words, 505 distributions, 15 arrivals, discovery, reload and blocked storage.",
);
