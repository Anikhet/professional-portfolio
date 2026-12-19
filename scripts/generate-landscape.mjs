#!/usr/bin/env node
/**
 * Generates the pencil-sketch landscape used in the site footer.
 *
 * The scene is Mission Peak at night, seen from Newark: the ridge with Mission Peak's pointed
 * summit (and its summit pole), Mt Allison's radio towers and Monument Peak; ravines and the
 * switchback trail on the west face; two layers of grassy foothills with oaks; and a telescope on
 * a small hill in the foreground, aimed at Saturn among a scatter of stars. It is built
 * procedurally (no reference image) and turned into pencil strokes in a 1600 x 540 viewBox:
 *   a  contours: the ridge, hill lines, oak crowns, the telescope, Saturn (5-10 point polylines)
 *   b  secondary lines: ravines, the trail, hill form lines, stars, grass tufts
 *   c  short hatching (2-4 points) that follows the terrain: diagonal on the mountain face,
 *      along the hills on the foothills, upright ticks in the grass, scribbly loops in the oaks
 *
 * Each stroke gets a start delay (--d), a draw duration (--t), width jitter (--w) and opacity
 * jitter (--o). The output is an SVG string written to a TypeScript module; ids are written as
 * "@N" so the component can give each instance on a page its own id prefix.
 *
 * Usage:
 *   node scripts/generate-landscape.mjs [--seed 7] [--a 120] [--b 250] [--c 680] [--out path]
 * The a/b/c flags are target counts per tier; about 1,050 strokes keeps the SVG near 300 KB.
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
  a: Number(args.a ?? 120),
  b: Number(args.b ?? 250),
  c: Number(args.c ?? 680),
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
const slope = (f, x) => (f(x + 2) - f(x - 2)) / 4;

// ---------------------------------------------------------------- the scene

/** The Mission ridge as seen from Newark: Mission Peak, Mt Allison, then Monument Peak. */
const RIDGE = [
  [-40, 300], [80, 288], [200, 266], [320, 240], [430, 212], [520, 186], [600, 154], [660, 122],
  [700, 98], [724, 106], [764, 142], [806, 160], [856, 150], [902, 124], [938, 114], [984, 126],
  [1060, 150], [1160, 168], [1258, 172], [1318, 163], [1382, 177], [1480, 214], [1640, 250],
];
const SUMMIT = [700, 98];
const ALLISON = [938, 114];
const SATURN = [1180, 80];

const ridge = (x) => through(RIDGE, x) + 3.5 * fbm(x * 0.02) + 1.5 * fbm(x * 0.1 + 3);
const hill1 = (x) =>
  through([[-40, 352], [200, 334], [420, 348], [650, 328], [900, 340], [1150, 324], [1400, 338], [1640, 322]], x) +
  5 * fbm(x * 0.012 + 20);
const hill2 = (x) =>
  through([[-40, 412], [250, 392], [520, 404], [800, 386], [1100, 400], [1350, 382], [1640, 394]], x) +
  5 * fbm(x * 0.011 + 40);
/** The small foreground hill on the left that the telescope stands on. */
const mound = (x) => through([[-40, 476], [120, 456], [300, 441], [460, 451], [620, 482], [760, 545]], x) + 2 * fbm(x * 0.02 + 70);
/** The near ground line to the right of the mound. */
const nearGround = (x) => through([[600, 522], [900, 506], [1200, 513], [1640, 500]], x) + 3 * fbm(x * 0.01 + 80);
const foreground = (x) => Math.min(x < 760 ? mound(x) : H + 10, x > 600 ? nearGround(x) : H + 10);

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

/** Samples y = f(x) over [x0, x1]. */
const sample = (f, x0, x1, step) => {
  const pts = [];
  for (let x = x0; x <= x1; x += step) pts.push([x, f(x)]);
  return pts;
};

/** A short hatch stroke from p along angle (radians), 2-4 points with a little hand wobble. */
function hatch(p, angle, len, loopy = false) {
  const n = loopy ? randi(3, 4) : randi(2, 3);
  const pts = [p];
  let a = angle;
  for (let i = 1; i < n; i++) {
    a += loopy ? rand(1.4, 2.6) * (rnd() < 0.5 ? -1 : 1) : rand(-0.12, 0.12);
    const seg = len / (n - 1);
    const prev = pts[i - 1];
    pts.push([prev[0] + Math.cos(a) * seg, prev[1] + Math.sin(a) * seg]);
  }
  return { tier: "c", pts, kind: "hatch" };
}

