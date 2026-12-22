const $ = (s) => document.getElementById(s),
  T = THREE,
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  pi = Math.PI,
  tau = 2 * pi,
  s = Math.sin,
  c = Math.cos;
const canvas = $("sky");
let render;
try {
  render = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
} catch (e) {
  $("hud").hidden = true;
  $("sky").hidden = true;
  $("error").hidden = false;
  throw e;
}
let seed = 5345;
const rand = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(54, 1, 0.012, 480),
  clock = new T.Clock();
scene.background = new T.Color(0x030916);
let tex = new T.TextureLoader().load("./sky.jpg");
tex.colorSpace = T.SRGBColorSpace;
let shell = new T.Mesh(
  new T.SphereGeometry(290, 72, 48),
  new T.MeshBasicMaterial({ map: tex, side: T.BackSide, depthWrite: false }),
);
shell.renderOrder = -200;
scene.add(shell);
function glowTexture() {
  let a = document.createElement("canvas");
  a.width = a.height = 128;
  let g = a.getContext("2d"),
    f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  [1, 0.62, 0.34, 0.15, 0.06, 0.02, 0].forEach((v, i) =>
    f.addColorStop(
      [0, 0.09, 0.19, 0.37, 0.57, 0.79, 1][i],
      "rgba(255,255,255," + v + ")",
    ),
  );
  g.fillStyle = f;
  g.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(a);
}
let glow = glowTexture();
function halo(parent, p, size, col, a) {
  let z = new T.Sprite(
    new T.SpriteMaterial({
      map: glow,
      color: col,
      opacity: a,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  z.position.copy(p);
  z.scale.set(size, size, 1);
  parent.add(z);
  return z;
}
function geo(p) {
  return new T.BufferGeometry().setFromPoints(p);
}
function dots(parent, p, col, size, alpha = 1, attenuate = true) {
  let z = new T.Points(
    geo(p),
    new T.PointsMaterial({
      color: col,
      size,
      opacity: alpha,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      sizeAttenuation: attenuate,
    }),
  );
  parent.add(z);
  return z;
}
function line(parent, p, col, alpha = 1) {
  let l = new T.Line(
    geo(p),
    new T.LineBasicMaterial({
      color: col,
      transparent: true,
      opacity: alpha,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  parent.add(l);
  return l;
}
const series = (n, fn) =>
  Array.from({ length: n }, (_, i) => fn(i / (n - 1), i));
let stars = new T.Group();
scene.add(stars);
for (let j = 0; j < 4; j++) {
  let p = series([7600, 4200, 1400, 300][j], () =>
    V()
      .setFromSphericalCoords(1, Math.acos(2 * rand() - 1), tau * rand())
      .multiplyScalar(145 + rand() * 48),
  );
  dots(
    stars,
    p,
    [0x83a6d9, 0xffffef, 0xfde5c3, 0xe3f7ff][j],
    [1, 1.3, 1.6, 2][j],
    [0.43, 0.67, 0.87, 1][j],
    false,
  );
  if (j === 3)
    for (let q of p.slice(0, 125))
      halo(stars, q, 2 + rand() * 4, rand() < 0.25 ? 0xffbe88 : 0x9fddff, 0.52);
}
let dust = dots(
  scene,
  series(3500, () => V(rand() * 110 - 55, rand() * 85 - 42, rand() * 110 - 55)),
  0xc4e6ff,
  0.045,
  0.58,
);
const W = [
  [
    "The Knot",
    "Topology",
    "#ffcf81",
    [0, 0.62, 0],
    1,
    "One loop or two?",
    "Follow the gold strand. Add one winding and look for a second colour.",
    "Windings",
    1,
    9,
    1,
    3,
    "A torus link wraps around a doughnut in two directions. One winding number stays at 2. The other is yours to change. The number of separate loops is the greatest common divisor of those two numbers. An odd choice gives one component. An even choice gives two. The initial (2, 3) curve is a trefoil knot.",
  ],
  [
    "The Tide",
    "Waves",
    "#70ede7",
    [-8.75, -0.4, -3],
    0.91,
    "Can waves erase each other?",
    "Shift one ripple until the whole surface goes flat. The two sources are still there.",
    "Phase shift",
    0,
    360,
    1,
    48,
    "Two equal waves with the same frequency and wave number add point by point. Their sum has amplitude 2|cos(φ/2)| times the amplitude of either wave. At 180° every peak meets a trough. The mesh shows the sum at each point.",
  ],
  [
    "The Web",
    "Graph theory",
    "#d3acff",
    [8.75, 0.3, -3],
    0.87,
    "How many links appear?",
    "Give every star a connection to every other star. Add one star and count the new links.",
    "Stars",
    3,
    20,
    1,
    10,
    "This is a complete graph. Each of n vertices meets n − 1 others. That counts every edge twice, so there are n(n − 1)/2 edges. Adding one vertex creates n new edges. Crossings in your view are not vertices.",
  ],
  [
    "The Bloom",
    "Patterns",
    "#ffaf93",
    [8, 4, 19],
    1,
    "When do spokes disappear?",
    "Turn the angle between successive seeds. Compare 120° with 137.5°.",
    "Turn per seed",
    110,
    160,
    0.1,
    137.5,
    "Seed k sits at radius proportional to √k, with angle k times your turn. Its height curves the disc into a shallow bowl. A turn of 120° repeats after three seeds. The golden angle is about 137.508°. The 137.5° setting approximates it, and repeats after 144 turns.",
  ],
  [
    "The Grove",
    "Recursion",
    "#a4edaf",
    [-10, -4, 17],
    1,
    "How does a tree unfold?",
    "Every branch splits into three smaller copies. Open the angle without adding a single branch.",
    "Branch angle",
    0,
    77,
    1,
    32,
    "Each branch gives rise to three children, each 0.69 times its length and equally spaced around its axis. With six rounds of branching, 1 + 3 + 9 + 27 + 81 + 243 + 729 = 1,093 branches are present, even when some overlap. This is a finite construction.",
  ],
];
const clamp = (x, a, b) => Math.max(a, Math.min(x, b)),
  mix = (a, b, t) => a + (b - a) * t,
  ease = (x) => x * x * (3 - 2 * x);
const group = (parent) => {
  const g = new T.Group();
  parent.add(g);
  return g;
};
const additive = {
  blending: T.AdditiveBlending,
  transparent: true,
  depthWrite: false,
};
function mist(g, p, color, size, opacity = 0.8) {
  let m = dots(g, p, color, size, opacity);
  m.material.map = glow;
  return m;
}
function beams(g, p, col, alpha) {
  let m = new T.LineSegments(
    geo(p),
    new T.LineBasicMaterial({ ...additive, color: col, opacity: alpha }),
  );
  g.add(m);
  return m;
}
function clear(g) {
  g.traverse((m) => {
    if (m.isInstancedMesh) m.dispose();
    if (m.userData.ownMap) m.material?.map?.dispose();
    m.geometry?.dispose();
    m.material?.dispose();
  });
  g.clear();
  g.userData = {};
}
function orb(g, p, r, col) {
  let m = new T.Mesh(
    new T.SphereGeometry(r, 16, 12),
    new T.MeshBasicMaterial({ color: col }),
  );
  m.position.copy(p);
  g.add(m);
  return m;
}
function arc(g, r, y, tint, op, tilt = 0) {
  let a = line(
    g,
    series(181, (u) => V(r * c(tau * u), y, r * s(tau * u))),
    tint,
    op,
  );
  a.rotation.x = tilt;
  return a;
}
const home = V(0, 0, 13.4),
  skyfield = group(scene);
shell.material.color.setRGB(0.86, 0.95, 1.27);
function planet(pos, r, tint, dir) {
  const sun = new T.Mesh(
    new T.SphereGeometry(r, 84, 48),
    new T.ShaderMaterial({
      uniforms: {
        tint: { value: new T.Color(tint) },
        star: { value: dir.normalize() },
      },
      vertexShader:
        "varying vec3 n;void main(){n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 n;uniform vec3 tint,star;
 void main(){vec3 v=normalize(n);float d=max(0.,dot(v,star));float bands=.85+.1*sin(v.y*164.+2.*sin(v.x*12.))+.07*sin(55.*v.y+sin(28.*v.x));
 float fr=pow(1.-abs(dot(v,normalize(cameraPosition-modelMatrix[3].xyz))),3.);
 gl_FragColor=vec4(vec3(.019,.032,.078)+tint*(d*bands*.84+fr*(.3+2.*d)),1.);}`.replace(
        "varying vec3 n;",
        "varying vec3 n;uniform mat4 modelMatrix;",
      ),
    }),
  );
  sun.position.copy(pos);
  skyfield.add(sun);
  halo(skyfield, pos, r * 6, tint, 0.24);
}
planet(V(-54, 30, -71), 11, 0x93d9ff, V(0.9, 0.38, -0.1));
planet(V(45, 28, 63), 15, 0xff9975, V(-1, 0.34, -0.24));
let distant = V(44, 23, -81);
halo(skyfield, distant, 40, 0xffad6b, 0.68);
halo(skyfield, distant, 10, 0xffe6c6, 1);
orb(skyfield, distant, 1.1, 0xfff8d5);
for (let ang of [0, pi / 2, 0.74, -0.74]) {
  let z = halo(skyfield, distant, 1, 0xffedcd, 0.85);
  z.scale.set(ang === 0 ? 36 : 11, 0.34, 1);
  z.material.rotation = ang;
}
let lane = group(skyfield);
for (let k = 0; k < 3; k++) {
  const band = series(4400, () => {
    let t = tau * rand(),
      r = 90 + rand() * 12;
    return V(r * c(t), 6 * s(3 * t) + 6 * (rand() + rand() - 1), r * s(t));
  });
  dots(lane, band, [0x97eaff, 0xffbb95, 0xcebbff][k], 0.28, 0.6);
}
lane.rotation.set(0.13, 0, -0.55);
W[0][3] = [-8.75, 0.12, -3];
W[1][3] = [-14, 2, 9];
W[2][3] = [15, -1, 9];
W.push(
  [
    "The Horizon",
    "Relativity",
    "#ffc58d",
    [0, 0.56, 0],
    1,
    "Can light escape?",
    "",
    "Impact parameter b / M",
    4.5,
    6.5,
    0.001,
    5.201,
    "The blue ray comes from infinity past a nonrotating black hole. Let u = M/r, with G = c = 1. Its path obeys u″ = 3u² − u, where primes mean derivatives with respect to the polar angle. At infinity u = 0 and u′ = M/b. The event horizon lies at r = 2M, the unstable circular light orbit at 3M. The capture boundary is b/M = 3√3 ≈ 5.196152. At exactly that value an incoming ray asymptotically approaches the circular orbit.",
  ],
  [
    "The Fold",
    "Four dimensions",
    "#97ebff",
    [8.75, 0.35, -3],
    0.95,
    "Can a cube turn inside out?",
    "",
    "Rotation in XW",
    0,
    180,
    1,
    0,
    "Each vertex of the tesseract has four coordinates, each +1 or −1. Two vertices share an edge exactly when one sign differs. Rotate the first and fourth coordinates through your chosen angle, then map (x, y, z, w) to 3(x, y, z)/(3 − w). The drawing has an overall scale factor. At 180°, the two colored cubes trade places. Every edge retains its original length in four dimensions even when its projection looks shorter.",
  ],
);
const CRITICAL = 3 * Math.sqrt(3);
function traceRay(b, step = 0.004) {
  // Integrate in polar angle, starting at past null infinity. Clip only the display.
  let u = 0,
    v = 1 / b,
    f = 0,
    err = 0,
    p = [],
    end = "",
    min = Infinity,
    exitAngle = null;
  const acc = (x) => x * (3 * x - 1);
  for (let k = 0; k < Math.ceil(35 / step); k++) {
    let a1 = acc(u),
      u2 = u + (step * v) / 2,
      v2 = v + (step * a1) / 2,
      u3 = u + (step * v2) / 2,
      v3 = v + (step * acc(u2)) / 2,
      u4 = u + step * v3,
      v4 = v + step * acc(u3);
    let prev = u;
    u += (step * (v + 2 * v2 + 2 * v3 + v4)) / 6;
    v += (step * (a1 + 2 * acc(u2) + 2 * acc(u3) + acc(u4))) / 6;
    f += step;
    err = Math.max(err, Math.abs(v * v + u * u - 2 * u * u * u - 1 / (b * b)));
    if (u <= 0) {
      end = "escape";
      exitAngle = f - step + (step * prev) / (prev - u);
      break;
    }
    if (u >= 0.5) {
      let t = f - step + (step * (0.5 - prev)) / (u - prev);
      p.push(V(-0.44 * c(t), 0.44 * s(t), 0));
      end = "capture";
      break;
    }
    min = Math.min(min, 1 / u);
    if (u >= 1 / 12) p.push(V((-0.22 * c(f)) / u, (0.22 * s(f)) / u, 0));
  }
  if (!end) throw new Error("Unresolved ray");
  let length = [0];
  for (let j = 1; j < p.length; j++)
    length[j] = length[j - 1] + p[j].distanceTo(p[j - 1]);
  const at = (t) => {
    let target = t * length.at(-1),
      lo = 0,
      hi = p.length - 1;
    while (hi - lo > 1) {
      let mid = (lo + hi) >> 1;
      if (length[mid] < target) lo = mid;
      else hi = mid;
    }
    return p[lo]
      .clone()
      .lerp(
        p[hi],
        clamp((target - length[lo]) / (length[hi] - length[lo]), 0, 1),
      );
  };
  return { p, end, min, err, exitAngle, at };
}
function updateRay(o) {
  let r = (o.ray = traceRay(o.x));
  o.track.geometry.dispose();
  o.track.geometry = geo(r.p);
  const a = o.dashes.geometry.attributes.position;
  for (let j = 0; j < a.count; j++) {
    let v = r.at(j / (a.count - 1));
    a.setXYZ(j, v.x, v.y, 0);
  }
  a.needsUpdate = true;
  o.dashes.geometry.computeBoundingSphere();
}
function horizon(o) {
  let g = o.g;
  let disk = group(g);
  disk.rotation.set(1.33, 0.04, 0.32);
  let hot = new T.Mesh(
    new T.RingGeometry(0.5, 2.38, 240, 8),
    new T.ShaderMaterial({
      uniforms: { clock: tick },
      side: T.DoubleSide,
      ...additive,
      vertexShader:
        "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 p;uniform float clock;
  void main(){float r=length(p.xy),a=atan(p.y,p.x)-clock*.56/pow(r,1.5);
  float q=r+.012*sin(6.*a+9.*r)+.006*sin(13.*a+24.*r);
  float grain=.49+.19*cos(q*93.+3.*sin(a*4.))+.16*cos(q*169.+a*5.)+.13*cos(q*278.);
  float light=(.65+grain)*pow(max(0.,1.-(r-.55)/1.83),2.)*(1.+.45*p.x/r);
  vec3 color=mix(vec3(1.,.26,.045),vec3(1.,.89,.59),exp(-3.*max(r-.67,0.)));
  gl_FragColor=vec4(color,light*smoothstep(.5,.62,r));}`,
    }),
  );
  disk.add(hot);
  let mistRing = mist(
    disk,
    series(4100, () => {
      let t = tau * rand(),
        r = 0.61 + 1.67 * rand() ** 1.5;
      return V(r * c(t), r * s(t), 0.085 * (rand() - 0.5));
    }),
    0xffac54,
    0.051,
    0.63,
  );
  for (let j = 0; j < 7; j++)
    arc(g, 0.66 + (j - 3) * 0.006, 0, 0xff963a, j === 3 ? 0.95 : 0.14, pi / 2);
  let bh = new T.Mesh(
    new T.SphereGeometry(0.44, 80, 54),
    new T.MeshBasicMaterial({ color: 0x010207 }),
  );
  g.add(bh);
  // The faint guide grid is planar, not a reconstruction of gravitational lensing.
  for (let j = 1; j <= 6; j++) arc(g, 0.44 * j, 0, 0xffb566, 0.15, pi / 2);
  for (let j = 0; j < 24; j++)
    line(
      g,
      [
        V(0.46 * c((j * pi) / 12), 0.46 * s((j * pi) / 12), 0),
        V(2.64 * c((j * pi) / 12), 2.64 * s((j * pi) / 12), 0),
      ],
      0xffa87b,
      0.125,
    );
  o.track = line(g, [V(), V(1)], 0x76ffff, 1);
  o.dashes = mist(
    g,
    series(820, () => V()),
    0x08dfff,
    0.088,
    0.85,
  );
  o.track.material.depthTest = false;
  o.track.renderOrder = 11;
  o.dashes.material.depthTest = false;
  o.dashes.renderOrder = 10;
  o.spark = group(g);
  orb(o.spark, V(), 0.032, 0xf2ffff);
  halo(o.spark, V(), 0.45, 0x39faff, 1.1);
  halo(o.spark, V(), 0.21, 0xffffff, 1);
  updateRay(o);
  o.animate = (t) => {
    mistRing.rotation.z = t * 0.31;
    o.spark.position.copy(
      o.ray.at(inside && current === 5 ? o.phase : (t * 0.125) % 1),
    );
  };
}
const corner = Array.from({ length: 16 }, (_, i) =>
  [0, 1, 2, 3].map((k) => (i & (1 << k) ? 1 : -1)),
);
function neighbor(i, j) {
  let d = i ^ j;
  return d !== 0 && (d & (d - 1)) === 0;
}
function rotate4([x, y, z, w], a) {
  return [x * c(a) - w * s(a), y, z, x * s(a) + w * c(a)];
}
function projected(x) {
  return corner.map((v) => {
    let [a, b, d, w] = rotate4(v, (x * pi) / 180);
    return V(a, b, d).multiplyScalar(2.38 / (3 - w));
  });
}
function updateFold(o) {
  let p = (o.points = projected(o.x));
  p.forEach((v, i) => o.lights[i].position.copy(v));
  o.bars.forEach(([i, j, b]) => {
    let diff = p[j].clone().sub(p[i]);
    b.position.copy(p[i]).lerp(p[j], 0.5);
    b.scale.y = diff.length();
    b.quaternion.setFromUnitVectors(V(0, 1, 0), diff.normalize());
  });
}
function fold(o) {
  let g = o.g;
  g.rotation.set(0.37, -0.43, 0.18);
  o.bars = [];
  o.lights = [];
  let rayColors = [0xffb775, 0x75eeff, 0xd3baff];
  for (let i = 0; i < 16; i++) {
    let node = group(g);
    o.lights.push(node);
    orb(node, V(), 0.041, 0xfffdfa);
    halo(node, V(), 0.63, rayColors[i >> 3], 1.2);
    for (let j = 0; j < i; j++)
      if (neighbor(i, j)) {
        let color = rayColors[(i ^ j) === 8 ? 2 : i >> 3];
        let m = group(g);
        o.bars.push([j, i, m]);
        for (let k = 0; k < 3; k++) {
          const rad = [0.011, 0.023, 0.052][k];
          let a = new T.Mesh(
            new T.CylinderGeometry(rad, rad, 1, 8),
            new T.MeshBasicMaterial({
              color,
              ...additive,
              opacity: [0.97, 0.2, 0.055][k],
            }),
          );
          m.add(a);
        }
      }
  }
  updateFold(o);
  let dotsAlong = mist(
    g,
    series(32, () => V()),
    0xb4ffff,
    0.15,
    1,
  );
  dotsAlong.frustumCulled = false;
  o.animate = (t) => {
    let a = dotsAlong.geometry.attributes.position;
    o.bars.forEach(([i, j], k) => {
      let v = o.points[i].clone().lerp(o.points[j], (k * 0.408 + t * 0.3) % 1);
      a.setXYZ(k, ...v.toArray());
    });
    a.needsUpdate = true;
  };
}

W[5][3] = [-10, 9, 16];
W[6][3] = [10, -9, 16];
W[0][3] = [0, 2, 27];
W.push(
  [
    "The String",
    "Vibration",
    "#ffca82",
    [0, 0.48, 0],
    1,
    "Where will you pluck?",
    "",
    "Pluck position",
    5,
    95,
    1,
    25,
    "The endpoints are fixed. Pulling at a fraction p of the length makes a triangular shape of unit height. The thin blue guide shows that target. The gold string uses its first 12 sine modes, released from rest. Mode n has coefficient 2 sin(nπp) / [π² n² p(1−p)]. The finite sum rounds the corner slightly.",
  ],
  [
    "The Choir",
    "Fourier analysis",
    "#8ce9ff",
    [-8.75, 0.1, -3],
    0.93,
    "Which notes go silent?",
    "",
    "Harmonic",
    1,
    12,
    1,
    2,
    "Each column has height proportional to the magnitude of one signed coefficient. Its horizontal wave shows that mode alone. The narrow ribbons above are mode shapes. Hollow circles mark missing tones. At the midpoint, sin(nπ/2) is zero for every even n. At one quarter, every fourth mode vanishes.",
  ],
  [
    "The Dial",
    "Complex numbers",
    "#d5baff",
    [8.75, 0.2, -3],
    0.95,
    "Can a circle sing?",
    "",
    "Extra phase",
    0,
    360,
    1,
    0,
    "The gold radius is a complex number of modulus 1. Its vertical coordinate is sin(θ). Starting at π/2 gives cos(2π n t + φ) after n turns per base period and an extra phase φ. The cyan curve shows the last base period, with the newest point at left. Multiply the unit trace by the selected signed coefficient to recover the tone.",
  ],
);
// The same normalized, unit-height pluck feeds the string, spectrum, phase plane and audio.
const modes = 12,
  fundamental = 110,
  halfSpan = 2.43;
function coeff(n, p) {
  if ((n * p) % 100 === 0) return 0;
  const a = p / 100;
  return (2 * s(n * pi * a)) / (pi * pi * n * n * a * (1 - a));
}
function chord(p) {
  return Array.from({ length: modes }, (_, j) => coeff(j + 1, p));
}
function stringAt(x, t, weights) {
  let y = 0;
  for (let i = 0; i < weights.length; i++)
    y += weights[i] * s((i + 1) * pi * x) * c(tau * (i + 1) * t);
  return y;
}
function triangle(x, p) {
  const a = p / 100;
  return x <= a ? x / a : (1 - x) / (1 - a);
}
let pluckAt = W[7][11],
  chosen = 2,
  phaseShift = 0,
  pluckTime = 0,
  pulling = false,
  partialSolo = false;
const palette = [
  "#ffcc7a",
  "#7ff7ff",
  "#ffc1c8",
  "#a7b3ff",
  "#e69fff",
  "#65fadc",
  "#ffc671",
  "#81eeff",
  "#ffbf9d",
  "#cccdff",
  "#92e6f4",
  "#ffcb88",
];
function segment(g, a, b, width, color, op = 1) {
  const d = b.clone().sub(a);
  let m = new T.Mesh(
    new T.CylinderGeometry(width, width, 1, 8),
    new T.MeshBasicMaterial({ color, ...additive, opacity: op }),
  );
  m.position.copy(a).lerp(b, 0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  m.scale.y = d.length();
  g.add(m);
  return m;
}
function drawLine(l, fn) {
  let a = l.geometry.attributes.position;
  for (let k = 0; k < a.count; k++) {
    let v = fn(k / (a.count - 1), k);
    a.setXYZ(k, v.x, v.y, v.z);
  }
  a.needsUpdate = true;
  l.frustumCulled = false;
}
function blank(g, n, col, opacity = 1) {
  return line(
    g,
    series(n, () => V()),
    col,
    opacity,
  );
}
function bead(g, col, r = 0.045) {
  let a = group(g);
  orb(a, V(), r, 0xffffff);
  halo(a, V(), r * 14, col, 0.91);
  halo(a, V(), r * 5, col, 1);
  return a;
}
function textTag(g, str, size, pos, color = "#ebfaff") {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 96;
  const ctx = cv.getContext("2d");
  ctx.font = "500 53px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(str, 128, 48);
  let tx = new T.CanvasTexture(cv);
  tx.colorSpace = T.SRGBColorSpace;
  const m = new T.Sprite(
    new T.SpriteMaterial({
      map: tx,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    }),
  );
  m.scale.set((size * 256) / 96, size, 1);
  m.position.copy(pos);
  g.add(m);
  return m;
}
function lyre(o) {
  const g = o.g;
  for (let sign of [-1, 1]) {
    const x = sign * halfSpan;
    segment(g, V(x, -1.34), V(x, 1.34), 0.013, 0xffd69a);
    for (let y of [-1.34, 0, 1.34])
      bead(g, 0xffbe6c, y ? 0.026 : 0.067).position.set(x, y, 0);
    for (let j = 0; j < 4; j++) {
      let hoop = arc(g, 0.11 + j * 0.055, 0, o.tint, 0.8 - j * 0.16);
      hoop.rotation.z = pi / 2;
      hoop.position.x = x;
    }
  }
  for (let j = 0; j < 8; j++) {
    const h = 1.48 + j * 0.039;
    line(
      g,
      series(125, (t) =>
        V(halfSpan * c(t * tau), h * s(t * tau), -0.18 - j * 0.032),
      ),
      o.tint,
      0.38 - j * 0.036,
    );
  }
  const ghost = blank(g, 221, "#a3ecff", 0.45),
    sum = blank(g, 221, "#fff5d8", 1);
  const aura = mist(
    g,
    series(221, () => V()),
    o.tint,
    0.155,
    0.98,
  );
  aura.frustumCulled = false;
  const trails = Array.from({ length: 18 }, (_, j) =>
    blank(
      g,
      141,
      new T.Color("#ff9d59").lerp(new T.Color("#678bff"), j / 18),
      0.56 - j * 0.026,
    ),
  );
  const handle = bead(g, 0xff9f49, 0.07);
  const anchor = bead(g, 0x93dfff, 0.035);
  for (let j = 1; j < 10; j++)
    line(
      g,
      [V(halfSpan * (j / 5 - 1), -0.065), V(halfSpan * (j / 5 - 1), 0.065)],
      "#9ccedf",
      0.6,
    );
  line(g, [V(-halfSpan, 0), V(halfSpan, 0)], "#75d8f6", 0.37);
  let lastP = -1,
    A = [];
  o.animate = (t) => {
    if (lastP !== pluckAt) {
      A = chord(pluckAt);
      lastP = pluckAt;
      drawLine(ghost, (x) =>
        V(halfSpan * (2 * x - 1), 1.26 * triangle(x, pluckAt), 0),
      );
    }
    let u = (t - pluckTime) * 0.17,
      mid = pluckAt / 100,
      xf = halfSpan * (2 * mid - 1);
    function at(x, r = 0) {
      return V(
        halfSpan * (2 * x - 1),
        1.26 * (pulling ? triangle(x, pluckAt) : stringAt(x, u - r, A)),
        -r * 2.35,
      );
    }
    drawLine(sum, (x) => at(x));
    drawLine(aura, (x) => at(x));
    handle.position.copy(at(mid));
    anchor.position.set(xf, 1.26, 0);
    trails.forEach((l, j) => {
      l.visible = !pulling;
      if (!pulling) drawLine(l, (x) => at(x, (j + 1) * 0.018));
    });
  };
}
function spectrum(o) {
  const g = o.g;
  for (let j = 0; j < 4; j++)
    line(
      g,
      [V(-2.48, -1.04 + j * 0.77), V(2.48, -1.04 + j * 0.77)],
      0x8db3df,
      0.22,
    );
  const bars = palette.map((col, i) => {
    let root = group(g),
      x = (i - 5.5) * 0.406;
    root.position.set(x, -1.04, 0);
    let pillar = group(root);
    const channel = segment(root, V(0, 0), V(0, 1.58), 0.003, col, 0.24);
    const accent = arc(root, 0.068, 0, col, 0.7, pi / 2);
    for (let j = 0; j < 8; j++)
      segment(
        pillar,
        V(0.074 * c((tau * j) / 8), 0, 0.074 * s((tau * j) / 8)),
        V(0.074 * c((tau * j) / 8), 1, 0.074 * s((tau * j) / 8)),
        0.007,
        col,
        0.89,
      );
    const ball = bead(root, col, 0.034);
    const ring = arc(root, 0.155, 0, col, 1, pi / 2);
    ring.position.y = -0.28;
    const tag = textTag(root, String(i + 1), 0.26, V(0, -0.28, 0), col);
    const wave = blank(root, 109, col, 0.82);
    wave.position.y = 2.21;
    return { root, ball, pillar, ring, tag, wave, accent };
  });
  o.bars = bars;
  let lineSum = blank(g, 241, 0xffffff, 0.87);
  let last = "";
  o.animate = (t) => {
    const A = chord(pluckAt),
      sig = pluckAt + "-" + chosen;
    if (last !== sig) {
      bars.forEach(({ pillar, ball, ring, tag, wave, accent }, i) => {
        const h = Math.abs(A[i]) * 2.45;
        pillar.scale.y = h;
        ball.position.y = h;
        ball.visible = h > 0;
        accent.visible = !h;
        ring.visible = chosen === i + 1;
        tag.material.opacity = ring.visible ? 1 : 0.76;
        pillar.visible = h > 0;
        wave.visible = h > 0;
      });
      last = sig;
    }
    bars.forEach(({ wave }, j) => {
      if (wave.visible)
        drawLine(wave, (u) =>
          V(
            0.128 *
              s(pi * u * (j + 1)) *
              c(tau * (j + 1) * (t - pluckTime) * 0.17),
            0.71 * (u - 0.5),
            0,
          ),
        );
    });
    let b = A[chosen - 1];
    drawLine(lineSum, (u) =>
      V(
        4.7 * (u - 0.5),
        -0.19 +
          1.1 *
            b *
            s(chosen * pi * u) *
            c(tau * chosen * (t - pluckTime) * 0.17),
        0.22,
      ),
    );
  };
}
function phasor(o) {
  const g = o.g;
  const base = V(-1.36, 0, 0),
    wheel = group(g);
  wheel.position.copy(base);
  const dialHalo = mist(
    wheel,
    series(1257, (u, i) => V(c(tau * u), s(tau * u), 0)),
    0x70cfff,
    0.049,
    0.34,
  );
  const sweep = mist(
    wheel,
    series(80, () => V()),
    0xffde98,
    0.062,
    0.61,
  );
  for (let j = 0; j < 4; j++) {
    const r = (j + 1) * 0.25;
    line(
      wheel,
      series(193, (u) => V(r * c(tau * u), r * s(tau * u))),
      0x92d6ff,
      j === 3 ? 0.95 : 0.23,
    );
  }
  for (let j = 0; j < 60; j++) {
    let a = (j * tau) / 60;
    line(
      wheel,
      [V(c(a), s(a)), V(1.05 * c(a), 1.05 * s(a))],
      0xa7c6ff,
      j % 5 ? 0.4 : 0.9,
    );
  }
  line(wheel, [V(-1.22, 0), V(1.22, 0)], 0xbacdee, 0.62);
  line(wheel, [V(0, -1.18), V(0, 1.18)], 0xbacdee, 0.62);
  textTag(wheel, "i", 0.31, V(0, 1.32));
  textTag(wheel, "1", 0.27, V(1.13, -0.17));
  line(g, [V(-0.17, 0), V(2.62, 0)], 0x8bb4ff, 0.52);
  const arm = blank(wheel, 2, 0xffde96),
    head = bead(wheel, 0xffd682, 0.051),
    join = blank(g, 2, 0xffe399, 0.79);
  const pen = bead(g, 0x8bfffd, 0.044);
  const helix = Array.from({ length: 21 }, (_, j) =>
    blank(
      g,
      321,
      new T.Color("#6ffbff").lerp(new T.Color("#bf7dfb"), j / 20),
      0.81 - j * 0.034,
    ),
  );
  const haze = mist(
    g,
    series(341, () => V()),
    0x60dcff,
    0.074,
    0.57,
  );
  o.animate = (t) => {
    let theta = phaseAngle(t),
      p = V(c(theta), s(theta), 0),
      q = V(-0.13, p.y, 0);
    head.position.copy(p);
    pen.position.copy(q);
    drawLine(sweep, (u) => p.clone().multiplyScalar(u));
    drawLine(arm, (u) => p.clone().multiplyScalar(u));
    drawLine(join, (u) => p.clone().add(base).lerp(q, u));
    function wave(u, j) {
      let a = theta - tau * chosen * u;
      return V(-0.13 + u * 2.66, s(a), -j * 0.049 * (1 + c(a)));
    }
    helix.forEach((l, j) => drawLine(l, (u) => wave(u, j)));
    drawLine(haze, (u) => wave(u, 0));
  };
}
function phaseAngle(t) {
  return (
    pi / 2 + tau * chosen * (t - pluckTime) * 0.17 + (phaseShift * pi) / 180
  );
}

// A rigid change of basis frames the string and its two neighbors on arrival.
const cloud = Relations.worldLayout().map((p) => V(...p));
const back = cloud[8]
  .clone()
  .normalize()
  .add(cloud[1].clone().normalize())
  .normalize()
  .negate();
const right = cloud[8]
  .clone()
  .normalize()
  .sub(cloud[1].clone().normalize())
  .normalize();
const upAxis = back.clone().cross(right);
const skyPositions = cloud.map((p) =>
  V(p.dot(right), p.dot(upAxis), p.dot(back)),
);
const worlds = W.map((w, i) => {
  let root = group(scene),
    spin = group(root),
    g = group(spin),
    base = group(root);
  root.position.copy(skyPositions[i]);
  root.scale.setScalar(w[4]);
  root.rotation.y = Math.atan2(
    home.x - root.position.x,
    home.z - root.position.z,
  );
  let tint = w[2],
    aura = halo(root, V(), 11, tint, 0.26);
  base.position.y = -2.51;
  for (let j = 0; j < 4; j++)
    arc(base, 1.8 + j * 0.27, 0, tint, j === 2 ? 0.55 : 0.18);
  mist(
    base,
    series(1650, () => {
      let a = tau * rand(),
        r = 1.6 + rand() ** 2 * 1.35;
      return V(r * c(a), rand() * 0.16, r * s(a));
    }),
    tint,
    0.105,
    0.7,
  );
  for (let j = 0; j < 3; j++)
    halo(
      base,
      V(2.35 * s(j * 2.08), 0.02, 2.35 * c(j * 2.08)),
      0.77,
      tint,
      0.95,
    );
  let label = document.createElement("button");
  label.style.setProperty("--tone", tint);
  label.innerHTML = "<span>" + w[0] + "</span><small>" + w[1] + "</small>";
  label.onclick = () => travel(i, false);
  $("views").append(label);
  return {
    root,
    spin,
    g,
    base,
    aura,
    label,
    tint,
    x: w[11],
    yaw: 0,
    tilt: 0,
    turn: 0,
    phase: 0,
    offsets: [],
    animate: null,
  };
});
const paths = group(scene);
const bridges3d = Relations.bridges.map(([i, j, reason]) => {
  const a = skyPositions[i],
    b = skyPositions[j],
    v = b.clone().sub(a).normalize();
  const across = v
      .clone()
      .cross(V(0, 1, 0))
      .normalize(),
    normal = v.clone().cross(across);
  const tunnel = group(paths),
    mid = a.clone().lerp(b, 0.5).addScaledVector(normal, 1.3);
  const path = new T.QuadraticBezierCurve3(a, mid, b);
  const ink = W[i]?.[2] || "#95eeff";
  const stream = line(tunnel, path.getPoints(80), ink, 0.18);
  const particles = mist(
    tunnel,
    series(40, () => V()),
    ink,
    0.15,
    0.78,
  );
  particles.frustumCulled = false;
  for (let h of [-1, 1]) {
    const strand = line(
      tunnel,
      series(90, (t) =>
        path
          .getPoint(t)
          .addScaledVector(across, h * 0.34 * s(3 * pi * t))
          .addScaledVector(normal, h * 0.34 * c(3 * pi * t)),
      ),
      ink,
      0.12,
    );
  }
  return { i, j, path, tunnel, stream, particles, reason };
});
function flowLinks() {
  if (cruise) return;
  for (let { i, j, path, tunnel, stream, particles } of bridges3d) {
    tunnel.visible = !!(
      bodies[i].visible &&
      bodies[j].visible &&
      (pilot || (j < 10 && i < 10))
    );
    if (!tunnel.visible) continue;
    const focus = pilot?.focus ?? (current < 0 ? 7 : current);
    const lit = focus === i || focus === j;
    stream.material.opacity = lit ? 0.6 : 0.08;
    particles.visible = lit;
    if (!lit) continue;
    const a = particles.geometry.attributes.position;
    for (let q = 0; q < 40; q++) {
      const x = (q / 40 + time * 0.13) % 1,
        p = path.getPoint(focus === i ? x : 1 - x);
      a.setXYZ(q, p.x, p.y, p.z);
    }
    a.needsUpdate = true;
  }
}
let tick = { value: 0 },
  knotTrack;
function knot(o) {
  const g = o.g,
    q = o.x,
    count = q % 2 ? 1 : 2;
  for (let h = 0; h < count; h++) {
    const col = h ? "#62dfff" : o.tint;
    function center(t) {
      let a = (t * 2) / count,
        b = (t * q) / count + h * pi;
      return V(
        (1.41 + 0.66 * c(b)) * c(a),
        (1.41 + 0.66 * c(b)) * s(a),
        0.78 * s(b),
      );
    }
    let path = series(501, (u) => center(tau * u));
    path.pop();
    const curve = new T.CatmullRomCurve3(path, true);
    curve.arcLengthDivisions = 1450;
    let tube = new T.TubeGeometry(curve, 600, 0.183, 32, true);
    const mat = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { clock: tick, ink: { value: new T.Color(col) } },
      vertexShader: `varying vec2 v;varying vec3 n;varying vec3 eye;
 void main(){v=uv;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);eye=-p.xyz;gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec2 v;varying vec3 n,eye;uniform float clock;uniform vec3 ink;
 float trace(float x,float w){float f=abs(fract(x+.5)-.5);return 1.-smoothstep(w,w+fwidth(x),f);}
 void main(){float u=v.x;float a=v.y+u*3.;float l=dot(normalize(n),normalize(eye));float rim=pow(1.-abs(l),2.);
 float pulse=pow(.5+.5*cos(6.28318*(u*7.-clock*.5)),12.);float fine=trace(a*24.,.019);float rail=trace(a*6.,.017);
 float rings=trace(u*92.,.008);float windows=trace(u*23.,.024);
 float power=.17+rim*.47+rail*.46+fine*.22+rings*.22+pulse*.44;
 if(!gl_FrontFacing){power=.065+fine*.32+rail*.94+windows*.86+pulse*.31+trace(u*4.-clock*.16,.004)*.85;}
 vec3 color=vec3(.025,.037,.086)+ink*power+(!gl_FrontFacing?vec3(.045,.15,.28)*(.55+.45*cos(62.8318*(v.y+u*3.-clock*.04))):vec3(0.))+vec3(1.,.92,.76)*(pow(rim,2.)*.5+rail*pulse*.9);
 gl_FragColor=vec4(color,1.);}`,
    });
    g.add(new T.Mesh(tube, mat));
    if (!h)
      knotTrack = {
        curve,
        frames: curve.computeFrenetFrames(800, true).normals,
      };
    let sparks = series(2100, () => {
      let t = rand() * tau;
      return center(t).add(
        V().setFromSphericalCoords(
          0.195 + rand() ** 4 * 0.41,
          Math.acos(2 * rand() - 1),
          tau * rand(),
        ),
      );
    });
    mist(g, sparks, col, 0.026, 0.64);
  }
  g.rotation.set(0.36, 0, -0.44);
}
function tide(o) {
  const g = o.g,
    phase = { value: (o.x * pi) / 180 };
  o.phaseRef = phase;
  const vertexShader = `uniform float clock,phi;varying float y;varying vec2 p;
 void main(){p=position.xz;float d=length(p);y=.215*(sin(5.*d-clock*1.8)+sin(5.*d-clock*1.8+phi));gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,y,position.z,1.);}`;
  const m = new T.Mesh(
    new T.PlaneGeometry(5.3, 5.3, 148, 148).rotateX(-pi / 2),
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { clock: tick, phi: phase },
      vertexShader,
      fragmentShader: `varying float y;varying vec2 p;
 void main(){float r=length(p);if(r>2.6)discard;vec2 h=abs(fract(p*10.+.5)-.5)/max(fwidth(p*10.),vec2(.0001));
 float l=1.-smoothstep(.05,1.,min(h.x,h.y));float h2=pow(.54+.9*y,4.);
 gl_FragColor=vec4(vec3(.018,.1,.19)+vec3(.05,.36,.41)*(.42+.75*y)+vec3(.25,.78,.85)*(l*.72+h2*.67)+vec3(.3,.4,.5)*pow(l,6.),1.);}`,
    }),
  );
  g.add(m);
  g.rotation.x = 0.52;
  let p = series(3800, () => {
    let a = tau * rand(),
      r = 2.58 * Math.sqrt(rand());
    return V(r * c(a), 0, r * s(a));
  });
  const part = new T.Points(
    geo(p),
    new T.ShaderMaterial({
      ...additive,
      uniforms: { clock: tick, phi: phase },
      vertexShader: vertexShader
        .replace("position.x,y,position.z", "position.x,y+.018,position.z")
        .replace("1.);}", "1.);gl_PointSize=clamp(7./gl_Position.w,1.,5.);}"),
      fragmentShader: "void main(){gl_FragColor=vec4(.8,1.,1.,.7);}",
    }),
  );
  g.add(part);
}
function web(o) {
  let n = o.x,
    g = o.g,
    pts = [],
    stars = [],
    lines = [];
  for (let i = 0; i < n; i++) {
    let y = 1 - (2 * i + 1) / n,
      r = Math.sqrt(1 - y * y),
      p = V(r * c(i * 2.4), y, r * s(i * 2.4)).multiplyScalar(2.03);
    if (o.offsets[i]) p.copy(o.offsets[i]);
    pts.push(p);
    let star = group(g);
    star.position.copy(p);
    stars.push(star);
    orb(star, V(), 0.06, 0xfffaff);
    halo(star, V(), 1.1, o.tint, 0.96);
    halo(star, V(), 0.4, 0xffffff, 0.91);
    for (let j = 0; j < i; j++)
      if (!o.cube || neighbor(i, j)) lines.push(pts[j], p);
  }
  let threads = beams(g, lines, o.tint, Math.min(0.92, 7 / n)),
    trail = mist(
      g,
      lines.filter((_, k) => k % 2 === 0),
      0xeed4ff,
      0.19,
      0.95,
    );
  o.web = { pts, stars, lines, threads };
  o.animate = (t) => {
    let a = trail.geometry.attributes.position;
    for (let i = 0; i < lines.length; i += 2) {
      let u = (i * 0.123 + t * 0.19) % 1,
        p = lines[i],
        q = lines[i + 1];
      a.setXYZ(i / 2, mix(p.x, q.x, u), mix(p.y, q.y, u), mix(p.z, q.z, u));
    }
    a.needsUpdate = true;
  };
}
function bloom(o) {
  let g = o.g,
    N = 680,
    inst = new T.InstancedMesh(
      new T.IcosahedronGeometry(0.048, 1),
      new T.MeshBasicMaterial(),
      N,
    ),
    p = [],
    glints = [];
  for (let k = 0; k < N; k++) {
    const u = k / (N - 1),
      a = (k * o.x * pi) / 180,
      r = 2.16 * Math.sqrt(u),
      v = V(r * c(a), r * s(a), 0.87 - 1.6 * u);
    p.push(v);
    inst.setMatrixAt(
      k,
      new T.Matrix4()
        .makeRotationZ(a)
        .scale(V(1.45, 0.84, 1))
        .setPosition(v),
    );
    inst.setColorAt(k, new T.Color("#fff3bc").lerp(new T.Color("#f34861"), u));
    glints.push(v.clone().add(V(0, 0, 0.043)));
  }
  g.add(inst);
  mist(g, p, 0xff624c, 0.41, 0.42);
  mist(g, glints, 0xfff6d5, 0.055, 0.95);
  g.rotation.set(0.5, 0, 0.15);
}
function tree(o) {
  let g = o.g,
    paths = [],
    tips = [],
    wood = [],
    leaves = [];
  function branch(p, d, l, n) {
    let end = p.clone().addScaledVector(d, l);
    paths.push(p, end);
    if (n >= 3) wood.push(p, end);
    if (!n) {
      tips.push(end);
      return;
    }
    let u = V(1, 0, 0).applyQuaternion(
      new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d),
    );
    for (let j = 0; j < 3; j++) {
      let b = (o.x * pi) / 180;
      branch(
        end,
        d
          .clone()
          .multiplyScalar(c(b))
          .addScaledVector(
            u.clone().applyAxisAngle(d, (j * tau) / 3 + n * 0.46),
            s(b),
          )
          .normalize(),
        l * 0.69,
        n - 1,
      );
    }
  }
  branch(V(0, -1.7, 0), V(0, 1, 0), 1.2, 6);
  beams(g, paths, 0xa5fdd0, 0.85);
  mist(g, tips, 0x6effb8, 0.22, 0.52);
  mist(g, tips, 0xffedaa, 0.065, 0.96);
  for (let i = 0; i < wood.length; i += 2) {
    let d = wood[i + 1].clone().sub(wood[i]),
      l = d.length(),
      a = new T.Mesh(
        new T.CylinderGeometry(0.02 * l, 0.045 * l, l, 6),
        new T.MeshBasicMaterial({ color: 0xb8e6bd }),
      );
    a.position.copy(wood[i]).lerp(wood[i + 1], 0.5);
    a.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    g.add(a);
  }
}
function build(i) {
  let o = worlds[i];
  clear(o.g);
  o.g.rotation.set(0, 0, 0);
  o.animate = null;
  [knot, tide, web, bloom, tree, horizon, fold, lyre, spectrum, phasor][i](o);
}
worlds.forEach((o, i) => build(i));
const trailField = group(cam);
scene.add(cam);
let rays = [],
  radii = [];
for (let i = 0; i < 620; i++) {
  let a = tau * rand(),
    r = 0.11 + rand() ** 1.5 * 1.1;
  radii.push([r * c(a), r * s(a), rand()]);
  rays.push(V(), V());
}
const streak = beams(trailField, rays, 0xdde8ff, 0);
streak.frustumCulled = false;
function warp(t) {
  streak.visible = t > 0 && t < 1;
  if (!streak.visible) return;
  let z = s(pi * t) ** 2,
    a = streak.geometry.attributes.position;
  streak.material.opacity = z * 0.58;
  radii.forEach(([x, y, d], i) => {
    let r = (d + t * 1.92) % 1,
      f = 0.3 + r * r * 1.16,
      g = f * (1 + 0.2 * z * r);
    a.setXYZ(i * 2, x * f, y * f, -1);
    a.setXYZ(i * 2 + 1, x * g, y * g, -1);
  });
  a.needsUpdate = true;
}
const tideSun = group(worlds[1].root);
tideSun.position.set(0, 0.65, -3.6).applyAxisAngle(V(1, 0, 0), 0.52);
halo(tideSun, V(), 4, 0xff916d, 0.92);
orb(tideSun, V(), 0.28, 0xfff0c4);
for (let r of [0.36, 0.46, 0.99]) arc(tideSun, r, 0, 0xffd49d, 0.54, pi / 2);
const groveMotes = mist(
  worlds[4].root,
  series(1450, () => V(rand() * 5 - 2.5, rand() * 4 - 2, rand() * 5 - 2.5)),
  0xffda73,
  0.062,
  0.77,
);
const flowers = group(worlds[3].root);
for (let j = 0; j < 3; j++) {
  let petals = series(1700, () => {
    let t = rand() * tau,
      r = 2.28 + 0.17 * c(13 * t + j * 0.53);
    return V(r * c(t), r * s(t), -0.65 + 0.37 * s(t * 8 + j));
  });
  dots(flowers, petals, 0xff9467, 0.013, 0.48);
}
let clockSound = null,
  master,
  osc = [],
  audioOn = false;
function tone(i, x = 0) {
  quiet(i);
  if (i >= 7) return;
  if (!audioOn) return;
  let t = clockSound.currentTime,
    base = [110, 146.83, 164.81, 130.81, 98, 73.42, 196][i] || 82.41;
  osc.forEach((v, j) =>
    v.frequency.setTargetAtTime(base * [1, 1.5, 2.006, 3][j], t, 1),
  );
  chime(base * 2 * Math.pow(2, [0, 3, 5, 7, 10][Math.floor(x * 4.99)] / 12));
}
function chime(hz) {
  if (!audioOn) return;
  const t = clockSound.currentTime,
    m = clockSound.createOscillator(),
    v = clockSound.createGain();
  m.frequency.value = hz;
  v.gain.setValueAtTime(0, t);
  v.gain.linearRampToValueAtTime(0.11, t + 0.022);
  v.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
  m.connect(v).connect(master);
  m.start(t);
  m.stop(t + 1.7);
}
$("sound").onclick = async () => {
  if (!clockSound) {
    clockSound = new AudioContext();
    master = clockSound.createGain();
    master.gain.value = 0;
    master.connect(clockSound.destination);
    for (let j = 0; j < 4; j++) {
      let v = clockSound.createOscillator(),
        a = clockSound.createGain(),
        p = clockSound.createStereoPanner();
      p.pan.value = j % 2 ? 0.48 : -0.48;
      v.frequency.value = 110 * [1, 1.5, 2.006, 3][j];
      a.gain.value = [0.18, 0.082, 0.064, 0.03][j];
      v.vol = a.gain.value;
      v.level = a;
      v.connect(a).connect(p).connect(master);
      v.start();
      osc.push(v);
    }
  }
  await clockSound.resume();
  audioOn = !audioOn;
  $("sound").textContent = audioOn ? "Sound on" : "Sound off";
  master.gain.setTargetAtTime(audioOn ? 0.28 : 0, clockSound.currentTime, 0.12);
  tone(current);
  if (audioOn && current >= 7) strike(current !== 7);
  if (current >= 7 && !flight) musicControls();
};
let current = -1,
  inside = false,
  flight = null,
  time = 0,
  stopped = matchMedia("(prefers-reduced-motion: reduce)").matches,
  auto = false,
  until = 0;
let zoom = 1,
  offset = 0,
  yaw = 0,
  pitch = 0,
  held = null,
  mobile = false,
  low = false,
  walk = 0,
  keys = new Set(),
  lastTone = -1,
  lookX = 0,
  lookY = 0;
const dives = [
  "Ride the strand",
  "Skim the tide",
  "Fly through",
  "Enter the spiral",
  "Into the canopy",
];
const cues = [
  "Drag sideways to change the winding number. Watch one strand become two.",
  "Drag sideways to shift one wave. Can you flatten the entire sea?",
  "Drag a star. Its connections follow it. Change the count to build a new network.",
  "Sweep sideways to turn each seed a little further than its neighbour.",
  "Slide sideways to unfold every fork at once.",
];
const goals = [
  "Find two loops",
  "Find zero amplitude",
  "Find exactly 66 links",
  "Find three spokes",
  "Make all branches overlap",
];
const solved = [
  (v) => v % 2 === 0,
  (v) => v === 180,
  (v) => v === 12,
  (v) => v === 120,
  (v) => v === 0,
];
const note = [
  "Each component follows a closed path. You fly through the gold one.",
  "The mesh is the sum of the waves. The distant sun is a point of reference.",
  "The stars are the vertices. A crossing of beams makes no new vertex.",
  "Follow the bowl from within. Look for radial spokes as the angle changes.",
  "The lights at the tips are the final generation. Drifting fireflies are scenery.",
];
dives.push("Follow the ray", "Fly inside");
cues.push(
  "Move the blue ray. A tiny change in its approach can decide whether it escapes.",
  "Turn the cube through the fourth dimension. Make the inner and outer colors exchange places.",
);
goals.push(
  "Find the smallest escaping setting",
  "Exchange the two colored cubes",
);
solved.push(
  (v) => v === 5.197,
  (v) => v === 180,
);
note.push(
  'The blue overlay follows the selected ray. The number b describes the offset of its incoming line from the center, in units of M. The plotted orbit uses fourth-order Runge–Kutta integration, shown out to 12M. The orange circle marks 3M. The disk and sky are artistic, without simulated lensing. The camera trails the ray at illustrative speed. <a target="_blank" rel="noopener" href="https://www.cita.utoronto.ca/~pfeiffer/Courses/17_GR2/Pfeiffer.pdf">Relativity notes</a>.',
  'In The Web, a vertex may move independently of the projection. To reconstruct the original shape, carry the cube over again. <a target="_blank" rel="noopener" href="https://mathworld.wolfram.com/Tesseract.html">Tesseract reference</a>.',
);
$("replay").onclick = () => {
  manual();
  worlds[5].phase = 0;
  stopped = false;
  ui();
};
const act = $("act"),
  swap = $("swap");
function extras() {
  let o = worlds[current];
  act.hidden = ![2, 5, 6].includes(current);
  swap.hidden = current !== 5 && current !== 2;
  if (current === 5) {
    act.textContent = "5.196 · inward";
    swap.textContent = "5.197 · outward";
    $("value").textContent = o.x.toFixed(3);
    $("out").textContent =
      o.ray.end === "capture"
        ? "Captured at r = 2M"
        : "Escapes · deflection " +
          (((o.ray.exitAngle - pi) * 180) / pi).toFixed(1) +
          "°";
  }
  if (current === 6) act.textContent = "Carry into The Web →";
  if (current === 2) {
    act.textContent = o.cube ? "Show all 120 links" : "Use 32 cube edges";
    swap.textContent = "Return to 4D";
    if (o.cube) {
      $("out").textContent = "32 edges · 4 per vertex";
      $("task").textContent =
        "Drag a vertex. The same four edges stay attached.";
      $("question").textContent = "What survives the journey?";
      $("cue").textContent =
        "These are the 16 corners of your projected cube. Add the other 88 links, then switch back.";
    }
  }
}
function importFold() {
  let a = worlds[2],
    b = worlds[6];
  a.x = 16;
  a.cube = true;
  a.offsets = b.points.map((v) => v.clone().applyQuaternion(b.g.quaternion));
  build(2);
}
act.onclick = () => {
  manual();
  if (current === 7) {
    travel(8);
    return;
  }
  if (current === 8) {
    travel(9);
    return;
  }
  if (current === 9) {
    travel(8);
    return;
  }
  if (current === 5) change(5.196);
  if (current === 6) {
    importFold();
    travel(2, false);
    return;
  }
  if (current === 2) {
    let o = worlds[2];
    if (o.x !== 16) importFold();
    else {
      o.cube = !o.cube;
      build(2);
    }
    ui();
  }
};
swap.onclick = () => {
  if (current === 7) {
    change(50);
    strike();
    return;
  }
  if (current >= 8) {
    travel(7);
    return;
  }
  if (current === 5) change(5.197);
  else travel(6, false);
};

let voice = null,
  lastStrike = -2;
function strike(solo = false, resetTime = true) {
  if (resetTime) pluckTime = time;
  if (!audioOn || !clockSound) return;
  const t = clockSound.currentTime;
  if (voice) {
    if (voice.gain.cancelAndHoldAtTime) voice.gain.cancelAndHoldAtTime(t);
    else voice.gain.cancelScheduledValues(t);
    voice.gain.setTargetAtTime(0, t, 0.009);
  }
  const A = chord(pluckAt),
    amp = clockSound.createGain();
  voice = amp;
  amp.connect(master);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(1, t + 0.009);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + 4.3);
  const real = new Float32Array(modes + 1),
    imag = new Float32Array(modes + 1);
  for (let i = 0; i < modes; i++) {
    if (solo && i + 1 !== chosen) continue;
    const phase = current === 9 ? (phaseShift * pi) / 180 : 0;
    real[i + 1] = A[i] * c(phase);
    imag[i + 1] = -A[i] * s(phase);
  }
  if (!real.some(Boolean) && !imag.some(Boolean)) {
    amp.disconnect();
    return;
  }
  const src = clockSound.createOscillator();
  src.frequency.value = fundamental;
  src.setPeriodicWave(
    clockSound.createPeriodicWave(real, imag, { disableNormalization: true }),
  );
  src.connect(amp);
  src.start(t + 0.003);
  src.stop(t + 4.36);
  src.onended = () => {
    amp.disconnect();
    if (voice === amp) voice = null;
  };
}
function quiet(i) {
  if (!clockSound) return;
  osc.forEach((v) =>
    v.level.gain.setTargetAtTime(
      i >= 7 ? 0 : v.vol,
      clockSound.currentTime,
      0.055,
    ),
  );
  if (i < 7 && voice) {
    let t = clockSound.currentTime;
    voice.gain.cancelScheduledValues(t);
    voice.gain.setTargetAtTime(0, t, 0.03);
  }
}
function chooseAt(e) {
  const g = worlds[current].g;
  const r = cursor(e.clientX, e.clientY)
    .clone()
    .applyMatrix4(g.matrixWorld.clone().invert());
  return r.intersectPlane(new T.Plane(V(0, 0, 1), 0), V());
}
function setPoint(pt) {
  if (current === 7) {
    pulling = true;
    change(Math.round((100 * (pt.x / halfSpan + 1)) / 2));
  } else if (current === 8) change(Math.round(pt.x / 0.406 + 6.5));
  else if (current === 9) {
    let angle = Math.atan2(pt.y, pt.x + 1.36);
    change((((angle - pi / 2) * 180) / pi + 360) % 360);
  }
}
function musicControls() {
  let i = current;
  $("soundplay").hidden = i < 7;
  $("preset").hidden = i !== 7 && i !== 8;
  if (i < 7) return;
  const A = chord(pluckAt),
    b = A[chosen - 1],
    hz = chosen * fundamental;
  $("soundplay").textContent = audioOn
    ? i === 7
      ? "Pluck"
      : b
        ? "Hear tone"
        : "Silent"
    : "Enable sound";
  $("soundplay").disabled = audioOn && i !== 7 && !b;
  act.hidden = false;
  swap.hidden = false;
  if (i === 7) {
    $("value").textContent = pluckAt + "%";
    $("out").textContent =
      A.filter(Boolean).length + " of 12 modes active · 110 Hz base";
    act.textContent = "Split into tones →";
    swap.textContent = "Center";
    $("preset").textContent = "Quarter";
  } else if (i === 8) {
    $("value").textContent = "#" + chosen;
    $("out").textContent =
      hz +
      " Hz · " +
      (b ? "coefficient " + b.toFixed(4) : "absent at this pluck");
    act.textContent = "Follow " + hz + " Hz →";
    swap.textContent = "String · " + pluckAt + "%";
    $("preset").textContent = pluckAt === 50 ? "Try 25%" : "Try 50%";
  } else {
    $("value").textContent = phaseShift + "°";
    $("out").textContent =
      hz +
      " Hz · " +
      (b ? "unit circle × " + b.toFixed(4) : "silent · unit reference");
    act.textContent = "Return to spectrum";
    swap.textContent = "New pluck";
  }
  $("task").textContent = [
    pluckAt === 50
      ? "The even harmonics have disappeared."
      : "Try plucking the exact center.",
    !b
      ? "Zero amplitude. Move the pluck to hear it."
      : "Select a mode with zero amplitude, if one exists.",
    phaseShift === 180
      ? "A half-turn reverses the sign."
      : "Reverse the signal with a half-turn.",
  ][i - 7];
  $("task").className = [pluckAt === 50, !b, phaseShift === 180][i - 7]
    ? "good"
    : "";
}
$("preset").onclick = () => {
  manual();
  if (current === 8) {
    pluckAt = pluckAt === 50 ? 25 : 50;
    worlds[7].x = pluckAt;
    strike(true);
    musicControls();
  } else {
    change(25);
    strike();
  }
};
$("soundplay").onclick = async () => {
  manual();
  if (!audioOn) {
    await $("sound").onclick();
    return;
  }
  strike(current !== 7);
};

dives.push("Ride the string", "Fly through", "Enter the wave");
cues.push(
  "Drag the gold string sideways and release. Compare a center pluck with one at a quarter of its length.",
  "Choose a column to isolate its frequency. Its height tells you how strongly this string excites it.",
  "Turn the gold radius. Its height draws the cyan wave. Try a half-turn.",
);
goals.push("", "", "");
solved.push(
  (v) => v === 50,
  (v) => coeff(v, pluckAt) === 0,
  (v) => v === 180,
);
note.push(
  "The moving traces are a slow-motion model. Sound uses the same modal weights at multiples of 110 Hz with a short fade. This is a synthesis of the coefficients, not a microphone recording or a material-specific sound model.",
  "The displayed coefficients preserve the sign. The sound isolates the selected mode at its original relative level, so a weak harmonic may be quiet.",
  "The unit reference remains visible even when the coefficient is zero. Changing this phase affects the isolated tone only. The visual rotation is slowed for inspection.",
);
function resize() {
  let w = innerWidth,
    h = innerHeight;
  mobile = w <= 760 && h > 580;
  low = h <= 580;
  render.setPixelRatio(
    Math.min(1.7, devicePixelRatio, Math.sqrt(2300000 / (w * h))),
  );
  render.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}
window.onresize = resize;
resize();
cam.position.copy(home);
let dummy = new T.Object3D();
const face = (pos, aim, up = V(0, 1, 0)) =>
  new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().lookAt(pos, aim, up),
  );
