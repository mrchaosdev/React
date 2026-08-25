import type { ReactNode } from "react";
import { useBackgroundShader } from "@/hooks/useBackgroundShader";
import { cn } from "@/lib/cn";

export type HexMeshProps = {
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
  p = fract(p * vec2(443.9, 441.4));
  p += dot(p, p.yx + 19.19);
  return fract(p.x * p.y);
}

vec4 hexCoords(vec2 p) {
  vec2 ratio = vec2(1.0, 1.7320508);
  vec2 halfRatio = ratio * 0.5;
  vec2 a = mod(p, ratio) - halfRatio;
  vec2 b = mod(p - halfRatio, ratio) - halfRatio;
  vec2 local = dot(a, a) < dot(b, b) ? a : b;
  vec2 id = p - local;
  return vec4(local, id);
}

float hexDistance(vec2 p) {
  p = abs(p);
  return max(dot(p, normalize(vec2(1.0, 1.7320508))), p.x);
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 plane = (vUv - 0.5) * vec2(aspect, 1.0) * 10.0;
  vec4 hex = hexCoords(plane);
  vec2 local = hex.xy;
  vec2 id = hex.zw;
  float distanceToEdge = hexDistance(local);
  float edge = 1.0 - smoothstep(0.425, 0.475, distanceToEdge);
  float inner = 1.0 - smoothstep(0.34, 0.41, distanceToEdge);
  float rim = max(edge - inner, 0.0);

  vec2 pointerPlane = (uPointer - 0.5) * vec2(aspect, 1.0) * 10.0;
  float pointerDistance = length(id - pointerPlane);
  float wave = 0.5 + 0.5 * sin(pointerDistance * 2.15 - uTime * 2.4);
  wave *= exp(-pointerDistance * 0.24);
  float diagonal = 0.5 + 0.5 * sin((id.x - id.y * 0.35) * 0.72 + uTime * 0.75);
  float randomLevel = hash21(id + floor(uTime * 0.18));
  float active = smoothstep(0.62, 0.95, wave + diagonal * 0.25 + randomLevel * 0.15);
  float core = 1.0 - smoothstep(0.045, 0.095, length(local));

  vec3 tile = mix(uPrimary * 0.07, uSecondary * 0.16, diagonal);
  vec3 color = uBackground + tile * inner * (0.35 + active * 0.8) * uIntensity;
  color += mix(uPrimary, uSecondary, diagonal) * rim * (0.24 + active * 1.65) * uIntensity;
  color += uAccent * core * (0.08 + active * 1.3) * uIntensity;
  color += uAccent * wave * rim * 0.72 * uIntensity;
  float halo = exp(-pointerDistance * 0.46) * 0.055;
  color += mix(uSecondary, uAccent, wave) * halo * uIntensity;
  float vignette = 1.0 - dot(vUv - 0.5, vUv - 0.5) * 0.85;
  gl_FragColor = vec4(color * vignette, 1.0);
}
`;

export function HexMesh({
  children,
  className,
  color = "#5d73ff",
  secondaryColor = "#c65cff",
  accentColor = "#54f3ff",
  backgroundColor = "#05040b",
  speed = 1,
  intensity = 0.95,
  interactive = true,
  disabled = false,
}: HexMeshProps) {
  const ref = useBackgroundShader(FRAGMENT, {
    speed, intensity, color, secondaryColor, accentColor, backgroundColor, interactive, disabled,
  });
  return (
    <div ref={ref} style={{ backgroundColor }} className={cn("relative isolate min-h-72 overflow-hidden", className)}>
      <div className="pointer-events-none relative z-10 min-h-[inherit]">{children}</div>
    </div>
  );
}

export default HexMesh;