/** Points on an ellipse from angle t0 to t1, rotated by rot. */
function arc(cx, cy, rx, ry, t0, t1, n, rot = 0, jitter = 0) {
  const [c, s] = [Math.cos(rot), Math.sin(rot)];
  return Array.from({ length: n }, (_, k) => {
    const t = t0 + ((t1 - t0) * k) / (n - 1);
    const x = Math.cos(t) * rx * (1 + rand(-jitter, jitter));
    const y = Math.sin(t) * ry * (1 + rand(-jitter, jitter));
    return [cx + x * c - y * s, cy + x * s + y * c];
  });
}

/** The telescope: tripod head above the mound's crest, tube aimed at Saturn. */
const SCOPE = (() => {
  const x = 300;
  const ground = mound(x);
  const head = [x, ground - 84];
  const aim = Math.atan2(SATURN[1] - head[1], SATURN[0] - head[0]);
  const [ux, uy] = [Math.cos(aim), Math.sin(aim)];
  const [nx, ny] = [-uy, ux];
  const len = 156;
  const half = 9;
  /** A point on the tube: `along` from its back end, `across` from its centre line. */
  const at = (along, across) => [
    head[0] - ux * 52 + ux * along + nx * across,
    head[1] - 9 - uy * 52 + uy * along + ny * across,
  ];
  const feet = [[x - 44, ground + 2], [x + 48, ground + 2], [x + 10, ground - 4]];
  return { x, ground, head, at, len, half, feet };
})();

/** Polygons the telescope covers; lines and hatching behind it are left out there. */
const OCCLUDERS = [
  [SCOPE.at(-3, -SCOPE.half - 9), SCOPE.at(SCOPE.len + 3, -SCOPE.half - 9), SCOPE.at(SCOPE.len + 3, SCOPE.half + 2), SCOPE.at(-3, SCOPE.half + 2)],
  [[SCOPE.head[0] - 5, SCOPE.head[1] - 2], [SCOPE.head[0] + 5, SCOPE.head[1] - 2], [SCOPE.feet[1][0] + 4, SCOPE.ground + 3], [SCOPE.feet[0][0] - 4, SCOPE.ground + 3]],
];
function inside([x, y], poly) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
const hidden = (p) => OCCLUDERS.some((poly) => inside(p, poly));

/** Splits a sampled line wherever it passes behind the telescope. */
function visibleRuns(pts) {
  const runs = [[]];
  for (const p of pts) {
    if (hidden(p)) runs.push([]);
    else runs[runs.length - 1].push(p);
  }
  return runs.filter((r) => r.length >= 2);
}

/** Keeps the middle of the drawing light so the footer icons stay readable over it. */
const nearIcons = (x, y) => x > 640 && x < 980 && y > 270 && y < 390;

// ---------------------------------------------------------------- tier a: contours

addContour("a", sample(ridge, -10, 1610, 8));
for (const [f, x0, x1, step] of [[hill1, -10, 1610, 6], [hill2, -10, 1610, 6], [mound, -10, 760, 6], [nearGround, 640, 1610, 16]]) {
  for (const run of visibleRuns(sample(f, x0, x1, step))) addContour("a", run);
}

// Mission Peak's summit pole and Mt Allison's radio towers.
strokes.push({ tier: "a", pts: [[SUMMIT[0], ridge(SUMMIT[0]) - 1], [SUMMIT[0] + 0.4, ridge(SUMMIT[0]) - 10]], kind: "poly" });
for (const [dx, h] of [[-10, 15], [2, 22], [14, 17]]) {
  const x = ALLISON[0] + dx;
  strokes.push({ tier: "a", pts: [[x, ridge(x) - 1], [x + 0.3, ridge(x) - h]], kind: "poly" });
}

