import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useBackgroundShader } from "@/hooks/useBackgroundShader";

export type TopographicLinesProps = {
  children?: ReactNode;
  className?: string;
  color?: string;
  secondaryColor?: string;
  accentColor?: string;
  backgroundColor?: string;
  speed?: number;
  intensity?: number;
  interactive?: boolean;
  disabled?: boolean;
};

const FRAGMENT = `
precision highp float;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform vec3 uPrimary;
uniform vec3 uSecondary;
uniform vec3 uAccent;
uniform vec3 uBackground;
uniform float uIntensity;
varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + 1.0), f.x), f.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float weight = 0.5;
  mat2 rotate = mat2(0.82, -0.57, 0.57, 0.82);
  for (int i = 0; i < 5; i++) {
    value += noise(p) * weight;
    p = rotate * p * 2.03 + 11.7;
    weight *= 0.5;
  }
  return value;
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
  vec2 mouse = (uPointer - 0.5) * vec2(aspect, 1.0);
  float t = uTime * 0.34;
  vec2 drift = vec2(t * 0.08, -t * 0.045);
  float height = fbm(p * 2.25 + drift);
  height += fbm(p * 4.6 - drift * 0.7) * 0.22;
  float pointerDistance = length(p - mouse);
  height += sin(pointerDistance * 22.0 - t * 4.0) * exp(-pointerDistance * 4.0) * 0.035;

  float fineBand = abs(fract(height * 10.0) - 0.5);
  float majorBand = abs(fract(height * 2.5 + 0.08) - 0.5);
  float fine = 1.0 - smoothstep(0.018, 0.06, fineBand);
  float major = 1.0 - smoothstep(0.016, 0.045, majorBand);
  float slope = smoothstep(0.32, 0.78, height);
  float ripple = exp(-pointerDistance * 3.2) * (0.5 + 0.5 * sin(pointerDistance * 28.0 - t * 5.0));

  vec3 terrain = mix(uBackground, uPrimary * 0.25, slope * 0.34 * uIntensity);
  vec3 lineColor = mix(uPrimary, uSecondary, smoothstep(0.28, 0.82, height));
  lineColor = mix(lineColor, uAccent, major * 0.72 + ripple * 0.25);
  vec3 color = terrain + lineColor * (fine * 0.72 + major * 0.72) * uIntensity;
  float vignette = 1.0 - dot(vUv - 0.5, vUv - 0.5) * 0.72;
  float grain = hash21(gl_FragCoord.xy + floor(uTime * 12.0)) - 0.5;
  color = color * vignette + grain * 0.018;
  gl_FragColor = vec4(color, 1.0);
}
`;

export function TopographicLines({
  children,
  className,
  color = "#63f5bd",
  secondaryColor = "#4ea8ff",
  accentColor = "#f6cf68",
  backgroundColor = "#050b0d",
  speed = 1,
  intensity = 0.9,
  interactive = true,
  disabled = false,
}: TopographicLinesProps) {
  const ref = useBackgroundShader(FRAGMENT, {
    speed, intensity, color, secondaryColor, accentColor, backgroundColor, interactive, disabled,
  });

  return (
    <div ref={ref} style={{ backgroundColor }} className={cn("relative isolate min-h-72 overflow-hidden", className)}>
      <div className="pointer-events-none relative z-10 min-h-[inherit]">{children}</div>
    </div>
  );
}

export default TopographicLines;
