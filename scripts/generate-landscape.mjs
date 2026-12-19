#!/usr/bin/env node
/**
 * Generates the pencil-sketch landscape used in the site footer.
 *
 * It builds an original scene procedurally (mountains on the left, a calm lake across the middle,
 * pines and rocks on the right shore, a thin crescent moon) and turns it into short pencil strokes
 * in a 1600 x 540 viewBox, in three tiers:
 *   a  contours: ridge lines, shorelines, tree and rock silhouettes (5-10 point polylines)
 *   b  secondary edges and form lines: gullies, the far tree line, ripples, rock cracks
 *   c  short hatching (2-4 points) that follows the terrain: diagonal on slopes, near-horizontal
 *      on water, scribbly loops on foliage and rocks
 *
 * Each stroke gets a start delay (--d), a draw duration (--t), width jitter (--w) and opacity
 * jitter (--o). The output is an SVG string written to a TypeScript module; ids are written as
 * "@N" so the component can give each instance on a page its own id prefix.
 *
 * Usage:
 *   node scripts/generate-landscape.mjs [--seed 7] [--a 104] [--b 260] [--c 700] [--out path]
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

// ---------------------------------------------------------------- options

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .join(" ")
    .split("--")
    .filter(Boolean)
    .map((kv) => kv.trim().split(/\s+/)),
);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OPTS = {
  seed: Number(args.seed ?? 7),
  // Target counts per tier (about 7% / 25% / 68% of ~1,030 strokes; ~1,030 keeps the SVG near 300 KB).
  a: Number(args.a ?? 104),
  b: Number(args.b ?? 260),
  c: Number(args.c ?? 700),
  out: resolve(root, args.out ?? "src/components/landscape/landscape.generated.ts"),
};
const W = 1600;
const H = 540;

// ---------------------------------------------------------------- randomness and noise

function mulberry32(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(OPTS.seed);
const rand = (a, b) => a + (b - a) * rnd();
const randi = (a, b) => Math.floor(rand(a, b + 1));

const lattice = Array.from({ length: 512 }, () => rnd() * 2 - 1);
const smooth = (t) => t * t * (3 - 2 * t);
function noise1(x) {
  const i = Math.floor(x);
  const f = x - i;
  const a = lattice[((i % 512) + 512) % 512];
  const b = lattice[(((i + 1) % 512) + 512) % 512];
  return a + (b - a) * smooth(f);
}
const fbm = (x) => noise1(x) * 0.6 + noise1(x * 2.1 + 17) * 0.28 + noise1(x * 4.3 + 41) * 0.12;

/** Piecewise-linear interpolation through [x, y] control points. */
function through(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i];
    if (x <= x1) {
      const [x0, y0] = points[i - 1];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return points[points.length - 1][1];
}

// ---------------------------------------------------------------- the scene

const WATER = 362; // far shoreline of the lake
const FRONT_PEAKS = [
  [-40, 262], [70, 196], [150, 150], [262, 74], [330, 128], [372, 156], [455, 120],
  [540, 182], [610, 214], [680, 262], [770, 340], [820, WATER],
];
const BACK_PEAKS = [
  [-40, 238], [90, 206], [200, 214], [330, 176], [430, 150], [500, 168], [620, 140],
  [720, 196], [840, 252], [960, 318], [1040, WATER - 6],
];
const SHORE_RIGHT = [
  [1030, WATER + 6], [1100, 350], [1190, 334], [1300, 318], [1420, 306], [1520, 292], [1640, 286],
];

