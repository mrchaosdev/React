import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Center, ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import { Box3, type DirectionalLight, type Group, MathUtils, Mesh, MeshStandardMaterial, Vector3 } from "three";

export type Look = "Finished" | "Clay" | "Wireframe";
export const MODELS = [
  { file: "radio", name: "Table radio", tip: [0.14, -0.45, 0] },
  { file: "lens", name: "Camera lens", tip: [0.35, 0.6, 0] },
  { file: "server", name: "GPU server", tip: [0, -0.6, 0] },
] as const;
const src = (file: string) => `${import.meta.env.BASE_URL}models/${file}.glb`;

function Model({ index, look, accent, onCount }: { index: number; look: Look; accent: string; onCount: (triangles: number) => void }) {
  const { file, tip } = MODELS[index];
  const { scene } = useGLTF(src(file));
  const group = useRef<Group>(null);
  const grow = useRef(0.7);

  const { model, scale } = useMemo(() => {
    const model = scene.clone(true);
    model.getObjectByName("Firewall_Appliance")?.removeFromParent();
    model.updateMatrixWorld(true);
    const size = new Box3().setFromObject(model).getSize(new Vector3());
    return { model, scale: 2.5 / size.length() };
  }, [scene]);

  useLayoutEffect(() => {
    const clay = new MeshStandardMaterial({ color: "#d9d5cf", roughness: 0.85 });
    const wire = new MeshStandardMaterial({ color: accent, wireframe: true, emissive: accent, emissiveIntensity: 0.6 });
    let triangles = 0;
    model.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      child.userData.own ??= child.material;
      child.material = look === "Clay" ? clay : look === "Wireframe" ? wire : child.userData.own;
      triangles += (child.geometry.index?.count ?? child.geometry.attributes.position.count) / 3;
    });
    onCount(Math.round(triangles));
    return () => {
      clay.dispose();
      wire.dispose();
    };
  }, [accent, look, model, onCount]);

  useFrame((_, delta) => {
    grow.current = MathUtils.damp(grow.current, 1, 8, delta);
    group.current?.scale.setScalar(grow.current);
  });

  return (
    <group ref={group}>
      <group rotation={[tip[0], tip[1], tip[2], "XYZ"]} scale={scale}><Center><primitive object={model} /></Center></group>
    </group>
  );
}

function Lamp({ angle }: { angle: number }) {
  const lamp = useRef<DirectionalLight>(null);
  useFrame((_, delta) => {
    const at = lamp.current!.position;
    const goal = MathUtils.degToRad(angle);
    at.x = MathUtils.damp(at.x, Math.sin(goal) * 4, 10, delta);
    at.z = MathUtils.damp(at.z, Math.cos(goal) * 4, 10, delta);
  });
  return <directionalLight ref={lamp} position={[-2, 3, 3]} intensity={5} />;
}

export function Studio({ index, look, angle, accent, calm, onCount }: { index: number; look: Look; angle: number; accent: string; calm: boolean; onCount: (triangles: number) => void }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ fov: 30, position: [0, 0.7, 5.4] }} gl={{ alpha: true, antialias: true }}>
      <Suspense fallback={null}>
        <Model key={index} index={index} look={look} accent={accent} onCount={onCount} />
        <Environment resolution={128} frames={1}>
          <color attach="background" args={["#5c6166"]} />
          <Lightformer form="rect" intensity={3} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} />
          <Lightformer form="rect" intensity={2} position={[-4, 1, 2]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} />
        </Environment>
      </Suspense>
      <Lamp angle={angle} />
      <ContactShadows position={[0, -1.05, 0]} scale={7} far={2.4} blur={2.4} opacity={0.5} resolution={256} />
      <OrbitControls enablePan={false} enableZoom={false} autoRotate={!calm} autoRotateSpeed={1.1} minPolarAngle={0.5} maxPolarAngle={1.75} />
    </Canvas>
  );
}
