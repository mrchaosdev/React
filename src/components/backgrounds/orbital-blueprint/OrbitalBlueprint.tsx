import type { ReactNode } from "react";
import { useBackgroundShader } from "@/hooks/useBackgroundShader";
import { cn } from "@/lib/cn";

export type OrbitalBlueprintProps = {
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

mat2 rotate2d(float angle) {
  float s = sin(angle);
  float c = cos(angle);
  return mat2(c, -s, s, c);
}

float ring(float distanceValue, float radius, float width) {
  return 1.0 - smoothstep(width, width * 2.3, abs(distanceValue - radius));
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
  vec2 center = vec2(0.18, 0.0) + (uPointer - 0.5) * vec2(0.075, 0.045);
  vec2 q = p - center;
  float radius = 0.205;
  float sphereDistance = length(q);
  float sphere = 1.0 - smoothstep(radius - 0.002, radius + 0.006, sphereDistance);
  float atmosphere = exp(-abs(sphereDistance - radius) * 42.0);

  float z = sqrt(max(radius * radius - dot(q, q), 0.0)) / radius;
  vec3 normal = normalize(vec3(q / radius, z));
  vec3 lightDirection = normalize(vec3(-0.55, 0.7, 0.8));
  float diffuse = max(dot(normal, lightDirection), 0.0);
  float fresnel = pow(1.0 - max(normal.z, 0.0), 2.4);
  vec2 surfaceUv = vec2(atan(normal.y, normal.x), normal.z * 3.2);
  float cloud = noise(surfaceUv * vec2(2.1, 3.8) + vec2(uTime * 0.035, 0.0));
  cloud += noise(surfaceUv * vec2(4.7, 7.2) - vec2(uTime * 0.022, 0.0)) * 0.45;
  vec3 planetColor = mix(uPrimary * 0.12, uSecondary, diffuse * 0.78 + cloud * 0.18);
  planetColor += uAccent * fresnel * 0.68;

  vec2 tilted = rotate2d(-0.24) * q;
  float ringDistance = length(vec2(tilted.x, tilted.y * 4.0));
  float planetRing = ring(ringDistance, 0.34, 0.0035);
  planetRing += ring(ringDistance, 0.405, 0.0022) * 0.55;
  float ringDash = step(0.24, fract(atan(tilted.y * 4.0, tilted.x) * 5.0 + uTime * 0.08));
  planetRing *= 0.46 + ringDash * 0.54;

  float outerDistance = length(q * vec2(1.0, 1.75));
  float outerOrbit = ring(outerDistance, 0.47, 0.0018);
  float angle = atan(q.y * 1.75, q.x);
  outerOrbit *= step(0.38, fract(angle * 7.0 + uTime * 0.13));
  vec2 satellitePosition = vec2(cos(uTime * 0.34), sin(uTime * 0.34) / 1.75) * 0.47;
  float satellite = exp(-length(q - satellitePosition) * 120.0);

  vec2 gridUv = vUv * vec2(aspect * 22.0, 22.0);
  float gridX = 1.0 - smoothstep(0.012, 0.035, abs(fract(gridUv.x) - 0.5));
  float gridY = 1.0 - smoothstep(0.012, 0.035, abs(fract(gridUv.y) - 0.5));
  float grid = max(gridX, gridY) * 0.035;
  float crosshair = ring(length(q), 0.265, 0.0016);
  crosshair *= 0.3 + step(0.58, fract(angle * 10.0)) * 0.7;

  vec2 starCell = floor(vUv * vec2(aspect * 190.0, 120.0));
  float starSeed = hash21(starCell);
  float stars = step(0.994, starSeed) * (0.4 + 0.6 * sin(starSeed * 55.0 + uTime * 0.7));

  vec3 color = uBackground;
  color += uPrimary * grid;
  color += uAccent * stars * 0.65;
  color = mix(color, planetColor, sphere * uIntensity);
  color += mix(uPrimary, uAccent, fresnel) * atmosphere * 0.26 * uIntensity;
  color += uSecondary * planetRing * (tilted.y < 0.0 && sphere > 0.0 ? 0.12 : 0.9) * uIntensity;
  color += uPrimary * outerOrbit * 0.75 * uIntensity;
  color += uAccent * satellite * 1.55 * uIntensity;
  color += uPrimary * crosshair * 0.48 * uIntensity;
  color *= 1.0 - dot(vUv - 0.5, vUv - 0.5) * 0.52;
  gl_FragColor = vec4(color, 1.0);
}
`;

export function OrbitalBlueprint({
  children,
  className,
  color = "#3ccfff",
  secondaryColor = "#5670ff",
  accentColor = "#ffd98a",
  backgroundColor = "#02050c",
  speed = 1,
  intensity = 1,
  interactive = true,
  disabled = false,
}: OrbitalBlueprintProps) {
  const ref = useBackgroundShader(FRAGMENT, {
    speed, intensity, color, secondaryColor, accentColor, backgroundColor, interactive, disabled,
  });
  return (
    <div ref={ref} style={{ backgroundColor }} className={cn("relative isolate min-h-72 overflow-hidden", className)}>
      <div className="pointer-events-none relative z-10 min-h-[inherit]">{children}</div>
    </div>
  );
}

export default OrbitalBlueprint;
