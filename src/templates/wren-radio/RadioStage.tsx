import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import type { MotionValue } from "motion/react";
import { Color, type Group, type Material, Mesh, type MeshStandardMaterial, type Object3D, Vector3 } from "three";

const SRC = `${import.meta.env.BASE_URL}models/radio.glb`;
export const LOW = 88;
export const HIGH = 108;

/** Where the radio sits as the page scrolls. x and y are shares of the view, size is its width as a share. */
type Pose = { at: number; yaw: number; pitch: number; x: number; y: number; size: number };
const WIDE: Pose[] = [
  { at: 0, yaw: -26, pitch: 10, x: 0, y: -0.11, size: 0.54 },
  { at: 0.3, yaw: -7, pitch: 3, x: 0.16, y: -0.05, size: 0.58 },
  { at: 0.38, yaw: -7, pitch: 3, x: 0.16, y: -0.05, size: 0.58 },
  { at: 0.62, yaw: 156, pitch: 10, x: -0.21, y: -0.06, size: 0.5 },
  { at: 0.71, yaw: 156, pitch: 10, x: -0.21, y: -0.06, size: 0.5 },
  { at: 1, yaw: 328, pitch: 12, x: 0.21, y: -0.06, size: 0.48 },
];
const TALL: Pose[] = [
  { at: 0, yaw: -24, pitch: 9, x: 0, y: -0.02, size: 0.86 },
  { at: 0.3, yaw: 0, pitch: 3, x: -0.15, y: 0.23, size: 1.14 },
  { at: 0.38, yaw: 0, pitch: 3, x: -0.15, y: 0.23, size: 1.14 },
  { at: 0.62, yaw: 156, pitch: 10, x: 0, y: 0.2, size: 0.76 },
  { at: 0.71, yaw: 156, pitch: 10, x: 0, y: 0.2, size: 0.76 },
  { at: 1, yaw: 332, pitch: 12, x: 0, y: 0.28, size: 0.6 },
];

function poseAt(poses: Pose[], p: number): Pose {
  const i = Math.max(1, poses.findIndex((pose) => pose.at >= p));
  const [a, b] = [poses[i - 1], poses[i]];
  const t = Math.min(1, Math.max(0, (p - a.at) / (b.at - a.at)));
  const e = t * t * (3 - 2 * t);
  const mix = (key: keyof Pose) => a[key] + (b[key] - a[key]) * e;
  return { at: p, yaw: mix("yaw"), pitch: mix("pitch"), x: mix("x"), y: mix("y"), size: mix("size") };
}

export type RadioStageProps = {
  progress: MotionValue<number>;
  colour: string;
  station: number;
  volume: number;
  on: boolean;
  reduced: boolean;
  onStation: (at: number) => void;
  onPower: () => void;
};