const frontRidge = (x) => through(FRONT_PEAKS, x) + 7 * fbm(x * 0.018) + 2.5 * fbm(x * 0.09 + 5);
const backRidge = (x) => through(BACK_PEAKS, x) + 6 * fbm(x * 0.015 + 30) + 2 * fbm(x * 0.08 + 9);
const rightShore = (x) => through(SHORE_RIGHT, x) + 3 * fbm(x * 0.03 + 60);
const nearBank = (x) => 470 + 10 * fbm(x * 0.006 + 80) + 3 * fbm(x * 0.05);
const slope = (f, x) => (f(x + 2) - f(x - 2)) / 4;
/** The right bank's waterline: x where the land starts at height y (it slopes toward the viewer). */
const shoreEdge = (y) => 1040 + (y - WATER) * 0.72 + 6 * fbm(y * 0.05 + 90);
const onLand = (x, y) => x >= 1030 && y > rightShore(x) && x > shoreEdge(y);

/** The ground line where the scene meets the water or land at x. */
const mountainBase = (x) => (x < 800 ? WATER + 2 * fbm(x * 0.05) : WATER);

// ---------------------------------------------------------------- stroke helpers

const strokes = []; // { tier, pts, kind: "poly" | "hatch" }
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const lengthOf = (pts) => pts.slice(1).reduce((s, p, i) => s + dist(pts[i], p), 0);

/** Ramer-Douglas-Peucker simplification. */
function simplify(pts, eps) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  const len = dist(a, b) || 1;
  let worst = 0;
  let index = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    const d = Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / len;
    if (d > worst) [worst, index] = [d, i];
  }
  if (worst <= eps) return [a, b];
  return [...simplify(pts.slice(0, index + 1), eps).slice(0, -1), ...simplify(pts.slice(index), eps)];
}

/** Splits a long sampled line into overlapping 5-10 point polylines (one stroke each). */
function addContour(tier, pts, eps = 0.7) {
  const simple = simplify(pts, eps);
  let i = 0;
  while (i < simple.length - 1) {
    const n = randi(5, 10);
    const chunk = simple.slice(i, i + n);
    if (chunk.length >= 2) strokes.push({ tier, pts: chunk, kind: "poly" });
    i += n - 1; // share an end point so the line stays continuous
  }
}

/** A sampled line from f over [x0, x1], skipping parts where visible(x) is false. */
function sampleLine(f, x0, x1, step, visible = () => true) {
  const runs = [];
  let run = [];
  for (let x = x0; x <= x1; x += step) {
    if (visible(x)) run.push([x, f(x)]);
    else if (run.length) (runs.push(run), (run = []));
  }
  if (run.length) runs.push(run);
  return runs.filter((r) => r.length > 2);
}

/** A short hatch stroke from p along angle (radians), 2-4 points with a little hand wobble. */
function hatch(tier, p, angle, len, loopy = false) {
  const n = loopy ? randi(3, 4) : randi(2, 3);
  const pts = [p];
  let a = angle;
  for (let i = 1; i < n; i++) {
    a += loopy ? rand(1.4, 2.6) * (rnd() < 0.5 ? -1 : 1) : rand(-0.12, 0.12);
    const seg = len / (n - 1);
    const prev = pts[i - 1];
    pts.push([prev[0] + Math.cos(a) * seg, prev[1] + Math.sin(a) * seg]);
  }
  strokes.push({ tier, pts, kind: "hatch" });
}

// ---------------------------------------------------------------- tier a: contours

for (const run of sampleLine(frontRidge, -10, 820, 9)) addContour("a", run);
for (const run of sampleLine(backRidge, -10, 1040, 10, (x) => backRidge(x) < frontRidge(x) - 5)) {
  addContour("a", run);
}
addContour("a", sampleLine((x) => WATER + 1.2 * fbm(x * 0.04 + 3), 0, 1040, 14)[0]); // far shore
for (const run of sampleLine(rightShore, 1030, 1610, 12)) addContour("a", run); // right bank
for (const run of sampleLine(nearBank, -10, shoreEdge(470), 16)) addContour("a", run); // near bank
addContour("a", Array.from({ length: 16 }, (_, k) => {
  const y = WATER + ((H - WATER) * k) / 15;
  return [shoreEdge(y), y];
})); // the right bank's waterline