function pose(i, dive) {
  let fov = mobile ? 69 : 54;
  if (i < 0) return { p: home.clone(), q: new T.Quaternion(), shift: 0, fov };
  let o = worlds[i],
    root = o.root,
    g = o.g;
  root.updateMatrixWorld(true);
  let t = o.phase,
    a = t * tau;
  let p,
    l,
    u = V(0, 1, 0),
    shift = mobile ? -0.32 : low ? -0.19 : -0.124,
    ref = root;
  if (!dive) {
    let z = (mobile ? Math.max(8, 4.14 / cam.aspect) : low ? 8.7 : 7.22) * zoom;
    p = V(z * s(o.yaw) * c(o.tilt), z * s(o.tilt), z * c(o.yaw) * c(o.tilt));
    l = V();
  } else {
    shift = mobile ? -0.14 : 0;
    fov = mobile ? 89 : 78;
    if (i === 0) {
      ref = g;
      p = knotTrack.curve.getPointAt(t);
      l = knotTrack.curve.getPointAt((t + 0.009) % 1);
      let n = t * 800,
        j = Math.floor(n);
      u = knotTrack.frames[j]
        .clone()
        .lerp(knotTrack.frames[Math.min(j + 1, 800)], n - j)
        .normalize();
    } else if (i === 1) {
      ref = g;
      p = V(0.74 * s(a), 1.01 + 0.12 * c(2 * a), 1.68 + 0.46 * c(a));
      l = V(0.42 * s(a), 0.33, -0.78);
    } else if (i === 2) {
      ref = g;
      p = V(1.36 * s(a), 0.68 * s(2 * a), 1.38 * c(a));
      l = V(-0.49 * s(a + 0.7), 0.26 * c(3 * a), -0.49 * c(a + 0.7));
    } else if (i === 3) {
      ref = g;
      p = V(1.94 * c(a), 1.94 * s(a), 1.45 + 0.3 * s(2 * a));
      l = V(0.85 * c(a + 0.6), 0.85 * s(a + 0.6), 0.49);
      u = V(0, 0, 1);
    } else if (i === 7) {
      ref = g;
      p = V(2.16 * s(a), 0.28 + 0.58 * c(a), 1.18);
      l = V(1.43 * s(a + 0.6), 0, -0.17);
    } else if (i === 8) {
      ref = g;
      p = V(2.35 * s(a), 0.06 + 0.7 * c(a), 1.08);
      l = V(1.74 * s(a + 0.3), -0.22, 0);
    } else if (i === 9) {
      ref = g;
      p = V(1.32 + 1.5 * s(a), 0.72 * c(a), 1.21 + 0.34 * s(2 * a));
      l = V(0.74 + 0.75 * s(a), 0, -0.41);
    } else if (i === 5) {
      ref = g;
      let point = o.ray.at(t),
        near = o.ray.at(clamp(t + 0.035, 0, 1)),
        v = near
          .clone()
          .sub(o.ray.at(Math.max(0, t - 0.035)))
          .normalize();
      p = point
        .clone()
        .addScaledVector(v, -0.61)
        .add(V(0, 0, 1.35));
      l = point.clone().multiplyScalar(0.73).addScaledVector(v, 0.13);
    } else if (i === 6) {
      ref = g;
      p = V(1.05 * s(a), 0.52 * s(2 * a), 1.05 * c(a));
      l = V(0.16 * c(a), 0, -0.16 * s(a));
    } else {
      p = V(0.87 * s(a), 0.38 - 1.36 * c(a), 1.28 + 0.51 * s(2 * a));
      l = V(0, 1.17 - 0.52 * c(a), 0);
    }
  }
  let mat = ref.matrixWorld;
  p.applyMatrix4(mat);
  l.applyMatrix4(mat);
  u.transformDirection(mat);
  const q = face(p, l, u);
  if (dive)
    q.multiply(
      new T.Quaternion().setFromEuler(new T.Euler(lookY, lookX, 0, "YXZ")),
    );
  return { p, q, shift, fov };
}
function setPose(a) {
  cam.position.copy(a.p);
  cam.quaternion.copy(a.q);
  offset = a.shift;
  cam.fov = a.fov;
}
// A moving origin keeps the GPU coordinates small even after many laps.
const order = [7, 8, 9, 0, 6, 2, 4, 3, 1, 5],
  span = 14,
  mod10 = (n) => ((n % 10) + 10) % 10;
