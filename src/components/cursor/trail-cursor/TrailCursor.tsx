import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Mesh, Program, Renderer, Triangle } from "ogl";
import { cn } from "@/lib/cn";
import { useIsTouch } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "./trail-cursor.css";

const MAX_POINTS = 64;

const vertex = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragment = `
precision highp float;
#define MAX_POINTS 64
uniform vec2 uResolution;
uniform vec2 uPoints[MAX_POINTS];
uniform float uPointCount;
uniform vec3 uColor;
uniform vec3 uSecondaryColor;
uniform float uTrailWidth;
uniform float uTaper;
uniform float uGlowIntensity;
uniform float uGlowSpread;
uniform float uHotspot;
uniform float uBrightness;
uniform float uOpacity;
uniform float uPulseSpeed;
uniform float uNoiseStrength;
uniform float uTime;
uniform float uFade;
varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float grain(vec2 p, float time) {
  vec2 pixel = floor(p);
  float a = hash(pixel + floor(time * 18.0));
  float b = hash(pixel + floor(time * 18.0) + 1.0);
  float t = smoothstep(0.0, 1.0, fract(time * 18.0));
  return mix(a, b, t) * 2.0 - 1.0;
}

void main() {
  vec2 pixel = vUv * uResolution;
  float denominator = max(uPointCount - 1.0, 1.0);
  float strongest = 0.0;
  float strongestCore = 0.0;
  float colorWeight = 0.0;
  vec3 colorSum = vec3(0.0);

  for (int i = 0; i < MAX_POINTS - 1; i++) {
    float index = float(i);
    float active = 1.0 - step(uPointCount - 1.0, index);
    vec2 start = uPoints[i];
    vec2 end = uPoints[i + 1];
    vec2 toPixel = pixel - start;
    vec2 segment = end - start;
    float along = clamp(dot(toPixel, segment) / max(dot(segment, segment), 0.0001), 0.0, 1.0);
    float progress = clamp((index + along) / denominator, 0.0, 1.0);
    float life = pow(max(1.0 - progress, 0.0), mix(0.5, 1.45, uTaper));
    float width = uTrailWidth * mix(1.0, 0.2, pow(progress, mix(0.65, 1.9, uTaper)));
    float distanceToTrail = length(toPixel - segment * along);
    float falloff = max(width * (1.0 + uGlowSpread * 1.85), 0.5);
    float beam = (falloff * falloff) / (distanceToTrail * distanceToTrail + falloff * falloff);
    float core = exp(-pow(distanceToTrail / max(width, 0.5), 2.0) * 2.75);
    float pulseAmount = min(abs(uPulseSpeed), 1.0);
    float pulse = 1.0 + sin(uTime * uPulseSpeed * 3.0 - progress * 12.0) * 0.18 * pulseAmount;
    float intensity = (core + beam * uGlowIntensity * 0.52) * life * pulse * active;
    vec3 segmentColor = mix(uColor, uSecondaryColor, progress);
    strongest = max(strongest, intensity);
    strongestCore = max(strongestCore, core * life * active);
    colorSum += segmentColor * intensity;
    colorWeight += intensity;
  }

  float alpha = clamp(strongest * uOpacity * uFade, 0.0, 1.0);
  if (alpha < 0.001) discard;
  vec3 color = colorSum / max(colorWeight, 0.0001);
  color = mix(color, vec3(1.0), smoothstep(0.18, 0.92, strongestCore) * uHotspot);
  float noise = 1.0 + grain(pixel, uTime) * uNoiseStrength;
  gl_FragColor = vec4(color * strongest * uBrightness * noise, alpha);
}
`;

export type TrailCursorProps = {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  color?: string;
  secondaryColor?: string;
  trailLength?: number;
  trailWidth?: number;
  trailTaper?: number;
  followSpeed?: number;
  glowIntensity?: number;
  glowSpread?: number;
  hotspot?: number;
  brightness?: number;
  opacity?: number;
  pulseSpeed?: number;
  noiseStrength?: number;
  idleFade?: boolean;
  idleTimeout?: number;
  fadeDuration?: number;
  blendMode?: "normal" | "screen" | "plus-lighter";
  maxDevicePixelRatio?: number;
  enabled?: boolean;
  contained?: boolean;
};