// Pines on the right shore: trunk plus two zigzag sides.
const pines = [];
for (let i = 0; i < 15; i++) {
  const x = 1150 + i * 30 + rand(-10, 10);
  const base = rightShore(x) + rand(6, 40);
  const h = rand(80, 190) * (0.75 + 0.35 * ((x - 1150) / 450));
  pines.push({ x, base, h, w: h * rand(0.3, 0.38) });
}
pines.sort((p, q) => q.h - p.h); // tall ones behind
for (const { x, base, h, w } of pines) {
  const tiers = randi(5, 7);
  for (const side of [-1, 1]) {
    const pts = [[x + rand(-1, 1), base - h]];
    for (let k = 1; k <= tiers; k++) {
      const t = k / tiers;
      const y = base - h + h * t * 0.86;
      pts.push([x + side * w * t * rand(0.85, 1.1), y]);
      if (k < tiers) pts.push([x + side * w * t * 0.45, y + rand(2, 5)]);
    }
    strokes.push({ tier: "a", pts: pts.slice(0, 10), kind: "poly" });
  }
  strokes.push({ tier: "a", pts: [[x, base - h * 0.12], [x + rand(-0.6, 0.6), base]], kind: "poly" });
}

// Rocks at the water's edge: rounded outlines.
const rocks = [];
for (const [ty, dx] of [[0.12, -26], [0.2, 4], [0.38, -40], [0.46, -8], [0.7, -22]]) {
  // A few rocks around the waterline, some standing in the water; nearer ones are bigger.
  const y = WATER + (H - WATER) * ty + rand(-5, 5);
  const grow = 0.7 + (y - WATER) / 160;
  rocks.push({ x: shoreEdge(y) + dx + rand(-6, 6), y, rx: rand(14, 24) * grow, ry: rand(8, 13) * grow });
}
for (const { x, y, rx, ry } of rocks) {
  const pts = [];
  const n = randi(7, 9);
  for (let k = 0; k <= n; k++) {
    const t = Math.PI + (Math.PI * k) / n; // the visible top half of the rock
    pts.push([x + Math.cos(t) * rx * rand(0.9, 1.08), y + Math.sin(t) * ry * rand(0.85, 1.1)]);
  }
  strokes.push({ tier: "a", pts, kind: "poly" });
  // The rock's base, where it meets the water or ground.
  strokes.push({ tier: "a", pts: [[x - rx * 1.05, y + 1], [x, y + rand(1, 2.5)], [x + rx * 1.1, y + 1]], kind: "poly" });
}

// A thin crescent moon.
{
  const [cx, cy, r] = [930, 92, 20];
  const outer = Array.from({ length: 9 }, (_, k) => {
    const t = -Math.PI * 0.62 + (Math.PI * 1.24 * k) / 8;
    return [cx + Math.cos(t + Math.PI) * r, cy + Math.sin(t + Math.PI) * r];
  });
  const inner = Array.from({ length: 8 }, (_, k) => {
    const t = -Math.PI * 0.5 + (Math.PI * k) / 7;
    return [cx - 7 + Math.cos(t + Math.PI) * r * 0.82, cy + Math.sin(t + Math.PI) * r * 0.86];
  });
  strokes.push({ tier: "a", pts: outer, kind: "poly" }, { tier: "a", pts: inner, kind: "poly" });
}

// ---------------------------------------------------------------- tier b: secondary edges

const bPool = [];
const pushB = (pts) => pts.length >= 2 && bPool.push({ tier: "b", pts: simplify(pts, 0.6), kind: "poly" });

