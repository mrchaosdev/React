import { useEffect, useRef } from "react";
import { Color, Geometry, Mesh, Program, Renderer } from "ogl";
import { cn } from "@/lib/cn";
import { resolveColor } from "@/lib/colors";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { loadShape, type PointShape } from "./shape";

export type PointStage = {
  /** A .bin file from blender/points.py, or a shape made with `makeShape`. */
  shape: string | PointShape;
  /** Centre of the object, from -1 (left, bottom) to 1 (right, top). */
  x?: number;
  y?: number;
  /** 1 fills the shorter side of the box. */
  scale?: number;
  /** Degrees around the vertical axis. */
  turn?: number;
};

export type PointMorphProps = {
  /** Keep this array referentially stable. */
  stages: PointStage[];
  /** Which stage to show; 1.5 is halfway from the second to the third. A motion value works too. */
  progress: number | { get: () => number };
  color?: string;
  accentColor?: string;
  /** Dot size in CSS pixels. */
  size?: number;
  /** How far the dots stray while changing shape. */
  scatter?: number;
  /** Dots step aside for the pointer. */
  interactive?: boolean;
  label: string;
  className?: string;
};

const VERTEX = `precision highp float;
attribute vec4 from; attribute vec4 to; attribute vec4 fromNormal; attribute vec4 toNormal; attribute float seed;
uniform float uMix, uTime, uIntro, uSize, uScatter, uInk;
uniform vec2 uView; uniform vec3 uPointer; uniform vec4 uFrom, uTo;
varying float vAlpha; varying float vHot;

vec3 flow(vec3 p) {
  return vec3(sin(p.y * 2.3 + p.z * 1.7) + cos(p.z * 3.1 - p.y), sin(p.z * 2.1 + p.x * 1.9) + cos(p.x * 2.7 - p.z), sin(p.x * 2.5 + p.y * 1.3) + cos(p.y * 3.3 - p.x)) * .5;
}
vec3 spin(vec3 p, float a) { float s = sin(a), c = cos(a); return vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x); }
vec3 place(vec3 p, vec4 at) { return spin(p, at.w) * at.z + vec3(at.xy * uView, 0.); }

void main() {
  float late = fract(seed * 7.31);
  float t = smoothstep(0., 1., clamp((uMix - late * .4) / .6, 0., 1.));
  float loose = max(sin(3.14159 * t), 1. - smoothstep(0., 1., clamp((uIntro - late * .4) / .6, 0., 1.)));
  vec3 p = mix(place(from.xyz, uFrom), place(to.xyz, uTo), t);
  vec3 n = normalize(mix(spin(fromNormal.xyz, uFrom.w), spin(toNormal.xyz, uTo.w), t) + vec3(0., 0., .0001));
  vec4 look = mix(vec4(abs(from.w), step(from.w, 0.), 0., 0.), vec4(abs(to.w), step(to.w, 0.), 0., 0.), t);

  p += (flow(p * 1.4 + uTime * .1) * 1.1 + flow(vec3(seed * 40., late * 30., seed * 90.)) * .5) * loose * uScatter;
  float lit = .3 + .7 * max(dot(n, normalize(vec3(-.45, .7, .6))), 0.);
  float facing = mix(smoothstep(-.05, .4, n.z), .55, loose);
  float shade = clamp(look.x * lit * 1.25, 0., 1.);

  // a few dots never settle
  if (seed > .95) {
    vec3 r = fract(vec3(seed * 911.7, seed * 1733.3, seed * 2917.1)) * 2. - 1.;
    p = r * vec3(uView, .8) * 1.1 + flow(r * 3. + uTime * .15) * .12;
    shade = .3 * fract(seed * 5171.); shade = mix(shade, 1. - shade, uInk); facing = 1.; look.y = 0.;
  }

  float near = 3.2 / (3.2 - p.z);
  vec2 q = p.xy * near;
  vec2 away = q - uPointer.xy;
  float d = length(away);
  q += away / max(d, .001) * uPointer.z * .16 * exp(-d * d * 16.) * (.5 + late);

  gl_Position = vec4(q / uView, 0., 1.);
  gl_PointSize = uSize * near * mix(.75, 1.35, mix(shade, 1. - shade, uInk));
  vAlpha = facing * mix(.12, 1., mix(shade, 1. - shade, uInk)) * mix(.4, 1., min(uIntro * 2., 1.));
  vHot = look.y;
}`;