type Config = Required<Omit<TrailCursorProps, "children" | "className" | "style" | "contained">>;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const hexToRgb = (hex: string) => {
  let value = hex.replace("#", "").trim();
  if (value.length === 3) value = value.split("").map((char) => char + char).join("");
  const parsed = Number.parseInt(value || "000000", 16);
  return [((parsed >> 16) & 255) / 255, ((parsed >> 8) & 255) / 255, (parsed & 255) / 255];
};

export function TrailCursor({
  children,
  className,
  style,
  color = "#67E8F9",
  secondaryColor = "#A78BFA",
  trailLength = 42,
  trailWidth = 9,
  trailTaper = 0.82,
  followSpeed = 0.16,
  glowIntensity = 2,
  glowSpread = 1.25,
  hotspot = 0.7,
  brightness = 1.35,
  opacity = 1,
  pulseSpeed = 1.1,
  noiseStrength = 0.035,
  idleFade = true,
  idleTimeout = 650,
  fadeDuration = 900,
  blendMode = "screen",
  maxDevicePixelRatio = 1.5,
  enabled = true,
  contained = false,
}: TrailCursorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const configRef = useRef<Config>({ color, secondaryColor, trailLength, trailWidth, trailTaper, followSpeed, glowIntensity, glowSpread, hotspot, brightness, opacity, pulseSpeed, noiseStrength, idleFade, idleTimeout, fadeDuration, blendMode, maxDevicePixelRatio, enabled });
  const touch = useIsTouch();
  const reduced = useReducedMotion();

  configRef.current = { color, secondaryColor, trailLength, trailWidth, trailTaper, followSpeed, glowIntensity, glowSpread, hotspot, brightness, opacity, pulseSpeed, noiseStrength, idleFade, idleTimeout, fadeDuration, blendMode, maxDevicePixelRatio, enabled };

  useEffect(() => {
    if (touch || reduced) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const initial = configRef.current;
    const renderer = new Renderer({ canvas, alpha: true, dpr: Math.min(window.devicePixelRatio || 1, initial.maxDevicePixelRatio) });
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);

    const pointData = Array(MAX_POINTS * 2).fill(0);
    const points = Array.from({ length: MAX_POINTS }, () => ({ x: 0, y: 0 }));
    const target = { x: 0, y: 0 };
    const head = { x: 0, y: 0 };

    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        uResolution: { value: [1, 1] },
        uPoints: { value: pointData },
        uPointCount: { value: initial.trailLength },
        uColor: { value: hexToRgb(initial.color) },
        uSecondaryColor: { value: hexToRgb(initial.secondaryColor) },
        uTrailWidth: { value: initial.trailWidth },
        uTaper: { value: initial.trailTaper },
        uGlowIntensity: { value: initial.glowIntensity },
        uGlowSpread: { value: initial.glowSpread },
        uHotspot: { value: initial.hotspot },
        uBrightness: { value: initial.brightness },
        uOpacity: { value: initial.opacity },
        uPulseSpeed: { value: initial.pulseSpeed },
        uNoiseStrength: { value: initial.noiseStrength },
        uTime: { value: 0 },
        uFade: { value: 0 },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    let initialized = false;
    let inside = false;
    let fade = 0;
    let lastInputTime = performance.now();
    let lastFrameTime = performance.now();
    let raf = 0;
    let destroyed = false;

    const resize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      renderer.setSize(width, height);
      program.uniforms.uResolution.value = [width, height];
    };

    const initializeTrail = (x: number, y: number) => {
      target.x = x;
      target.y = y;
      head.x = x;
      head.y = y;
      for (const point of points) {
        point.x = x;
        point.y = y;
      }
      initialized = true;
      fade = 1;
    };

    const updatePointer = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = clamp(event.clientX - rect.left, 0, rect.width);
      const y = clamp(rect.height - (event.clientY - rect.top), 0, rect.height);
      if (!initialized) initializeTrail(x, y);
      target.x = x;
      target.y = y;
      inside = true;
      lastInputTime = performance.now();
    };

    const onLeave = () => {
      inside = false;
      lastInputTime = performance.now();
    };

    const render = (now: number) => {
      if (destroyed) return;
      const config = configRef.current;
      const delta = Math.min((now - lastFrameTime) / 16.667, 3);
      lastFrameTime = now;

      if (initialized) {
        const headEase = 1 - Math.pow(1 - clamp(config.followSpeed, 0.01, 0.99), delta);
        const chainEase = 1 - Math.pow(1 - clamp(0.25 + config.followSpeed * 0.38, 0.08, 0.92), delta);
        head.x += (target.x - head.x) * headEase;
        head.y += (target.y - head.y) * headEase;
        points[0].x = head.x;
        points[0].y = head.y;
        for (let i = 1; i < MAX_POINTS; i++) {
          points[i].x += (points[i - 1].x - points[i].x) * chainEase;
          points[i].y += (points[i - 1].y - points[i].y) * chainEase;
        }
        for (let i = 0; i < MAX_POINTS; i++) {
          pointData[i * 2] = points[i].x;
          pointData[i * 2 + 1] = points[i].y;
        }
      }

      const idleFor = now - lastInputTime;
      const shouldFade = config.idleFade && (!inside || idleFor > config.idleTimeout);
      const fadeTarget = initialized && config.enabled && !shouldFade ? 1 : 0;
      fade += (fadeTarget - fade) * Math.min(1, ((16.667 * delta) / Math.max(config.fadeDuration, 16)) * 7);

      program.uniforms.uPointCount.value = clamp(Math.round(config.trailLength), 2, MAX_POINTS);
      program.uniforms.uColor.value = hexToRgb(config.color);
      program.uniforms.uSecondaryColor.value = hexToRgb(config.secondaryColor);
      program.uniforms.uTrailWidth.value = Math.max(config.trailWidth, 0.1);
      program.uniforms.uTaper.value = clamp(config.trailTaper, 0, 1);
      program.uniforms.uGlowIntensity.value = Math.max(config.glowIntensity, 0);
      program.uniforms.uGlowSpread.value = Math.max(config.glowSpread, 0);
      program.uniforms.uHotspot.value = clamp(config.hotspot, 0, 1);
      program.uniforms.uBrightness.value = Math.max(config.brightness, 0);
      program.uniforms.uOpacity.value = clamp(config.opacity, 0, 1);
      program.uniforms.uPulseSpeed.value = config.pulseSpeed;
      program.uniforms.uNoiseStrength.value = clamp(config.noiseStrength, 0, 1);
      program.uniforms.uTime.value = now * 0.001;
      program.uniforms.uFade.value = fade;

      renderer.render({ scene: mesh });
      raf = requestAnimationFrame(render);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    container.addEventListener("pointermove", updatePointer, { passive: true });
    container.addEventListener("pointerenter", updatePointer, { passive: true });
    container.addEventListener("pointerleave", onLeave);
    resize();
    raf = requestAnimationFrame(render);

    return () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      container.removeEventListener("pointermove", updatePointer);
      container.removeEventListener("pointerenter", updatePointer);
      container.removeEventListener("pointerleave", onLeave);
      mesh.geometry.remove();
      program.remove();
    };
  }, [touch, reduced, maxDevicePixelRatio]);

  if (touch || reduced) return null;

  return (
    <div ref={containerRef} className={cn("chaos-trail-cursor", contained ? "is-contained" : "is-fixed", className)} style={style}>
      <canvas ref={canvasRef} className="chaos-trail-cursor__canvas" style={{ mixBlendMode: blendMode }} aria-hidden />
      {children ? <div className="chaos-trail-cursor__content">{children}</div> : null}
    </div>
  );
}

export default TrailCursor;
