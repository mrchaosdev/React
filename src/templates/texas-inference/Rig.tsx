import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import { Box3, Color, MathUtils, Mesh, type MeshStandardMaterial, type Object3D, type PerspectiveCamera, Vector3 } from "three";
import { GPU_GB, STEPS } from "./facts";

const SRC = `${import.meta.env.BASE_URL}models/server.glb`;
useGLTF.preload(SRC);

type Triple = [number, number, number];
const REST: Triple = [0, 0, 0];

/** One shot per stop: closed, the five steps, then the board from above for the calculator. */
const SHOTS: { from: Triple; at: Triple; shift: number }[] = [
  { from: [-1.35, 0.5, 1.95], at: [0, 0.17, 0], shift: 0.1 },
  { from: [-2.0, 1.5, 2.75], at: [0, 0.46, 0], shift: 0.17 },
  { from: [-0.85, 1.45, 1.15], at: [0, 0.8, -0.08], shift: 0.19 },
  { from: [0.75, 1.3, 1.7], at: [-0.03, 0.74, 0.34], shift: 0.17 },
  { from: [-1.0, 1.15, 1.3], at: [0, 0.22, -0.08], shift: 0.19 },
  { from: [-0.7, 1.45, 1.05], at: [0, 0.06, 0], shift: 0.19 },
  { from: [-0.42, 1.75, 0.78], at: [0, 0.12, -0.06], shift: 0.2 },
];

/** Where each part has moved to at each stop, in metres from its place. */
const GONE = 2.6;
const MOVES: Record<string, Triple[]> = {
  TopCover: [REST, [0, 0.72, 0], [0, 1.5, 0], [0, GONE, 0], [0, GONE, 0], [0, GONE, 0], [0, GONE, 0]],
  CPU_Tray: [REST, [0, 0.36, 0], [0, 0.4, 0], [0, 0.42, 0], [0, 2, 0], [0, 2, 0], [0, 2, 0]],
  TPM_Module: [REST, [0, 0.36, 0], [0, 0.4, 0], [0, 0.56, 0], [0, 2, 0], [0, 2, 0], [0, 2, 0]],
  CPU_Heatsink_0: [REST, [0, 0.44, 0], [0, 0.62, 0], [0, 0.42, 0], [0, 2.1, 0], [0, 2.1, 0], [0, 2.1, 0]],
  CPU_Heatsink_1: [REST, [0, 0.44, 0], [0, 0.62, 0], [0, 0.42, 0], [0, 2.1, 0], [0, 2.1, 0], [0, 2.1, 0]],
  Storage_E1S: [REST, [0, 0.36, 0.16], [0, 0.4, 0.05], [0, 0.42, 0.24], [0, 2, 0.2], [0, 2, 0.2], [0, 2, 0.2]],
  PSU_Bank: [REST, [0, 0.36, -0.28], [0, 0.4, -0.3], [0, 0.42, -0.3], [0, 2, -0.3], [0, 2, -0.3], [0, 2, -0.3]],
  Fan_Wall: [REST, [0, 0, -0.26], [0, 0, -0.26], [0, 0, -0.26], [0, 0, -0.26], [0, 0, -0.26], [0, 0, -0.26]],
  Front_Grille: [REST, [0, 0, 0.24], [0, 0, 0.24], [0, 0, 0.3], [0, -0.05, 0.9], [0, -0.1, 1.6], [0, -0.1, 1.6]],
  NVSwitch_Heatsinks: [REST, REST, REST, REST, REST, [0, 0.16, 0], REST],
};
for (let i = 0; i < 8; i++) {
  const lift = 0.13 + (i % 4) * 0.035;
  MOVES[`GPU_Heatsink_${i}`] = [REST, REST, REST, REST, [0, lift, 0], [0, 1.95, 0], REST];
}

export type RigProps = {
  /** Scroll position in stops, 0 to 6. Read every frame, never causes a render. */
  stop: RefObject<number>;
  /** GB of model to spread over the GPUs. */
  load: number;
  tags: RefObject<(HTMLElement | null)[]>;
  wake: RefObject<() => void>;
  onReady: () => void;
  calm: boolean;
};

const TAGS = STEPS.flatMap((step, i) => step.tags.map((tag) => ({ ...tag, stop: i + 1 })));