const FRAGMENT = `precision highp float;
uniform vec3 uColor, uAccent; varying float vAlpha; varying float vHot;
void main() {
  float a = (1. - smoothstep(.3, .5, length(gl_PointCoord - .5))) * mix(vAlpha, min(1., vAlpha * 1.6), vHot);
  if (a < .01) discard;
  gl_FragColor = vec4(mix(uColor, uAccent, vHot) * a, a);
}`;

/** Every nth point: narrow screens get a lighter cloud. */
function thin<T extends Int16Array | Int8Array>(data: T, step: number, count: number): T {
  const out = new (data.constructor as new (length: number) => T)(count * 4);
  for (let i = 0; i < count; i++) for (let k = 0; k < 4; k++) out[i * 4 + k] = data[i * step * 4 + k];
  return out;
}

/** One cloud of dots that comes apart and settles into the next object. */
export function PointMorph({
  stages,
  progress,
  color,
  accentColor,
  size = 1.9,
  scatter = 0.5,
  interactive = true,
  label,
  className,
}: PointMorphProps) {
  const { ref, inView } = useInView<HTMLDivElement>({ margin: "100px" });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const live = useRef({ progress, inView, wake: () => {} });

  useEffect(() => {
    live.current.progress = progress;
    live.current.inView = inView;
    live.current.wake();
  }, [progress, inView]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = ref.current;
    if (!canvas || !box) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let renderer: Renderer;
    try {
      renderer = new Renderer({ canvas, dpr, alpha: true, premultipliedAlpha: true, depth: false });
    } catch {
      return;
    }
    const { gl } = renderer;
    if (!gl) return;

    const state = live.current;
    const step = box.clientWidth < 700 ? 2 : 1;
    const shapes: (PointShape | undefined)[] = [];
    const pairs = new Map<number, Geometry>();
    let gone = false;
    let raf = 0;
    let last = 0;
    let clock = 0;
    let at: number | null = null;
    let intro = reduced ? 1 : 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, power: 0, goal: 0 };

    const uniforms = {
      uMix: { value: 0 },
      uTime: { value: 0 },
      uIntro: { value: intro },
      uSize: { value: size * dpr },
      uScatter: { value: scatter },
      uInk: { value: 0 },
      uView: { value: [1, 1] },
      uPointer: { value: [0, 0, 0] },
      uFrom: { value: [0, 0, 1, 0] },
      uTo: { value: [0, 0, 1, 0] },
      uColor: { value: new Color("#ffffff") },
      uAccent: { value: new Color("#ffffff") },
    };
    const paint = () => {
      const tone = new Color(resolveColor(color, "--foreground", "#ffffff"));
      uniforms.uColor.value = tone;
      uniforms.uAccent.value = new Color(resolveColor(accentColor, "--primary", "#994ff3"));
      // dark dots on a light page: shadows get the ink instead of the highlights
      uniforms.uInk.value = tone.r * 0.3 + tone.g * 0.6 + tone.b * 0.1 < 0.4 ? 1 : 0;
      state.wake();
    };
    paint();
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-preset"] });
    const program = new Program(gl, { vertex: VERTEX, fragment: FRAGMENT, uniforms, transparent: true, depthTest: false, depthWrite: false });
    program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const pair = (index: number) => {
      const known = pairs.get(index);
      if (known) return known;
      const a = shapes[index]!;
      const b = shapes[index + 1] ?? a;
      const count = Math.floor(Math.min(a.position.length, b.position.length) / 4 / step);
      let random = 1;
      const seed = Float32Array.from({ length: count }, () => (random = (random * 16807) % 2147483647) / 2147483647);
      const geometry = new Geometry(gl, {
        from: { size: 4, data: thin(a.position, step, count), type: gl.SHORT, normalized: true },
        to: { size: 4, data: thin(b.position, step, count), type: gl.SHORT, normalized: true },
        fromNormal: { size: 4, data: thin(a.normal, step, count), type: gl.BYTE, normalized: true },
        toNormal: { size: 4, data: thin(b.normal, step, count), type: gl.BYTE, normalized: true },
        seed: { size: 1, data: seed },
      });
      // ogl reads the vertex count from an attribute called position
      geometry.setDrawRange(0, count);
      pairs.set(index, geometry);
      return geometry;
    };

    const placed = (stage: PointStage, sway: number) => [
      stage.x ?? 0,
      stage.y ?? 0,
      stage.scale ?? 0.85,
      ((stage.turn ?? 0) * Math.PI) / 180 + sway,
    ];

    const frame = (now: number) => {
      raf = 0;
      const delta = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      const wanted = typeof state.progress === "number" ? state.progress : state.progress.get();
      // only go as far as the shapes that have arrived
      let ready = 0;
      while (shapes[ready + 1]) ready++;
      const goal = Math.max(0, Math.min(ready, reduced ? Math.round(wanted) : wanted));
      at = at === null || reduced ? goal : at + (goal - at) * Math.min(1, delta * 7);
      if (Math.abs(goal - at) < 0.0005) at = goal;
      if (!reduced) {
        clock += delta;
        intro = Math.min(1, intro + delta / 1.8);
      }

      const index = Math.min(Math.floor(at), Math.max(0, ready - 1));
      const sway = reduced ? 0 : Math.sin(clock * 0.45) * 0.22 + pointer.x * 0.12 * pointer.power;
      const next = Math.min(index + 1, stages.length - 1);
      uniforms.uFrom.value = placed(stages[index], sway);
      uniforms.uTo.value = placed(stages[next], sway);
      // rest on each object for a while before it comes apart
      uniforms.uMix.value = Math.max(0, Math.min(1, (at - index - 0.24) / 0.52));
      uniforms.uTime.value = clock;
      uniforms.uIntro.value = intro;
      const ease = Math.min(1, delta * 9);
      pointer.x += (pointer.tx - pointer.x) * ease;
      pointer.y += (pointer.ty - pointer.y) * ease;
      pointer.power += (pointer.goal - pointer.power) * Math.min(1, delta * 4);
      uniforms.uPointer.value = [pointer.x, pointer.y, pointer.power];

      renderer.render({ scene: new Mesh(gl, { mode: gl.POINTS, geometry: pair(index), program, frustumCulled: false }) });
      if (!reduced || typeof state.progress !== "number") wake();
    };
    const wake = () => {
      if (!raf && !gone && state.inView && shapes[0]) raf = requestAnimationFrame(frame);
    };
    state.wake = wake;

    const resize = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = box;
      if (!w || !h) return;
      renderer.setSize(w, h);
      const short = Math.min(w, h);
      uniforms.uView.value = [w / short, h / short];
      wake();
    });
    resize.observe(box);

    stages.forEach(async ({ shape }, i) => {
      try {
        const loaded = typeof shape === "string" ? await loadShape(shape) : shape;
        if (gone) return;
        shapes[i] = loaded;
        // a pair drawn before its second half arrived has to be rebuilt
        pairs.get(i - 1)?.remove();
        pairs.delete(i - 1);
        wake();
      } catch (error) {
        console.error("PointMorph:", error);
      }
    });

    // listen on the window: text usually sits on top of the canvas
    const move = (event: PointerEvent) => {
      const rect = box.getBoundingClientRect();
      const short = Math.min(rect.width, rect.height);
      const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
      pointer.goal = inside && event.pointerType === "mouse" ? 1 : 0;
      pointer.tx = ((event.clientX - rect.left) * 2 - rect.width) / short;
      pointer.ty = (rect.height - (event.clientY - rect.top) * 2) / short;
    };
    if (interactive && !reduced) window.addEventListener("pointermove", move, { passive: true });

    return () => {
      gone = true;
      state.wake = () => {};
      cancelAnimationFrame(raf);
      resize.disconnect();
      theme.disconnect();
      window.removeEventListener("pointermove", move);
      pairs.forEach((geometry) => geometry.remove());
      program.remove();
    };
  }, [stages, color, accentColor, size, scatter, interactive, reduced, ref]);

  return (
    <div ref={ref} role="img" aria-label={label} className={cn("relative size-full overflow-hidden", className)}>
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  );
}

export default PointMorph;