function Radio({ progress, colour, station, volume, on, reduced, onStation, onPower }: RadioStageProps) {
  const { scene } = useGLTF(SRC);
  const { gl, invalidate, camera } = useThree();
  const holder = useRef<Group>(null);
  const eased = useRef({ p: progress.get(), drag: 0, tilt: 0, dial: 0, on: 0, colour: new Color(colour) });
  const drag = useRef({ x: 0, y: 0, held: false });

  const { model, node, shell, lamp } = useMemo(() => {
    const model = scene.clone(true);
    const node = (name: string) => model.getObjectByName(name) as Object3D;
    let shell!: MeshStandardMaterial;
    let lamp!: MeshStandardMaterial;
    model.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      const name = (child.material as Material).name;
      if (name === "Shell") child.material = shell = (child.material as MeshStandardMaterial).clone();
      if (name === "Lamp") child.material = lamp = (child.material as MeshStandardMaterial).clone();
    });
    return { model, node: { dial: node("Dial"), volume: node("Volume"), lever: node("Switch"), aerial: node("Aerial") }, shell, lamp };
  }, [scene]);
  useEffect(() => () => { shell.dispose(); lamp.dispose(); }, [shell, lamp]);

  useEffect(() => progress.on("change", () => invalidate()), [progress, invalidate]);
  useEffect(() => invalidate(), [colour, station, volume, on, invalidate]);

  // turning the whole radio by hand; it swings back when let go
  useEffect(() => {
    const el = gl.domElement;
    const down = (event: PointerEvent) => {
      if (!drag.current.held) drag.current = { x: event.clientX, y: event.clientY, held: true };
    };
    const move = (event: PointerEvent) => {
      if (!drag.current.held || turning.current) return;
      goal.current.yaw = (event.clientX - drag.current.x) * 0.55;
      goal.current.pitch = Math.max(-35, Math.min(35, (event.clientY - drag.current.y) * 0.3));
      invalidate();
    };
    const up = () => {
      drag.current.held = false;
      goal.current = { yaw: 0, pitch: 0 };
      invalidate();
    };
    // pointerdown has already said whether a finger is on the dial; if so, do not let the page scroll
    const hold = (event: TouchEvent) => turning.current && event.cancelable && event.preventDefault();
    el.addEventListener("touchstart", hold, { passive: false });
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("touchstart", hold);
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [gl, invalidate]);
  const goal = useRef({ yaw: 0, pitch: 0 });
  const turning = useRef(false);

  // the dial follows the angle of the pointer round its centre
  const grab = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    turning.current = true;
    const box = gl.domElement.getBoundingClientRect();
    const middle = node.dial.getWorldPosition(new Vector3()).project(camera);
    const cx = box.left + ((middle.x + 1) / 2) * box.width;
    const cy = box.top + ((1 - middle.y) / 2) * box.height;
    const angle = (x: number, y: number) => (Math.atan2(y - cy, x - cx) * 180) / Math.PI;
    let last = angle(event.clientX, event.clientY);
    let value = station;
    const move = (e: PointerEvent) => {
      const now = angle(e.clientX, e.clientY);
      value += ((((now - last + 540) % 360) - 180) / 270) * (HIGH - LOW);
      value = Math.min(HIGH, Math.max(LOW, value));
      last = now;
      onStation(Math.round(value * 10) / 10);
    };
    const up = () => {
      turning.current = false;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  useFrame(({ viewport }, delta) => {
    const now = eased.current;
    const k = reduced ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 8);
    let moving = false;
    const ease = (from: number, to: number) => {
      const next = Math.abs(to - from) < 0.0006 ? to : from + (to - from) * k;
      if (next !== to) moving = true;
      return next;
    };
    now.p = ease(now.p, progress.get());
    now.drag = ease(now.drag, goal.current.yaw);
    now.tilt = ease(now.tilt, goal.current.pitch);
    now.on = ease(now.on, on ? 1 : 0);
    const target = new Color(colour);
    const c = now.colour;
    c.setRGB(ease(c.r, target.r), ease(c.g, target.g), ease(c.b, target.b));

    const pose = poseAt(viewport.width > viewport.height ? WIDE : TALL, now.p);
    const group = holder.current!;
    group.rotation.set(((pose.pitch + now.tilt) * Math.PI) / 180, ((pose.yaw + now.drag) * Math.PI) / 180, 0);
    group.position.set(pose.x * viewport.width, pose.y * viewport.height, 0);
    // a short wide window must not cut the case off
    group.scale.setScalar(Math.min((pose.size * viewport.width) / 26, ((pose.size > 0.55 && viewport.width > viewport.height ? 0.92 : 0.6) * viewport.height) / 18));

    node.dial.rotation.z = -(((station - 98) / (HIGH - LOW)) * 270 * Math.PI) / 180;
    node.volume.rotation.z = -((volume - 0.5) * 270 * Math.PI) / 180;
    node.lever.position.x = 8.2 + now.on * 0.72;
    node.aerial.scale.y = 0.2 + now.on * 0.8;
    node.aerial.rotation.z = -0.5 * now.on;
    shell.color.copy(c);
    lamp.emissive.set("#ff3b0a");
    lamp.emissiveIntensity = now.on * 1.2;
    if (moving) invalidate();
  });

  return (
    <group ref={holder}>
      <primitive
        object={model}
        onPointerDown={(event: ThreeEvent<PointerEvent>) => {
          for (let item: Object3D | null = event.object; item; item = item.parent) {
            if (item.name === "Dial") return grab(event);
            if (item.name === "Switch") return onPower();
          }
        }}
        onPointerMove={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          let name = "";
          for (let item: Object3D | null = event.object; item; item = item.parent) if (["Dial", "Switch"].includes(item.name)) name = item.name;
          gl.domElement.style.cursor = name === "Switch" ? "pointer" : "grab";
        }}
      />
    </group>
  );
}

export function RadioStage(props: RadioStageProps) {
  return (
    <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0, 90], fov: 26, near: 10, far: 300 }} className="touch-pan-y!" aria-label="A table radio you can turn, tune and switch on" role="img">
      <Suspense fallback={null}>
        <Radio {...props} />
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#8d8a86"]} />
          <Lightformer intensity={4.5} position={[-3, 9, 4]} rotation-x={Math.PI / 2} scale={[14, 6, 1]} />
          <Lightformer intensity={3} position={[-9, 2, 5]} rotation-y={Math.PI / 2} scale={[8, 6, 1]} />
          <Lightformer intensity={2} position={[9, 1, 6]} rotation-y={-2.2} scale={[2, 10, 1]} />
          <Lightformer intensity={1.2} position={[0, 1, 12]} rotation-y={Math.PI} scale={[12, 5, 1]} />
        </Environment>
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(SRC);
