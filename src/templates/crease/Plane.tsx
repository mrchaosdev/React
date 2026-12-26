import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Sheet, creaseLines, dart } from "./fold";
import type { Paper } from "./papers";

const FOV = 32;
const DISTANCE = 1 / Math.tan((FOV * Math.PI) / 360);
const FACE = "Special Gothic Expanded One";

/** Where the sheet is. x and y run from -1 to 1 across the window. */
type Pose = { x: number; y: number; size: number; turn: number; lean: number; swing: number; fold: number };
type Stop = Pose & { at: number };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

function poseAt(stops: Stop[], y: number): Pose {
  const next = stops.findIndex((stop) => stop.at > y);
  if (next === 0) return stops[0];
  if (next < 0) return stops[stops.length - 1];
  const [a, b] = [stops[next - 1], stops[next]];
  const t = smooth((y - a.at) / Math.max(1, b.at - a.at));
  return {
    x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), size: mix(a.size, b.size, t),
    turn: mix(a.turn, b.turn, t), lean: mix(a.lean, b.lean, t), swing: mix(a.swing, b.swing, t), fold: mix(a.fold, b.fold, t),
  };
}

/** The scroll positions are read from the page, so sections can grow without breaking the flight. */
function route(upright: boolean, wide: boolean): Stop[] {
  const top = (id: string) => {
    const el = document.getElementById(id);
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  };
  const vh = window.innerHeight;
  const start = upright ? 90 : 0;
  const page: Pose = { x: 0, y: 0, size: 1, turn: start, lean: 0, swing: 0, fold: 0 };
  const table: Pose = wide ? { ...page, x: 0.34, y: -0.02, size: 0.56, turn: start + (upright ? 0 : 7) } : { ...page, y: 0.26, size: upright ? 0.5 : 0.62, turn: start - 4 };
  const run = top("papers") - vh;
  const seen = (id: string, share: number) => top(id) - vh * share;
  const near = wide ? 1 : 0.78;
  return [
    { ...page, at: vh * 0.1 },
    { ...table, at: run * 0.2 },
    { ...table, fold: 1, turn: table.turn - 5, at: run * 0.36 },
    { ...table, fold: 2, turn: table.turn + 4, at: run * 0.52 },
    { ...table, fold: 3, lean: -48, swing: -16, turn: upright ? 40 : 10, at: run * 0.68 },
    { ...table, fold: 4, lean: -48, swing: -26, turn: upright ? 24 : 12, at: run * 0.84 },
    { ...table, fold: 4, lean: -52, swing: -22, turn: 16, at: run * 0.95 },
    // Off, over the top corner and back in from the left.
    { x: 1.7, y: 1.1, size: 0.5 * near, fold: 4, turn: 34, lean: -58, swing: -8, at: seen("papers", 0.45) },
    { x: -1.6, y: 0.3, size: 0.3 * near, fold: 4, turn: -8, lean: -62, swing: 0, at: seen("papers", 0.44) },
    { x: -1.6, y: 0.75, size: 0.36 * near, fold: 4, turn: -14, lean: -40, swing: -20, at: seen("folds", 0.95) },
    { x: 1.7, y: -0.1, size: 0.5 * near, fold: 4, turn: -20, lean: -66, swing: -30, at: seen("folds", 0.5) },
    { x: -1.7, y: 0.9, size: 0.4 * near, fold: 4, turn: -30, lean: -50, swing: -10, at: seen("folds", 0.49) },
    { x: -1.7, y: 0.9, size: 0.4 * near, fold: 4, turn: -30, lean: -50, swing: -10, at: document.documentElement.scrollHeight - vh * 1.55 },
    { x: wide ? 0.52 : 0.2, y: wide ? 0.42 : 0.62, size: 0.52 * near, fold: 4, turn: 6, lean: -54, swing: -24, at: document.documentElement.scrollHeight - vh },
  ];
}

