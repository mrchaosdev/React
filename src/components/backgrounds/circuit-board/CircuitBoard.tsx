import type { ReactNode } from "react";
import { useBackgroundShader } from "@/hooks/useBackgroundShader";
import { cn } from "@/lib/cn";

export type CircuitBoardProps = {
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
  p = fract(p * vec2(234.34, 435.35));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float line(float value, float width) {
  return 1.0 - smoothstep(width, width * 2.7, abs(value));
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 board = vUv * vec2(aspect * 9.0, 9.0);
  vec2 id = floor(board);
  vec2 cell = fract(board) - 0.5;
  float seed = hash21(id);
  float seedB = hash21(id + 19.7);

  float horizontal = line(cell.y, 0.018) * step(0.24, seed);
  float vertical = line(cell.x, 0.018) * step(seedB, 0.72);
  float cornerA = line(length(cell - vec2(0.5, -0.5)) - 0.5, 0.016) * step(0.68, seed);
  float cornerB = line(length(cell - vec2(-0.5, 0.5)) - 0.5, 0.016) * step(seed, 0.32);
  float traces = max(max(horizontal, vertical), max(cornerA, cornerB));

  float node = 1.0 - smoothstep(0.055, 0.095, length(cell));
  node *= step(0.74, hash21(id * 2.31));
  float socket = (1.0 - smoothstep(0.12, 0.15, length(cell))) - node * 0.8;
  socket *= step(0.86, seedB);

  float pulseX = exp(-pow(abs(fract(board.x * 0.075 - uTime * 0.22 + seedB) - 0.5) * 13.0, 2.0));
  float pulseY = exp(-pow(abs(fract(board.y * 0.075 + uTime * 0.17 + seed) - 0.5) * 13.0, 2.0));
  float pulse = horizontal * pulseX + vertical * pulseY;

  vec2 pointerBoard = uPointer * vec2(aspect * 9.0, 9.0);
  float proximity = exp(-length(id + 0.5 - pointerBoard) * 0.48);
  float scan = exp(-pow((vUv.y - fract(uTime * 0.055)) * 18.0, 2.0));
  float microGrid = line(fract(board.x * 0.25) - 0.5, 0.008) + line(fract(board.y * 0.25) - 0.5, 0.008);

  vec3 color = uBackground;
  color += uPrimary * traces * (0.18 + proximity * 0.55) * uIntensity;
  color += uSecondary * (node * (0.7 + proximity) + socket * 0.3) * uIntensity;
  color += uAccent * pulse * 1.6 * uIntensity;
  color += mix(uPrimary, uSecondary, vUv.x) * scan * (traces + node) * 0.72 * uIntensity;
  color += uPrimary * microGrid * 0.025;
  color += proximity * uSecondary * 0.025;
  float vignette = 1.0 - dot(vUv - 0.5, vUv - 0.5) * 0.78;
  gl_FragColor = vec4(color * vignette, 1.0);
}
`;

export function CircuitBoard({
  children,
  className,
  color = "#26f7a4",
  secondaryColor = "#31a7ff",
  accentColor = "#efff94",
  backgroundColor = "#020908",
  speed = 1,
  intensity = 0.9,
  interactive = true,
  disabled = false,
}: CircuitBoardProps) {
  const ref = useBackgroundShader(FRAGMENT, {
    speed, intensity, color, secondaryColor, accentColor, backgroundColor, interactive, disabled,
  });
  return (
    <div ref={ref} style={{ backgroundColor }} className={cn("relative isolate min-h-72 overflow-hidden", className)}>
      <div className="pointer-events-none relative z-10 min-h-[inherit]">{children}</div>
    </div>
  );
}

export default CircuitBoard;