// Gullies: from the ridge, walk downhill with a little drift.
for (let i = 0; i < 160; i++) {
  const x = rand(0, 780);
  let p = [x, frontRidge(x) + rand(2, 10)];
  const pts = [p];
  const dir = slope(frontRidge, x) >= 0 ? 1 : -1;
  const steps = randi(4, 8);
  for (let k = 0; k < steps; k++) {
    p = [p[0] + dir * rand(3, 9), p[1] + rand(7, 15)];
    if (p[1] > mountainBase(p[0]) - 4) break;
    pts.push(p);
  }
  pushB(pts);
}
// Back-range form lines.
for (let i = 0; i < 40; i++) {
  const x = rand(0, 1000);
  if (backRidge(x) > frontRidge(x) - 10) continue;
  let p = [x, backRidge(x) + rand(3, 8)];
  const pts = [p];
  for (let k = 0; k < randi(3, 5); k++) {
    p = [p[0] + rand(2, 7), p[1] + rand(6, 11)];
    if (p[1] > Math.min(frontRidge(p[0]), WATER) - 3) break;
    pts.push(p);
  }
  pushB(pts);
}
// Distant tree line along the far shore, between the mountains and the right bank.
for (let x = 790; x < 1060; x += rand(14, 26)) {
  const pts = [];
  for (let k = 0; k < randi(5, 7); k++) {
    const xx = x + k * 3.2;
    pts.push([xx, WATER - (k % 2 ? rand(5, 11) : rand(1, 3))]);
  }
  pushB(pts);
}
// Long ripples on the water.
for (let i = 0; i < 90; i++) {
  const x = rand(-20, 1150);
  const y = rand(WATER + 8, nearBank(x) - 6);
  const len = rand(40, 130);
  if (x + len > shoreEdge(y) - 6) continue;
  const n = randi(4, 6);
  const pts = Array.from({ length: n }, (_, k) => [x + (len * k) / (n - 1), y + rand(-0.8, 0.8)]);
  pushB(pts);
}
// Rock cracks and right-bank grass edges.
for (const { x, y, rx, ry } of rocks) {
  for (let k = 0; k < randi(2, 3); k++) {
    const sx = x + rand(-rx * 0.5, rx * 0.4);
    pushB([[sx, y - ry * rand(0.5, 0.9)], [sx + rand(2, 6), y - ry * 0.3], [sx + rand(3, 9), y]]);
  }
}
for (let i = 0; i < 160 && bPool.length < 600; i++) {
  // Grass tufts on the right bank: small zigzags of 4-6 blades, bigger nearer the viewer.
  const x = rand(1040, 1600);
  const y = rightShore(x) + 6 + (H - rightShore(x) - 10) * Math.pow(rnd(), 0.9);
  if (!onLand(x, y)) continue;
  const size = 4 + ((y - 290) / 250) * 9;
  const pts = [[x, y]];
  for (let k = 1; k < randi(4, 6); k++) {
    const up = k % 2 === 1;
    pts.push([x + k * size * 0.45, up ? y - size * rand(0.8, 1.3) : y - rand(0, 1)]);
  }
  pushB(pts);
}
// Pine branch lines.
for (const { x, base, h, w } of pines) {
  for (let k = 0; k < randi(2, 4); k++) {
    const y = base - h * rand(0.15, 0.8);
    const side = rnd() < 0.5 ? -1 : 1;
    pushB([[x, y], [x + side * w * 0.35, y + rand(3, 6)], [x + side * w * 0.6, y + rand(6, 10)]]);
  }
}

// ---------------------------------------------------------------- tier c: hatching