const origins = worlds.map((o) => ({
  p: o.root.position.clone(),
  q: o.root.quaternion.clone(),
}));
const passages = group(scene);
passages.visible = false;
let cruise = null;
const seams = [];
function buildPassages() {
  // Sections r = 1 + a cos(m theta + phase), twisted along the flight axis.
  const grid = new T.PlaneGeometry(1, 1, 180, 96);
  for (let j = 0; j < 10; j++) {
    const i = order[j],
      next = order[(j + 1) % 10],
      g = group(passages);
    const m = [3, 4, 5, 13, 6, 7, 8, 2, 12, 4][i];
    const mat = new T.ShaderMaterial({
      ...additive,
      side: T.DoubleSide,
      uniforms: {
        fade: { value: 0 },
        clock: tick,
        m: { value: m },
        a: { value: new T.Color(W[i][2]) },
        b: { value: new T.Color(W[next][2]) },
      },
      vertexShader: `uniform float m,clock; varying vec2 v; varying float flare;
 void main(){
 v=uv;float t=uv.y,th=uv.x*6.2831853;
 float pulse=cos(m*th+6.2831853*t-clock*.37);
 float r=1.53+.31*pulse+7.*pow(abs(2.*t-1.),3.);
 float angle=th+1.6*t+.14*sin(clock*.36+t*6.);
 flare=pulse;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(r*cos(angle),r*sin(angle),4.-8.*t,1.);}`,
      fragmentShader: `varying vec2 v;varying float flare;uniform vec3 a,b;uniform float clock,m,fade;
 float lineAt(float d,float w){float f=max(fwidth(d),.0001);return (1.-smoothstep(w,w+f,abs(fract(d+.5)-.5)))*min(1.,.34/f);}
 void main(){
 float t=v.y;float k=smoothstep(.0,.32,t)*smoothstep(.0,.32,1.-t);
 vec3 ink=mix(a,b,smoothstep(.2,.8,t));
 float rail=lineAt(m*3.*v.x,.009);
 float wave=pow(.5+.5*cos(31.4159*t+clock*2.),9.);
 float rib=lineAt(32.*t,.013);
 float light=.022+.075*pow(.5+.5*flare,4.)+rail*.58+rib*(.15+.68*wave)+lineAt(144.*v.x,.006)*.12;
 gl_FragColor=vec4(ink*light+vec3(.3,.56,.95)*wave*.09+vec3(.8)*rail*rib,k*.82*fade);}`,
    });
    const skin = new T.Mesh(grid, mat);
    skin.frustumCulled = false;
    g.add(skin);
    let flecks = series(1550, () => {
      let t = rand(),
        a = t * tau + rand() * tau,
        r = 0.86 + rand() ** 1.4 * 4.9;
      return V(r * c(a), r * s(a), 7 - 14 * t);
    });
    dots(g, flecks, W[next][2], 0.019, 0.83);
    mist(g, flecks.slice(0, 200), W[i][2], 0.092, 0.57);
    seams.push(g);
  }
}
function beginCruise() {
  if (flight || cruise) return;
  if (!seams.length) buildPassages();
  let i = current < 0 ? 7 : current,
    origin = origins[i],
    inv = origin.q.clone().invert();
  let start = cam.position.clone().sub(origin.p).applyQuaternion(inv);
  let z = clamp(start.z, 3, 9.9);
  cruise = {
    d: order.indexOf(i) * span - z,
    rate: 1,
    pan: 0,
    tilt: 0,
    dx: 0,
    dy: 0,
    v: 0,
    age: 0,
    start: start.sub(V(0, 0, z)),
    q: inv.multiply(cam.quaternion),
    fov: cam.fov,
    shift: offset,
    idx: -1,
  };
  current = i;
  inside = false;
  auto = false;
  held = null;
  keys.clear();
  pulling = false;
  passages.visible = true;
  paths.visible = false;
  skyfield.visible = false;
  $("rate").value = 1;
  $("pace").textContent = "1×";
  sail(0);
  ui();
}
function endCruise() {
  const o = worlds[current],
    a = origins[current];
  cam.position.sub(o.root.position).applyQuaternion(a.q).add(a.p);
  cam.quaternion.premultiply(a.q);
  worlds.forEach(({ root }, j) => {
    root.visible = true;
    root.scale.setScalar(W[j][4]);
    root.position.copy(origins[j].p);
    root.quaternion.copy(origins[j].q);
  });
  cruise = null;
  passages.visible = false;
  paths.visible = true;
  skyfield.visible = true;
}
function sail(dt) {
  const r = cruise,
    k = (a) => Number(keys.has(a));
  r.age += dt;
  let speed = k("KeyS") ? -1.35 : k("KeyW") ? 2.45 : r.rate;
  if (k("ShiftLeft")) speed *= 1.6;
  r.v = stopped ? 0 : mix(r.v, speed, 1 - Math.exp(-dt * 5));
  r.d += dt * 1.52 * r.v;
  steer(
    (k("KeyD") - k("KeyA") + k("ArrowRight") - k("ArrowLeft")) * dt,
    (k("KeyE") - k("KeyQ") + k("ArrowUp") - k("ArrowDown")) * dt,
  );
  let near = Math.round(r.d / span),
    focus = Math.floor((r.d + 10) / span),
    idx = mod10(focus);

  if (r.idx !== idx) {
    if (order[idx] === 6) importFold();
    r.idx = idx;
    current = order[idx];
    let w = W[current];
    document.body.style.setProperty("--light", w[2]);
    $("routeName").textContent = w[0];
    $("routeField").textContent = w[1];
    $("ahead").textContent = "Next  ·  " + W[order[(idx + 1) % 10]][0];
    $("morph").min = w[8];
    $("morph").max = w[9];
    $("morph").step = w[10];
    $("morph").value = worlds[current].x;
    $("param").textContent = w[7] + "   " + worlds[current].x;
    $("ahead").textContent =
      current === 6
        ? "Next  ·  Trace the same 32 edges"
        : current === 2 && worlds[2].cube
          ? "16 vertices  ·  32 edges"
          : $("ahead").textContent;
    tone(current);
    if (audioOn && current >= 7) strike(current !== 7);
  }
  let x = 0,
    y = 0;
  for (let j = 0; j < 10; j++) {
    let n = near + mod10(j - near + 5) - 5,
      z = r.d - n * span,
      i = order[j],
      o = worlds[i];
    let visibility =
      ease(clamp((z + 17) / 6, 0, 1)) * ease(clamp((17 - z) / 6, 0, 1));
    o.root.visible = visibility > 0;
    o.root.scale.setScalar(Math.max(0.0001, visibility) * W[i][4]);
    o.root.quaternion.identity();
    o.root.position.set(0, 0, z);
    let g = seams[j];
    let fade = ease(clamp((14 - Math.abs(z - 7)) / 8, 0, 1));
    g.visible = fade > 0;
    g.position.z = z - 7;
    g.children[0].material.uniforms.fade.value = fade;
    g.children[1].material.opacity = fade * 0.83;
    g.children[2].material.opacity = fade * 0.57;
    let weight = 1 - ease(clamp((Math.abs(z) - 0.7) / 5, 0, 1));
    if (i === 9) x -= 1.29 * weight;
    if (i === 5) x += 0.96 * weight;
    if (i === 1) y += 0.78 * weight;
  }
  const blend = ease(Math.min(1, r.age / 1.65)),
    arc = (tau * r.d) / span;
  cam.position
    .set(x + 0.22 * s(arc) + r.dx, y + 0.13 * s(2 * arc) + r.dy, 0)
    .addScaledVector(r.start, 1 - blend);
  cam.quaternion
    .setFromEuler(
      new T.Euler(
        0.036 * s(arc) + r.dy * 0.12,
        -r.dx * 0.16 - 0.045 * c(arc),
        0.057 * s(arc) - r.dx * 0.09,
        "YXZ",
      ),
    )
    .slerp(r.q, 1 - blend);
  cam.quaternion.multiply(
    new T.Quaternion().setFromEuler(new T.Euler(r.tilt, r.pan, 0, "YXZ")),
  );
  cam.fov = mix(
    r.fov,
    (mobile ? 92 : 71) + Math.min(14, Math.abs(r.v) * 4),
    blend,
  );
  offset = r.shift * (1 - blend);
  $("track").style.transform =
    "scaleX(" + ((r.d + 10) / span - Math.floor((r.d + 10) / span)) + ")";
}
function steer(x, y) {
  cruise.dx = clamp(cruise.dx + x, -1.15, 1.15);
  cruise.dy = clamp(cruise.dy + y, -1.15, 1.15);
}
$("launch").onclick = $("continue").onclick = beginCruise;
$("inspect").onclick = () => travel(current);
$("align").onclick = () => {
  cruise.pan = cruise.tilt = cruise.dx = cruise.dy = 0;
};
$("rate").oninput = (e) => {
  cruise.rate = +e.target.value;
  $("pace").textContent = cruise.rate + "×";
};
$("morph").oninput = (e) => {
  change(+e.target.value);
  if (current === 2) $("ahead").textContent = "Next  ·  The Grove";
  $("param").textContent = W[current][7] + "   " + worlds[current].x;
};
$("morph").onchange = () => {
  if (current >= 7) strike(current !== 7);
};
canvas.oncontextmenu = (e) => {
  if (cruise) e.preventDefault();
};

