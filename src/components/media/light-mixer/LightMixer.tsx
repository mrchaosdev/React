import { useEffect, useId, useRef, useState } from "react";
import { Mesh, Program, Renderer, Texture, Triangle } from "ogl";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type MixerLight = {
  /** The scene rendered with only this light switched on, in white. */
  src: string;
  label: string;
  color?: string;
  /** Starting brightness, 0–2. */
  level?: number;
  on?: boolean;
  /** Where the light sits in the picture, in percent. Makes it clickable. */
  x?: number;
  y?: number;
};

export type LightMixerProps = {
  /** Up to four passes of the same picture. */
  lights: MixerLight[];
  alt: string;
  width?: number;
  height?: number;
  /** Show the sliders under the picture. */
  controls?: boolean;
  className?: string;
};

const MAX = 4;

const VERTEX = `attribute vec2 position; attribute vec2 uv; varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0., 1.); }`;

// Light adds up in linear space, so decode, sum, then encode again.
const FRAGMENT = `precision highp float;
varying vec2 vUv;
${Array.from({ length: MAX }, (_, i) => `uniform sampler2D uMap${i}; uniform vec3 uTint${i};`).join("\n")}
vec3 pass(sampler2D map, vec3 tint) { return pow(texture2D(map, vUv).rgb, vec3(2.2)) * tint; }
void main() {
  vec3 c = ${Array.from({ length: MAX }, (_, i) => `pass(uMap${i}, uTint${i})`).join(" + ")};
  c = 1. - exp(-1.5 * c);
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  gl_FragColor = vec4(pow(c, vec3(1. / 2.2)) + grain / 255., 1.);
}`;

const linear = (hex: string) => [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2);

/** A photograph you can relight: one image per lamp, added together live. */
export function LightMixer({ lights, alt, width = 1920, height = 1080, controls = true, className }: LightMixerProps) {
  const id = useId();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const kick = useRef<() => void>(() => {});
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [state, setState] = useState(() =>
    lights.slice(0, MAX).map(({ color = "#ffffff", level = 1, on = true }) => ({ color, level, on })),
  );
  const live = useRef({ state, reduced });
  const sources = lights.slice(0, MAX).map((light) => light.src).join("|");

  useEffect(() => {
    live.current = { state, reduced };
    kick.current();
  }, [state, reduced]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: Renderer;
    try {
      renderer = new Renderer({ canvas, dpr: 1, alpha: false });
    } catch {
      return; // no WebGL: the plain image underneath stays visible
    }
    const { gl } = renderer;
    if (!gl) return;
    let raf = 0;
    let gone = false;
    const urls = sources.split("|");
    const textures = Array.from({ length: MAX }, () => new Texture(gl, { generateMipmaps: false }));
    const tints = Array.from({ length: MAX }, () => [0, 0, 0]);
    const program = new Program(gl, {
      vertex: VERTEX,
      fragment: FRAGMENT,
      uniforms: Object.fromEntries(
        textures.flatMap((texture, i) => [
          [`uMap${i}`, { value: texture }],
          [`uTint${i}`, { value: tints[i] }],
        ]),
      ),
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
    renderer.setSize(width, height);
    canvas.style.width = canvas.style.height = "";

    const frame = () => {
      raf = 0;
      let moving = false;
      live.current.state.forEach(({ color, level, on }, i) => {
        const goal = linear(color).map((channel) => (on ? channel * level : 0));
        goal.forEach((value, c) => {
          const gap = value - tints[i][c];
          const done = live.current.reduced || Math.abs(gap) < 0.002;
          tints[i][c] = done ? value : tints[i][c] + gap * 0.22;
          if (!done) moving = true;
        });
      });
      renderer.render({ scene: mesh });
      if (moving) schedule();
    };
    const schedule = () => {
      if (!raf && !gone) raf = requestAnimationFrame(frame);
    };

    Promise.all(
      urls.map(async (src, i) => {
        const image = new Image();
        image.crossOrigin = "anonymous";
        image.src = src;
        await image.decode();
        textures[i].image = image;
      }),
    )
      .then(() => {
        if (gone) return;
        kick.current = schedule;
        schedule();
        setReady(true);
      })
      .catch(() => {});

    return () => {
      gone = true;
      kick.current = () => {};
      cancelAnimationFrame(raf);
      textures.forEach((texture) => gl.deleteTexture(texture.texture));
      program.remove();
    };
  }, [sources, width, height]);

  const change = (index: number, patch: Partial<(typeof state)[number]>) =>
    setState((current) => current.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  return (
    <div className={cn("w-full", className)}>
      <div className="relative overflow-hidden bg-black" style={{ aspectRatio: `${width} / ${height}` }}>
        <img src={lights[0]?.src} alt={alt} className="absolute inset-0 size-full object-cover" />
        <canvas ref={canvasRef} aria-hidden className={cn("absolute inset-0 size-full", !ready && "invisible")} />
        {lights.slice(0, MAX).map((light, i) =>
          light.x === undefined || light.y === undefined ? null : (
            <button
              key={light.label}
              type="button"
              aria-pressed={state[i].on}
              aria-label={light.label}
              title={`${light.label}: ${state[i].on ? "on" : "off"}`}
              onClick={() => change(i, { on: !state[i].on })}
              className="absolute size-[18%] -translate-1/2 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-white"
              style={{ left: `${light.x}%`, top: `${light.y}%` }}
            />
          ),
        )}
      </div>
      {controls ? (
        <div className="grid gap-x-8 gap-y-3 border border-t-0 border-[var(--border)] bg-[var(--surface)] p-4 sm:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
          {lights.slice(0, MAX).map((light, i) => (
            <div key={light.label} className="flex items-center gap-3 text-sm">
              <input
                type="color"
                aria-label={`${light.label} colour`}
                value={state[i].color}
                onChange={(event) => change(i, { color: event.target.value, on: true })}
                className="size-9 shrink-0 cursor-pointer rounded-[var(--radius-sm)] border border-[var(--border)] bg-transparent p-1"
              />
              <div className="min-w-0 flex-1">
                <label htmlFor={`${id}-${i}`} className="flex justify-between gap-2">
                  {light.label}
                  <span className="text-[var(--muted)] tabular-nums">{state[i].on ? `${Math.round(state[i].level * 100)}%` : "Off"}</span>
                </label>
                <input
                  id={`${id}-${i}`}
                  type="range"
                  min={0}
                  max={2}
                  step={0.01}
                  value={state[i].on ? state[i].level : 0}
                  onChange={(event) => change(i, { level: Number(event.target.value), on: Number(event.target.value) > 0 })}
                  className="mt-1 h-5 w-full cursor-pointer accent-[var(--primary)]"
                />
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default LightMixer;
