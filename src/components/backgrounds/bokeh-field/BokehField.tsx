import type { ReactNode } from "react";
import { useBackgroundShader } from "@/hooks/useBackgroundShader";
import { cn } from "@/lib/cn";

export type BokehFieldProps = {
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

float hash11(float value) {
  return fract(sin(value * 127.1) * 43758.5453123);
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 uv = vUv;
  vec3 light = vec3(0.0);

  for (int i = 0; i < 30; i++) {
    float fi = float(i);
    float seed = hash11(fi * 1.731 + 0.17);
    float depth = 0.28 + hash11(fi * 4.13) * 0.92;
    float travel = uTime * (0.012 + 0.032 / depth);
    vec2 center = vec2(
      hash11(fi * 8.71 + 2.4),
      fract(seed + travel + sin(uTime * 0.08 + fi) * 0.035)
    );
    center.x += sin(uTime * (0.05 + seed * 0.08) + fi * 2.7) * 0.055;
    center += (uPointer - 0.5) * (0.045 / depth);
    vec2 delta = (uv - center) * vec2(aspect, 1.0);
    float radius = mix(0.012, 0.092, hash11(fi * 3.3 + 9.1)) / depth;
    float distanceToLight = length(delta);
    float disc = 1.0 - smoothstep(radius * 0.32, radius, distanceToLight);
    float ring = exp(-pow((distanceToLight - radius * 0.76) / max(radius * 0.13, 0.002), 2.0));
    float halo = exp(-distanceToLight * 9.0 / max(radius, 0.015)) * 0.24;
    float shape = disc * (0.22 + ring * 0.72) + halo;
    float palette = hash11(fi * 5.7);
    vec3 tint = palette < 0.35 ? uPrimary : (palette < 0.7 ? uSecondary : uAccent);
    light += tint * shape * (0.16 + 0.5 / depth);
  }

  vec2 glowDelta = (uv - mix(vec2(0.5), uPointer, 0.25)) * vec2(aspect, 1.0);
  float ambientGlow = exp(-dot(glowDelta, glowDelta) * 2.2);
  float grain = hash21(gl_FragCoord.xy + floor(uTime * 10.0)) - 0.5;
  vec3 color = uBackground + light * uIntensity;
  color += mix(uPrimary, uSecondary, uv.x) * ambientGlow * 0.075 * uIntensity;
  color += grain * 0.012;
  color *= 1.0 - dot(uv - 0.5, uv - 0.5) * 0.55;
  gl_FragColor = vec4(color, 1.0);
}
`;

export function BokehField({
  children,
  className,
  color = "#ff8aca",
  secondaryColor = "#7f7bff",
  accentColor = "#62e8ff",
  backgroundColor = "#08040c",
  speed = 1,
  intensity = 0.85,
  interactive = true,
  disabled = false,
}: BokehFieldProps) {
  const ref = useBackgroundShader(FRAGMENT, {
    speed, intensity, color, secondaryColor, accentColor, backgroundColor, interactive, disabled,
  });
  return (
    <div ref={ref} style={{ backgroundColor }} className={cn("relative isolate min-h-72 overflow-hidden", className)}>
      <div className="pointer-events-none relative z-10 min-h-[inherit]">{children}</div>
    </div>
  );
}

export default BokehField;
