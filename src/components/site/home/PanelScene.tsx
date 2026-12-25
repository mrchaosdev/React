import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import { CircleGeometry, Color, type Group, InstancedMesh, type Material, Mesh, MeshBasicMaterial, type MeshStandardMaterial, type Object3D, Matrix4, Vector3 } from "three";
import { COLUMNS, ROWS, spell } from "./dots";

const SRC = `${import.meta.env.BASE_URL}models/panel.glb`;
const PARTS = ["Search", "Components", "Templates", "Knob", "Rocker"] as const;
type Part = (typeof PARTS)[number];
const SWEEP = 270;

export type PanelSceneProps = {
  dark: boolean;
  accent: string;
  /** Which of the knob's stops it is on, and how many there are. */
  stop: number;
  stops: number;
  word: string;
  reduced: boolean;
  onStop: (stop: number) => void;
  onRocker: () => void;
  onKey: (key: "Search" | "Components" | "Templates") => void;
};

function partOf(object: Object3D): Part | undefined {
  for (let item: Object3D | null = object; item; item = item.parent) {
    if (PARTS.includes(item.name as Part)) return item.name as Part;
  }
}

function Panel({ dark, accent, stop, stops, word, reduced, onStop, onRocker, onKey }: PanelSceneProps) {
  const { scene } = useGLTF(SRC);
  const { gl, camera, invalidate } = useThree();
  const holder = useRef<Group>(null);
  const pressed = useRef<Part | null>(null);
  const holding = useRef(false);
  const lean = useRef({ x: 0, y: 0 });
  const now = useRef({ x: 0, y: 0, knob: 0, rock: dark ? 1 : -1, wipe: 0, depth: { Search: 0, Components: 0, Templates: 0 } as Record<string, number>, shell: new Color(dark ? "#1d1c20" : "#f5f1ea"), accent: new Color(accent) });

  const { model, node, shell, tint, mark, paint, screen } = useMemo(() => {
    const model = scene.clone(true);
    const own: Record<string, MeshStandardMaterial> = {};
    model.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      const name = (child.material as Material).name;
      if (["Shell", "Accent", "Mark", "Paint"].includes(name)) child.material = own[name] ??= (child.material as MeshStandardMaterial).clone();
    });
    const node = Object.fromEntries(PARTS.map((name) => [name, model.getObjectByName(name)!])) as Record<Part, Object3D>;
    const screen = new InstancedMesh(new CircleGeometry(0.145, 14), new MeshBasicMaterial({ toneMapped: false }), COLUMNS * ROWS);
    const place = new Matrix4();
    for (let i = 0; i < COLUMNS * ROWS; i++) {
      // the model's face is the ground plane, so the screen lies on it: right is x, up is minus z
      place.makeRotationX(-Math.PI / 2).setPosition(-4.6 + ((i % COLUMNS) - (COLUMNS - 1) / 2) * 0.375, 0.27, -4.2 + (Math.floor(i / COLUMNS) - (ROWS - 1) / 2) * 0.375);
      screen.setMatrixAt(i, place);
      screen.setColorAt(i, new Color("#000"));
    }
    return { model, node, shell: own.Shell, tint: own.Accent, mark: own.Mark, paint: own.Paint, screen };
  }, [scene]);
  useEffect(() => () => {
    shell.dispose();
    tint.dispose();
    mark.dispose();
    paint.dispose();
    screen.geometry.dispose();
    (screen.material as Material).dispose();
    screen.dispose();
  }, [shell, tint, mark, paint, screen]);

  const lit = useMemo(() => spell(word), [word]);
  useEffect(() => {
    now.current.wipe = 0;
    invalidate();
  }, [lit, invalidate]);
  useEffect(() => invalidate(), [dark, accent, stop, invalidate]);

  useEffect(() => {
    const el = gl.domElement;
    const hold = (event: TouchEvent) => holding.current && event.cancelable && event.preventDefault();
    const move = (event: PointerEvent) => {
      if (reduced || event.pointerType !== "mouse") return;
      lean.current = { x: event.clientX / window.innerWidth - 0.5, y: event.clientY / window.innerHeight - 0.5 };
      invalidate();
    };
    el.addEventListener("touchstart", hold, { passive: false });
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      el.removeEventListener("touchstart", hold);
      window.removeEventListener("pointermove", move);
    };
  }, [gl, reduced, invalidate]);

  const down = (event: ThreeEvent<PointerEvent>) => {
    const part = partOf(event.object);
    if (!part) return;
    event.stopPropagation();
    pressed.current = part;
    holding.current = part === "Knob";
    invalidate();

    const box = gl.domElement.getBoundingClientRect();
    const middle = node.Knob.getWorldPosition(new Vector3()).project(camera);
    const cx = box.left + ((middle.x + 1) / 2) * box.width;
    const cy = box.top + ((1 - middle.y) / 2) * box.height;
    const angle = (e: { clientX: number; clientY: number }) => (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
    let last = angle(event);
    let turned = 0;
    let sent = stop;
    const from = { x: event.clientX, y: event.clientY };
    let still = true;

    const move = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 8) still = false;
      if (part !== "Knob") return;
      turned += ((angle(e) - last + 540) % 360) - 180;
      last = angle(e);
      const next = Math.min(stops - 1, Math.max(0, stop + Math.round(turned / (SWEEP / (stops - 1)))));
      if (next !== sent) onStop((sent = next));
    };
    const end = (e: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      pressed.current = null;
      holding.current = false;
      invalidate();
      if (e.type !== "pointerup" || !still) return;
      if (part === "Knob") onStop((stop + 1) % stops);
      else if (part === "Rocker") onRocker();
      else onKey(part);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  useFrame(({ viewport }, delta) => {
    const s = now.current;
    const dt = Math.min(delta, 0.05);
    let moving = false;
    const ease = (from: number, to: number, rate: number) => {
      const next = reduced || Math.abs(to - from) < 0.001 ? to : from + (to - from) * (1 - Math.exp(-dt * rate));
      if (next !== to) moving = true;
      return next;
    };
    s.x = ease(s.x, lean.current.x, 4);
    s.y = ease(s.y, lean.current.y, 4);
    s.knob = ease(s.knob, stop / (stops - 1), 14);
    s.rock = ease(s.rock, dark ? 1 : -1, 18);
    for (const key of ["Search", "Components", "Templates"] as const) {
      s.depth[key] = ease(s.depth[key], pressed.current === key ? 1 : 0, 26);
      node[key].position.y = -1.05 * s.depth[key];
    }
    node.Knob.rotation.y = ((0.5 - s.knob) * SWEEP * Math.PI) / 180;
    node.Rocker.rotation.z = -s.rock * 0.16;

    const mixInto = (colour: Color, to: Color) => colour.setRGB(ease(colour.r, to.r, 9), ease(colour.g, to.g, 9), ease(colour.b, to.b, 9));
    shell.color.copy(mixInto(s.shell, new Color(dark ? "#1d1c20" : "#f5f1ea")));
    mark.color.set(dark ? "#f4f2ee" : "#29272c");
    tint.color.copy(mixInto(s.accent, new Color(accent)));
    // lettering printed on the accent colour: dark on a pale one, light on a deep one
    paint.color.set(s.accent.r * 0.21 + s.accent.g * 0.72 + s.accent.b * 0.07 > 0.3 ? "#1d1c20" : "#f4f2ee");

    s.wipe = reduced ? COLUMNS : Math.min(COLUMNS, s.wipe + dt * 130);
    if (s.wipe < COLUMNS) moving = true;
    const bright = s.accent.clone().lerp(new Color("#fff"), 0.25);
    const dim = new Color("#17171a");
    const edge = new Color("#fff");
    for (let i = 0; i < lit.length; i++) {
      const x = i % COLUMNS;
      if (x > s.wipe) continue;
      screen.setColorAt(i, s.wipe < COLUMNS && x > s.wipe - 2 ? edge : lit[i] ? bright : dim);
    }
    screen.instanceColor!.needsUpdate = true;

    const wide = viewport.width / viewport.height > 1.15;
    holder.current!.rotation.set((wide ? 0.98 : 1.1) + s.y * 0.14, 0, wide ? -0.09 - s.x * 0.05 : 0);
    holder.current!.scale.setScalar(Math.min((viewport.width * 0.88) / 33, (viewport.height * 0.86) / 18));
    if (moving) invalidate();
  });

  return (
    <group ref={holder}>
      <primitive
        object={model}
        onPointerDown={down}
        onPointerMove={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          gl.domElement.style.cursor = partOf(event.object) ? "pointer" : "";
        }}
        onPointerOut={() => (gl.domElement.style.cursor = "")}
      />
      <primitive object={screen} />
    </group>
  );
}

export function PanelScene(props: PanelSceneProps) {
  return (
    <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0, 80], fov: 24, near: 10, far: 200 }} className="touch-pan-y!">
      <Suspense fallback={null}>
        <Panel {...props} />
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#77767a"]} />
          <Lightformer intensity={5} position={[-4, 9, 3]} rotation-x={Math.PI / 2} scale={[12, 5, 1]} />
          <Lightformer intensity={2.4} position={[-9, 1, 6]} rotation-y={Math.PI / 2} scale={[8, 5, 1]} />
          <Lightformer intensity={2.6} position={[9, 4, 4]} rotation-y={-Math.PI / 2} scale={[3, 9, 1]} />
        </Environment>
        <directionalLight position={[-20, 40, 40]} intensity={1.1} />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(SRC);