// Oaks: a bumpy rounded crown on a short trunk; nearer ones are bigger.
const oaks = [];
for (const [x, layer] of [[120, 2], [250, 2], [470, 1], [1010, 1], [1085, 2], [1270, 2], [1460, 1], [1545, 2]]) {
  const base = (layer === 1 ? hill1(x) : hill2(x)) + rand(4, 14);
  const r = (layer === 1 ? rand(9, 13) : rand(14, 21)) * rand(0.9, 1.15);
  oaks.push({ x, base, r, cy: base - r * 1.25 });
}
for (const { x, base, r, cy } of oaks) {
  const crown = arc(x, cy, r * 1.35, r, Math.PI * 0.95, Math.PI * 2.05, 12, 0, 0.12);
  addContour("a", crown, 0.3);
  strokes.push({ tier: "a", pts: [[x - 1.5, cy + r * 0.7], [x - 1, base]], kind: "poly" });
  strokes.push({ tier: "a", pts: [[x + 2, cy + r * 0.75], [x + 1.6, base]], kind: "poly" });
}

// Saturn: the planet and its tilted ring.
{
  const [sx, sy] = SATURN;
  const tilt = -0.32;
  strokes.push({ tier: "a", pts: arc(sx, sy, 10, 10, Math.PI * 0.05, Math.PI * 1.95, 10), kind: "poly" });
  strokes.push({ tier: "a", pts: arc(sx, sy, 25, 7, -0.12, Math.PI + 0.12, 9, tilt), kind: "poly" }); // front
  strokes.push({ tier: "a", pts: arc(sx, sy, 25, 7, Math.PI + 0.5, Math.PI * 2 - 0.5, 6, tilt), kind: "poly" }); // back
  strokes.push({ tier: "a", pts: arc(sx, sy, 10, 3, 0.2, Math.PI - 0.2, 5, tilt), kind: "poly" }); // band
}

// The telescope on its tripod, on the mound's crest, aimed at Saturn.
{
  const { x, ground, head, at, len, half, feet } = SCOPE;
  for (const [fx, fy] of feet) {
    strokes.push({ tier: "a", pts: [head, [(head[0] + fx) / 2 + rand(-0.8, 0.8), (head[1] + fy) / 2], [fx, fy]], kind: "poly" });
  }
  // Leg spreader and the mount under the tube.
  strokes.push({ tier: "a", pts: [[x - 22, ground - 38], [x + 1, ground - 35], [x + 25, ground - 38]], kind: "poly" });
  strokes.push({ tier: "a", pts: [[head[0] - 6, head[1] + 5], [head[0] + 6, head[1] + 5], [head[0] + 5, head[1] - 5]], kind: "poly" });
  // The tube: both sides, the open front, the back cap and the dew-shield ring.
  for (const side of [-half, half]) {
    strokes.push({ tier: "a", pts: [0, 0.25, 0.5, 0.75, 1].map((t) => at(len * t, side + rand(-0.3, 0.3))), kind: "poly" });
  }
  strokes.push({ tier: "a", pts: [at(len, -half - 1.5), at(len + 2, 0), at(len, half + 1.5)], kind: "poly" });
  strokes.push({ tier: "a", pts: [at(0, -half), at(-2, 0), at(0, half)], kind: "poly" });
  strokes.push({ tier: "a", pts: [at(len - 28, -half - 2), at(len - 28, half + 2)], kind: "poly" });
  // Finder scope and eyepiece.
  strokes.push({ tier: "a", pts: [at(64, -half - 7), at(84, -half - 7), at(104, -half - 7)], kind: "poly" });
  strokes.push({ tier: "a", pts: [at(20, -half), at(17, -half - 11), at(13, -half - 13)], kind: "poly" });
  // A little shading along the tube's underside.
  for (let k = 0; k < 9; k++) {
    const t = 14 + k * 14;
    strokes.push({ tier: "a", pts: [at(t, half - 1), at(t + 6, half - 5)], kind: "poly" });
  }
}

// ---------------------------------------------------------------- tier b: secondary lines

const bMust = []; // always kept: stars and the trail
const bPool = []; // sampled down to the target count
const asB = (pts) => ({ tier: "b", pts: simplify(pts, 0.5), kind: "poly" });

// Stars: small crosses, brighter ones with four rays. Kept away from Saturn and the ridge.
for (let i = 0, made = 0; made < 30 && i < 400; i++) {
  const x = rand(30, 1570);
  const y = rand(14, 210);
  if (y > ridge(x) - 32 || dist([x, y], SATURN) < 46) continue;
  const r = rand(2.2, 4.2);
  bMust.push(asB([[x - r, y], [x + r, y]]), asB([[x, y - r], [x, y + r]]));
  if (rnd() < 0.3) bMust.push(asB([[x - r * 0.6, y - r * 0.6], [x + r * 0.6, y + r * 0.6]]));
  made++;
}