/** Region generators: each returns a hatch for one random spot in its region, or false. */
const REGIONS = [
  {
    share: 0.35, // the front range: slope hatching, densest just under the ridge and on shadow faces
    make: () => {
      const x = rand(-10, 800);
      const top = frontRidge(x);
      const depth = mountainBase(x) - top;
      if (depth < 6) return false;
      const y = top + 3 + depth * Math.pow(rnd(), 1.8);
      const s = slope(frontRidge, x);
      const shadow = s > 0;
      if (!shadow && rnd() < 0.62) return false;
      const angle = Math.atan2(1, s > 0 ? 0.55 : -0.55) + rand(-0.15, 0.15);
      hatch("c", [x, y], angle, rand(9, 22));
      return true;
    },
  },
  {
    share: 0.08, // the back range: lighter, sparser
    make: () => {
      const x = rand(0, 1040);
      const top = backRidge(x);
      const bottom = Math.min(frontRidge(x), WATER);
      if (bottom - top < 6) return false;
      const y = top + 2 + (bottom - top) * Math.pow(rnd(), 1.4);
      hatch("c", [x, y], Math.atan2(1, slope(backRidge, x) > 0 ? 0.7 : -0.7), rand(7, 15));
      return true;
    },
  },
  {
    share: 0.21, // water: near-horizontal, denser at the far shore and in the mountains' reflection
    make: () => {
      const y = WATER + 3 + 110 * Math.pow(rnd(), 1.7);
      const x = rand(-10, shoreEdge(y) - 4);
      if (y > nearBank(x) - 3) return false;
      const reflection = x < 800 && y - WATER < (WATER - frontRidge(x)) * 0.32;
      if (!reflection && rnd() < 0.45) return false;
      const len = reflection ? rand(8, 18) : rand(14, 34);
      if (x + len > shoreEdge(y) - 3) return false;
      hatch("c", [x, y], rand(-0.05, 0.05), len);
      return true;
    },
  },
  {
    share: 0.15, // pine foliage: scribbly loops
    make: () => {
      const { x, base, h, w } = pines[randi(0, pines.length - 1)];
      const t = rand(0.12, 0.92);
      const half = w * t * 0.9;
      const px = x + rand(-half, half * 0.6);
      hatch("c", [px, base - h + h * t * 0.86], rand(0, Math.PI * 2), rand(5, 10), true);
      return true;
    },
  },
  {
    share: 0.06, // rocks: loops on the shaded right side
    make: () => {
      const { x, y, rx, ry } = rocks[randi(0, rocks.length - 1)];
      const px = x + rx * rand(-0.2, 0.85);
      const py = y - ry * rand(0.05, 0.75);
      hatch("c", [px, py], rand(0, Math.PI * 2), rand(4, 8), true);
      return true;
    },
  },
  {
    share: 0.1, // right-bank ground: grass ticks and strokes that follow the slope
    make: () => {
      const x = rand(1035, 1600);
      const y = rightShore(x) + 4 + (H - rightShore(x) - 8) * Math.pow(rnd(), 1.2);
      if (!onLand(x, y)) return false;
      if (rnd() < 0.8) hatch("c", [x, y], -Math.PI / 2 + rand(-0.4, 0.4), rand(5, 11));
      else hatch("c", [x, y], Math.atan(slope(rightShore, x)) + rand(-0.1, 0.1), rand(10, 20));
      return true;
    },
  },
  {
    share: 0.05, // the near bank and foreground grass ticks
    make: () => {
      const x = rand(-10, shoreEdge(500) - 10);
      const y = nearBank(x) + 3 + (H - nearBank(x) - 6) * Math.pow(rnd(), 2);
      if (x > shoreEdge(y) - 4) return false;
      hatch("c", [x, y], -Math.PI / 2 + rand(-0.35, 0.35), rand(5, 13));
      return true;
    },
  },
];

const cPool = [];
for (const region of REGIONS) {
  const want = Math.round(region.share * OPTS.c);
  let made = 0;
  for (let guard = 0; made < want && guard < want * 40; guard++) {
    const before = strokes.length;
    if (region.make()) {
      cPool.push(strokes.pop());
      made++;
    } else strokes.length = before;
  }
}

// ---------------------------------------------------------------- choose counts

const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};
const tierA = strokes.filter((s) => s.tier === "a").sort((p, q) => lengthOf(q.pts) - lengthOf(p.pts));
const chosen = {
  a: tierA.slice(0, OPTS.a), // keep the longest contours if asked for fewer
  b: shuffle(bPool).slice(0, OPTS.b),
  c: shuffle(cPool).slice(0, OPTS.c),
};