function Server({ stop, load, tags, wake, onReady, calm }: RigProps) {
  const { scene } = useGLTF(SRC);
  const { invalidate, camera, size } = useThree();
  const view = useRef({ at: stop.current, shift: 0.1, fill: Array<number>(8).fill(0), turn: 0, pointer: 0 });

  const { model, parts, hot, tops } = useMemo(() => {
    const model = scene.clone(true);
    model.getObjectByName("Firewall_Appliance")?.removeFromParent();
    const led = new Color("#ff5b22");
    const hot: MeshStandardMaterial[][] = Array.from({ length: 8 }, () => []);
    model.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      const material = child.material as MeshStandardMaterial;
      // the finned parts read as one black block at this size, so they get a little lighter
      if (material.name === "Titanium_Dark" && !material.userData.lit) {
        material.userData.lit = true;
        material.color.multiplyScalar(1.4);
      }
      if (material.name === "Accent_LED") {
        child.material = material.clone();
        (child.material as MeshStandardMaterial).color.copy(led);
        (child.material as MeshStandardMaterial).emissive.copy(led);
      }
      for (let item: Object3D | null = child; item; item = item.parent) {
        const gpu = /^GPU_Heatsink_(\d)/.exec(item.name);
        if (!gpu) continue;
        const own = material.clone();
        own.userData.cold = own.color.clone();
        child.material = own;
        hot[Number(gpu[1])].push(own);
        break;
      }
    });
    const parts = Object.keys(MOVES).map((name) => {
      const node = model.getObjectByName(name)!;
      return { node, rest: node.position.clone(), path: MOVES[name] };
    });
    model.updateMatrixWorld(true);
    const tops = TAGS.map((tag) => {
      const node = model.getObjectByName(tag.node)!;
      const box = new Box3().setFromObject(node);
      const top = box.getCenter(new Vector3()).setY(box.max.y);
      return { node, offset: top.sub(node.position) };
    });
    return { model, parts, hot, tops };
  }, [scene]);

  useEffect(() => {
    wake.current = invalidate;
    onReady();
    invalidate();
  }, [invalidate, onReady, wake]);
  useEffect(() => invalidate(), [invalidate, load]);
  useEffect(() => {
    if (calm) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      view.current.pointer = event.clientX / window.innerWidth - 0.5;
      invalidate();
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [calm, invalidate]);

  const scratch = useMemo(() => ({ from: new Vector3(), at: new Vector3(), a: new Vector3(), b: new Vector3(), heat: new Color("#ff4a0d") }), []);

  useFrame((_, delta) => {
    const now = view.current;
    const dt = Math.min(delta, 0.05);
    now.at = calm ? stop.current : MathUtils.damp(now.at, stop.current, 7, dt);
    now.turn = MathUtils.damp(now.turn, now.pointer, 4, dt);
    const low = Math.min(SHOTS.length - 2, Math.floor(now.at));
    const mix = MathUtils.smootherstep(now.at - low, 0, 1);

    for (const { node, rest, path } of parts) {
      scratch.a.set(...path[low]).lerp(scratch.b.set(...path[low + 1]), mix);
      node.position.copy(rest).add(scratch.a);
      node.visible = scratch.a.y < 1.9;
    }

    const lens = camera as PerspectiveCamera;
    const tall = size.width < 1024;
    scratch.from.set(...SHOTS[low].from).lerp(scratch.b.set(...SHOTS[low + 1].from), mix);
    scratch.at.set(...SHOTS[low].at).lerp(scratch.b.set(...SHOTS[low + 1].at), mix);
    // stand further back when the frame is narrow
    const aspect = size.width / size.height;
    const back = tall ? Math.max(1.15, 1.12 / aspect) : Math.max(1, 1.5 / aspect);
    lens.position.copy(scratch.from).sub(scratch.at).multiplyScalar(back).applyAxisAngle(lens.up, -now.turn * 0.22).add(scratch.at);
    lens.lookAt(scratch.at);
    const shift = MathUtils.lerp(SHOTS[low].shift, SHOTS[low + 1].shift, mix);
    lens.setViewOffset(size.width, size.height, tall ? 0 : -size.width * shift, tall ? -size.height * 0.12 * Math.max(0, 1 - now.at * 2) : 0, size.width, size.height);

    let busy = Math.abs(now.at - stop.current) > 0.0008 || Math.abs(now.turn - now.pointer) > 0.0008;
    const reach = MathUtils.clamp((now.at - 5.4) * 2.5, 0, 1);
    for (let i = 0; i < 8; i++) {
      const goal = MathUtils.clamp((load - i * GPU_GB) / GPU_GB, 0, 1);
      now.fill[i] = calm ? goal : MathUtils.damp(now.fill[i], goal, 9, dt);
      if (Math.abs(now.fill[i] - goal) > 0.003) busy = true;
      const heat = now.fill[i] > 0.004 ? (0.25 + now.fill[i] * 0.75) * reach : 0;
      for (const material of hot[i]) {
        material.color.copy(material.userData.cold as Color).lerp(scratch.heat, heat * 0.85);
        material.emissive.copy(scratch.heat);
        material.emissiveIntensity = heat * 0.5;
      }
    }

    lens.updateMatrixWorld();
    for (const [i, tag] of TAGS.entries()) {
      const label = tags.current[i];
      if (!label) continue;
      const seen = MathUtils.clamp(1.5 - Math.abs(now.at - tag.stop) * 4, 0, 1);
      label.style.opacity = String(seen);
      if (seen === 0) continue;
      const spot = scratch.a.copy(tops[i].node.position).add(tops[i].offset).project(lens);
      label.style.transform = `translate(${((spot.x + 1) / 2) * size.width}px,${((1 - spot.y) / 2) * size.height}px)`;
    }
    if (busy) invalidate();
  });

  return <primitive object={model} />;
}

export function Rig({ active, ...props }: RigProps & { active: boolean }) {
  return (
    <Canvas frameloop={active ? "demand" : "never"} dpr={[1, 1.75]} camera={{ fov: 27, near: 0.05, far: 20, position: SHOTS[0].from }} gl={{ antialias: true, alpha: true }}>
      <Suspense fallback={null}>
        <Server {...props} />
        <ContactShadows position={[0, -0.004, 0]} scale={3.4} far={0.6} blur={2.2} opacity={0.62} resolution={512} frames={1} />
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#55575c"]} />
          <Lightformer form="rect" intensity={6} position={[-1.5, 5, 1]} scale={[7, 5, 1]} />
          <Lightformer form="rect" intensity={5} position={[3, 2, 4]} scale={[2, 4, 1]} />
          <Lightformer form="rect" intensity={7} position={[-4, 0.8, 3]} scale={[0.5, 4, 1]} />
          <Lightformer form="rect" intensity={2} color="#ff9a70" position={[4, 0.6, -2]} scale={[3, 2, 1]} />
        </Environment>
        <directionalLight position={[-2, 4, 2]} intensity={2} />
        <hemisphereLight args={["#ffffff", "#9a9ea3", 0.5]} />
      </Suspense>
    </Canvas>
  );
}