// The switchback trail up Mission Peak's west face, drawn as a broken line.
{
  const legs = 12;
  const start = [548, hill1(548) - 6];
  const trail = [start];
  for (let k = 1; k <= legs; k++) {
    const t = k / legs;
    const y = start[1] + (SUMMIT[1] + 10 - start[1]) * t;
    const centre = start[0] + (SUMMIT[0] - 6 - start[0]) * t;
    const swing = (1 - t) * 30 + 5;
    let x = centre + (k % 2 ? swing : -swing);
    // Stay on the face, below the crest.
    while (y < ridge(x) + 6 && x < SUMMIT[0]) x += 3;
    trail.push([x, y]);
  }
  for (let i = 0; i < trail.length - 1; i++) {
    const [p, q] = [trail[i], trail[i + 1]];
    // Each leg is three short dashes, kept faint: a path worn into the grass, not a crack.
    for (const [t0, t1] of [[0.05, 0.28], [0.4, 0.62], [0.74, 0.95]]) {
      const a = [p[0] + (q[0] - p[0]) * t0, p[1] + (q[1] - p[1]) * t0];
      const b = [p[0] + (q[0] - p[0]) * t1, p[1] + (q[1] - p[1]) * t1];
      bMust.push({ ...asB([a, b]), faint: true });
    }
  }
}

// Ravines on the ridge face: walk downhill from the crest with a little drift.
for (let i = 0; i < 150; i++) {
  const x = rand(80, 1560);
  let p = [x, ridge(x) + rand(3, 10)];
  const pts = [p];
  const drift = slope(ridge, x) >= 0 ? 1 : -1;
  for (let k = 0; k < randi(4, 8); k++) {
    p = [p[0] + drift * rand(2, 7), p[1] + rand(7, 14)];
    if (p[1] > hill1(p[0]) - 5) break;
    pts.push(p);
  }
  if (pts.length >= 3 && !nearIcons(x, pts[pts.length - 1][1])) bPool.push(asB(pts));
}

// Form lines across the foothills, parallel to their crests.
for (let i = 0; i < 120; i++) {
  const layer = rnd() < 0.5 ? hill1 : hill2;
  const below = layer === hill1 ? hill2 : foreground;
  const x0 = rand(-10, 1540);
  const depth = rand(0.2, 0.75);
  const pts = [];
  for (let x = x0; x < x0 + rand(40, 110) && x < 1610; x += 10) {
    const y = layer(x) + (below(x) - layer(x)) * depth;
    if (y > below(x) - 4) break;
    pts.push([x, y + rand(-0.8, 0.8)]);
  }
  if (pts.length >= 3 && !nearIcons(pts[0][0], pts[0][1])) bPool.push(asB(pts));
}

// Grass tufts in the foreground: little zigzags of blades.
for (let i = 0; i < 120; i++) {
  const x = rand(-10, 1600);
  const top = foreground(x);
  if (top > H - 8) continue;
  const y = top + 6 + (H - top - 8) * rnd();
  const size = 5 + ((y - 440) / 100) * 6;
  const pts = [[x, y]];
  for (let k = 1; k < randi(4, 6); k++) pts.push([x + k * size * 0.45, k % 2 ? y - size * rand(0.8, 1.3) : y - rand(0, 1)]);
  bPool.push(asB(pts));
}

// A few branch lines inside the oak crowns.
for (const { x, r, cy } of oaks) {
  for (let k = 0; k < 2; k++) {
    const side = k ? 1 : -1;
    bPool.push(asB([[x, cy + r * 0.7], [x + side * r * 0.35, cy + r * 0.2], [x + side * r * 0.6, cy - r * 0.1]]));
  }
}

// ---------------------------------------------------------------- tier c: hatching