// Free flight has its own camera. A destination is an optional, interruptible bearing.
let pilot = null;
const freeSpace = group(scene),
  secrets = [],
  visited = new Set(),
  unlocked = new Set();
freeSpace.visible = false;
const finds = [
  [
    "Overtones",
    "Lissajous curves",
    "#6df7ff",
    [-4, 7, -13],
    "Relative phase",
    0,
    360,
    0,
    "The center pluck contains the first and third modes. Each slice draws x = cos(t), y = cos(3t + φ) with both amplitudes normalized. Depth stacks different phases. At 0° the triple-angle identity gives y = 4x³ − 3x.",
  ],
  [
    "The Trinity",
    "Category theory",
    "#ffb984",
    [20, 12, 10],
    "Second turn",
    0,
    2,
    2,
    "A category with one object can have many arrows back to itself. Here they are the three rotations of an equilateral triangle. The three lights mark orientations of the triangle. Gold adds one step, cyan adds your choice. Their composite adds the sum modulo 3. Zero is the identity. Addition modulo 3 is associative.",
  ],
  [
    "The Lantern",
    "Hamming distance",
    "#b2a1ff",
    [21, -11, 0],
    "Edge distance",
    0,
    4,
    2,
    "Each four-bit vertex sits in a layer according to its distance from 0000. Each edge flips one bit. A path must flip every differing bit, and flipping each once suffices. Choosing k bits from four gives 1, 4, 6, 4, 1 vertices in successive layers. The layout changes while all 32 edges survive.",
  ],
  [
    "Pascal",
    "Combinatorics",
    "#ffcc7c",
    [27, -16, -15],
    "Count of ones",
    0,
    4,
    2,
    "Each word traces one path. At a node, split the arriving words by their last bit. Adding the two parent counts produces Pascal’s triangle. The gold path is your word. The slider selects a total to compare.",
  ],
  [
    "The Rain",
    "Probability",
    "#70f7df",
    [29, -20, -32],
    "Chance of heads",
    0,
    100,
    50,
    "A path with k heads in n independent tosses has probability pᵏ(1−p)ⁿ⁻ᵏ. Its binomial coefficient counts paths of equal weight. The bars show exact probabilities. The falling lights illustrate a sample. Gold marks the count in your word.",
  ],
];
const bodies = worlds.map((o) => o.root);
const titles = W.map((w) => w[0]),
  freeColors = W.map((w) => w[2]);
