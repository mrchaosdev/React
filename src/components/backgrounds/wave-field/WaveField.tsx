import type { ReactNode } from "react";
import { useBackgroundShader } from "@/hooks/useBackgroundShader";
import { cn } from "@/lib/cn";

export type WaveFieldProps = {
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
  float total = 0.0;
  float amplitude = 0.52;
  for (int i = 0; i < 4; i++) {
    total += noise(p) * amplitude;
    p = p * 2.07 + 6.2;
    amplitude *= 0.48;
  }
  return total;
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
  vec2 mouse = (uPointer - 0.5) * vec2(aspect, 1.0);
  float pointerPull = exp(-length(p - mouse) * 3.2);
  float fieldNoise = fbm(vec2(p.x * 1.15 - uTime * 0.12, p.y * 1.8 + uTime * 0.07));
  vec3 waves = vec3(0.0);
  float body = 0.0;

  for (int i = 0; i < 11; i++) {
    float fi = float(i);
    float phase = fi * 0.73;
    float baseline = (fi - 5.0) * 0.052;
    float curve = sin(p.x * 2.25 + uTime * 0.48 + phase) * (0.105 + fi * 0.002);
    curve += sin(p.x * 5.1 - uTime * 0.23 + phase * 1.7) * 0.026;
    curve += (fieldNoise - 0.5) * 0.12;
    curve += (mouse.y - p.y) * pointerPull * 0.11;
    float distanceToWave = abs(p.y - baseline - curve);
    float filament = exp(-distanceToWave * (65.0 - fi * 1.4));
    float glow = exp(-distanceToWave * 14.0) * 0.2;
    float palette = fi / 10.0;
    vec3 tint = palette < 0.5
      ? mix(uPrimary, uSecondary, palette * 2.0)
      : mix(uSecondary, uAccent, (palette - 0.5) * 2.0);
    waves += tint * (filament * 0.72 + glow * 0.34);
    body += glow;
  }

  float centralHaze = exp(-abs(p.y) * 3.2) * (0.18 + fieldNoise * 0.14);
  vec3 color = uBackground;
  color += waves * uIntensity;
  color += mix(uPrimary, uAccent, vUv.x) * centralHaze * 0.22 * uIntensity;
  color += mix(uSecondary, uAccent, pointerPull) * body * pointerPull * 0.025;
  float grain = hash21(gl_FragCoord.xy + floor(uTime * 14.0)) - 0.5;
  color += grain * 0.012;
  color *= 1.0 - dot(vUv - 0.5, vUv - 0.5) * 0.64;
  gl_FragColor = vec4(color, 1.0);
}
`;

export function WaveField({
  children,
  className,
  color = "#ff4f9a",
  secondaryColor = "#9c65ff",
  accentColor = "#4ce7ff",
  backgroundColor = "#07030d",
  speed = 1,
  intensity = 0.95,
  interactive = true,
  disabled = false,
}: WaveFieldProps) {
  const ref = useBackgroundShader(FRAGMENT, {
    speed, intensity, color, secondaryColor, accentColor, backgroundColor, interactive, disabled,
  });
  return (
    <div ref={ref} style={{ backgroundColor }} className={cn("relative isolate min-h-72 overflow-hidden", className)}>
      <div className="pointer-events-none relative z-10 min-h-[inherit]">{children}</div>
    </div>
  );
}

export default WaveField;