/** Region generators: each returns one hatch for a random spot in its region, or null. */
const REGIONS = [
  {
    share: 0.38, // the mountain face: diagonal strokes, densest just under the crest
    make: () => {
      const x = rand(-10, 1610);
      const top = ridge(x);
      const depth = hill1(x) - top;
      if (depth < 8) return null;
      const y = top + 3 + depth * Math.pow(rnd(), 1.7);
      if (nearIcons(x, y) && rnd() < 0.75) return null;
      const s = slope(ridge, x);
      if (s < 0 && rnd() < 0.45) return null; // faces that rise to the right catch more light
      return hatch([x, y], Math.atan2(1, s > 0 ? 0.55 : -0.55) + rand(-0.15, 0.15), rand(9, 20));
    },
  },
  {
    share: 0.15, // the far foothills: short strokes along the hill
    make: () => {
      const x = rand(-10, 1610);
      const y = hill1(x) + 3 + (hill2(x) - hill1(x) - 6) * Math.pow(rnd(), 1.4);
      if (nearIcons(x, y) && rnd() < 0.75) return null;
      return hatch([x, y], Math.atan(slope(hill1, x)) + rand(-0.12, 0.12), rand(8, 16));
    },
  },
  {
    share: 0.14, // the near foothills: longer strokes along the hill, some grass
    make: () => {
      const x = rand(-10, 1610);
      const bottom = Math.min(foreground(x), H);
      const y = hill2(x) + 3 + (bottom - hill2(x) - 6) * Math.pow(rnd(), 1.3);
      if (y > bottom - 3) return null;
      if (rnd() < 0.3) return hatch([x, y], -Math.PI / 2 + rand(-0.35, 0.35), rand(5, 9));
      return hatch([x, y], Math.atan(slope(hill2, x)) + rand(-0.12, 0.12), rand(12, 24));
    },
  },
  {
    share: 0.13, // the foreground: upright grass ticks, longer nearer the viewer
    make: () => {
      const x = rand(-10, 1610);
      const top = foreground(x);
      if (top > H - 6) return null;
      const y = top + 3 + (H - top - 4) * Math.pow(rnd(), 0.8);
      return hatch([x, y], -Math.PI / 2 + rand(-0.4, 0.4), 5 + ((y - 440) / 100) * 8);
    },
  },
  {
    share: 0.2, // oak crowns: scribbly loops, denser on the lower, shaded side
    make: () => {
      const { x, r, cy } = oaks[randi(0, oaks.length - 1)];
      const a = rand(0, Math.PI * 2);
      const rr = r * Math.sqrt(rnd()) * 0.95;
      const p = [x + Math.cos(a) * rr * 1.3, cy + Math.abs(Math.sin(a)) * rr * (rnd() < 0.7 ? 1 : -1)];
      return hatch(p, rand(0, Math.PI * 2), rand(4, 8), true);
    },
  },
];

const cPool = [];
for (const region of REGIONS) {
  const want = Math.round(region.share * OPTS.c);
  for (let made = 0, guard = 0; made < want && guard < want * 40; guard++) {
    const s = region.make();
    if (s && !s.pts.some(hidden)) {
      cPool.push(s);
      made++;
    }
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
const tierA = strokes.filter((s) => s.tier === "a");
const chosen = {
  // Keep the longest contours if asked for fewer than the scene has.
  a: tierA.length > OPTS.a ? [...tierA].sort((p, q) => lengthOf(q.pts) - lengthOf(p.pts)).slice(0, OPTS.a) : tierA,
  b: [...bMust, ...shuffle(bPool)].slice(0, Math.max(OPTS.b, bMust.length)),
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

// Tiers overlap in time: outlines first, then the hatching sweeps left to right behind them.
const WINDOWS = { a: [0, 5.7], b: [1.2, 8.2], c: [2.4, 9.2] };
const ordered = [];
for (const tier of ["a", "b", "c"]) {
  const minX = (s) => Math.min(...s.pts.map((v) => v[0]));
  const list = [...chosen[tier]].sort((p, q) => minX(p) - minX(q));
  const [from, to] = WINDOWS[tier];
  list.forEach((s, i) => {
    s.d = from + ((to - from) * i) / Math.max(1, list.length - 1);
    s.t = Math.min(0.8, Math.max(0.1, lengthOf(s.pts) / 160));
    s.w = rand(0.73, 1.23);
    s.o = s.faint ? rand(0.3, 0.45) : rand(0.36, 1.1);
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
    `// Mission Peak at night. Strokes: a ${counts.a}, b ${counts.b}, c ${counts.c}.\n` +
    `// Ids are written as "@N"; the component swaps "@" for a per-instance prefix.\n` +
    `export const LANDSCAPE_SVG = ${JSON.stringify(svg)};\n`,
);
console.log(
  `wrote ${OPTS.out}\nstrokes a=${counts.a} b=${counts.b} c=${counts.c} total=${ordered.length}\n` +
    `svg ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`,
);