const nebula = group(freeSpace);
for (let n = 0; n < finds.length; n++) {
  let g = group(freeSpace),
    art = group(g),
    f = finds[n];
  g.position.copy(skyPositions[n + 10]);
  g.visible = false;
  g.quaternion.copy(face(home, g.position));
  bodies.push(g);
  titles.push(f[0]);
  freeColors.push(f[2]);
  const plume = series(3900, () => {
    let a = tau * rand(),
      r = 2.7 + rand() ** 2 * 1.6;
    return V(r * c(a), r * s(a), 0.28 * s(a * 5) + 0.6 * (rand() - 0.5));
  });
  dots(g, plume, f[2], 0.023, 0.88);
  mist(
    g,
    plume.filter((_, k) => k % 9 === 0),
    f[2],
    0.18,
    0.48,
  );
  halo(g, V(), 12, f[2], 0.36);
  secrets.push({ g, art, x: f[7], source: null });
}
for (let j = 0; j < 3; j++) {
  let field = series(5500, () => {
    let t = rand() * tau,
      r = 17 + 15 * rand();
    return V(r * c(t), 6 * s(3 * t) + 6 * (rand() - 0.5), r * s(t));
  });
  dots(
    nebula,
    field,
    ["#8cc6ff", "#ffd9a8", "#9afff3"][j],
    0.033,
    0.53,
  ).rotation.z = j * 0.66;
}
function jewel(g, p, col, r = 0.066) {
  orb(g, p, r, col);
  halo(g, p, r * 13, col, 0.94);
}
function ribbon(g, fn, col, width) {
  const pts = series(161, fn);
  const geom = new T.TubeGeometry(
    new T.CatmullRomCurve3(pts),
    240,
    width,
    8,
    false,
  );
  g.add(new T.Mesh(geom, new T.MeshBasicMaterial({ color: col })));
  mist(g, pts, col, width * 6, 0.52);
}
// Each lattice node collects paths with the same prefix length and Hamming weight.
function pathSculpt(n, o, g, k) {
  const { word } = PathLab.state,
    length = word.length,
    path = PathLab.trace(word);
  if (n === 3) {
    const at = (d, j) =>
      V(
        ((j - d / 2) * 4.4) / length,
        1.9 - (3.8 * d) / length,
        0.46 * s((pi * d) / length),
      );
    const rails = [],
      gold = [];
    for (let d = 0; d <= length; d++)
      for (let j = 0; j <= d; j++) {
        const p = at(d, j),
          on = j === path[d],
          focus = d === length && j === k;
        if (d < length)
          for (let bit = 0; bit <= 1; bit++) {
            const q = at(d + 1, j + bit);
            (on && j + bit === path[d + 1] ? gold : rails).push(p, q);
          }
        halo(
          g,
          p,
          focus ? 0.85 : 0.43,
          focus ? 0xffba57 : on ? 0xffbd63 : 0x42b1ed,
          focus ? 0.95 : 0.43,
        );
        const tag = textTag(
          g,
          String(PathLab.choose(d, j)),
          0.33,
          p.clone().add(V(0, 0, 0.03)),
          focus ? "#fffbd4" : on ? "#ffc05b" : "#bde5ff",
        );
        tag.userData.ownMap = true;
      }
    beams(g, rails, 0x68b8ff, 0.46);
    beams(g, gold, 0xffd75a, 1);
    let light = group(g);
    jewel(light, V(), 0xffcb65, 0.046);
    o.tick = (t) => {
      let u = (t * 0.83) % length,
        j = Math.floor(u);
      light.position.copy(at(j, path[j])).lerp(at(j + 1, path[j + 1]), u - j);
    };
  } else {
    // The height is the exact binomial mass. The falling stars are illustrative.
    const x = (j) => ((j - length / 2) * 4.6) / length,
      p = k / 100;
    for (let j = 0; j <= length; j++) {
      const h = 3.45 * PathLab.probability(length, j, p),
        tint = j === path[length] ? 0xffbf55 : 0x67e3ef;
      const foot = V(x(j), -1.6, 0),
        tip = V(x(j), -1.6 + h, 0);
      if (h > 1e-8) {
        let bar = new T.Mesh(
          new T.CylinderGeometry(0.13, 0.18, h, 24),
          new T.MeshBasicMaterial({ ...additive, color: tint, opacity: 0.38 }),
        );
        bar.position.copy(foot).lerp(tip, 0.5);
        g.add(bar);
        jewel(g, tip, tint, 0.065);
      }
      let label = textTag(g, String(j), 0.34, foot.clone().add(V(0, -0.24, 0)));
      label.userData.ownMap = true;
    }
    let drops = mist(
      g,
      series(640, () => V()),
      0x9eefff,
      0.078,
      0.86,
    );
    drops.frustumCulled = false;
    let paths = series(640, (_, i) => {
      let a = [0];
      for (let j = 0; j < length; j++) a.push(a[j] + Number(rand() < p));
      return a;
    });
    o.tick = (t) => {
      const pos = drops.geometry.attributes.position;
      paths.forEach((a, i) => {
        let f = (i / 640 + t * 0.23) % 1,
          v = f * length,
          j = Math.floor(v),
          h = mix(a[j], a[j + 1], v - j);
        pos.setXYZ(
          i,
          ((h - v * 0.5) * 4.6) / length,
          2.1 - 3.7 * f,
          -0.45 + 0.32 * s(i * 93 + f * pi),
        );
      });
      pos.needsUpdate = true;
    };
  }
}

