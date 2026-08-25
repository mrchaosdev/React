import type { ReactNode } from "react";
import { useBackgroundShader } from "@/hooks/useBackgroundShader";
import { cn } from "@/lib/cn";

export type RetroGridProps = {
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

float gridLine(float coordinate, float width) {
  float distanceToLine = abs(fract(coordinate) - 0.5);
  return 1.0 - smoothstep(width, width * 2.2, distanceToLine);
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float horizon = 0.48 + (uPointer.y - 0.5) * 0.035;
  float below = max(horizon - uv.y, 0.001);
  float perspective = 0.115 / below;
  float worldX = (uv.x - 0.5 + (uPointer.x - 0.5) * 0.025) * aspect * perspective * 5.0;
  float worldZ = perspective * 2.0 + uTime * 0.72;
  float lineWidth = mix(0.07, 0.018, smoothstep(0.0, horizon, uv.y));
  float vertical = gridLine(worldX, lineWidth);
  float horizontal = gridLine(worldZ, lineWidth);
  float grid = max(vertical, horizontal);
  float floorMask = step(uv.y, horizon) * smoothstep(0.0, 0.055, horizon - uv.y);
  float floorFade = smoothstep(0.0, 0.18, uv.y) * (1.0 - smoothstep(horizon - 0.16, horizon, uv.y) * 0.68);

  vec2 sunPosition = vec2(0.5, horizon + 0.19);
  vec2 sunUv = (uv - sunPosition) * vec2(aspect, 1.0);
  float sunDistance = length(sunUv);
  float sun = 1.0 - smoothstep(0.125, 0.135, sunDistance);
  float stripe = step(0.48, fract((uv.y - sunPosition.y) * 34.0));
  stripe = mix(1.0, stripe, smoothstep(-0.02, 0.11, sunPosition.y - uv.y));
  sun *= stripe;
  float sunGlow = exp(-sunDistance * 7.0);

  vec2 starCell = floor(uv * vec2(aspect * 170.0, 110.0));
  float starSeed = hash21(starCell);
  float stars = step(0.993, starSeed) * (0.55 + 0.45 * sin(starSeed * 70.0 + uTime));
  stars *= step(horizon, uv.y);
  float horizonGlow = exp(-abs(uv.y - horizon) * 52.0);

  vec3 color = uBackground;
  color += mix(uPrimary, uSecondary, uv.x) * grid * floorMask * floorFade * 1.25 * uIntensity;
  color += uPrimary * vertical * floorMask * 0.18 * uIntensity;
  color += mix(uAccent, uSecondary, smoothstep(0.0, 0.13, sunDistance)) * sun * 1.15 * uIntensity;
  color += mix(uAccent, uPrimary, 0.55) * sunGlow * 0.24 * uIntensity;
  color += uSecondary * horizonGlow * 0.42 * uIntensity;
  color += uAccent * stars * 0.7;
  color *= 1.0 - dot(uv - 0.5, uv - 0.5) * 0.65;
  gl_FragColor = vec4(color, 1.0);
}
`;

export function RetroGrid({
  children,
  className,
  color = "#ff3ca6",
  secondaryColor = "#6d4dff",
  accentColor = "#ffd36a",
  backgroundColor = "#05020d",
  speed = 1,
  intensity = 1,
  interactive = true,
  disabled = false,
}: RetroGridProps) {
  const ref = useBackgroundShader(FRAGMENT, {
    speed, intensity, color, secondaryColor, accentColor, backgroundColor, interactive, disabled,
  });
  return (
    <div ref={ref} style={{ backgroundColor }} className={cn("relative isolate min-h-72 overflow-hidden", className)}>
      <div className="pointer-events-none relative z-10 min-h-[inherit]">{children}</div>
    </div>
  );
}

export default RetroGrid;
