import type { ReactNode } from "react";
import { useBackgroundShader } from "@/hooks/useBackgroundShader";
import { cn } from "@/lib/cn";

export type LightRaysProps = {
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
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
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
  float amplitude = 0.55;
  for (int i = 0; i < 4; i++) {
    value += noise(p) * amplitude;
    p = p * 2.05 + 8.3;
    amplitude *= 0.48;
  }
  return value;
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 uv = vUv;
  vec2 source = vec2(mix(0.5, uPointer.x, 0.42), 1.12);
  vec2 delta = (uv - source) * vec2(aspect, 1.0);
  float distanceFromSource = length(delta);
  float angle = atan(delta.x, -delta.y);
  float angularNoise = fbm(vec2(angle * 5.2 + uTime * 0.08, uTime * 0.19));
  float striation = 0.5 + 0.5 * sin(angle * 41.0 + angularNoise * 13.0 - uTime * 0.35);
  float broad = fbm(vec2(angle * 9.0 - uTime * 0.13, distanceFromSource * 1.7 + uTime * 0.09));
  float beams = pow(max(striation * 0.62 + broad * 0.62 - 0.48, 0.0), 2.15);
  beams *= exp(-distanceFromSource * 0.72) * smoothstep(1.25, 0.08, distanceFromSource);
  beams *= smoothstep(-0.03, 0.22, source.y - uv.y);

  float sourceGlow = exp(-length(delta * vec2(1.0, 2.8)) * 7.0);
  float haze = exp(-abs(delta.x) * 1.3) * exp(-distanceFromSource * 0.75) * 0.16;
  float dustSeed = hash21(floor(gl_FragCoord.xy * 0.55));
  float dust = step(0.996, dustSeed) * (0.5 + 0.5 * sin(uTime * 1.7 + dustSeed * 32.0));
  dust *= smoothstep(0.95, 0.18, distanceFromSource);

  vec3 rayColor = mix(uPrimary, uSecondary, clamp(uv.x + angularNoise * 0.25, 0.0, 1.0));
  vec3 color = uBackground;
  color += rayColor * beams * 1.65 * uIntensity;
  color += uAccent * sourceGlow * 0.9 * uIntensity;
  color += mix(uPrimary, uSecondary, 0.5) * haze * uIntensity;
  color += uAccent * dust * 0.75 * uIntensity;
  color *= 1.0 - dot(uv - 0.5, uv - 0.5) * 0.48;
  gl_FragColor = vec4(color, 1.0);
}
`;

export function LightRays({
  children,
  className,
  color = "#64d8ff",
  secondaryColor = "#9d72ff",
  accentColor = "#ffffff",
  backgroundColor = "#03040a",
  speed = 1,
  intensity = 0.9,
  interactive = true,
  disabled = false,
}: LightRaysProps) {
  const ref = useBackgroundShader(FRAGMENT, {
    speed, intensity, color, secondaryColor, accentColor, backgroundColor, interactive, disabled,
  });
  return (
    <div ref={ref} style={{ backgroundColor }} className={cn("relative isolate min-h-72 overflow-hidden", className)}>
      <div className="pointer-events-none relative z-10 min-h-[inherit]">{children}</div>
    </div>
  );
}

export default LightRays;