function sculpt(n) {
  let o = secrets[n],
    g = o.art,
    k = o.x;
  clear(g);
  if (n >= 3) return pathSculpt(n, o, g, k);
  if (n === 0) {
    const curve = (u, v) =>
      V(
        1.95 * c(tau * u),
        1.46 * c(3 * tau * u + (k * pi) / 180 + v * pi),
        v * 2.35,
      );
    for (let j = -24; j <= 24; j++)
      if (j)
        line(
          g,
          series(201, (u) => curve(u, j / 24)),
          j < 0 ? 0x5cd5ff : 0x9a8eff,
          0.36,
        );
    ribbon(g, (u) => curve(u, 0), 0xffde88, 0.021);
    let point = group(g);
    jewel(point, V(), 0xfff0bf, 0.093);
    o.tick = (t) => point.position.copy(curve(t * 0.12, 0));
  } else if (n === 1) {
    let at = (a, r = 2, z = 0) =>
      V(r * s((a * tau) / 3), r * c((a * tau) / 3), z);
    for (let j = 0; j < 3; j++) {
      jewel(g, at(j), 0xfff5dc, 0.108);
      line(g, [at(j), at(j + 1)], 0xffe6bf, 0.7);
      for (let l = 0; l < 24; l++)
        line(
          g,
          series(121, (u) =>
            at(
              j + u,
              2 + 0.65 * s(pi * u) * c((l * tau) / 24),
              0.65 * s(pi * u) * s((l * tau) / 24),
            ),
          ),
          0xffad6a,
          0.32,
        );
    }
    const step = (u) => at(1 + u * k, 2 - 0.48 * s(pi * u), 0.76 * s(pi * u));
    ribbon(g, (u) => at(u, 2, 0.48 * s(pi * u)), 0xffb64f, 0.038);
    ribbon(g, step, 0x6efaff, 0.032);
    jewel(g, at((k + 1) % 3), 0x6effff, 0.15);
    let q = group(g);
    jewel(q, V(), 0xffffff, 0.07);
    o.tick = (t) => {
      let u = (t * 0.24) % 1;
      q.position.copy(
        u < 0.5 ? at(2 * u, 2, 0.48 * s(2 * pi * u)) : step(2 * u - 1),
      );
    };
  } else {
    const levels = [0, 0, 0, 0, 0],
      count = [1, 4, 6, 4, 1],
      pts = [];
    for (let i = 0; i < 16; i++) {
      let h = i.toString(2).split("1").length - 1,
        a = (tau * levels[h]++) / count[h] + h * 0.48,
        r = [0, 1.43, 2.1, 1.43, 0][h];
      let p = V(r * c(a), r * s(a), (2 - h) * 1.24);
      pts.push(p);
      jewel(g, p, k === h ? 0xffcc66 : 0xc2ecff, k === h ? 0.144 : 0.074);
      if (r && levels[h] === 1)
        for (let l = 0; l < 11; l++) {
          let ring = arc(
            g,
            r + 0.016 * l,
            0,
            k === h ? 0xffc054 : 0x967aff,
            0.31,
            pi / 2,
          );
          ring.position.z = p.z;
        }
      for (let j = 0; j < i; j++)
        if (neighbor(i, j))
          ribbon(g, (u) => p.clone().lerp(pts[j], u), 0x859cfb, 0.012);
    }
    o.tick = (t) => (g.rotation.z = t * 0.075);
  }
}
const unlockAt = {
  7: [0, 50, "Pluck the center at 50%"],
  3: [1, 120, "Make three spokes at 120°"],
  6: [2, 90, "Turn the cube to 90°"],
};
let restoring = true;
function recordJourney() {
  if (!restoring) PathLab.record(visited, unlocked);
}
function reveal(i) {
  const gate = unlockAt[i];
  if (!gate || worlds[i].x !== gate[1] || unlocked.has(gate[0])) return;
  openWorld(i, gate[0]);
}
function openWorld(i, n) {
  if (unlocked.has(n)) return;
  let o = secrets[n];
  unlocked.add(n);
  o.g.visible = true;
  o.source = i;
  sculpt(n);
  const start = bodies[i].position,
    end = o.g.position,
    axis = end.clone().sub(start).normalize(),
    u = axis
      .clone()
      .cross(V(0, 1, 0))
      .normalize(),
    v = axis.clone().cross(u);
  function strand(t, a) {
    let r = 0.88 + 1.15 * s(pi * t) ** 2;
    return start
      .clone()
      .lerp(end, t)
      .addScaledVector(u, r * c(a))
      .addScaledVector(v, r * s(a));
  }
  const tunnel = group(freeSpace);
  for (let j = 0; j < 36; j++)
    line(
      tunnel,
      series(141, (t) => strand(0.1 + 0.78 * t, (j * tau) / 36 + t * 4.8)),
      finds[n][2],
      j % 6 ? 0.12 : 0.49,
    );
  let train = mist(
    tunnel,
    series(720, () => V()),
    finds[n][2],
    0.132,
    0.85,
  );
  train.frustumCulled = false;
  o.flow = (t) => {
    let a = train.geometry.attributes.position;
    for (let j = 0; j < 720; j++) {
      let h = 0.1 + 0.78 * ((j / 720 + t * 0.13) % 1);
      let p = strand(h, (tau * (j % 6)) / 6 + h * 4.8);
      a.setXYZ(j, p.x, p.y, p.z);
    }
    a.needsUpdate = true;
  };
  if (!restoring) chime(660);
  recordJourney();
  if (pilot && pilot.focus === i) describe(i);
}
let previousLab;
function syncLab() {
  const state = PathLab.state,
    n = state.word.length;
  if (state.found) {
    openWorld(6, 2);
    finds[3][6] = n;
    const oldFocus = secrets[3].x;
    secrets[3].x = PathLab.trace(state.word)[n];
    if (!unlocked.has(3)) openWorld(12, 3);
    else if (
      oldFocus !== secrets[3].x ||
      previousLab?.word !== state.word ||
      previousLab?.found !== state.found
    )
      sculpt(3);
  }
  if (state.predicted) {
    secrets[4].x = state.percent;
    if (!unlocked.has(4)) openWorld(13, 4);
    else if (
      previousLab?.word !== state.word ||
      previousLab?.percent !== state.percent
    )
      sculpt(4);
  }
  previousLab = state;
  if (pilot) describe(pilot.focus);
}
function describe(i) {
  let hidden = i >= 10,
    w = hidden ? finds[i - 10] : W[i],
    range = $("shape6"),
    g = unlockAt[i];
  $("proofPortal").hidden = i !== 13;
  $("labNear").hidden = ![6, 12, 13, 14].includes(i);
  $("name6").textContent = titles[i];
  $("field6").textContent = w[1];
  document.body.style.setProperty("--light", freeColors[i]);
  range.min = hidden ? w[5] : w[8];
  range.max = hidden ? w[6] : w[9];
  range.step = hidden ? 1 : w[10];
  $("snap6").hidden = !g || unlocked.has(g[0]);
  if (g) $("snap6").textContent = ["50%", "120°", "90°"][g[0]];
  range.value = hidden ? secrets[i - 10].x : worlds[i].x;
  $("value6").textContent =
    (hidden ? w[4] : w[7]) +
    "   " +
    range.value +
    ([1, 3, 4, 6, 9, 10].includes(i) ? "°" : i === 7 || i === 14 ? "%" : "");
  $("learn6").textContent = hidden ? "How it works" : "Explore";
  $("branch6").hidden = !(
    (g && unlocked.has(g[0])) ||
    hidden ||
    [8, 9, 2].includes(i)
  );
  let dest =
    i === 12 && unlocked.has(3)
      ? 13
      : i === 13 && unlocked.has(4)
        ? 14
        : hidden
          ? secrets[i - 10].source
          : g
            ? 10 + g[0]
            : { 8: 9, 9: 7, 2: 6 }[i];
  if (dest != null) {
    $("branch6").textContent = titles[dest] + " ↗";
    $("branch6").onclick = () =>
      glide(dest, dest >= 10 && secrets[dest - 10].source === i);
  }
  $("message6").textContent = hidden
    ? [
        "Trace two oscillations at a 1 ∶ 3 ratio",
        "1 + " +
          range.value +
          " ≡ " +
          ((1 + Number(range.value)) % 3) +
          "  (mod 3)",
        "At this distance  ·  " +
          [1, 4, 6, 4, 1][range.value] +
          " of 16 vertices",
      ][i - 10]
    : g
      ? unlocked.has(g[0])
        ? "Passage open  ·  " + titles[dest]
        : g[2]
      : W[i][5];
  if (i >= 13) {
    let state = PathLab.state,
      n = state.word.length,
      k = PathLab.trace(state.word)[n];
    $("message6").textContent =
      i === 13
        ? PathLab.choose(n, +range.value) +
          " paths with " +
          range.value +
          " ones · " +
          state.word
        : PathLab.number(PathLab.probability(n, k, +range.value / 100)) +
          " chance of exactly " +
          k +
          (k === 1 ? " head in " : " heads in ") +
          n +
          " tosses";
  }
  $("count6").textContent = "Atlas   " + visited.size + " / " + bodies.length;
}
function selectBody(i) {
  pilot.focus = i;
  current = i < 10 ? i : -1;
  describe(i);
  tone(current);
  if (audioOn && current >= 7) strike(current !== 7);
}
function enterFree() {
  if (flight || pilot) return;
  if (cruise) endCruise();
  let i = current < 0 ? 7 : current;
  inside = auto = false;
  held = null;
  keys.clear();
  walk = 0;
  pilot = { focus: i, velocity: V(), route: null, thrust: 0, scroll: 0 };
  freeSpace.visible = true;
  paths.visible = true;
  for (let n of [7, 3, 6]) reveal(n);
  selectBody(i);
  ui();
}
function leaveFree() {
  if (!pilot) return;
  freeSpace.visible = false;
  paths.visible = true;
  pilot = null;
  warp(0);
}
function steerFree(dx, dy) {
  pilot.lock = false;
  pilot.route = null;
  cam.rotateY(-dx * 0.004);
  cam.rotateX(-dy * 0.004);
  cam.quaternion.normalize();
}
function glide(i, through = false) {
  if (!pilot) return;
  if ($("modal").open) $("modal").close();
  let a = cam.position.clone(),
    b = bodies[i].position.clone(),
    dir = b.clone().sub(a).normalize();
  if (dir.lengthSq() < 0.1) dir = cam.getWorldDirection(V());
  let dest = b.clone().addScaledVector(dir, -(mobile ? 8.3 : 6.25));
  if (through && i >= 10) {
    let source = bodies[secrets[i - 10].source].position;
    dir = b.clone().sub(source).normalize();
    dest.copy(b).addScaledVector(dir, -5.7);
  }
  if (i >= 13) {
    dir = V(0, 0, -1).applyQuaternion(bodies[i].quaternion);
    dest
      .copy(b)
      .addScaledVector(dir, -(mobile ? Math.max(8, 3.8 / cam.aspect) : 6.4));
  }
  const bend =
    through && i >= 10
      ? bodies[secrets[i - 10].source].position.clone()
      : a.clone().lerp(dest, 0.48);
  if (a.distanceTo(bend) < 0.05 || dest.distanceTo(bend) < 0.05)
    bend.copy(a).lerp(dest, 0.5);
  if (a.distanceTo(dest) < 0.02) dest.addScaledVector(dir, -0.08);
  pilot.lock = true;
  pilot.route = {
    i,
    t: 0,
    span: clamp(a.distanceTo(dest) / 6, 1.45, 5.2),
    path: new T.CatmullRomCurve3([a, bend, dest]),
    q: cam.quaternion.clone(),
    end: face(dest, b),
  };
  pilot.velocity.set(0, 0, 0);
  pilot.scroll = 0;
  selectBody(i);
}
function drift(dt) {
  let p = pilot,
    k = (x) => Number(keys.has(x));
  let dx = k("ArrowRight") - k("ArrowLeft"),
    dy = k("ArrowUp") - k("ArrowDown"),
    roll = k("KeyZ") - k("KeyX");
  if (dx || dy || roll) {
    steerFree(dx * dt * 370, dy * dt * 370);
    cam.rotateZ(dt * roll * 1.45);
  }
  let dir = V(
    k("KeyD") - k("KeyA"),
    k("KeyE") - k("KeyQ"),
    k("KeyS") - k("KeyW") - p.thrust,
  ).normalize();
  if (dir.lengthSq() || p.scroll) {
    p.route = null;
    p.lock = false;
  }
  let h = 1 - Math.exp(-dt * 7);
  if (p.route) {
    let f = p.route;
    if (f.reason) $("message6").textContent = f.reason;
    f.t += dt;
    let t = clamp(f.t / f.span, 0, 1);
    cam.position.copy(f.path.getPointAt(ease(t)));
    cam.quaternion.slerpQuaternions(f.q, f.end, ease(Math.min(1, t * 1.86)));
    warp(t);
    if (t === 1) {
      p.route = null;
      describe(p.focus);
    }
  } else {
    warp(0);
    let boost = k("ShiftLeft") || k("ShiftRight");
    p.velocity.lerp(
      dir.applyQuaternion(cam.quaternion).multiplyScalar(boost ? 15 : 4.7),
      h,
    );
    cam.position.addScaledVector(p.velocity, dt);
    cam.translateZ(p.scroll * h);
    p.scroll *= 1 - h;
    if (Math.abs(p.scroll) < 0.002) p.scroll = 0;
  }
  offset *= 1 - h;
  cam.fov = mix(cam.fov, (mobile ? 74 : 61) + p.velocity.length() * 0.89, h);
  let nearest = -1,
    dmin = Infinity;
  for (let j = 0; j < bodies.length; j++) {
    if (!bodies[j].visible) continue;
    let d = bodies[j].position.distanceTo(cam.position);
    if (d < dmin) {
      dmin = d;
      nearest = j;
    }
    if (d < 7.2 && !visited.has(j)) {
      visited.add(j);
      recordJourney();
      $("count6").textContent =
        "Atlas   " + visited.size + " / " + bodies.length;
      chime(220 + 22 * j);
    }
  }
  if (
    !p.lock &&
    !p.route &&
    !held &&
    nearest !== p.focus &&
    dmin < 7.2 &&
    dmin + 1 < bodies[p.focus].position.distanceTo(cam.position)
  )
    selectBody(nearest);
  const dest = bodies[p.focus].position,
    dist = dest.distanceTo(cam.position);
  $("distance6").textContent =
    (p.route ? "In flight  ·  " : "") + dist.toFixed(1) + " u";
}
function bearing() {
  const v = bodies[pilot.focus].position
    .clone()
    .applyMatrix4(cam.matrixWorldInverse);
  let a = Math.atan2(-v.y, v.x),
    scale = Math.max(0.01, -v.z);
  const hidden =
    (v.z < 0 && Math.hypot(v.x, v.y) / scale < 0.52) || v.length() < 2.5;
  $("pointer6").hidden = hidden;
  if (!hidden)
    $("pointer6").style.transform =
      "translate(-50%,-50%) rotate(" +
      a +
      "rad) translateX(" +
      Math.min(innerWidth * 0.36, innerHeight * 0.32) +
      "px)";
  let used = [];
  bodies.forEach((g, i) => {
    let el = labels6[i],
      v = g.position.clone().project(cam),
      x = ((1 + v.x) * innerWidth) / 2,
      y = ((1 - v.y) * innerHeight) / 2;
    let d = g.position.distanceTo(cam.position);
    y += Math.min(126, (innerHeight * 2.32) / Math.max(1, d));
    let show =
      g.visible &&
      !(pilot.focus === i && d < 8) &&
      d > 3 &&
      v.z > 0 &&
      v.z < 1 &&
      x > 62 &&
      x < innerWidth - 62 &&
      y > 80 &&
      y < innerHeight - 172 &&
      !used.some(([a, b]) => Math.abs(a - x) < 115 && Math.abs(b - y) < 40);
    el.hidden = !show;
    if (show) {
      el.style.left = x + "px";
      el.style.top = y + "px";
      used.push([x, y]);
    }
  });
}
const labels6 = titles.map((title, i) => {
  let b = document.createElement("button");
  b.textContent = title;
  b.style.color = freeColors[i];
  b.onclick = () => glide(i);
  $("labels6").append(b);
  return b;
});
$("free6").onclick = $("release6").onclick = enterFree;
$("links10").onclick = () => {
  const focus = pilot.focus;
  dialog(
    titles[focus],
    '<p>Fly along a mathematical connection. The lights mark paths from your current world.</p><div id="neighbors10"></div>',
  );
  for (const link of bridges3d) {
    const { i, j, reason, path } = link;
    if (i !== focus && j !== focus) continue;
    const to = i === focus ? j : i,
      open = bodies[to].visible;
    const b = document.createElement("button"),
      strong = document.createElement("strong"),
      small = document.createElement("small");
    strong.textContent = (open ? "↗ " : "◇ ") + titles[to];
    strong.style.color = freeColors[to];
    small.textContent =
      reason + (open ? "" : " Visit the unlocking experiment.");
    b.append(strong, small);
    $("neighbors10").append(b);
    b.onclick = () => {
      $("modal").close();
      if (!open) {
        if (to >= 13) PathLab.open();
        else glide([7, 3, 6][to - 10]);
        return;
      }
      glide(to);
      const f = pilot.route,
        points = [cam.position.clone()];
      // Follow the same quadratic arc as the luminous path, then frame the destination.
      for (let t of [0.06, 0.26, 0.45, 0.6])
        points.push(path.getPoint(focus === i ? t : 1 - t));
      points.push(f.path.points.at(-1));
      f.path = new T.CatmullRomCurve3(points);
      f.span = clamp(f.path.getLength() / 5, 2.4, 8);
      f.reason = reason;
    };
  }
};
$("count6").onclick = () => {
  dialog("Flight atlas", '<p id="log8"></p><div id="list6"></div>');
  $("log8").textContent =
    visited.size +
    " of " +
    bodies.length +
    " worlds visited · " +
    (PathLab.state.persistent ? "saved on this device" : "session only");
  const add = (name, action, col, path = false) => {
    let b = document.createElement("button");
    b.textContent = name;
    b.style.color = col;
    b.onclick = action;
    if (path) b.className = "path8";
    $("list6").append(b);
  };
  for (let [i, j, condition] of [
    [7, 10, "Center pluck"],
    [3, 11, "Three spokes"],
    [6, 12, "Quarter turn"],
    [12, 13, "Two ones in four bits"],
    [13, 14, "Count five-bit paths"],
  ]) {
    const ready = bodies[j].visible;
    add(
      titles[i] + " → " + (ready ? titles[j] : "?") + " · " + condition,
      () => (ready ? glide(j) : i >= 12 ? PathLab.open() : glide(i)),
      ready ? freeColors[j] : "#bccae1",
      true,
    );
  }
  bodies.forEach((g, i) => {
    if (g.visible)
      add(
        (visited.has(i) ? "✓  " : "") + titles[i],
        () => glide(i),
        freeColors[i],
      );
  });
};
$("learn6").onclick = () => {
  let i = pilot.focus;
  if (i < 10) travel(i);
  else dialog(titles[i], "<p>" + finds[i - 10][8] + "</p>");
};
$("aim6").onclick = () => glide(pilot.focus);
$("shape6").oninput = (e) => {
  let i = pilot.focus,
    v = +e.target.value;
  if (
    document.activeElement !== e.target &&
    unlockAt[i] &&
    Math.abs(v - unlockAt[i][1]) <= { 7: 1, 3: 0.7, 6: 2 }[i]
  )
    v = unlockAt[i][1];
  if (i < 10) {
    change(v);
    reveal(i);
  } else {
    if (i === 14) {
      PathLab.setBias(v);
      previousLab = PathLab.state;
    }
    secrets[i - 10].x = v;
    sculpt(i - 10);
    chime(220 + v * 1.3);
  }
  describe(i);
};
$("shape6").onchange = () => {
  if (current >= 7) strike(current !== 7);
};
for (let [id, v] of [
  ["forward6", 1],
  ["back6", -1],
]) {
  let b = $(id);
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    pilot.thrust = v;
  };
  b.onlostpointercapture = () => {
    if (pilot) pilot.thrust = 0;
  };
}

