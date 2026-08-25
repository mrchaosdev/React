import { useEffect, useRef } from "react";
import { Mesh, Program, Renderer, Triangle } from "ogl";
import { capDpr } from "@/lib/performance";
import { readToken } from "@/lib/colors";

type Rgb = [number, number, number];

export type BackgroundShaderOptions = {
  speed: number;
  intensity: number;
  color: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  interactive: boolean;
  disabled: boolean;
};

const VERTEX = `
precision highp float;
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

function parseColor(value: string, fallback: Rgb): Rgb {
  let resolved = value.trim();
  const token = resolved.match(/^var\((--[^),\s]+)/)?.[1];
  if (token) resolved = readToken(token, "");

  const hex = resolved.match(/^#([\da-f]{3}|[\da-f]{6})$/i)?.[1];
  if (hex) {
    const full = hex.length === 3 ? [...hex].map((char) => char + char).join("") : hex;
    const number = Number.parseInt(full, 16);
    return [((number >> 16) & 255) / 255, ((number >> 8) & 255) / 255, (number & 255) / 255];
  }

  const rgb = resolved.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (rgb) return [+rgb[1] / 255, +rgb[2] / 255, +rgb[3] / 255];
  return fallback;
}

/**
 * Tiny OGL lifecycle shared by the premium background components.
 * It owns resize, visibility pausing, reduced motion and a damped pointer.
 */
export function useBackgroundShader(fragment: string, options: BackgroundShaderOptions) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || options.disabled) return;

    const renderer = new Renderer({ alpha: false, dpr: capDpr(1.6) });
    const gl = renderer.gl;
    gl.canvas.className = "absolute inset-0 block size-full";
    gl.canvas.setAttribute("aria-hidden", "true");
    mount.appendChild(gl.canvas);

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: [1, 1] },
      uPointer: { value: [0.5, 0.5] },
      uPrimary: { value: parseColor(options.color, [0.35, 0.95, 0.74]) },
      uSecondary: { value: parseColor(options.secondaryColor, [0.21, 0.65, 1]) },
      uAccent: { value: parseColor(options.accentColor, [0.76, 0.35, 1]) },
      uBackground: { value: parseColor(options.backgroundColor, [0.018, 0.02, 0.04]) },
      uIntensity: { value: options.intensity },
    };

    const program = new Program(gl, {
      vertex: VERTEX,
      fragment,
      uniforms,
      depthTest: false,
      depthWrite: false,
      cullFace: false,
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    let visible = true;
    let width = 1;
    let height = 1;
    let frame = 0;
    let elapsed = 0;
    let previous = performance.now();
    const target = [0.5, 0.5];
    const pointer = uniforms.uPointer.value;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      width = Math.max(1, mount.clientWidth);
      height = Math.max(1, mount.clientHeight);
      renderer.setSize(width, height);
      uniforms.uResolution.value = [width, height];
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    resize();

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        previous = performance.now();
      },
      { rootMargin: "120px" },
    );
    visibilityObserver.observe(mount);

    const onPointerMove = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      target[0] = (event.clientX - rect.left) / Math.max(rect.width, 1);
      target[1] = 1 - (event.clientY - rect.top) / Math.max(rect.height, 1);
    };
    const onPointerLeave = () => {
      target[0] = 0.5;
      target[1] = 0.5;
    };
    if (options.interactive) {
      mount.addEventListener("pointermove", onPointerMove, { passive: true });
      mount.addEventListener("pointerleave", onPointerLeave);
    }

    const render = (now: number) => {
      frame = requestAnimationFrame(render);
      if (!visible || document.hidden) {
        previous = now;
        return;
      }
      const delta = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      if (!reducedMotion) elapsed += delta * options.speed;
      pointer[0] += (target[0] - pointer[0]) * 0.055;
      pointer[1] += (target[1] - pointer[1]) * 0.055;
      uniforms.uTime.value = elapsed;
      renderer.render({ scene: mesh });
    };
    renderer.render({ scene: mesh });
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      mount.removeEventListener("pointermove", onPointerMove);
      mount.removeEventListener("pointerleave", onPointerLeave);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      gl.canvas.remove();
    };
  }, [fragment, options.accentColor, options.backgroundColor, options.color, options.disabled, options.intensity, options.interactive, options.secondaryColor, options.speed]);

  return mountRef;
}