/** Prints the first screen onto the sheet, line breaks and all. */
function useCover(lines: string[], paper: Paper, width: number, height: number) {
  const { texture, canvas } = useMemo(() => {
    const canvas = document.createElement("canvas");
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return { canvas, texture };
  }, []);
  useEffect(() => {
    let live = true;
    const draw = () => {
      const scale = Math.min(2, window.devicePixelRatio || 1);
      const [w, h] = [Math.round(width * scale), Math.round(height * scale)];
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; texture.dispose(); }
      const ink = canvas.getContext("2d");
      if (!ink) return;
      ink.fillStyle = paper.front;
      ink.fillRect(0, 0, w, h);
      // Where to fold. The nose is on the right, or at the top of a tall page.
      const tall = height > width;
      ink.globalAlpha = 0.4;
      ink.strokeStyle = paper.on;
      ink.lineWidth = 1.5 * scale;
      ink.setLineDash([9 * scale, 9 * scale]);
      for (const line of creaseLines(tall ? dart(2, (2 * width) / height) : dart((2 * width) / height, 2))) {
        const [a, b] = line.map(([x, y]) => (tall ? [(1 - y) * w, (1 - x) * h] : [x * w, (1 - y) * h]));
        ink.beginPath();
        ink.moveTo(a[0], a[1]);
        ink.lineTo(b[0], b[1]);
        ink.stroke();
      }
      ink.globalAlpha = 1;
      ink.fillStyle = paper.on;
      ink.font = `100px "${FACE}", sans-serif`;
      const margin = (width < 700 ? 20 : 40) * scale;
      const widest = Math.max(...lines.map((line) => ink.measureText(line).width)) / 100;
      const room = h - (width < 700 ? 330 : 250) * scale;
      const size = Math.min((w - margin * 2) / widest, room / (lines.length * 0.94));
      ink.font = `${size}px "${FACE}", sans-serif`;
      ink.textBaseline = "alphabetic";
      lines.forEach((line, i) => ink.fillText(line, margin - size * 0.03, 84 * scale + size * (0.8 + i * 0.94)));
      texture.needsUpdate = true;
    };
    draw();
    // The stylesheet can arrive after us, and load() finds nothing until it has.
    const wait = async (tries: number) => {
      const faces = await document.fonts.load(`40px "${FACE}"`).catch(() => []);
      if (!live) return;
      if (faces.length) draw();
      else if (tries) setTimeout(() => void wait(tries - 1), 150);
    };
    void wait(40);
    return () => { live = false; };
  }, [canvas, texture, lines, paper, width, height]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function Flyer({ lines, paper, still }: { lines: string[]; paper: Paper; still: boolean }) {
  const { size, invalidate } = useThree();
  const group = useRef<THREE.Group>(null);
  const shade = useRef<THREE.Group>(null);
  const aspect = size.width / size.height;
  const upright = aspect < 1;
  const long = upright ? 2 : 2 * aspect;
  const short = upright ? 2 * aspect : 2;
  const sheet = useMemo(() => new Sheet(dart(long, short), upright), [long, short, upright]);
  useEffect(() => () => sheet.geometry.dispose(), [sheet]);
  const cover = useCover(lines, paper, size.width, size.height);
  const stops = useRef<Stop[]>([]);
  const now = useRef<Pose | null>(null);

  useEffect(() => {
    const read = () => { stops.current = route(upright, size.width >= 900); invalidate(); };
    read();
    const watch = new ResizeObserver(read);
    watch.observe(document.body);
    return () => watch.disconnect();
  }, [upright, size, invalidate]);

  useFrame(({ clock }, delta) => {
    if (!group.current || !shade.current || !stops.current.length) return;
    const want = poseAt(stops.current, window.scrollY);
    const last = now.current ?? want;
    // Crossing the page unseen is a jump, not a flight.
    const jump = Math.abs(want.x - last.x) > 2.4 && Math.abs(last.x) > 1.2;
    const k = still || jump ? 1 : 1 - Math.exp(-delta * 9);
    const pose = Object.fromEntries((Object.keys(want) as (keyof Pose)[]).filter((key) => key in last).map((key) => [key, mix(last[key], want[key], k)])) as Pose;
    now.current = pose;
    const inAir = still ? 0 : smooth(Math.min(1, Math.max(0, pose.fold - 3)));
    const t = clock.elapsedTime;
    const bank = Math.max(-28, Math.min(28, (want.x - last.x) * 60)) * inAir;
    const rad = Math.PI / 180;
    group.current.position.set(pose.x * aspect, pose.y + Math.sin(t * 1.3) * 0.02 * inAir, 0);
    group.current.scale.setScalar(pose.size);
    group.current.rotation.set((pose.lean + bank + Math.sin(t * 0.9) * 3 * inAir) * rad, pose.swing * rad, (pose.turn + Math.sin(t * 1.1) * 1.5 * inAir) * rad, "ZYX");
    sheet.fold(pose.fold, group.current.quaternion);

    const lift = Math.min(1, (1 - pose.size) * 3);
    shade.current.visible = lift > 0.01;
    shade.current.position.set(group.current.position.x + 0.05 * lift + 0.05 * inAir, group.current.position.y - 0.07 * lift - 0.22 * inAir, -0.6);
    shade.current.scale.set(1, 1, 0.0001);
    shade.current.children[0].quaternion.copy(group.current.quaternion);
    shade.current.children[0].scale.setScalar(pose.size);
  });

  return (
    <>
      <group ref={shade}>
        <mesh geometry={sheet.geometry} frustumCulled={false}>
          <meshBasicMaterial color="#1d1b20" transparent opacity={0.13} side={THREE.DoubleSide} depthWrite={false} stencilWrite stencilFunc={THREE.EqualStencilFunc} stencilRef={0} stencilZPass={THREE.IncrementStencilOp} />
        </mesh>
      </group>
      <group ref={group}>
        <mesh geometry={sheet.geometry} frustumCulled={false}><meshBasicMaterial map={cover} vertexColors toneMapped={false} /></mesh>
        <mesh geometry={sheet.geometry} frustumCulled={false}><meshBasicMaterial color={paper.back} vertexColors toneMapped={false} side={THREE.BackSide} /></mesh>
      </group>
    </>
  );
}

/** The first screen is a sheet of paper. Scrolling folds it, throws it, and lands it at the foot of the page. */
export function Plane({ lines, paper, still, host }: { lines: string[]; paper: Paper; still: boolean; host: RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={host} aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <Canvas flat dpr={[1, 2]} camera={{ fov: FOV, position: [0, 0, DISTANCE], near: 0.6, far: 8 }} gl={{ antialias: true, alpha: true, stencil: true }}>
        <Flyer lines={lines} paper={paper} still={still} />
      </Canvas>
    </div>
  );
}
