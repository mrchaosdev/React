import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import { Color, type Group } from "three";
import { cn } from "@/lib/cn";
import { readToken, resolveColor } from "@/lib/colors";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const ARC_COUNT = 7;
/** Angular length of each arc, degrees — short enough to always read as a local "flight path", never a loop across the globe. */
const ARC_SPAN_DEG = 30;

function sphericalPoint(latDeg: number, lngDeg: number, radius: number): [number, number, number] {
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = lngDeg * (Math.PI / 180);
  return [
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
}

/** Spherical linear interpolation between two surface points, arched outward at the midpoint like a flight path. */
function greatCircleArc(
  a: [number, number, number],
  b: [number, number, number],
  radius: number,
  segments = 24,
  lift = 0.16,
): [number, number, number][] {
  const [ax, ay, az] = [a[0] / radius, a[1] / radius, a[2] / radius];
  const [bx, by, bz] = [b[0] / radius, b[1] / radius, b[2] / radius];
  const dot = Math.min(1, Math.max(-1, ax * bx + ay * by + az * bz));
  const theta = Math.acos(dot);
  const sinTheta = Math.sin(theta);
  const arc: [number, number, number][] = [];
  for (let s = 0; s <= segments; s++) {
    const t = s / segments;
    let x: number, y: number, z: number;
    if (sinTheta < 1e-3) {
      x = ax + (bx - ax) * t;
      y = ay + (by - ay) * t;
      z = az + (bz - az) * t;
    } else {
      const w1 = Math.sin((1 - t) * theta) / sinTheta;
      const w2 = Math.sin(t * theta) / sinTheta;
      x = w1 * ax + w2 * bx;
      y = w1 * ay + w2 * by;
      z = w1 * az + w2 * bz;
    }
    const bump = 1 + lift * Math.sin(Math.PI * t);
    arc.push([x * radius * bump, y * radius * bump, z * radius * bump]);
  }
  return arc;
}

/**
 * Deterministic set of short arcs spread around the sphere, like flight
 * paths between nearby cities. Built straight from spherical coordinates
 * rather than the dot lattice — the Fibonacci spiral's golden-angle step
 * means index-adjacent lattice points are not spatially adjacent, so
 * picking arc endpoints off lattice indices produced huge, wild loops.
 */
function buildArcs(radius: number): [number, number, number][][] {
  const arcs: [number, number, number][][] = [];
  for (let i = 0; i < ARC_COUNT; i++) {
    const lat = -55 + ((i * 47) % 110);
    const lng = (i / ARC_COUNT) * 360 + i * 19;
    const a = sphericalPoint(lat, lng, radius);
    const b = sphericalPoint(Math.max(-80, Math.min(80, lat + 16)), lng + ARC_SPAN_DEG, radius);
    arcs.push(greatCircleArc(a, b, radius));
  }
  return arcs;
}

export type GlobeProps = {
  className?: string;
  /** Dots on the sphere surface. */
  points?: number;
  radius?: number;
  color?: string;
  dotSize?: number;
  /** Radians per second while idle. */
  autoRotateSpeed?: number;
  /** Let the pointer drag-rotate it. */
  drag?: boolean;
};

/** Evenly spaced points on a sphere — no clustering at the poles. */
function fibonacciSphere(count: number, radius: number): Float32Array {
  const positions = new Float32Array(count * 3);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(count - 1, 1)) * 2;
    const ringRadius = Math.sqrt(Math.max(1 - y * y, 0));
    const theta = goldenAngle * i;
    positions[i * 3] = Math.cos(theta) * ringRadius * radius;
    positions[i * 3 + 1] = y * radius;
    positions[i * 3 + 2] = Math.sin(theta) * ringRadius * radius;
  }
  return positions;
}

