import { BufferAttribute, BufferGeometry, MathUtils } from "three";
import { STOPS } from "./places";

/** Length of the ride in the scene. One stop to the next is one seventh of it. */
export const LENGTH = 1540;
const { smoothstep, lerp, clamp } = MathUtils;

function hash(x: number, y: number) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
export function noise(x: number, y: number) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [x - i, y - j].map((t) => t * t * (3 - 2 * t));
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
const hills = (x: number, y: number) => noise(x, y) * 0.55 + noise(x * 2.1 + 9, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3 + 5) * 0.17;

/** Limestone towers: a rounded cone in every cell of a jittered grid. */
function towers(x: number, y: number) {
  let best = 0;
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      const [cx, cy] = [Math.floor(x) + i, Math.floor(y) + j];
      const away = Math.hypot(x - cx - 0.2 - hash(cx, cy) * 0.6, y - cy - 0.2 - hash(cy + 31, cx) * 0.6);
      best = Math.max(best, Math.max(0, 1 - away * 1.55) ** 0.8 * (0.45 + hash(cx + 7, cy + 3) * 0.55));
    }
  }
  return best;
}

/** Reads a per-stop number anywhere along the ride. */
export function along(key: "rise" | "left" | "right" | "karst" | "band" | "village" | "pine", s: number) {
  const at = clamp((s / LENGTH) * (STOPS.length - 1), 0, STOPS.length - 1.0001);
  const i = Math.floor(at);
  return lerp(STOPS[i].land[key], STOPS[i + 1].land[key], smoothstep(at - i, 0.15, 0.85));
}

export const roadX = (s: number) => 25 * Math.sin(s * 0.0165) + 10 * Math.sin(s * 0.039 + 1);
const roadSlope = (s: number) => 25 * 0.0165 * Math.cos(s * 0.0165) + 0.39 * Math.cos(s * 0.039 + 1);
export const roadY = (s: number) => along("rise", s) + 1.1 * Math.sin(s * 0.03);
export const heading = (s: number) => Math.atan(roadSlope(s));
/** Sideways step in x for one unit across the road, so it keeps its width in bends. */
const widen = (s: number, d: number) => lerp(Math.hypot(1, roadSlope(s)), 1, smoothstep(Math.abs(d), 6, 40));

const TWINS = [[LENGTH / 6 + 66, 21], [LENGTH / 6 + 74, 47]];
/** 1 at the top of one of the two round hills below Heaven's Gate, 0 at its foot and everywhere else. */
export const twin = (s: number, d: number) => Math.max(0, ...TWINS.map(([at, off]) => 1 - ((s - at) ** 2 + (d - off) ** 2) / 169));

/** Height of the ground, `d` units to the right of the road, `s` units along it. */
export function ground(s: number, d: number) {
  const far = Math.abs(d);
  const base = roadY(s);
  if (far < 3.5) return base;
  const x = roadX(s) + d;
  const wall = d < 0 ? along("left", s) : along("right", s);
  const karst = along("karst", s);
  const soft = hills(x * 0.017 + 3, s * 0.017);
  const rock = towers(x * 0.021, s * 0.021);
  const shape = lerp(soft * 1.1, soft * 0.35 + rock * 1.15, karst);
  const near = smoothstep(far, 3.5, 58);
  const dome = twin(s, d) ** 0.6 * 14;
  if (dome > 0) return base - 1 + dome;
  if (wall >= 0) return base + near * (shape * wall + (soft - 0.42) * 9) + smoothstep(far, 60, 240) * wall * (0.35 + 0.5 * rock);
  // a canyon: down to the river, then up the far side
  const deep = -wall;
  const down = -deep * smoothstep(far, 4, 46) + (soft - 0.4) * 22 * smoothstep(far, 8, 30) * (1 - smoothstep(far, 40, 52));
  const up = smoothstep(far, 66, 130) * deep * (1.15 + rock * 0.9) + smoothstep(far, 66, 200) * soft * 40;
  return base + down + up;
}

const ACROSS = 150;
const SPACING = 1.75;

/** The whole country as one mesh. The shader needs the distance from the road, so it travels with each vertex. */
export function buildLand() {
  const sides: number[] = [];
  for (let i = 0; i <= ACROSS; i++) {
    const u = (i / ACROSS) * 2 - 1;
    sides.push(Math.sign(u) * (3.6 + Math.abs(u) ** 2.1 * 290));
  }
  // the road itself: flat, with its own columns
  const columns = [...sides.filter((d) => d < -3.6), -3.6, -2.7, 0, 2.7, 3.6, ...sides.filter((d) => d > 3.6)];
  const rows = Math.ceil((LENGTH + 420) / SPACING);
  const count = columns.length * rows;
  const position = new Float32Array(count * 3);
  const road = new Float32Array(count * 2);
  /** Farmed, rocky, river, round hill. */
  const kind = new Float32Array(count * 4);
  const index = new Uint32Array((columns.length - 1) * (rows - 1) * 6);
  let v = 0;
  for (let r = 0; r < rows; r++) {
    const s = r * SPACING - 70;
    const x = roadX(s);
    const [farm, karst, right] = [along("band", s), along("karst", s), along("right", s)];
    for (const d of columns) {
      position.set([x + d * widen(s, d), ground(s, d), -s], v * 3);
      road.set([d, s], v * 2);
      kind.set([farm, karst, right < -40 && d > 47 && d < 65 ? 1 : 0, twin(s, d) > 0 ? 1 : 0], v * 4);
      v++;
    }
  }
  let k = 0;
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < columns.length - 1; c++) {
      const a = r * columns.length + c;
      const b = a + columns.length;
      index.set([a, a + 1, b, b, a + 1, b + 1], k);
      k += 6;
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("road", new BufferAttribute(road, 2));
  geometry.setAttribute("kind", new BufferAttribute(kind, 4));
  geometry.setIndex(new BufferAttribute(index, 1));
  geometry.computeVertexNormals();
  return geometry;
}

export type Spot = { x: number; y: number; z: number; turn: number; size: number; s: number };

/** Scatters things over the land where `want` allows, always in the same places. */
export function scatter(tries: number, seed: number, from: number, to: number, want: (s: number, d: number) => number, steep = 0.6): Spot[] {
  const out: Spot[] = [];
  for (let i = 0; i < tries; i++) {
    const s = hash(i, seed) * (LENGTH + 260);
    const d = (hash(i, seed + 1) < 0.5 ? -1 : 1) * lerp(from, to, hash(i, seed + 2) ** 1.6);
    if (hash(i, seed + 3) > want(s, d)) continue;
    const y = ground(s, d);
    if (Math.abs(ground(s, d + 2) - y) > steep * 2 || Math.abs(ground(s + 2, d) - y) > steep * 2) continue;
    out.push({ x: roadX(s) + d * widen(s, d), y, z: -s, turn: hash(i, seed + 4) * Math.PI * 2, size: 0.7 + hash(i, seed + 5) * 0.7, s });
  }
  return out;
}