$("snap6").onclick = () => {
  let g = unlockAt[pilot.focus];
  if (g) {
    $("shape6").value = g[1];
    $("shape6").dispatchEvent(new Event("input"));
    $("shape6").onchange();
  }
};

function ui() {
  $("pilot6").hidden = !pilot;

  $("bridge").hidden = !cruise;
  document.body.classList.toggle("running", !!cruise || !!pilot);

  const active = current >= 0 && !flight && !cruise && !pilot,
    hub = current < 0 && !flight && !pilot;
  document.body.classList.toggle("visit", !hub);
  document.body.classList.toggle("closeup", inside);
  $("home").hidden = $("views").hidden = $("mobile").hidden = !hub;
  $("controls").hidden = $("jumps").hidden = !active;
  $("skybtn").hidden = hub;
  $("transition").hidden = !flight;
  $("path").hidden = !inside;
  $("replay").hidden = true;
  $("pause").textContent = stopped ? "Play" : "Pause";
  if (!active) return;
  let i = current,
    w = W[i],
    o = worlds[i];
  $("area").textContent =
    String(i + 1).padStart(2, "0") + "   /   " + w[0] + "   ·   " + w[1];
  $("question").textContent = w[5];
  $("cue").textContent = cues[i];
  $("variable").textContent = w[7];
  $("slider").min = w[8];
  $("slider").max = w[9];
  $("slider").step = w[10];
  $("slider").value = o.x;
  $("dive").textContent = inside ? "Pull back" : dives[i];
  $("next").textContent = auto ? "Stop tour" : W[(i + 1) % 10][0] + " →";
  [...$("jumps").children].forEach((el, k) =>
    el.classList.toggle("on", i === k),
  );
  readout();
}
function readout() {
  let i = current,
    x = worlds[i].x;
  $("value").textContent = x + ([1, 3, 4, 6].includes(i) ? "°" : "");
  $("out").textContent = [
    x % 2 ? "One continuous loop" : "Two linked loops",
    "Amplitude " + Math.abs(2 * c((x * pi) / 360)).toFixed(2) + " × one wave",
    (x * (x - 1)) / 2 + " links · " + (x - 1) + " per star",
    x === 120
      ? "Three spokes"
      : x === 137.5
        ? "Near the golden angle"
        : "680 seeds · equal steps in area",
    "1,093 branches · 729 tips",
    "",
    "16 vertices · 32 edges · 8 cubes",
  ][i];
  let yes = solved[i](x);
  $("task").textContent = yes
    ? "Solved   ·   " +
      [
        "An even winding splits the path.",
        "The two waves cancel everywhere.",
        "12 × 11 ÷ 2 = 66",
        "360° ÷ 120° = 3",
        "The same tree projects onto one line.",
        "5.196 falls in. 5.197 escapes.",
        "The 4D edge lengths stayed fixed.",
      ][i]
    : goals[i];
  $("task").className = yes ? "good" : "";
  extras();
  musicControls();
}
function manual() {
  if (auto) {
    auto = false;
    ui();
  }
}
function change(v) {
  if (current < 0 || flight) return;
  manual();
  let i = current,
    o = worlds[i],
    w = W[i];
  v = clamp(Math.round(v / w[10]) * w[10], w[8], w[9]);
  v = +v.toFixed(i === 5 ? 3 : 1);
  if (o.x === v) return;
  o.x = v;
  $("slider").value = v;
  if (!pilot && !cruise) reveal(i);
  if (i >= 7) {
    if (i === 7) {
      pluckAt = v;
      pluckTime = time;
    }
    if (i === 8) {
      chosen = v;
      strike(true);
    }
    if (i === 9) phaseShift = v;
    readout();
    return;
  }
  if (i === 1) o.phaseRef.value = (v * pi) / 180;
  else if (i === 5) {
    updateRay(o);
    if (o.phase === 1) o.phase = 0;
  } else if (i === 6) {
    updateFold(o);
    if (cruise) importFold();
  } else {
    if (i === 2) o.cube = false;
    build(i);
  }
  if (i === 2) ui();
  let x = (v - w[8]) / (w[9] - w[8]);
  if (time - lastTone > 0.093 || solved[i](v)) {
    tone(i, x);
    lastTone = time;
  }
  readout();
}
function travel(i, dive = false, touring = false) {
  leaveFree();
  if (cruise) endCruise();
  if ($("modal").open) $("modal").close();
  pulling = false;
  keys.clear();
  held = null;
  walk = 0;
  zoom = 1;
  lookX = lookY = 0;
  auto = touring;
  let prev = current,
    same = prev === i,
    fromDive = inside;
  current = i;
  inside = i >= 0 && dive;
  if (i === 5 && inside) worlds[i].phase = 0;
  if (i >= 0 && !same) {
    worlds[i].yaw = 0;
    worlds[i].tilt = 0;
  }
  let dest = pose(i, inside),
    start = cam.position.clone(),
    distance = start.distanceTo(dest.p);
  let m = start.clone().lerp(dest.p, 0.5);
  if (!same) {
    m.y += Math.min(3.2, distance * 0.15);
    m.x += Math.min(2, distance * 0.1);
  }
  flight = {
    p: start,
    q: cam.quaternion.clone(),
    fov: cam.fov,
    shift: offset,
    curve: new T.QuadraticBezierCurve3(start, m, dest.p),
    t: 0,
    duration: same ? 1.95 : Math.min(3.9, 1.95 + distance * 0.062),
    same,
    fromDive,
  };
  document.body.style.setProperty("--light", i < 0 ? "#ffdd9e" : W[i][2]);
  $("transCap").textContent = i < 0 ? "Mathonaut" : W[i][1];
  $("transName").textContent =
    i < 0 ? "Open sky" : same && inside ? dives[i] : W[i][0];
  $("progress").value = 0;
  ui();
  tone(i);
  if (stopped) finish();
}
function finish() {
  flight = null;
  warp(0);
  setPose(pose(current, inside));
  if (current < 0) yaw = pitch = 0;
  until = time + (inside ? 8 : 4.7);
  ui();
  if (current >= 7 && audioOn) strike(current !== 7);
}
function fly(dt) {
  let f = flight;
  f.t += dt;
  let v = clamp(f.t / f.duration, 0, 1),
    t = ease(v),
    a = pose(current, inside);
  f.curve.v2.copy(a.p);
  cam.position.copy(f.curve.getPoint(t));
  cam.quaternion.slerpQuaternions(f.q, a.q, t);
  offset = mix(f.shift, a.shift, t);
  cam.fov = mix(f.fov, a.fov, t) + s(pi * t) * (f.same ? 9 : 22);
  warp(v);
  $("progress").value = v;
  if (v >= 1) finish();
}
$("slider").oninput = (e) => change(+e.target.value);
$("slider").onchange = () => {
  if (current === 7 || current === 9) strike(current === 9);
};
$("scrub").oninput = (e) => {
  manual();
  worlds[current].phase = +e.target.value / 1000;
  stopped = true;
  ui();
};
$("start").onclick = () => travel(7, false);
$("dive").onclick = () => travel(current, !inside);
$("tour").onclick = () => {
  stopped = false;
  travel(7, false, true);
};
$("next").onclick = () =>
  auto ? manual() : travel((current + 1) % 10, inside);
