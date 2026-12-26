import * as THREE from "three";

type P = readonly [number, number];

/** Everything left of a to b turns about that line. Lines are where they fall once the earlier folds are flat. */
type Crease = { a: P; b: P; step: number; angle: number };
export type Pattern = { w: number; h: number; steps: number; creases: Crease[] };

const FLAT = Math.PI * 0.984;
const rad = (degrees: number) => (degrees * Math.PI) / 180;

/** The paper aeroplane everybody knows. The nose points along +x. */
export function dart(w: number, h: number): Pattern {
  const nose: P = [w / 2, 0];
  const half = h / 2;
  const reach = w * 2;
  const [cos, sin] = [Math.cos(rad(22.5)) * reach, Math.sin(rad(22.5)) * reach];
  const keel = h * 0.13;
  return {
    w, h, steps: 4,
    creases: [
      { a: [w / 2 - half, half], b: nose, step: 0, angle: rad(179) },
      { a: nose, b: [w / 2 - half, -half], step: 0, angle: rad(179) },
      { a: [w / 2 - cos, sin], b: nose, step: 1, angle: rad(174) },
      { a: nose, b: [w / 2 - cos, -sin], step: 1, angle: rad(174) },
      // The wings hang off the two halves, so they turn first and are carried round.
      { a: [-1, keel], b: [1, keel], step: 3, angle: rad(88) },
      { a: [1, -keel], b: [-1, -keel], step: 3, angle: rad(88) },
      { a: [-1, 0], b: [1, 0], step: 2, angle: rad(-80) },
      { a: [1, 0], b: [-1, 0], step: 2, angle: rad(-80) },
    ],
  };
}

export function letter(w: number, h: number): Pattern {
  return {
    w, h, steps: 2,
    creases: [
      { a: [1, -h / 6], b: [-1, -h / 6], step: 0, angle: FLAT },
      { a: [-1, h / 6], b: [1, h / 6], step: 1, angle: rad(174) },
    ],
  };
}

export function envelope(size: number): Pattern {
  const r = size / 2;
  return {
    w: size, h: size, steps: 4,
    creases: [
      { a: [-r, 0], b: [0, r], step: 0, angle: FLAT },
      { a: [r, 0], b: [0, -r], step: 1, angle: rad(176) },
      { a: [0, -r], b: [-r, 0], step: 2, angle: rad(175) },
      { a: [0, r], b: [r, 0], step: 3, angle: rad(172) },
    ],
  };
}

type Facet = { sheet: P[]; flat: P[]; turns: boolean[] };

const side = (p: P, { a, b }: Crease) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
const mix = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

function mirror(p: P, { a, b }: Crease): P {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [2 * (a[0] + dx * t) - p[0], 2 * (a[1] + dy * t) - p[1]];
}

/** Cuts the sheet along every crease, keeping track of which folds move each piece. */
function cut({ w, h, creases }: Pattern) {
  const corners: P[] = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  let facets: Facet[] = [{ sheet: corners, flat: corners, turns: [] }];
  for (const crease of creases) {
    const isFlat = Math.abs(crease.angle) > 2;
    facets = facets.flatMap((facet) => {
      const parts = [true, false].map((left) => {
        const sheet: P[] = [];
        const flat: P[] = [];
        facet.flat.forEach((p, i) => {
          const j = (i + 1) % facet.flat.length;
          const [d, e] = [side(p, crease), side(facet.flat[j], crease)];
          if (left ? d >= 0 : d <= 0) { sheet.push(facet.sheet[i]); flat.push(p); }
          if (d * e < 0) {
            sheet.push(mix(facet.sheet[i], facet.sheet[j], d / (d - e)));
            flat.push(mix(p, facet.flat[j], d / (d - e)));
          }
        });
        return { sheet, flat: left && isFlat ? flat.map((p) => mirror(p, crease)) : flat, turns: [...facet.turns, left] };
      });
      return parts.filter(({ flat }) => flat.length > 2 && area(flat) > 1e-5);
    });
  }
  return facets;
}