// ---------------------------------------------------------------- timing and output

const num = (v, digits = 1) => {
  const s = (Math.round(v * 10 ** digits) / 10 ** digits).toString();
  return s.replace(/^0\./, ".").replace(/^-0\./, "-.");
};
const pt = ([x, y]) => `${num(x)} ${num(y)}`;
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

/**
 * Path data with an absolute start and relative segments after it (small deltas keep the file
 * small). Polylines are smoothed through midpoints; hatches get a wobbling control point.
 */
function pathData({ pts, kind }) {
  const rel = (p, from) => `${num(p[0] - from[0])} ${num(p[1] - from[1])}`;
  const start = [Number(num(pts[0][0])), Number(num(pts[0][1]))];
  let d = `M${pt(start)}`;
  let cur = start;
  const q = (c, end) => {
    const e = [Number(num(end[0])), Number(num(end[1]))];
    d += `q${rel(c, cur)} ${rel(e, cur)}`;
    cur = e;
  };
  if (kind === "hatch") {
    for (let i = 1; i < pts.length; i++) {
      const [p, e] = [pts[i - 1], pts[i]];
      const m = mid(p, e);
      const len = dist(p, e) || 1;
      const wob = rand(-0.12, 0.12) * len;
      q([m[0] - ((e[1] - p[1]) / len) * wob, m[1] + ((e[0] - p[0]) / len) * wob], e);
    }
    return d;
  }
  for (let i = 1; i < pts.length - 1; i++) q(pts[i], mid(pts[i], pts[i + 1]));
  const last = pts[pts.length - 1];
  return `${d}l${rel(last, cur)}`;
}

const WINDOWS = { a: [0, 5.7], b: [1.2, 8.2], c: [2.4, 9.2] };
const ordered = [];
for (const tier of ["a", "b", "c"]) {
  const list = chosen[tier].sort((p, q) => Math.min(...p.pts.map((v) => v[0])) - Math.min(...q.pts.map((v) => v[0])));
  const [from, to] = WINDOWS[tier];
  list.forEach((s, i) => {
    s.d = from + ((to - from) * i) / Math.max(1, list.length - 1);
    s.t = Math.min(0.8, Math.max(0.1, lengthOf(s.pts) / 160));
    s.w = rand(0.73, 1.23);
    s.o = rand(0.36, 1.1);
    ordered.push(s);
  });
}

const defs = ordered
  .map((s, i) => `<path id="@${i}" pathLength="1" vector-effect="non-scaling-stroke" d="${pathData(s)}"/>`)
  .join("");
const groups = ordered
  .map(
    (s, i) =>
      `<g class="${s.tier}" style="--t:${num(s.t, 2)}s;--d:${num(s.d, 2)}s;--w:${num(s.w, 1)};--o:${num(s.o, 1)}">` +
      [1, 2, 3, 4].map((l) => `<use href="#@${i}" class="l${l}"/>`).join("") +
      `</g>`,
  )
  .join("");
const svg =
  `<svg class="landscape" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">` +
  `<defs>${defs}</defs>${groups}</svg>`;

const counts = { a: chosen.a.length, b: chosen.b.length, c: chosen.c.length };
writeFileSync(
  OPTS.out,
  `// Generated by scripts/generate-landscape.mjs (seed ${OPTS.seed}). Do not edit by hand.\n` +
    `// Strokes: a ${counts.a}, b ${counts.b}, c ${counts.c}. Ids are written as "@N"; the component swaps "@" for a per-instance prefix.\n` +
    `export const LANDSCAPE_SVG = ${JSON.stringify(svg)};\n`,
);
console.log(
  `wrote ${OPTS.out}\nstrokes a=${counts.a} b=${counts.b} c=${counts.c} total=${ordered.length}\n` +
    `svg ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`,
);