function GlobePoints({
  points,
  radius,
  color,
  accentColor,
  dotSize,
  autoRotateSpeed,
  reduced,
}: {
  points: number;
  radius: number;
  color: string;
  accentColor: string;
  dotSize: number;
  autoRotateSpeed: number;
  reduced: boolean;
}) {
  const groupRef = useRef<Group>(null);
  const positions = useMemo(() => fibonacciSphere(points, radius), [points, radius]);

  // Gradient the dots from `color` at the equator to `accentColor` at the
  // poles, purely for depth — vertexColors is off by default on
  // pointsMaterial, so this needs its own buffer attribute.
  const colors = useMemo(() => {
    const base = new Color(color);
    const accent = new Color(accentColor);
    const out = new Float32Array(points * 3);
    for (let i = 0; i < points; i++) {
      const y = positions[i * 3 + 1] / radius;
      const mixed = base.clone().lerp(accent, Math.abs(y));
      out[i * 3] = mixed.r;
      out[i * 3 + 1] = mixed.g;
      out[i * 3 + 2] = mixed.b;
    }
    return out;
  }, [points, positions, radius, color, accentColor]);

  const arcs = useMemo(() => buildArcs(radius), [radius]);

  useFrame((_, delta) => {
    if (reduced || autoRotateSpeed === 0) return;
    if (groupRef.current) groupRef.current.rotation.y += delta * autoRotateSpeed;
  });

  return (
    <group ref={groupRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          size={dotSize}
          sizeAttenuation
          transparent
          opacity={0.9}
          fog
        />
      </points>
      {arcs.map((arc, index) => (
        <Line
          key={index}
          points={arc}
          color={accentColor}
          lineWidth={1}
          transparent
          opacity={0.35}
          fog
        />
      ))}
    </group>
  );
}

/**
 * Dot-matrix globe — points laid out with a Fibonacci sphere so density is
 * even at the poles instead of bunching up, auto-rotating with drag to
 * spin it further. The one component in the library that reaches for
 * Three.js: a sphere you can actually turn is the canonical case the
 * blueprint's dependency ladder carves out for it (§5) — everything else
 * here stays on CSS, Motion or canvas.
 *
 * Scene fog fades the far hemisphere on its own, for free — points there
 * are simply further from the camera, so they dim toward the background
 * colour without any per-frame visibility calculation.
 *
 * The `<Canvas>` only mounts once the globe scrolls into view and unmounts
 * once it scrolls back out, so the WebGL context and its render loop don't
 * exist at all while off-screen.
 */
export function Globe({
  className,
  points = 900,
  radius = 1.6,
  color,
  dotSize = 0.045,
  autoRotateSpeed = 0.15,
  drag = true,
}: GlobeProps) {
  const { ref, inView } = useInView<HTMLDivElement>({ margin: "200px", once: false });
  const reduced = useReducedMotion();
  const resolvedColor = resolveColor(color, "--primary", "#fbdd74");
  const accentColor = readToken("--secondary", "#4fc4cf");
  const backgroundToken = readToken("--background", "#181818");

  return (
    <div ref={ref} className={cn("relative size-full", className)}>
      {inView ? (
        <Canvas
          dpr={[1, 2]}
          // Distance is set so the sphere sits inside the frustum with room
          // to spare — any tighter and the outermost points on every side
          // get sheared off flat against the canvas edge.
          camera={{ position: [0, 0, radius * 3.25], fov: 42 }}
          gl={{ antialias: true, alpha: true }}
        >
          <fog attach="fog" args={[backgroundToken, radius * 2.5, radius * 4.6]} />
          <Suspense fallback={null}>
            <GlobePoints
              points={points}
              radius={radius}
              color={resolvedColor}
              accentColor={accentColor}
              dotSize={dotSize}
              autoRotateSpeed={autoRotateSpeed}
              reduced={reduced}
            />
          </Suspense>
          {drag ? (
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              enableDamping
              dampingFactor={0.08}
              rotateSpeed={0.5}
            />
          ) : null}
        </Canvas>
      ) : null}
    </div>
  );
}