/** Every crease as it lies on the open sheet, from 0 to 1 across and up. */
export function creaseLines(pattern: Pattern): [P, P][] {
  const lines = new Map<string, [P, P]>();
  const edge = (p: P, q: P) => [0, 1].some((k) => p[k] === q[k] && (p[k] < 0.001 || p[k] > 0.999));
  for (const { sheet } of cut(pattern)) {
    const points = sheet.map((p): P => [+(p[0] / pattern.w + 0.5).toFixed(4), +(p[1] / pattern.h + 0.5).toFixed(4)]);
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length];
      if (!edge(p, q)) lines.set([p.join(), q.join()].sort().join("|"), [p, q]);
    });
  }
  return [...lines.values()];
}

const area = (points: P[]) => Math.abs(points.reduce((sum, p, i) => {
  const q = points[(i + 1) % points.length];
  return sum + p[0] * q[1] - q[0] * p[1];
}, 0)) / 2;

const ease = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
const light = new THREE.Vector3(0.3, 0.42, 1).normalize();

/** A sheet of paper that can be folded to any point of its pattern. */
export class Sheet {
  readonly geometry = new THREE.BufferGeometry();
  private facets: { points: THREE.Vector3[]; turns: boolean[]; start: number; count: number }[] = [];
  private axes: { at: THREE.Vector3; dir: THREE.Vector3; step: number; angle: number }[];

  /** `upright` lays the printing for a tall page, whose nose points up. */
  constructor(pattern: Pattern, upright = false) {
    this.axes = pattern.creases.map(({ a, b, step, angle }) => ({
      at: new THREE.Vector3(a[0], a[1], 0), dir: new THREE.Vector3(b[0] - a[0], b[1] - a[1], 0).normalize(), step, angle,
    }));
    const uv: number[] = [];
    let start = 0;
    for (const { sheet, turns } of cut(pattern)) {
      const points: THREE.Vector3[] = [];
      for (let i = 1; i < sheet.length - 1; i++) for (const p of [sheet[0], sheet[i], sheet[i + 1]]) {
        points.push(new THREE.Vector3(p[0], p[1], 0));
        const [u, v] = [p[0] / pattern.w + 0.5, p[1] / pattern.h + 0.5];
        uv.push(...(upright ? [1 - v, u] : [u, v]));
      }
      this.facets.push({ points, turns, start, count: points.length });
      start += points.length;
    }
    this.geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(start * 3), 3));
    this.geometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array(start * 3), 3));
    this.geometry.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(uv), 2));
  }

  /** Whole numbers are finished folds. `facing` turns the shading with the object. */
  fold(t: number, facing: THREE.Quaternion) {
    const position = this.geometry.getAttribute("position") as THREE.BufferAttribute;
    const color = this.geometry.getAttribute("color") as THREE.BufferAttribute;
    const p = new THREE.Vector3();
    const [e1, e2, normal] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    for (const { points, turns, start, count } of this.facets) {
      points.forEach((from, i) => {
        p.copy(from);
        this.axes.forEach(({ at, dir, step, angle }, k) => {
          const turn = turns[k] ? angle * ease(t - step) : 0;
          if (turn) p.sub(at).applyAxisAngle(dir, turn).add(at);
        });
        position.setXYZ(start + i, p.x, p.y, p.z);
      });
      e1.fromBufferAttribute(position, start + 1);
      e2.fromBufferAttribute(position, start + 2);
      p.fromBufferAttribute(position, start);
      normal.crossVectors(e1.sub(p), e2.sub(p)).normalize().applyQuaternion(facing);
      const lit = Math.abs(normal.dot(light)) / light.z;
      const shade = Math.min(1.04, 0.5 + 0.5 * lit);
      for (let i = 0; i < count; i++) color.setXYZ(start + i, shade, shade, shade);
    }
    position.needsUpdate = true;
    color.needsUpdate = true;
    this.geometry.computeBoundingSphere();
  }
}
