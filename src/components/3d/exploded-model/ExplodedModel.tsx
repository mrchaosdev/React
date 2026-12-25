import { Suspense, useEffect, useId, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import { Color, type Group, type Material, Mesh, type MeshStandardMaterial } from "three";
import { cn } from "@/lib/cn";
import { readToken } from "@/lib/colors";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type ExplodedModelProps = {
  /** A GLB whose parts carry a `travel` custom property: how far each slides along Y when open. */
  src: string;
  /** Length of the closed model along Y, in model units. */
  length?: number;
  /** Diameter across Y. */
  girth?: number;
  /** 0 is closed, 1 is fully open. Leave out to let the slider drive it. */
  amount?: number;
  defaultAmount?: number;
  /** Turn around its own axis, in degrees. */
  roll?: number;
  /** Show the slider and the list of parts. */
  controls?: boolean;
  label: string;
  className?: string;
};

type Part = { name: string; travel: number; node: Group };

function Model({ src, length, girth, amount, roll, active, accent, reduced, onParts, onActive }: {
  src: string;
  length: number;
  girth: number;
  amount: number;
  roll: number;
  active: string | null;
  accent: string;
  reduced: boolean;
  onParts: (names: string[]) => void;
  onActive: (name: string | null) => void;
}) {
  const { scene } = useGLTF(src);
  const invalidate = useThree((state) => state.invalidate);
  const outer = useRef<Group>(null);
  const at = useRef(amount);

  // the cached GLB is shared, so work on a copy with its own materials
  const { model, parts } = useMemo(() => {
    const model = scene.clone(true);
    const parts: Part[] = [];
    model.traverse((node) => {
      if (typeof node.userData.travel !== "number") return;
      parts.push({ name: node.userData.name ?? node.name, travel: node.userData.travel, node: node as Group });
      node.traverse((child) => {
        if (child instanceof Mesh) child.material = (child.material as Material).clone();
      });
    });
    parts.sort((a, b) => a.travel - b.travel);
    return { model, parts };
  }, [scene]);

  useEffect(() => onParts(parts.map((part) => part.name)), [parts, onParts]);
  useEffect(
    () => () =>
      parts.forEach((part) =>
        part.node.traverse((child) => {
          if (child instanceof Mesh) (child.material as Material).dispose();
        }),
      ),
    [parts],
  );

  useEffect(() => {
    const glow = new Color(accent);
    parts.forEach((part) =>
      part.node.traverse((child) => {
        if (!(child instanceof Mesh)) return;
        const material = child.material as MeshStandardMaterial;
        material.emissive?.copy(glow);
        material.emissiveIntensity = part.name === active ? 0.18 : 0;
      }),
    );
    invalidate();
  }, [parts, active, accent, invalidate]);

  useEffect(() => invalidate(), [amount, roll, invalidate]);

  useFrame(({ viewport }, delta) => {
    const gap = amount - at.current;
    const done = reduced || Math.abs(gap) < 0.001;
    at.current = done ? amount : at.current + gap * Math.min(1, delta * 9);
    parts.forEach((part) => part.node.position.setY(part.travel * at.current));
    if (outer.current && parts.length) {
      const back = parts[0].travel * at.current;
      const front = length + parts[parts.length - 1].travel * at.current;
      outer.current.scale.setScalar(Math.min((viewport.width * 0.74) / (front - back), (viewport.height * 0.62) / girth));
      model.position.setY(-(front + back) / 2);
    }
    if (!done) invalidate();
  });

  return (
    <group ref={outer} rotation={[0, 0, -Math.PI / 2]}>
      <group rotation={[0, (roll * Math.PI) / 180, 0]}>
        <primitive
          object={model}
          onPointerMove={(event: { stopPropagation: () => void; object: { parent: unknown } }) => {
            event.stopPropagation();
            let node = event.object as unknown as Group | null;
            while (node && typeof node.userData.travel !== "number") node = node.parent as Group | null;
            onActive(node ? (node.userData.name ?? node.name) : null);
          }}
          onPointerOut={() => onActive(null)}
        />
      </group>
    </group>
  );
}

/** A 3D model that slides apart along its axis and names its parts. */
export function ExplodedModel({
  src,
  length = 5,
  girth = 6.7,
  amount,
  defaultAmount = 0,
  roll = 0,
  controls = true,
  label,
  className,
}: ExplodedModelProps) {
  const id = useId();
  const { ref, inView } = useInView<HTMLDivElement>({ margin: "200px" });
  const reduced = useReducedMotion();
  const [own, setOwn] = useState(defaultAmount);
  const [parts, setParts] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const value = amount ?? own;

  return (
    <div ref={ref} className={cn("relative flex h-[34rem] w-full flex-col", className)}>
      <div role="img" aria-label={label} className="relative min-h-0 flex-1 cursor-grab active:cursor-grabbing">
        {inView ? (
          <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [6, 4, 16], fov: 30 }} className="touch-pan-y!">
            <Suspense fallback={null}>
              <Model
                src={src}
                length={length}
                girth={girth}
                amount={value}
                roll={roll}
                active={active}
                accent={readToken("--primary", "#fbdd74")}
                reduced={reduced}
                onParts={setParts}
                onActive={setActive}
              />
              {/* softboxes: metal only looks like metal when it has something to reflect */}
              <Environment resolution={256} frames={1}>
                <color attach="background" args={["#85888d"]} />
                <Lightformer intensity={5} position={[0, 8, 3]} rotation-x={Math.PI / 2} scale={[14, 5, 1]} />
                <Lightformer intensity={3} position={[-9, 2, 4]} rotation-y={Math.PI / 2} scale={[8, 5, 1]} />
                <Lightformer intensity={2.5} position={[8, 0, 8]} rotation-y={-2.4} scale={[2, 10, 1]} />
              </Environment>
            </Suspense>
            <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.6} />
          </Canvas>
        ) : null}
      </div>
      {controls ? (
        <div className="px-4 pb-4">
          <ul className="flex flex-wrap justify-center gap-x-1 text-sm">
            {parts.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={active === name}
                  onPointerEnter={() => setActive(name)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(name)}
                  onBlur={() => setActive(null)}
                  className={cn(
                    "rounded-[var(--radius-sm)] px-2 py-1 text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]",
                    active === name && "bg-[var(--foreground)] text-[var(--background)]",
                  )}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
          {amount === undefined ? (
            <div className="mx-auto mt-3 flex max-w-md items-center gap-3 text-sm">
              <label htmlFor={id}>Take apart</label>
              <input
                id={id}
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={own}
                onChange={(event) => setOwn(Number(event.target.value))}
                className="h-6 flex-1 cursor-pointer accent-[var(--primary)]"
              />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export default ExplodedModel;