$("skybtn").onclick = () => travel(-1);
$("pause").onclick = () => {
  auto = false;
  stopped = !stopped;
  if (stopped && flight) finish();
  ui();
};
document.onfullscreenchange = () => {
  $("full").textContent = document.fullscreenElement
    ? "Exit full screen"
    : "Full screen";
};
if (!document.fullscreenEnabled) $("full").hidden = true;
$("full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen().catch(() => {});
function dialog(title, txt, list = false) {
  manual();
  keys.clear();
  walk = 0;
  $("title").textContent = title;
  $("text").innerHTML = txt;
  $("items").hidden = !list;
  $("modal").showModal();
}
W.forEach((w, i) => {
  for (let id of ["items", "jumps"]) {
    let b = document.createElement("button");
    b.style.setProperty("--tone", w[2]);
    b.setAttribute("aria-label", w[0]);
    if (id === "items") b.innerHTML = w[0] + "<small>" + w[1] + "</small>";
    b.onclick = () => travel(i, inside && current !== i);
    $(id).append(b);
  }
});
$("worlds").onclick = () =>
  pilot
    ? $("count6").click()
    : dialog(
        "Ten worlds",
        "<p>Jump to any world. Choose a destination while inside a world to fly directly to its interior.</p>",
        true,
      );
$("why").onclick = () =>
  dialog(
    W[current][0],
    "<p>" +
      (current === 2 && worlds[2].cube
        ? "This graph connects two four-bit labels when they differ in exactly one position. Four choices per vertex give 16 × 4 ÷ 2 = 32 edges. A complete graph would connect every pair, giving 16 × 15 ÷ 2 = 120."
        : W[current][12]) +
      "</p><p>" +
      note[current] +
      '</p><button id="restart">Restore this world</button>',
  );
$("text").onclick = (e) => {
  if (e.target.id === "restart") {
    let o = worlds[current];
    o.offsets = [];
    o.cube = false;
    o.x = null;
    o.phase = 0;
    o.yaw = o.tilt = 0;
    lookX = lookY = 0;
    zoom = 1;
    change(W[current][11]);
    $("modal").close();
  }
};
$("help").onclick = () =>
  dialog(
    "Flight controls",
    "<p>G enters free flight. Drag or use arrows to turn, W S for thrust, A D sideways, Q E for local down or up, Z X to roll, Shift to boost. Space brakes. F approaches the selected world. A gold arrow points to your selection. Each u is a scene unit. The atlas counts worlds reached within 7.2 units in free flight. The atlas stores progress locally when storage is available. Pause freezes the models while you fly.</p><p>Press F outside free flight to fly continuously or stop to explore. Drag to steer. Right-drag to look around and Recenter to face forward. Use W or S for thrust or reverse, and A D Q E to move sideways or vertically. Scroll to move in small steps. The speed slider works in either direction. Space pauses. The colored passages are decorative curves connecting the models.</p><p>Drag the sky to look around. Scroll to move. Fly with W A S D and use Q E to descend or rise. Use the arrow keys to turn, or + and − on a phone. Click a world to investigate it.</p><p>Drag a form sideways to change it, or drag an empty part of the sky to orbit. In The Web, move individual stars. Scroll closer to dive. Inside, drag to look around and scrub your flight position to pause.</p><p>Press Space to dive or pull back, N to travel onward and Escape to return to the sky. R recenters the sky. H hides or restores the controls. Sound is optional. The guided flight moves automatically until you take control.</p><p>All experiments run locally. The sky, colors and distances are artistic choices. Three.js is distributed under the MIT license included in this file.</p>",
  );
$("close").onclick = () => $("modal").close();
const ray = new T.Raycaster(),
  pointers = new Map();
let pinch = 0;
function cursor(x, y) {
  ray.setFromCamera(
    new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2),
    cam,
  );
  return ray.ray;
}
function hit(x, y) {
  let r = cursor(x, y),
    best = Infinity,
    idx = -1;
  worlds.forEach((o, j) => {
    let pt = r.intersectSphere(
      new T.Sphere(o.root.position, 2.38 * W[j][4]),
      V(),
    );
    if (pt && pt.distanceTo(cam.position) < best) {
      idx = j;
      best = pt.distanceTo(cam.position);
    }
  });
  return idx;
}
function nearStar(x, y) {
  let o = worlds[2],
    pt = null,
    dist = 30;
  o.web.stars.forEach((m, k) => {
    let p = m.getWorldPosition(V()),
      q = p.clone().project(cam),
      d = Math.hypot(
        ((q.x + 1) * innerWidth) / 2 - x,
        ((1 - q.y) * innerHeight) / 2 - y,
      );
    if (q.z < 1 && q.z > 0 && d < dist) {
      pt = {
        k,
        plane: new T.Plane().setFromNormalAndCoplanarPoint(
          cam.getWorldDirection(V()),
          p,
        ),
      };
      dist = d;
    }
  });
  return pt;
}
function moveStar(star, x, y) {
  let o = worlds[2],
    a = o.web,
    v = cursor(x, y).intersectPlane(star.plane, V());
  if (!v) return;
  o.g.worldToLocal(v);
  v.clampLength(0, 2.65);
  a.pts[star.k].copy(v);
  a.stars[star.k].position.copy(v);
  o.offsets[star.k] = v;
  let pos = a.threads.geometry.attributes.position;
  a.lines.forEach((p, k) => pos.setXYZ(k, p.x, p.y, p.z));
  pos.needsUpdate = true;
  a.threads.geometry.computeBoundingSphere();
  o.animate(time);
}
function look(x, y) {
  yaw -= x * 0.004;
  pitch = clamp(pitch - y * 0.004, -1.54, 1.54);
  cam.rotation.set(pitch, yaw, 0, "YXZ");
}
function distance() {
  let [a, b] = [...pointers.values()];
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}
canvas.onpointerdown = (e) => {
  if (flight) return;
  manual();
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pointers.size >= 2) {
    pinch = distance();
    pulling = false;
    held = null;
    return;
  }
  let x = e.clientX,
    y = e.clientY;
  held = {
    x,
    y,
    px: x,
    py: y,
    d: 0,
    val: worlds[current]?.x,
    object: hit(x, y),
    star: current === 2 && !inside ? nearStar(x, y) : null,
  };
  if (pilot && !pilot.route) {
    let i = pilot.focus,
      b = bodies[i].position,
      d = b.distanceTo(cam.position);
    if (d < 9 && d > 3 && cursor(x, y).distanceToPoint(b) < 2.13) {
      held.edit = true;
      held.val = +$("shape6").value;
      held.index = i;
    }
  }
  if (pilot || cruise) {
    held.star = null;
    return;
  }
  if (current >= 7 && !inside) {
    let pt = chooseAt(e);
    if (
      pt &&
      Math.abs(pt.x) < 2.57 &&
      Math.abs(pt.y) < 1.76 &&
      (current !== 9 || Math.hypot(pt.x + 1.36, pt.y) < 1.32)
    ) {
      held.musical = true;
      if (current === 9) {
        pluckTime = time;
        stopped = true;
        ui();
      }
      setPoint(pt);
    }
  }
};
canvas.onpointermove = (e) => {
  if (flight) return;
  let x = e.clientX,
    y = e.clientY;
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, [x, y]);
  if (pointers.size > 1) {
    let l = distance();
    zoomBy((pinch - l) * 3);
    pinch = l;
    return;
  }
  if (!held) {
    canvas.style.cursor = current < 0 && hit(x, y) >= 0 ? "pointer" : "grab";
    return;
  }
  const h = held,
    dx = x - h.px,
    dy = y - h.py;
  h.px = x;
  h.py = y;
  h.d += Math.abs(dx) + Math.abs(dy);
  if (pilot && h.edit && pilot.focus === h.index) {
    let range = $("shape6");
    range.value =
      h.val +
      ((x - h.x) * (range.max - range.min)) / Math.min(600, innerWidth * 0.7);
    range.dispatchEvent(new Event("input"));
  } else if (pilot) steerFree(dx, dy);
  else if (cruise) {
    if (e.buttons === 2 || e.shiftKey) {
      cruise.pan -= dx * 0.006;
      cruise.tilt = clamp(cruise.tilt - dy * 0.006, -1.5, 1.5);
    } else steer((dx * 3) / innerWidth, (-dy * 3) / innerHeight);
  } else if (current < 0) look(dx, dy);
  else if (inside) {
    lookX = clamp(lookX - dx * 0.005, -pi, pi);
    lookY = clamp(lookY - dy * 0.005, -1.42, 1.42);
  } else if (h.musical) {
    let pt = chooseAt(e);
    if (pt) setPoint(pt);
  } else if (h.star) moveStar(h.star, x, y);
  else {
    const o = worlds[current],
      w = W[current];
    if (h.object === current && current !== 2)
      change(
        h.val + ((w[9] - w[8]) * (x - h.x)) / Math.min(innerWidth * 0.72, 590),
      );
    else o.yaw -= dx * 0.006;
    o.tilt = clamp(o.tilt + dy * 0.005, -1.4, 1.4);
  }
};
canvas.onpointerup = (e) => {
  pointers.delete(e.pointerId);
  if (pilot) {
    if (held?.edit && held.d >= 6 && current >= 7) strike(current !== 7);
    if (held && held.d < 6) {
      let r = cursor(e.clientX, e.clientY),
        min = Infinity,
        idx = -1;
      bodies.forEach((g, i) => {
        if (!g.visible) return;
        let d = g.position.distanceTo(cam.position);
        if (d > 3 && d < min && r.distanceToPoint(g.position) < 2.5) {
          idx = i;
          min = d;
        }
      });
      if (idx >= 0) glide(idx);
    }
    held = null;
    return;
  }
  if (held?.musical && current === 7) {
    pulling = false;
    strike();
  } else if (held?.musical && current === 9) strike(true);
  if (held && held.d < 6 && current < 0 && !flight && held.object >= 0)
    travel(held.object);
  held = null;
};
canvas.onpointercancel = (e) => {
  pulling = false;
  held = null;
  pointers.delete(e.pointerId);
};
function approach(v) {
  cam.translateZ(v);
  cam.position.clampLength(0, 95);
  let i = worlds.findIndex(
    (o) => o.root.position.distanceTo(cam.position) < 3.15,
  );
  if (i >= 0) travel(i, true);
}
function zoomBy(v) {
  if (flight) return;
  manual();
  if (pilot) {
    pilot.scroll += clamp(v * 0.008, -3, 3);
    return;
  }
  if (cruise) {
    cruise.d -= clamp(v * 0.005, -1, 1);
    return;
  }
  if (current < 0) approach(clamp(v * 0.011, -2.5, 2.5));
  else if (inside) {
    worlds[current].phase =
      current === 5
        ? clamp(worlds[current].phase - v * 0.00016, 0, 1)
        : (worlds[current].phase + 1 + clamp(-v * 0.00016, -0.16, 0.16)) % 1;
  } else {
    zoom = clamp(zoom * Math.exp(clamp(v * 0.001, -0.28, 0.28)), 0.47, 1.7);
    if (zoom < 0.54) travel(current, true);
  }
}
canvas.onwheel = (e) => {
  e.preventDefault();
  zoomBy(e.deltaY * (e.deltaMode ? 22 : 1));
};
for (let [id, v] of [
  ["up", 1],
  ["down", -1],
]) {
  $(id).onpointerdown = (e) => {
    $(id).setPointerCapture(e.pointerId);
    walk = v;
    zoomBy(-v * 30);
  };
  $(id).onlostpointercapture = () => (walk = 0);
}
function cinema(v) {
  document.body.classList.toggle("cinema", v);
  $("hud").inert = v;
}
$("clean").onclick = () => cinema(true);
$("returnUI").onclick = () => cinema(false);
window.onkeydown = (e) => {
  if (e.code === "KeyH" && !$("modal").open) {
    cinema(!document.body.classList.contains("cinema"));
    return;
  }
  if (e.key === "Escape" && document.body.classList.contains("cinema")) {
    cinema(false);
    return;
  }

  if ($("modal").open) return;
  if (e.key === "Escape" || e.code === "KeyR") {
    travel(-1);
    return;
  }
  if (e.code === "KeyG" && !e.repeat) {
    if (pilot) travel(-1);
    else enterFree();
    return;
  }
  if (pilot) {
    if (e.code === "Space") {
      e.preventDefault();
      pilot.velocity.set(0, 0, 0);
      pilot.scroll = 0;
      pilot.route = null;
      keys.clear();
      return;
    }
    if (e.code === "KeyF" && !e.repeat) {
      glide(pilot.focus);
      return;
    }
    if (e.target.tagName !== "INPUT" || !e.code.startsWith("Arrow"))
      keys.add(e.code);
    return;
  }
  if (e.code === "KeyF" && !e.repeat) {
    if (cruise) travel(current);
    else beginCruise();
    return;
  }
  if (e.code === "KeyN" && current >= 0 && !flight) {
    travel((current + 1) % 10, inside);
    return;
  }
  if (cruise && e.code === "Space" && e.target.tagName !== "BUTTON") {
    e.preventDefault();
    if (!e.repeat) $("pause").click();
    return;
  }
  if (
    e.code === "Space" &&
    current >= 0 &&
    !flight &&
    e.target.tagName !== "BUTTON"
  ) {
    e.preventDefault();
    travel(current, !inside);
    return;
  }
  if (e.target.tagName !== "INPUT") keys.add(e.code);
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = () => {
  if (pilot) pilot.thrust = 0;
  pulling = false;
  keys.clear();
  held = null;
  walk = 0;
  pointers.clear();
};
function frame() {
  if ($("voyage").open) {
    clock.getDelta();
    requestAnimationFrame(frame);
    return;
  }
  let dt = Math.min(0.14, clock.getDelta()),
    modal = $("modal").open || $("lab").open;
  if (!stopped && !modal) time += dt;
  tick.value = time;
  if (pilot) {
    if (!modal) drift(dt);
    for (let n of unlocked) {
      secrets[n].tick(time);
      secrets[n].flow(time);
    }
  } else if (cruise) {
    sail(modal ? 0 : dt);
  } else if (flight && !modal) fly(dt);
  else if (current < 0 && !modal) {
    let k = (a) => +keys.has(a),
      d = dt * 5.2 * (k("ShiftLeft") ? 2 : 1);
    if (keys.size)
      look(
        (k("ArrowLeft") - k("ArrowRight")) * dt * 240,
        (k("ArrowDown") - k("ArrowUp")) * dt * 240,
      );
    cam.translateX(d * (k("KeyD") - k("KeyA")));
    cam.position.y += d * (k("KeyE") - k("KeyQ"));
    approach(-d * (k("KeyW") - k("KeyS") + walk));
  } else if (current >= 0 && !modal) {
    let o = worlds[current];
    if (inside) {
      if (!stopped && !held) {
        let v =
          o.phase +
          dt *
            [
              0.038, 0.052, 0.044, 0.04, 0.047, 0.083, 0.061, 0.061, 0.073,
              0.052,
            ][current];
        o.phase = current === 5 ? Math.min(v, 1) : v % 1;
      }
      $("replay").hidden = current !== 5 || o.phase < 1;
      $("scrub").value = 1000 * o.phase;
      $("dist").textContent = Math.round(100 * o.phase) + "%";
    }
    setPose(pose(current, inside));
    if (auto && time >= until) {
      if (!inside) travel(current, true, true);
      else if (current === 6) travel(-1);
      else travel((current + 1) % 10, false, true);
    }
  }
  cam.updateProjectionMatrix();
  cam.projectionMatrix.elements[9] = offset;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  cam.updateMatrixWorld();
  stars.position.copy(cam.position);
  shell.position.copy(cam.position);
  skyfield.position.copy(cam.position);
  let used = [];
  flowers.rotation.z = time * 0.032;
  groveMotes.rotation.y = time * 0.023;
  worlds.forEach((o, i) => {
    let dist = o.root.position.distanceTo(cam.position);
    o.base.rotation.y = time * 0.105;
    o.base.scale.setScalar(ease(clamp((dist - 2.7) / 2.2, 0, 1)));
    o.base.visible = !cruise && dist > 2.7;
    o.aura.material.opacity = 0.24 * clamp((dist - 2.8) / 3, 0, 1);
    if (
      !stopped &&
      !modal &&
      !held &&
      i < 7 &&
      i !== 1 &&
      i !== 5 &&
      !(current === i && inside)
    )
      o.turn += dt * (i === 0 ? 0.077 : 0.105);
    o.spin.rotation.y = 0.55 * s(o.turn);
    if (i < 7 || dist < 23 || current === i) o.animate?.(time);
    if (!pilot && current < 0 && !flight) {
      let p = o.root.position.clone().project(cam),
        q = o.root.position
          .clone()
          .add(V(0, -2.7 * W[i][4], 0))
          .project(cam);
      let x = ((p.x + 1) * innerWidth) / 2,
        y = ((1 - q.y) * innerHeight) / 2;
      let show =
        p.z < 1 &&
        p.z > 0 &&
        x > 60 &&
        x < innerWidth - 60 &&
        y > 65 &&
        y < innerHeight - (low ? 88 : 142) &&
        !used.some((b) => Math.abs(x - b[0]) < 130 && Math.abs(y - b[1]) < 70);
      o.label.hidden = !show;
      if (show) {
        o.label.style.left = x + "px";
        o.label.style.top = y + "px";
        used.push([x, y]);
      }
    }
  });
  flowLinks();
  if (pilot) bearing();
  render.render(scene, cam);
  requestAnimationFrame(frame);
}
$("lab").addEventListener("close", () => {
  keys.clear();
  held = null;
  walk = 0;
  if (pilot) pilot.thrust = 0;
});
// Keep the classification view connected to the same exploration state.
window.flightWorld = (i) => {
  if (!pilot) enterFree();
  if (!pilot) return;
  if (bodies[i].visible) glide(i);
  else if (i === 13 || i === 14) PathLab.open();
  else glide([7, 3, 6][i - 10]);
};
PathLab.bind((i) => {
  if (!pilot) enterFree();
  if (pilot) glide(i);
}, syncLab);
for (let n of PathLab.state.gates) openWorld([7, 3, 6][n], n);
syncLab();
for (let i of PathLab.state.visits) if (bodies[i].visible) visited.add(i);
restoring = false;
ui();
frame();
